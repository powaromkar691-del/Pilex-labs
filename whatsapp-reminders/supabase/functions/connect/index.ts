// Links a business to its own WhatsApp number, prepares its messages for approval, and unlinks it again.
// Nothing the browser says about an account or a number is believed until WhatsApp confirms it with that business's own token.
import { toTemplate } from "../_shared/template.js";
import { db, DEARER, env, forOwner, graph, type GraphAnswer, remark, seal, Told, unseal } from "../_shared/server.ts";
import { app, look, NEEDS, quietly, until } from "./renew.ts";

type Connection = { business_id: string; phone_number_id: string; waba_id: string };
type Phone = { id: string; display_phone_number?: string; verified_name?: string; quality_rating?: string; is_on_biz_app?: boolean; platform_type?: string };
type Rule = { id: string; type_id: string | null; text: Record<string, string> };

const id = (value: unknown, what: string): string => {
  if (typeof value !== "string" || !/^\d{5,25}$/.test(value)) throw new Told(`${what} should be a long number. Please copy it again.`);
  return value;
};
const secret = (value: unknown, what: string): string => {
  if (typeof value !== "string" || !/^[\x21-\x7e]{10,4000}$/.test(value)) throw new Told(`${what} does not look complete. Please copy it again.`);
  return value;
};
const silent = "WhatsApp did not answer. Please try again in a minute.";
const call = async (path: string, token: string, body?: unknown, method?: string): Promise<GraphAnswer> => {
  try { return await graph(path, token, body, method); } catch { throw new Told(silent, 502); }
};
/** WhatsApp's refusals in plain words. */
function why(answer: GraphAnswer, otherwise: string): string {
  if (answer.code === 190) return "WhatsApp no longer accepts this connection. Please connect again.";
  if (answer.code === 10 || (answer.code >= 200 && answer.code < 300)) return "WhatsApp did not give us permission for this account. Connect again and allow everything it asks for.";
  if ([4, 80007, 80008, 130429].includes(answer.code) || answer.status === 429) return "WhatsApp is asking us to slow down. Please try again in an hour.";
  return otherwise;
}

type Token = { token: string; expires_at: string | null };

/** The one-time code from Meta's window becomes a token here, on the server. */
async function exchange(code: string): Promise<Token> {
  const answer = await quietly("oauth/access_token", { ...app(), code });
  if (!answer) throw new Told(silent, 502);
  const { access_token: token, expires_in: seconds } = answer.data;
  if (!answer.ok || typeof token !== "string") {
    console.error("The code was not accepted", answer.status, answer.code);
    throw new Told("WhatsApp did not confirm the sign-up. Please press Connect WhatsApp again.");
  }
  // Some of these tokens end after 60 days, and the answer doesn't always say so.
  return { token, expires_at: until(Number(seconds) > 0 ? Date.now() / 1000 + Number(seconds) : (await look(token))?.expires_at) };
}

/** A token made for another app would send messages, but delivery reports and STOP replies would never reach us. */
async function inspect(token: string): Promise<Token> {
  const about = await look(token);
  if (!about) throw new Told(silent, 502);
  if (about.is_valid !== true) throw new Told("WhatsApp does not accept this token. Please make a new one and paste it again.");
  if (String(about.app_id) !== env("META_APP_ID")) throw new Told("This token was made for a different app. Make it with the app that belongs to this service.");
  for (const need of NEEDS) if (!about.scopes?.includes(need)) throw new Told(`This token is missing the permission ${need}. Make a new one with it.`);
  if (about.expires_at && about.expires_at * 1000 < Date.now() + 2 * 864e5) throw new Told("This is a temporary token that stops within two days. Make a permanent one, or your reminders will stop.");
  return { token, expires_at: until(about.expires_at) };
}

