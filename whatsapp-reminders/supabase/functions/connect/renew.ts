// How long a WhatsApp token lasts, and swapping it for a new one before it ends.
import { db, env, graph, type GraphAnswer, seal, unseal } from "../_shared/server.ts";

/** Calls whose address holds a secret. Nothing when no answer came: the error itself would carry the address into our logs. */
export async function quietly(path: string, query: Record<string, string>, token = ""): Promise<GraphAnswer | undefined> {
  const address = `${path}?${new URLSearchParams(query)}`;
  try {
    if (token) return await graph(address, token);
    const response = await fetch(`${Deno.env.get("GRAPH_URL") ?? "https://graph.facebook.com/v27.0"}/${address}`, { signal: AbortSignal.timeout(20_000) });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok && !data.error, status: response.status, data, code: data.error?.code ?? 0, message: data.error?.message ?? "" };
  } catch { return; }
}
/** The app itself, when it asks for a token. */
export const app = () => ({ client_id: env("META_APP_ID"), client_secret: env("META_APP_SECRET") });

export type About = { is_valid?: boolean; app_id?: string; scopes?: string[]; expires_at?: number };
/** What WhatsApp says about a token. Nothing when it doesn't tell. */
export async function look(token: string): Promise<About | undefined> {
  const answer = await quietly("debug_token", { input_token: token }, `${env("META_APP_ID")}|${env("META_APP_SECRET")}`);
  return answer?.ok ? answer.data.data ?? {} : undefined;
}
export const NEEDS = ["whatsapp_business_messaging", "whatsapp_business_management"];
/** The end of a token as the database stores it. WhatsApp says 0 for a token that doesn't end. */
export const until = (unix: number | undefined) => unix ? new Date(unix * 1000).toISOString() : null;

/**
 * Swaps a business's token for one that lasts longer. True when it worked.
 * It never throws, and if anything is wrong the old token stays in use, so it is safe to try again the next day.
 */
export async function renew(business: string): Promise<boolean> {
  const failed = (why: string) => { console.error("The WhatsApp token was not renewed:", why, business); return false; };
  try {
    const [connection] = await db<{ phone_number_id: string; expires_at: string | null }[]>(`connections?select=phone_number_id,expires_at&business_id=eq.${business}`);
    const [kept] = await db<{ token: string }[]>(`wa_secrets?select=token&business_id=eq.${business}`);
    if (!connection || !kept) return failed("not connected");

    const answer = await quietly("oauth/access_token", { grant_type: "fb_exchange_token", ...app(), set_token_expires_in_60_days: "true", fb_exchange_token: await unseal(kept.token, business) });
    const fresh = answer?.data.access_token;
    if (!answer?.ok || typeof fresh !== "string") return failed(answer ? `code ${answer.code}` : "no answer");

    // Try the new one before the old one goes: it must be ours, may do the same, lasts longer and opens the same number.
    const about = await look(fresh), end = until(about?.expires_at);
    if (!about?.is_valid || String(about.app_id) !== env("META_APP_ID") || !NEEDS.every((n) => about.scopes?.includes(n))) return failed("the new one is not complete");
    if (end && connection.expires_at && Date.parse(end) <= Date.parse(connection.expires_at)) return failed("the new one doesn't last longer");
    if (!(await graph(`${connection.phone_number_id}?fields=id`, fresh)).ok) return failed("the new one doesn't open the number");

    // Only if the owner has not connected again meanwhile. That would have brought a newer token.
    const swapped = await db<unknown[]>(`wa_secrets?business_id=eq.${business}&token=eq.${encodeURIComponent(kept.token)}`, { method: "PATCH", body: { token: await seal(fresh, business) }, prefer: "return=representation" });
    if (!swapped.length) return failed("it was replaced meanwhile");
    await db(`connections?business_id=eq.${business}`, { method: "PATCH", body: { expires_at: end } });
    return true;
  } catch (error) { return failed(error instanceof Error ? error.name : "unknown"); }
}
