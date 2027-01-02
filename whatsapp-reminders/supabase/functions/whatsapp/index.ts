// WhatsApp calls this when something happens: a message was delivered or read, a customer replied, or wording was approved.
// Anyone on the internet can reach this address, so nothing is read before WhatsApp's signature has been checked.
// WhatsApp repeats events and mixes up their order, so doing any of this twice must change nothing.
import { clip, db, DEARER, env, hmac, pool, remark, rpc, same, trouble } from "../_shared/server.ts";

const LARGEST = 3_000_000; // WhatsApp's own limit for one call, in bytes
const RECENT = 5 * 60;     // seconds

type Connection = { business_id: string; phone_number_id: string };
type Person = { id: string; wa_user: string | null };
type Item = Record<string, any>;

Deno.serve(async (request) => {
  try {
    if (request.method === "GET") return await greet(new URL(request.url).searchParams);
    if (request.method !== "POST") return new Response("Not allowed", { status: 405 });
    const raw = await read(request);
    if (!raw) return new Response("Too large", { status: 413 });
    const signature = request.headers.get("x-hub-signature-256") ?? "";
    if (!await same(signature, `sha256=${await hmac(env("META_APP_SECRET"), raw)}`)) return new Response("Wrong signature", { status: 401 });
    const event = JSON.parse(new TextDecoder().decode(raw)) as Item;
    if (event.object !== "whatsapp_business_account") return new Response("Ignored");

    const jobs: (() => Promise<boolean | void>)[] = [];
    for (const entry of list(event.entry)) for (const change of list(entry.changes)) jobs.push(...await plan(String(entry.id ?? ""), change));
    let early = false;
    await pool(jobs, 6, async (job) => { if (await job() === false) early = true; });
    // A report can overtake our own note that the message was sent. This asks WhatsApp to bring it again in a moment.
    return early ? new Response("Not yet", { status: 503 }) : new Response("Thank you");
  } catch (error) {
    console.error(error);
    return new Response("Something went wrong", { status: 500 }); // WhatsApp tries again later
  }
});

/** WhatsApp's one-time check that this address is ours. */
async function greet(query: URLSearchParams): Promise<Response> {
  const challenge = query.get("hub.challenge") ?? "";
  const right = query.get("hub.mode") === "subscribe" && await same(query.get("hub.verify_token") ?? "", env("META_VERIFY_TOKEN"));
  if (!right || !/^[\w-]{1,200}$/.test(challenge)) return new Response("Not allowed", { status: 403 });
  return new Response(challenge, { headers: { "Content-Type": "text/plain" } });
}