/** Stops WhatsApp from reporting to us, unless another business here uses the same account. Never fails. */
async function leave(business: string, waba: string): Promise<void> {
  try {
    const others = await db<Connection[]>(`connections?waba_id=eq.${waba}&business_id=neq.${business}`);
    const [kept] = await db<{ token: string }[]>(`wa_secrets?select=token&business_id=eq.${business}`);
    if (!others.length && kept) await graph(`${waba}/subscribed_apps`, await unseal(kept.token, business), undefined, "DELETE");
  } catch { console.error("WhatsApp was not told about the disconnection", business); }
}

async function save(business: string, { token, expires_at }: Token, waba: string, wanted: string | undefined, said: boolean) {
  const phones = await call(`${waba}/phone_numbers?fields=id,display_phone_number,verified_name,quality_rating,is_on_biz_app,platform_type&limit=100`, token);
  if (!phones.ok || !Array.isArray(phones.data.data)) throw new Told(why(phones, "WhatsApp did not let us open this account. Check that the number and the account belong together."));
  const list = phones.data.data as Phone[];
  // The WhatsApp Business app flow gives us only the account, so then we look for the number that is on the app.
  const found = wanted ? list.find((p) => p.id === wanted) : list.length === 1 ? list[0] : list.filter((p) => p.is_on_biz_app).length === 1 ? list.find((p) => p.is_on_biz_app) : undefined;
  if (!found) {
    throw new Told(wanted ? "This phone number does not belong to that WhatsApp account."
      : list.length ? "This WhatsApp account has more than one number, and we can't tell which one to use. Please contact us." : "This WhatsApp account has no phone number yet. Add one, then connect again.");
  }
  id(found.id, "The phone number ID");
  const shared = found.is_on_biz_app ?? said; // WhatsApp's answer wins: registering a number that is on the app would sign the shop out of it

  const taken = await db<Connection[]>(`connections?phone_number_id=eq.${found.id}&business_id=neq.${business}`);
  if (taken.length) throw new Told("This number is already connected to another business here. Disconnect it there first.", 409);
  const [before] = await db<Connection[]>(`connections?business_id=eq.${business}`);

  const hooked = await call(`${waba}/subscribed_apps`, token, {});
  if (!hooked.ok) throw new Told(why(hooked, "WhatsApp did not let us receive delivery reports for this account. Please connect again."));

  let pin: string | undefined;
  if (!shared && found.platform_type !== "CLOUD_API") {
    pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
    const registered = await call(`${found.id}/register`, token, { messaging_product: "whatsapp", pin });
    if (!registered.ok) {
      throw new Told(registered.code === 133005 ? "This number has an old WhatsApp PIN. In WhatsApp Manager, open the number, switch off two-step verification, then connect again."
        : why(registered, "WhatsApp could not switch this number on. Wait ten minutes, then connect again."));
    }
  }

  if (before && before.waba_id !== waba) await leave(business, before.waba_id);
  try {
    await db("connections?on_conflict=business_id", {
      method: "POST", prefer: "resolution=merge-duplicates",
      body: { business_id: business, phone_number_id: found.id, waba_id: waba, number: found.display_phone_number ?? "", name: found.verified_name ?? "", quality: found.quality_rating ?? "", shared, expires_at, problem: null, connected_at: new Date().toISOString() },
    });
  } catch (error) {
    if (/answered 409/.test(String(error))) throw new Told("This number is already connected to another business here. Disconnect it there first.", 409);
    throw error;
  }
  try {
    // An old PIN stays when we did not set a new one for the same number.
    const keep = pin === undefined && before?.phone_number_id === found.id;
    await db("wa_secrets?on_conflict=business_id", { method: "POST", prefer: "resolution=merge-duplicates", body: { business_id: business, token: await seal(token, business), ...(keep ? {} : { pin: pin ? await seal(pin, business) : null }) } });
  } catch (error) {
    await db(`connections?business_id=eq.${business}`, { method: "DELETE" }); // never leave a connection that can't send
    throw error;
  }
  if (before && before.waba_id !== waba) await db(`templates?business_id=eq.${business}`, { method: "DELETE" }); // approvals belong to the old account
  return { number: found.display_phone_number ?? "", name: found.verified_name ?? "" };
}

