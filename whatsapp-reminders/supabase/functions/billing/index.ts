// The owner starts or ends the subscription. This only opens a payment page: paid days are added by the razorpay function, after the money arrives.
import { db, forOwner, Told } from "../_shared/server.ts";
import { ending, over, razorpay, Refused, type Remote, type Subscription, today } from "./api.ts";

type Plan = { id: string; months: number; razorpay_plan_id: string | null };
const YEARS = 10; // how long one approval lasts before the owner has to approve again

const mine = async (business: string) => (await db<Subscription[]>(`subscriptions?business_id=eq.${business}`))[0];
/** What Razorpay knows about our stored subscription. Nothing when there is none, or when it was made with other keys. */
const remote = async (id: string | null): Promise<Remote | undefined> => {
  if (!id) return;
  try { return await razorpay(`subscriptions/${encodeURIComponent(id)}`); } catch (error) {
    if (error instanceof Refused && (error.status === 400 || error.status === 404)) return;
    throw error;
  }
};
/** Stores a new subscription id, but only if nobody changed it in the meantime. */
const swap = async (business: string, from: string | null, to: Record<string, unknown>) =>
  (await db<Subscription[]>(`subscriptions?business_id=eq.${business}&razorpay_id=${from ? `eq.${encodeURIComponent(from)}` : "is.null"}`, { method: "PATCH", body: to, prefer: "return=representation" })).length === 1;
const end = (id: string, later: boolean) => razorpay(`subscriptions/${encodeURIComponent(id)}/cancel`, { cancel_at_cycle_end: later });
const page = (r: Remote) => {
  if (!/^https?:\/\//.test(r.short_url ?? "")) throw new Error("Razorpay gave no payment page");
  return { url: r.short_url };
};

async function start(business: string, wanted: unknown) {
  if (typeof wanted !== "string" || !/^[a-z0-9_-]{1,40}$/.test(wanted)) throw new Told("Please choose a plan");
  const [plan] = await db<Plan[]>(`price_plans?id=eq.${wanted}`);
  if (!plan?.razorpay_plan_id) throw new Told("This plan is not open for online payment yet. Please contact us.");
  const row = await mine(business), old = await remote(row.razorpay_id);

  if (old?.status === "created") {
    if (old.plan_id === plan.razorpay_plan_id) return page(old); // they opened the page before and did not finish
    await end(old.id, false); // they changed their mind about the plan
  } else if (old && ["pending", "halted"].includes(old.status)) return page(old); // the last payment failed: the same page lets them fix it
  else if (old && ["authenticated", "active", "paused"].includes(old.status) && row.status !== "ending") throw new Told("This business already has a subscription. End it first to choose another plan.", 409);

  // Days already given or paid for come first. The first payment is taken when they run out.
  const from = row.status === "ending" && old?.status === "active" && old.current_end ? old.current_end : Date.parse(`${row.paid_until}T18:30:00Z`) / 1000; // midnight in India, after the last day
  const made = await razorpay("subscriptions", {
    plan_id: plan.razorpay_plan_id,
    total_count: Math.max(1, Math.floor((YEARS * 12) / plan.months)),
    customer_notify: true,
    ...(from > Date.now() / 1000 + 3600 ? { start_at: from } : {}),
    notes: { business_id: business }, // to recognise it in the Razorpay dashboard. Never read back.
  });
  let kept = false;
  try { kept = await swap(business, row.razorpay_id, { razorpay_id: made.id, price_plan: null, live: true }); } finally {
    if (!kept) await end(made.id, false).catch((error) => console.error("An unused subscription could not be cancelled", made.id, error));
  }
  if (!kept) throw new Told("The payment page was opened twice. Please try again.", 409);
  return page(made);
}

async function cancel(business: string) {
  const row = await mine(business), now = await remote(row.razorpay_id), running = now && !over(now.status);
  if (!running && !row.live) throw new Told("There is no running subscription to end");
  if (running && ending(row) && !row.live) return { paid_until: row.paid_until }; // asked before

  let later = false;
  if (running && now.status === "active") {
    later = true;
    try { await end(now.id, true); } catch (error) {
      if (!(error instanceof Refused) || error.status !== 400) throw error;
      // Razorpay refuses when this is already the last period. Then it ends by itself. Anything else must not look like success.
      if (!/last|final|cycle/i.test(error.reason)) throw error;
    }
  } else if (running) await end(now.id, false); // not started yet, or the payment has failed: it stops now
  // The id stays, so a payment that was already on its way still adds its days. Every day given or paid for stays too.
  const status = later ? "ending" : row.status === "trial" ? "trial" : row.paid_until >= today() ? "ending" : "stopped";
  if (!await swap(business, row.razorpay_id, { status, live: false, ...(later ? {} : { price_plan: null }) })) throw new Told("Something changed in the meantime. Please try again.", 409);
  return { paid_until: row.paid_until };
}

Deno.serve(forOwner(async (ask) => {
  try {
    if (ask.action === "start") return await start(ask.business_id, ask.plan);
    if (ask.action === "cancel") return await cancel(ask.business_id);
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    console.error(error);
    throw new Told("Razorpay could not do this right now. Please try again in a few minutes.", 502);
  }
  throw new Told("Unknown action");
}));
