// Sends what is due. A timer calls this every 15 minutes, and calling it twice is harmless.
//
// The promise is "never the same message twice", so when in doubt it does not send:
// - The database refuses a second message with the same key, and hands each waiting message to one run only.
// - Just before sending, the customer and their payments are read again, so a payment or a STOP a second ago still counts.
// - If WhatsApp gives no answer, the message may have gone out. It is marked "unsure" and left for a person to check.
import { add, due, todayIn } from "../_shared/engine.js";
import { render, toTemplate, values } from "../_shared/template.js";
import { clip, db, env, graph, pool, rows, rpc, same, trouble, unseal } from "../_shared/server.ts";

declare const EdgeRuntime: { waitUntil(work: Promise<unknown>): void };

const CLOSES = 20;          // nothing goes out from 8 in the evening
const RUN_FOR = 90_000;     // start nothing new after this many milliseconds, so the platform never cuts us off half way
const TOGETHER = 4;         // businesses at a time
const BATCH = 8;            // messages taken from the line at once, per business
const WIDTH = 4;            // and sent at the same time. Stays far under WhatsApp's 20 a second
const TRIES = 4;
const WAIT = [0, 10, 40, 120]; // minutes to wait after the first, second and third try

type Business = { id: string; name: string; pay: string; daily_cap: number; connections: { phone_number_id: string } };
type Rule = { id: string; type_id: string | null; kind: "service" | "offers" };
type Customer = { id: string; phone: string; lang: string; wa_user: string | null };
type Message = { id: string; key: string; customer_id: string; day: string; status: string; via: string; attempts: number };
type Due = { key: string; rule_id: string; customer_id: string; group_id: string; days: number; blocked: string; vars: Record<string, string> };
type Data = { business: Business; types: { id: string; label: string }[]; rules: Rule[]; customers: Customer[]; plans: unknown[]; dates: unknown[]; messages: Message[] };
type Ready = Due & { to: string; user: string | null; name: string; lang: string; parameters: unknown[]; body: string };

/** The time in India. Tests may set the clock, but only on a local stack: a real project's address always starts with https. */
function clock(request: Request): Date {
  const pretend = request.headers.get("x-test-now");
  return pretend && env("SUPABASE_URL").startsWith("http://") ? new Date(pretend) : new Date();
}
/** How many hours of the day have passed in India, such as 19.5. India has no summer time. */
const hourInIndia = (now: Date) => (now.getTime() / 3_600_000 + 5.5) % 24;

Deno.serve(async (request) => {
  try {
    if (request.method !== "POST") return new Response("Use POST", { status: 405 });
    if (!await same(request.headers.get("x-cron-secret") ?? "", env("CRON_SECRET"))) return new Response("Not allowed", { status: 401 });
    const now = clock(request), hour = hourInIndia(now), today: string = todayIn("Asia/Kolkata", now);
    const stopAt = Date.now() + Math.min(RUN_FOR, (CLOSES - hour) * 3_600_000);
    const total = { businesses: 0, queued: 0, sent: 0, failed: 0 };
    if (hour >= CLOSES) return Response.json(total);
    const open = await rows<Business>(
      `businesses?select=id,name,pay,daily_cap,connections!inner(phone_number_id),subscriptions!inner(paid_until)&send_mode=eq.auto&send_hour=lte.${Math.floor(hour)}&connections.problem=is.null&subscriptions.paid_until=gte.${today}`,
    );
    // Start somewhere else each time, so that if a run ever ends early it isn't always the same businesses that wait.
    open.unshift(...open.splice(Math.floor(Math.random() * open.length)));
    const work = pool(open, TOGETHER, async (business) => {
      if (Date.now() > stopAt) return; // the next run picks it up
      total.businesses++;
      try {
        await run(business, today, stopAt, total);
      } catch (error) {
        console.error(`Business ${business.id}:`, error); // one business must never hold up the rest
      }
    });
    EdgeRuntime.waitUntil(work); // the timer stops waiting after a minute, and the work must still be finished
    await work;
    return Response.json(total);
  } catch (error) {
    console.error(error);
    return new Response("Something went wrong", { status: 500 });
  }
});