async function opened(business: string): Promise<{ connection: Connection; token: string }> {
  const [connection] = await db<Connection[]>(`connections?business_id=eq.${business}`);
  const [kept] = await db<{ token: string }[]>(`wa_secrets?select=token&business_id=eq.${business}`);
  if (!connection || !kept) throw new Told("Please connect WhatsApp first");
  try { return { connection, token: await unseal(kept.token, business) }; } catch { throw new Told("The saved WhatsApp connection can't be opened. Please connect again."); }
}

/** The owner has put something right, such as the payment method. If WhatsApp answers for this number, sending may start again. */
async function retry(business: string) {
  const { connection, token } = await opened(business);
  const answer = await call(`${connection.phone_number_id}?fields=id,display_phone_number,verified_name,quality_rating`, token);
  if (!answer.ok) throw new Told(why(answer, "WhatsApp still does not let us use this number. Please connect again."));
  const { display_phone_number: number, verified_name: name, quality_rating: quality } = answer.data as Phone;
  await db(`connections?business_id=eq.${business}`, { method: "PATCH", body: { problem: null, ...(number ? { number } : {}), ...(name ? { name } : {}), ...(quality ? { quality } : {}) } });
}

type Known = { name: string; status: string; category: string; rejected_reason?: string };
/** Every template already in the account, by name and language. */
async function known(business: string, waba: string, token: string): Promise<Map<string, Known>> {
  const out = new Map<string, Known>();
  for (let page = 0, after = ""; page < 30; page++) {
    const answer = await call(`${waba}/message_templates?fields=name,language,status,category,rejected_reason&limit=200${after && `&after=${encodeURIComponent(after)}`}`, token);
    if (!answer.ok) {
      if (answer.code === 190) await db(`connections?business_id=eq.${business}`, { method: "PATCH", body: { problem: "WhatsApp no longer accepts this connection. Please connect again." } });
      throw new Told(why(answer, "WhatsApp did not show us your messages. Please try again."));
    }
    for (const t of answer.data.data ?? []) out.set(`${t.name}|${t.language}`, t);
    after = answer.data.paging?.next ? answer.data.paging?.cursors?.after ?? "" : "";
    if (!after) break;
  }
  return out;
}

