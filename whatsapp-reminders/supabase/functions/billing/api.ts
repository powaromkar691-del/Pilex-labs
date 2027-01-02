// Calls to Razorpay, used by the billing screen and by the webhook.
import { env } from "../_shared/server.ts";

export type Remote = { id: string; status: string; plan_id: string; short_url: string; current_end: number | null };
/** Razorpay said no. `reason` is its own wording: for our log, not for the screen. */
export class Refused extends Error { constructor(public status: number, public reason: string) { super(`Razorpay answered ${status}: ${reason}`); } }

export async function razorpay(path: string, body?: unknown): Promise<Remote> {
  const response = await fetch(`${Deno.env.get("RAZORPAY_URL") ?? "https://api.razorpay.com"}/v1/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Basic ${btoa(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`)}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Refused(response.status, String(data?.error?.description ?? "").slice(0, 200));
  return data as Remote;
}

export type Subscription = { business_id: string; status: "trial" | "active" | "ending" | "stopped"; paid_until: string; price_plan: string | null; razorpay_id: string | null; live: boolean };
/** Razorpay will never take money for it again. */
export const over = (status: string) => ["cancelled", "completed", "expired"].includes(status);
/** We already asked for this one to end after the paid period. While `price_plan` is empty, the stored id is a newer one that waits for approval. */
export const ending = (row: Subscription) => row.status === "ending" && Boolean(row.price_plan);

/** Today in India, as the database counts it. */
export const today = () => new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10);
/** The day in India on which a Unix time falls, plus some days. */
export const dayOf = (unix: number, plus = 0) => new Date(unix * 1000 + 5.5 * 36e5 + plus * 864e5).toISOString().slice(0, 10);