async function load(business: Business, today: string): Promise<Data> {
  const mine = `business_id=eq.${business.id}`;
  const [types, rules, customers, plans, dates, messages] = await Promise.all([
    rows<Data["types"][number]>(`date_types?${mine}`), rows<Rule>(`rules?${mine}`), rows<Customer>(`customers?${mine}`),
    rows(`plans?select=*,rows:installments(*),payments(*)&${mine}`), rows(`dates?${mine}&closed=is.false`),
    rows<Message>(`messages?select=id,key,rule_id,customer_id,group_id,day,status,via,attempts&${mine}&day=gte.${add(today, -400)}`),
  ]);
  return { business, types, rules, customers, plans, dates, messages };
}
/** The same data with only a few customers, read again at the last moment. What was sent before does not change. */
async function again(data: Data, customers: string[]): Promise<Data> {
  const mine = `business_id=eq.${data.business.id}`, list = `(${customers.join()})`;
  const [people, plans, dates] = await Promise.all([
    db<Customer[]>(`customers?${mine}&id=in.${list}`), db<unknown[]>(`plans?select=*,rows:installments(*),payments(*)&${mine}&customer_id=in.${list}`),
    db<unknown[]>(`dates?${mine}&closed=is.false&customer_id=in.${list}`),
  ]);
  return { ...data, customers: people, plans, dates };
}

/** What is due and may go out by itself: allowed by the customer, and with wording WhatsApp has approved. */
function ready(data: Data, today: string, approved: Set<string>): Map<string, Ready> {
  const out = new Map<string, Ready>(), people = new Map(data.customers.map((c) => [c.id, c])), rules = new Map(data.rules.map((r) => [r.id, r]));
  for (const item of due(data, today) as Due[]) {
    if (item.blocked) continue;
    const rule = rules.get(item.rule_id)!, person = people.get(item.customer_id)!;
    const template = toTemplate(rule, person.lang, data.business, data.types.find((t) => t.id === rule.type_id)?.label);
    if (!approved.has(template.name)) continue;
    out.set(item.key, {
      ...item, to: person.phone, user: person.wa_user, name: template.name, lang: template.language,
      parameters: values(template, item.vars), body: clip(render(template, item.vars), 2000),
    });
  }
  return out;
}

