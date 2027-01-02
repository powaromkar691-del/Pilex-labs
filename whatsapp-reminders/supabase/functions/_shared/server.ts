// Shared by every server function: secrets, database access, sign-in checks, encryption and calls to WhatsApp.
// No packages are imported, so there is nothing from outside to go wrong here.

export const env = (name: string): string => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`The secret ${name} is not set`);
  return value;
};

/** Supabase gives new projects a map of named keys and older ones a single key. */
const named = (list: string, old: string) => {
  const map = Deno.env.get(list);
  return (map ? JSON.parse(map).default as string | undefined : undefined) ?? env(old);
};
const SECRET = named("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
const PUBLIC = named("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
const bearer = (key: string): Record<string, string> => key.startsWith("ey") ? { Authorization: `Bearer ${key}` } : {};

type Ask = { method?: string; body?: unknown; prefer?: string; as?: string; headers?: Record<string, string> };

/** One database request. With `as` it runs as that signed-in person, so the security policies apply. Without it, it runs as the server. */
export async function db<T = unknown>(path: string, { method = "GET", body, prefer, as, headers }: Ask = {}): Promise<T> {
  const response = await fetch(`${env("SUPABASE_URL")}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: as ? PUBLIC : SECRET,
      ...(as ? { Authorization: `Bearer ${as}` } : bearer(SECRET)),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(prefer ? { Prefer: prefer } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await response.text();
  if (!response.ok) {
    // Only the code and the message. The details can hold a customer's name and number, and those don't belong in a log.
    let why = "";
    try { const { code, message } = JSON.parse(text); why = `${code} ${message}`; } catch { /* not from the database itself */ }
    throw new Error(`Database ${method} ${path.split("?")[0]} answered ${response.status}: ${why}`);
  }
  return (text ? JSON.parse(text) : undefined) as T;
}
export const rpc = <T = unknown>(name: string, args: unknown, as?: string) => db<T>(`rpc/${name}`, { method: "POST", body: args, as });

/** Every row, a thousand at a time. The path must not set order, limit or offset. */
export async function rows<T>(path: string, order = "id"): Promise<T[]> {
  const out: T[] = [];
  for (let offset = 0;; offset += 1000) {
    const page = await db<T[]>(`${path}${path.includes("?") ? "&" : "?"}order=${order}&limit=1000&offset=${offset}`);
    out.push(...page);
    if (page.length < 1000) return out;
  }
}

/** Only our own website may call the functions people use from the screen. */
const cors = () => ({ "Access-Control-Allow-Origin": env("APP_ORIGIN"), "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST", Vary: "Origin" });
export const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors() } });
/** A problem worth showing to the person at the screen. */
export class Told extends Error { constructor(message: string, public status = 400) { super(message); } }

/** Wraps a function that people call from the screen: checks sign-in and ownership, and never leaks an inner error. */
export const forOwner = (work: (ask: Record<string, unknown> & { business_id: string }, token: string) => Promise<unknown>) => async (request: Request): Promise<Response> => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors() });
  try {
    if (request.method !== "POST") throw new Told("Use POST", 405);
    const token = request.headers.get("authorization")?.replace(/^Bearer /i, "") ?? "";
    const who = await fetch(`${env("SUPABASE_URL")}/auth/v1/user`, { headers: { apikey: PUBLIC, Authorization: `Bearer ${token}` } });
    if (!who.ok) throw new Told("Please sign in again", 401);
    const user = await who.json() as { id: string };
    const text = await request.text();
    if (text.length > 20_000) throw new Told("That is too much data", 413);
    const ask = JSON.parse(text || "{}");
    if (!/^[0-9a-f-]{36}$/.test(ask?.business_id ?? "")) throw new Told("Which business is this for?");
    // Read as the person, so the database decides. That includes two-step login.
    const [member] = await db<{ role: string }[]>(`members?select=role&business_id=eq.${ask.business_id}&user_id=eq.${user.id}`, { as: token });
    if (member?.role !== "owner") throw new Told("Only the owner can do this", 403);
    return json(await work(ask, token) ?? { ok: true });
  } catch (error) {
    if (error instanceof Told) return json({ error: error.message }, error.status);
    console.error(error);
    return json({ error: "Something went wrong on our side. Please try again." }, 500);
  }
};

const encoder = new TextEncoder();
/** Compares two secrets without giving away, through timing, how much of a guess was right. */
export async function same(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([a, b].map(async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(s)))));
  let gap = 0;
  for (let i = 0; i < x.length; i++) gap |= x[i] ^ y[i];
  return gap === 0;
}
/** HMAC-SHA256 as hex, over the exact bytes that arrived. */
export async function hmac(secret: string, bytes: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", key, bytes as BufferSource))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const bytes = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const aes = () => crypto.subtle.importKey("raw", bytes(env("TOKEN_KEY")), "AES-GCM", false, ["encrypt", "decrypt"]);
/** Encrypts a WhatsApp token. It is tied to one business, so a copied row is useless to another. */
export async function seal(text: string, business: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const out = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: encoder.encode(business) }, await aes(), encoder.encode(text)));
  return `${base64(iv)}.${base64(out)}`;
}
export async function unseal(sealed: string, business: string): Promise<string> {
  const [iv, data] = sealed.split(".").map(bytes);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: encoder.encode(business) }, await aes(), data));
}

export type GraphAnswer = { ok: boolean; status: number; data: Record<string, any>; code: number; message: string };
/** One call to WhatsApp. Throws only when no answer came back, which means we can't know whether it worked. */
export async function graph(path: string, token: string, body?: unknown, method = body === undefined ? "GET" : "POST"): Promise<GraphAnswer> {
  const response = await fetch(`${Deno.env.get("GRAPH_URL") ?? "https://graph.facebook.com/v27.0"}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok && !data.error, status: response.status, data, code: data.error?.code ?? 0, message: data.error?.error_data?.details ?? data.error?.message ?? "" };
}

/** Does some work for each item, a few at a time. If one fails the others still get done, and then the first error is thrown. */
export async function pool<T>(items: Iterable<T>, width: number, work: (item: T) => Promise<unknown>): Promise<void> {
  const queue = items[Symbol.iterator](), errors: unknown[] = [];
  await Promise.all(Array.from({ length: width }, async () => {
    for (let next = queue.next(); !next.done; next = queue.next()) {
      try { await work(next.value); } catch (error) { errors.push(error); }
    }
  }));
  if (errors.length) throw errors[0];
}
/** The start of a text, never cut through the middle of an emoji, and without the few characters a database can't store. */
export const clip = (text: string, most: number): string => [...text.replaceAll("\0", "").toWellFormed()].slice(0, most).join("");

export type Trouble = {
  /** busy: try again later. account: nothing can be sent until the owner fixes something. message: only this one failed. */
  kind: "busy" | "account" | "message";
  text: string;
  /** The whole account has to wait, not only this message. */
  all?: boolean;
  /** What this tells us about the approved wording. */
  template?: "PAUSED" | "DISABLED" | "MISSING";
};
const BUSY = new Set([1, 131000, 131056]), BUSY_ALL = new Set([2, 4, 80007, 130429, 131016, 131057, 133004]);
const ACCOUNT: Record<number, string> = {
  190: "WhatsApp no longer accepts this connection. Connect WhatsApp again.",
  368: "WhatsApp has blocked this account for a time because of its rules. Open WhatsApp Manager to see why.",
  131031: "WhatsApp has locked this account. Open WhatsApp Manager to see why.",
  131042: "WhatsApp could not charge for messages. Add or fix the payment method in WhatsApp Manager.",
  131045: "This number is not fully set up with WhatsApp. Connect WhatsApp again.",
  131048: "WhatsApp has limited this number because too many people blocked or reported it. Check its quality in WhatsApp Manager before sending more.",
  133010: "This number is not registered with WhatsApp. Connect WhatsApp again.",
};
const MESSAGE: Record<number, string> = {
  130472: "WhatsApp held this message back as part of its own test. This happens to a few people.",
  131021: "This is your own WhatsApp number.",
  131026: "Not delivered. This number may not be on WhatsApp, or their WhatsApp is very old.",
  131047: "WhatsApp did not accept this message because it was not an approved one.",
  131049: "WhatsApp limits how many offers one person gets, and this person has reached the limit.",
  131050: "This person has switched off offers from you in WhatsApp.",
  132001: "The approved wording for this message is missing in WhatsApp. Send your messages for approval again.",
  132005: "The names or amounts made this message too long for WhatsApp.",
  132007: "WhatsApp says this wording breaks its rules. Change the wording.",
  132015: "WhatsApp paused this wording because people did not like it. Change the wording.",
  132016: "WhatsApp switched this wording off because people did not like it. Change the wording.",
};
const TEMPLATE: Record<number, Trouble["template"]> = { 132001: "MISSING", 132015: "PAUSED", 132016: "DISABLED" };
/** What one of WhatsApp's error codes means for a shop owner, and what to do about it. */
export function trouble(code: number, subcode = 0): Trouble {
  if (BUSY.has(code) || BUSY_ALL.has(code)) return { kind: "busy", all: BUSY_ALL.has(code), text: "WhatsApp was too busy. We tried several times." };
  if (ACCOUNT[code]) return { kind: "account", text: ACCOUNT[code] };
  if (code === 3 || code === 10 || code === 131005 || (code >= 200 && code < 300) || (code === 100 && subcode === 33)) {
    return { kind: "account", text: "WhatsApp no longer lets us send from this number. Connect WhatsApp again." };
  }
  return { kind: "message", text: MESSAGE[code] ?? `WhatsApp did not accept this message (code ${code}).`, template: TEMPLATE[code] };
}

const REASONS: Record<string, string> = {
  INCORRECT_CATEGORY: "WhatsApp sees this as an offer, not a service message. Mark it as a wish or offer, or remove anything that sells.",
  TAG_CONTENT_MISMATCH: "WhatsApp sees this as an offer, not a service message. Mark it as a wish or offer, or remove anything that sells.",
  INVALID_FORMAT: "Something in the wording is not in a form WhatsApp accepts.",
  PROMOTIONAL: "WhatsApp sees this as an offer, not a service message. Mark it as a wish or offer, or remove anything that sells.",
  ABUSIVE_CONTENT: "WhatsApp says this wording breaks its rules.",
  SCAM: "WhatsApp thinks this wording could mislead people. Say clearly who you are and what the message is about.",
};
/** Why WhatsApp doesn't use some wording, for a shop owner. `why` is WhatsApp's own code, `advice` what it wrote with it. */
export const remark = (status: string, why: unknown, advice = ""): string | null =>
  status === "APPROVED" || status === "PENDING" ? null : status === "PAUSED" ? trouble(132015).text : status === "DISABLED" ? trouble(132016).text
    : clip([REASONS[String(why ?? "").toUpperCase()], advice].filter(Boolean).join(" "), 500) || (status === "REJECTED" ? "WhatsApp did not approve this wording." : null);
export const DEARER = "WhatsApp counts this as an offer, so it costs more to send.";