/** The exact bytes that arrived, or undefined once there are too many. */
async function read(request: Request): Promise<Uint8Array | undefined> {
  if (Number(request.headers.get("content-length")) > LARGEST) return;
  const parts: Uint8Array[] = [];
  let size = 0;
  for await (const part of request.body ?? []) {
    size += part.length;
    if (size > LARGEST) return;
    parts.push(part);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { all.set(part, at); at += part.length; }
  return all;
}

/** Turns one change into small jobs. Only the business that owns the number or the account is ever touched. */
async function plan(waba: string, { field, value }: Item): Promise<(() => Promise<boolean | void>)[]> {
  if (!value) return [];
  if (field === "messages" || field === "user_preferences") {
    const [shop] = await db<Connection[]>(`connections?select=business_id,phone_number_id&phone_number_id=eq.${encodeURIComponent(String(value.metadata?.phone_number_id ?? ""))}`);
    if (!shop) return [];
    return [
      ...list(value.statuses).map((s) => () => report(shop, s)),
      // One person's messages stay in order, so that "STOP" and then "START" ends the right way.
      ...[...Map.groupBy(list(value.messages), (m) => String(m.from ?? m.from_user_id)).values()].map((some) => async () => { for (const m of some) await reply(shop, m); }),
      ...list(value.user_preferences).map((p) => () => preference(shop, p)),
    ];
  }
  if (!["message_template_status_update", "template_category_update", "account_update"].includes(field)) return [];
  const shops = await db<Connection[]>(`connections?select=business_id,phone_number_id&waba_id=eq.${encodeURIComponent(waba)}`);
  if (!shops.length) return [];
  const mine = `business_id=in.(${shops.map((s) => s.business_id).join()})`;
  if (field === "account_update") return [() => account(mine, value)];
  return [() => template(mine, field, value)];
}

/** A message was sent, delivered, read or refused. False means it is too new for us to know it yet. */
async function report(shop: Connection, s: Item): Promise<boolean> {
  if (!["sent", "delivered", "read", "failed"].includes(s.status) || typeof s.id !== "string") return true;
  const mine = `business_id=eq.${shop.business_id}`, code = Number(s.errors?.[0]?.code ?? 0), why = s.status === "failed" ? trouble(code) : undefined;
  const tell = () => rpc<boolean>("message_status", { p_phone_number_id: shop.phone_number_id, p_wa_id: s.id, p_status: s.status, p_error: why?.text ?? null });
  let known = await tell();
  // We put our own id inside every message. It finds the ones where WhatsApp's answer never reached us.
  if (!known && uuid(s.biz_opaque_callback_data)) {
    await db(`messages?${mine}&id=eq.${s.biz_opaque_callback_data}&wa_id=is.null&via=eq.auto&status=in.(sending,unsure)`, { method: "PATCH", body: { wa_id: s.id } });
    known = await tell();
  }
  if (!known) return !(Date.now() / 1000 - Number(s.timestamp) <= RECENT);

  const user = userId(s.recipient_user_id);
  if (user || why) {
    const [message] = await db<{ customer_id: string; rule_id: string | null }[]>(`messages?select=customer_id,rule_id&${mine}&wa_id=eq.${encodeURIComponent(s.id)}`);
    if (message && user) await remember(shop, message.customer_id, user);
    if (message && code === 131050) await noOffers(shop, message.customer_id, s.timestamp);
  }
  if (why?.kind === "account") await db(`connections?${mine}&problem=is.null`, { method: "PATCH", body: { problem: why.text } });
  return true;
}

const STOP = words("stop", "stop it", "stop all", "please stop", "stop please", "stop messages", "stop message", "stop messaging", "unsubscribe", "opt out", "स्टॉप",
  "band karo", "message band karo", "msg band karo", "band kar do", "mat bhejo", "message mat bhejo", "बंद", "बंद करो", "बंद करें", "बंद करे", "बंद कीजिए", "बंद कर दो", "रोको", "मत भेजो", "मैसेज बंद करो", "मैसेज बंद करें", "मैसेज मत भेजो",
  "band kara", "message band kara", "msg band kara", "pathvu naka", "message pathvu naka", "बंद करा", "मेसेज बंद करा", "थांबवा", "मेसेज थांबवा", "पाठवू नका", "मेसेज पाठवू नका");
const START = words("start", "unstop", "start again", "स्टार्ट", "shuru karo", "शुरू", "शुरू करो", "शुरू करें", "मैसेज शुरू करो", "suru kara", "सुरू", "सुरू करा", "मेसेज सुरू करा", "चालू करा", "चालू करो");
function words(...all: string[]) { return new Set(all.map(simple)); }
/** Letters only, so "Stop!", "STOP." and "stop 🙏" are all the same. */
function simple(text: string) { return text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\s]/gu, "").replace(/\s+/g, " ").trim(); }
const wish = (text: string) => { const said = simple(text); return STOP.has(said) ? "stop" : START.has(said) ? "start" : ""; };

/** Someone wrote back. Only people on the customer list are kept. */
async function reply(shop: Connection, m: Item): Promise<void> {
  const text = content(m);
  if (!text || typeof m.id !== "string" || m.group_id) return;
  const person = await find(shop, m.from, m.from_user_id);
  if (!person) return;
  const mine = `business_id=eq.${shop.business_id}`, at = moment(m.timestamp).toISOString(), asked = m.type === "text" || m.type === "button" || m.type === "interactive" ? wish(text) : "";
  const user = userId(m.from_user_id);
  if (user && user !== person.wa_user) await remember(shop, person.id, user);
  const seen = await db<unknown[]>(`replies?select=id&wa_id=eq.${encodeURIComponent(m.id)}`);
  if (seen.length) return;
  if (asked) {
    // An old STOP that arrives after a newer START must not win, and the other way round.
    const newer = await db<{ body: string }[]>(`replies?select=body&${mine}&customer_id=eq.${person.id}&at=gt.${encodeURIComponent(at)}&limit=1000`);
    if (!newer.some((r) => wish(r.body))) {
      const change = asked === "stop" ? { stopped: india(m.timestamp), stop_note: `They sent "${clip(text, 40)}" on WhatsApp` } : { stopped: null, stop_note: null };
      await db(`customers?${mine}&id=eq.${person.id}`, { method: "PATCH", body: change });
    }
  }
  // Saved last. If anything above fails, WhatsApp brings the message again and it all runs once more.
  await db("replies?on_conflict=wa_id", { method: "POST", prefer: "resolution=ignore-duplicates", body: { business_id: shop.business_id, customer_id: person.id, wa_id: m.id, body: text, at } });
}

/** What to show for a reply. Photos and voice notes stay in WhatsApp. */
function content(m: Item): string {
  const label: Record<string, string> = { image: "[Photo]", video: "[Video]", audio: "[Voice message]", document: "[Document]", sticker: "[Sticker]", location: "[Location]", contacts: "[Contact]" };
  const text = m.type === "text" ? m.text?.body : m.type === "button" ? m.button?.text
    : m.type === "interactive" ? m.interactive?.button_reply?.title ?? m.interactive?.list_reply?.title
    : m.type === "reaction" ? m.reaction?.emoji : label[m.type] ? [label[m.type], m[m.type]?.caption].filter(Boolean).join(" ") : "";
  return clip(String(text ?? "").trim(), 2000).trim();
}