async function run(business: Business, today: string, stopAt: number, total: { queued: number; sent: number; failed: number }): Promise<void> {
  const [data, templates, [secret]] = await Promise.all([
    load(business, today),
    rows<{ name: string }>(`templates?select=name&business_id=eq.${business.id}&status=eq.APPROVED`, "name"),
    db<{ token: string }[]>(`wa_secrets?select=token&business_id=eq.${business.id}`),
  ]);
  const problem = (text: string) => db(`connections?business_id=eq.${business.id}&problem=is.null`, { method: "PATCH", body: { problem: text } });
  let token: string;
  try { token = await unseal(secret.token, business.id); } catch { return void await problem("The saved WhatsApp connection can't be opened. Connect WhatsApp again."); }

  const approved = new Set(templates.map((t) => t.name)), wanted = ready(data, today, approved);
  const auto = data.messages.filter((m) => m.via === "auto"), some = (list: Message[]) => `messages?business_id=eq.${business.id}&id=in.(${list.map((m) => m.id).join()})`;

  // 1. Withdraw what is no longer due: they paid, sent STOP, or the date or wording changed.
  const waiting = auto.filter((m) => m.status === "queued" && wanted.has(m.key)), gone = auto.filter((m) => m.status === "queued" && !wanted.has(m.key));
  for (const part of chunks(gone)) await db(`${some(part)}&status=eq.queued`, { method: "PATCH", body: { status: "cancelled" } });

  // 2. Line up what is due now, up to the day's limit. Messages that only make sense today go first.
  const used = auto.filter((m) => m.status === "sending" || (m.day === today && ["sent", "delivered", "read", "failed", "unsure"].includes(m.status))).length;
  let room = business.daily_cap - used;
  const known = new Map(data.messages.map((m) => [m.key, m]));
  const fresh = [...wanted.values()].filter((m) => (known.get(m.key)?.status ?? "cancelled") === "cancelled")
    .sort((a, b) => Number(b.days === 0) - Number(a.days === 0)).slice(0, Math.max(0, room - waiting.length));
  const back = fresh.map((m) => known.get(m.key)).filter((m): m is Message => !!m && m.via === "auto"); // withdrawn earlier, due again now
  for (const part of chunks(back)) {
    const revived = await db<unknown[]>(`${some(part)}&status=eq.cancelled&select=id`, { method: "PATCH", prefer: "return=representation", body: { status: "queued", day: today, next_try: new Date().toISOString() } });
    total.queued += revived.length;
  }
  const line = fresh.filter((m) => !known.has(m.key)).map((m) => ({
    business_id: business.id, key: m.key, rule_id: m.rule_id, customer_id: m.customer_id, group_id: m.group_id, day: today, status: "queued", via: "auto", body: m.body,
  }));
  for (const part of chunks(line)) {
    const added = await db<unknown[]>("messages?on_conflict=business_id,key&select=id", { method: "POST", prefer: "resolution=ignore-duplicates,return=representation", body: part });
    total.queued += added.length;
  }

  // 3. Send, a few at a time.
  let halt = false;
  while (!halt && room > 0 && Date.now() < stopAt) {
    const batch = await rpc<Message[]>("claim_messages", { p_business: business.id, p_limit: Math.min(BATCH, room) });
    if (!batch.length) return;
    room -= batch.length;
    let now: Map<string, Ready>;
    try {
      now = ready(await again(data, [...new Set(batch.map((m) => m.customer_id))]), today, approved);
    } catch (error) {
      await pool(batch, WIDTH, (m) => settle(m, { status: "queued", attempts: m.attempts - 1 })); // nothing was sent, so put them back
      throw error;
    }
    await pool(batch, WIDTH, async (message) => {
      const item = now.get(message.key);
      if (halt) return settle(message, { status: "queued", attempts: message.attempts - 1 });
      if (!item) return settle(message, { status: "cancelled" });
      const result = await send(business.connections.phone_number_id, token, message.id, item);
      const more = { day: today, body: item.body };
      if (result.kind === "sent") {
        total.sent++;
        await settle(message, { status: "sent", wa_id: result.wa_id, error: null, ...more });
        // Remember WhatsApp's own id for this person, so a STOP still reaches us if they hide their number later.
        if (result.user && result.user !== item.user) await db(`customers?id=eq.${message.customer_id}`, { method: "PATCH", body: { wa_user: result.user } });
      } else if (result.kind === "unsure") {
        halt = true; // the line may be down. Better to leave the rest for the next run than to be unsure about all of them
        total.failed++;
        await settle(message, { status: "unsure", error: "WhatsApp did not answer, so this may or may not have been sent. Check the chat before sending again.", ...more });
      } else if (result.kind === "account") {
        halt = true;
        await settle(message, { status: "queued", attempts: message.attempts - 1 });
        await problem(result.text);
      } else if (result.kind === "busy" && message.attempts < TRIES) {
        halt ||= result.all === true;
        await settle(message, { status: "queued", next_try: new Date(Date.now() + WAIT[message.attempts] * 60_000).toISOString() });
      } else {
        total.failed++;
        await settle(message, { status: "failed", error: result.text, ...more });
        if (result.kind === "message" && result.template) {
          approved.delete(item.name);
          await db(`templates?business_id=eq.${business.id}&name=eq.${item.name}`, { method: "PATCH", body: { status: result.template, reason: result.text } });
        }
      }
    });
  }
}

/** Writes down what happened. A delivery report may have arrived first, and then it stays as it is. */
const settle = (message: Message, change: Record<string, unknown>) =>
  db(`messages?id=eq.${message.id}&status=eq.sending`, { method: "PATCH", body: change });

type Result = { kind: "sent"; wa_id: string; user?: string } | { kind: "unsure" } | ReturnType<typeof trouble>;
async function send(number: string, token: string, id: string, item: Ready): Promise<Result> {
  let answer;
  try {
    answer = await graph(`${number}/messages`, token, {
      messaging_product: "whatsapp", recipient_type: "individual", to: item.to, type: "template",
      template: { name: item.name, language: { code: item.lang }, components: item.parameters.length ? [{ type: "body", parameters: item.parameters }] : [] },
      biz_opaque_callback_data: id, // comes back in delivery reports, which settles most "unsure" messages by itself
    });
  } catch {
    return { kind: "unsure" };
  }
  const wa_id = answer.data.messages?.[0]?.id;
  if (answer.ok && typeof wa_id === "string") {
    const user = answer.data.contacts?.[0]?.user_id;
    return { kind: "sent", wa_id, user: typeof user === "string" ? user : undefined };
  }
  // Only a refusal from WhatsApp itself proves nothing went out. An error page from something in between does not.
  return answer.code ? trouble(answer.code, answer.data.error?.error_subcode) : { kind: "unsure" };
}

function* chunks<T>(list: T[], size = 100): Generator<T[]> {
  for (let i = 0; i < list.length; i += size) yield list.slice(i, i + size);
}