async function templates(business: string) {
  const { connection, token } = await opened(business);
  const [shop] = await db<{ name: string; lang: string }[]>(`businesses?id=eq.${business}`);
  const rules = await db<Rule[]>(`rules?business_id=eq.${business}&enabled=is.true&order=id`);
  const types = await db<{ id: string; label: string }[]>(`date_types?business_id=eq.${business}`);
  const spoken = await Promise.all(["en", "hi", "mr"].map(async (lang) => lang === shop.lang || (await db<unknown[]>(`customers?select=id&business_id=eq.${business}&lang=eq.${lang}&limit=1`)).length ? lang : ""));

  const problems: { rule_id: string; lang: string; problem: string }[] = [];
  const wanted = new Map<string, { rule: Rule; lang: string; made: ReturnType<typeof toTemplate> }>();
  for (const rule of rules) for (const lang of spoken.filter(Boolean)) {
    const made = toTemplate(rule, lang, shop, types.find((t) => t.id === rule.type_id)?.label);
    if (made.language !== lang && spoken.includes(made.language)) continue; // no wording in this language yet, so the English one is used and checked already
    if (made.problems.length) problems.push(...made.problems.map((problem: string) => ({ rule_id: rule.id, lang: made.language, problem })));
    else if (!wanted.has(made.name)) wanted.set(made.name, { rule, lang: made.language, made });
  }

  const have = await known(business, connection.waba_id, token), rows: Record<string, unknown>[] = [];
  const before = await db<{ name: string; status: string; reason: string | null }[]>(`templates?select=name,status,reason&business_id=eq.${business}`);
  const work = [...wanted.values()];
  let wait = "";
  const one = async ({ rule, lang, made }: typeof work[number]) => {
    let now: Known | undefined = have.get(`${made.name}|${made.language}`);
    if (!now) {
      if (wait) return void problems.push({ rule_id: rule.id, lang, problem: wait });
      const answer = await call(`${connection.waba_id}/message_templates`, token, { name: made.name, language: made.language, category: made.category, parameter_format: "NAMED", components: made.components });
      if (!answer.ok) {
        const problem = why(answer, `WhatsApp did not accept this wording. ${String(answer.data.error?.error_user_msg ?? answer.message).slice(0, 200)}`.trim());
        if (/slow down/.test(problem)) wait = problem;
        return void problems.push({ rule_id: rule.id, lang, problem });
      }
      now = { name: made.name, status: answer.data.status ?? "PENDING", category: answer.data.category ?? made.category };
    }
    // WhatsApp's event may have brought more advice than this list does, so that stays while nothing changed.
    const old = before.find((t) => t.name === made.name && t.status === now!.status);
    const reason = remark(now.status, now.rejected_reason) ?? (now.category === "MARKETING" && made.category !== "MARKETING" ? DEARER : null);
    rows.push({ business_id: business, name: made.name, rule_id: rule.id, lang, status: now.status, category: now.category, reason: (reason && reason !== DEARER && old?.reason) || reason, updated_at: new Date().toISOString() });
  };
  for (let i = 0; i < work.length; i += 5) await Promise.all(work.slice(i, i + 5).map(one));

  if (rows.length) await db("templates?on_conflict=business_id,name", { method: "POST", prefer: "resolution=merge-duplicates", body: rows });
  // Old wording leaves our list. It stays in WhatsApp, which would otherwise block the same wording for a month.
  await db(`templates?business_id=eq.${business}&name=not.in.(${[...wanted.keys(), "-"].join(",")})`, { method: "DELETE" });
  return { templates: await db(`templates?business_id=eq.${business}&order=name`), problems };
}

async function unlink(business: string) {
  // First stop everything here, so nothing can be sent even if WhatsApp doesn't answer.
  await db(`businesses?id=eq.${business}`, { method: "PATCH", body: { send_mode: "tap" } });
  await db(`messages?business_id=eq.${business}&status=eq.queued`, { method: "PATCH", body: { status: "cancelled" } });
  const [connection] = await db<Connection[]>(`connections?business_id=eq.${business}`);
  if (connection) await leave(business, connection.waba_id);
  await db(`wa_secrets?business_id=eq.${business}`, { method: "DELETE" });
  await db(`templates?business_id=eq.${business}`, { method: "DELETE" });
  await db(`connections?business_id=eq.${business}`, { method: "DELETE" });
}

Deno.serve(forOwner(async (ask) => {
  if (ask.action === "link") {
    const code = secret(ask.code, "The sign-up code"), waba = id(ask.waba_id, "The WhatsApp account ID");
    const phone = ask.phone_number_id === undefined || ask.phone_number_id === "" ? undefined : id(ask.phone_number_id, "The phone number ID");
    return await save(ask.business_id, await exchange(code), waba, phone, ask.shared === true);
  }
  if (ask.action === "token") {
    const token = secret(ask.token, "The token"), waba = id(ask.waba_id, "The WhatsApp account ID"), phone = id(ask.phone_number_id, "The phone number ID");
    return await save(ask.business_id, await inspect(token), waba, phone, false);
  }
  if (ask.action === "templates") return await templates(ask.business_id);
  if (ask.action === "retry") return await retry(ask.business_id);
  if (ask.action === "unlink") return await unlink(ask.business_id);
  throw new Told("Unknown action");
}));
