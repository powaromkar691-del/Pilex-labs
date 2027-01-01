// Razorpay tells us that something happened to a subscription. This is the only place that adds paid days.
import { db, env, hmac, same } from "../_shared/server.ts";
import { dayOf, ending, over, razorpay, type Subscription, today } from "../billing/api.ts";

const GRACE = 3; // days that automatic sending keeps going while a late payment is tried again
const reply = (status: number, text: string) => new Response(text, { status });

/** Days of paid time in this event, as a last day. Empty when no money arrived. */
function paidUntil(event: string, entity: Record<string, unknown>, payment: Record<string, unknown> | undefined): string {
  // "halted" and "pending" name the next period, which nobody has paid for, so only an event about money counts.
  const money = event === "subscription.charged" || (event === "subscription.activated" && entity.status === "active" && payment?.status === "captured");
  const until = entity.current_end;
  return money && typeof until === "number" && Number.isSafeInteger(until) && until > 1.6e9 && until < 4e9 ? dayOf(until, GRACE) : "";
}

/** The state to show. `now` is asked from Razorpay, because events can repeat and arrive in the wrong order. */
function state(row: Subscription, now: string): Subscription["status"] {
  if (!over(now) && ending(row)) return "ending";
  if (now === "active") return "active";
  if (now === "authenticated") return row.status === "ending" ? "active" : row.status;
  if (now === "halted") return "stopped";
  if (over(now)) return row.status === "trial" && row.paid_until >= today() ? "trial" : row.paid_until >= today() ? "ending" : "stopped";
  return row.status;
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return reply(405, "Use POST");
  try {
    if (Number(request.headers.get("content-length")) > 200_000) return reply(413, "Too large");
    const body = new Uint8Array(await request.arrayBuffer());
    if (body.length > 200_000) return reply(413, "Too large");
    const given = request.headers.get("x-razorpay-signature") ?? "";
    if (!given || !await same(given, await hmac(env("RAZORPAY_WEBHOOK_SECRET"), body))) return reply(401, "Wrong signature");

    const event = JSON.parse(new TextDecoder().decode(body));
    const entity = event?.payload?.subscription?.entity, name = String(event?.event ?? "");
    if (!name.startsWith("subscription.") || typeof entity?.id !== "string") return reply(200, "Not about a subscription");
    // Only the id we stored ourselves decides whose subscription this is. Notes and customer details are ignored.
    const where = `subscriptions?razorpay_id=eq.${encodeURIComponent(entity.id)}`;
    const [found] = await db<Subscription[]>(where);
    if (!found) return reply(200, "Not one of ours");

    const until = paidUntil(name, entity, event.payload.payment?.entity);
    // Days are only ever added, so a repeated or late event changes nothing.
    if (until) await db(`${where}&paid_until=lt.${until}`, { method: "PATCH", body: { paid_until: until } });

    const now = await razorpay(`subscriptions/${encodeURIComponent(entity.id)}`);
    const [row] = await db<Subscription[]>(where);
    if (!row) return reply(200, "Replaced meanwhile");
    const alive = !over(now.status) && now.status !== "created"; // approved by the payer
    const [plan] = alive ? await db<{ id: string }[]>(`price_plans?select=id&razorpay_plan_id=eq.${encodeURIComponent(now.plan_id)}`) : [];
    const status = state(row, now.status);
    const next = { status, price_plan: alive ? plan?.id ?? row.price_plan : status === "trial" ? null : row.price_plan, live: !over(now.status) && !ending(row) }; // live: it may still take money
    if (next.status !== row.status || next.price_plan !== row.price_plan || next.live !== row.live) {
      // Only if the owner did not end it while we were asking. Otherwise Razorpay sends the event again and we look afresh.
      const unchanged = `&status=eq.${row.status}&live=is.${row.live}&price_plan=${row.price_plan === null ? "is.null" : `eq.${encodeURIComponent(row.price_plan)}`}`;
      if (!(await db<Subscription[]>(where + unchanged, { method: "PATCH", body: next, prefer: "return=representation" })).length) throw new Error("The subscription changed meanwhile");
    }
    return reply(200, "Done");
  } catch (error) {
    console.error(error);
    return reply(500, "Please send it again"); // Razorpay repeats it later
  }
});