/** The customer behind a number, or behind WhatsApp's own id when the person hides their number. */
async function find(shop: Connection, phone: unknown, user: unknown): Promise<Person | undefined> {
  const look = async (by: string) => (await db<Person[]>(`customers?select=id,wa_user&business_id=eq.${shop.business_id}&${by}&limit=1`))[0];
  const digits = String(phone ?? "").replace(/\D/g, ""), id = userId(user);
  return (digits ? await look(`phone=eq.${digits}`) : undefined) ?? (id ? await look(`wa_user=eq.${encodeURIComponent(id)}`) : undefined);
}
const remember = (shop: Connection, customer: string, user: string) =>
  db(`customers?business_id=eq.${shop.business_id}&id=eq.${customer}&or=(wa_user.is.null,wa_user.neq."${user}")`, { method: "PATCH", body: { wa_user: user } });

/** They switched off offers in WhatsApp itself. Permission given again after that day stays. */
async function preference(shop: Connection, p: Item): Promise<void> {
  if (p.category !== "marketing_messages" || p.value !== "stop") return;
  const person = await find(shop, p.wa_id, p.user_id);
  if (person) await noOffers(shop, person.id, p.timestamp);
}
const noOffers = (shop: Connection, customer: string, when: unknown) =>
  db(`customers?business_id=eq.${shop.business_id}&id=eq.${customer}&ok_offers=lte.${india(when)}`, { method: "PATCH", body: { ok_offers: null } });

/** WhatsApp approved, refused, paused or re-sorted some wording. */
async function template(mine: string, field: string, v: Item): Promise<void> {
  const change: Record<string, string | null> = {};
  if (field === "template_category_update") {
    const category = String(v.new_category ?? "").toUpperCase();
    if (!["UTILITY", "MARKETING", "AUTHENTICATION"].includes(category)) return;
    change.category = category;
    if (category === "MARKETING") change.reason = DEARER;
  } else {
    const event = String(v.event ?? "").toUpperCase(), status = ({ REINSTATED: "APPROVED", UNARCHIVED: "APPROVED", DELETED: "MISSING", PENDING_DELETION: "MISSING" } as Record<string, string>)[event] ?? event;
    if (!["APPROVED", "PENDING", "IN_APPEAL", "REJECTED", "PAUSED", "DISABLED", "ARCHIVED", "MISSING"].includes(status)) return;
    const advice = [v.rejection_info?.reason, v.rejection_info?.recommendation].filter((x) => typeof x === "string").join(" ");
    change.status = status;
    change.reason = remark(status, v.reason, advice);
  }
  await db(`templates?${mine}&name=eq.${encodeURIComponent(String(v.message_template_name ?? ""))}`, { method: "PATCH", body: change });
}

/** The WhatsApp account itself was limited, blocked or disconnected. */
async function account(mine: string, v: Item): Promise<void> {
  const ban = String(v.ban_info?.waba_ban_state ?? "");
  const problem = v.event === "PARTNER_REMOVED" || v.event === "PARTNER_APP_UNINSTALLED" || v.event === "ACCOUNT_DELETED" ? "WhatsApp was disconnected from this app. Connect it again to send automatically."
    : v.event === "ACCOUNT_RESTRICTION" ? "WhatsApp has restricted this account. Open WhatsApp Manager to see why and what to do."
    : v.event === "DISABLED_UPDATE" && ban === "DISABLE" ? "WhatsApp has switched off this account for breaking its rules. Open WhatsApp Manager to ask for a review."
    : undefined;
  if (problem) await db(`connections?${mine}`, { method: "PATCH", body: { problem } });
  else if (v.event === "DISABLED_UPDATE" && ban === "REINSTATE") await db(`connections?${mine}`, { method: "PATCH", body: { problem: null } });
}

const list = (value: unknown): Item[] => Array.isArray(value) ? value.filter((x) => x && typeof x === "object") : [];
const uuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value);
/** WhatsApp's own ids look like IN.1234abc. Anything else is not used. */
const userId = (value: unknown) => typeof value === "string" && /^[A-Za-z0-9._-]{1,200}$/.test(value) ? value : undefined;
/** WhatsApp counts time in seconds. If it is missing or makes no sense, now is close enough. */
const moment = (seconds: unknown) => { const at = Number(seconds) * 1000; return at > 0 && at < Date.now() + 86_400_000 ? new Date(at) : new Date(); };
const india = (seconds: unknown) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(moment(seconds));
