// Automatic sending and WhatsApp's webhook, against the real local functions and database with a stand-in for WhatsApp.
// Needs the local Supabase stack. Makes its own people and businesses, and removes only those. Run: node --test tests/sending.test.mjs
import { local } from "./local.mjs";
import test, { after, before, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID as uuid, webcrypto } from "node:crypto";
import { mockGraph } from "./mock-graph.mjs";
import { build } from "../supabase/functions/_shared/presets.js";
import { toTemplate } from "../supabase/functions/_shared/template.js";

const API = process.env.API_URL ?? "http://127.0.0.1:54321", PUBLIC = local.PUBLISHABLE_KEY, SECRET = local.SECRET_KEY;
// These four match supabase/functions/.env, which is only for tests.
const CRON = "test-cron-secret", APP_SECRET = "test-app-secret", VERIFY = "test-verify-token", TOKEN_KEY = Buffer.alloc(32, "k");

let wa, owner, me;
const shops = [];
const ask = async (path, { method = "GET", body, as } = {}) => {
  const response = await fetch(API + path, { method, headers: { apikey: as ? PUBLIC : SECRET, ...(as ? { Authorization: `Bearer ${as}` } : {}), "Content-Type": "application/json", Prefer: "return=representation" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await response.text();
  assert.ok(response.ok, `${method} ${path}: ${response.status} ${text}`);
  return text ? JSON.parse(text) : undefined;
};
const table = (path, method, body) => ask(`/rest/v1/${path}`, { method, body });
const india = (plus = 0) => new Date(Date.now() + 5.5 * 36e5 + plus * 864e5).toISOString().slice(0, 10);
const digits = (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)).join("");
const seal = async (text, business) => {
  const key = await webcrypto.subtle.importKey("raw", TOKEN_KEY, "AES-GCM", false, ["encrypt"]), iv = webcrypto.getRandomValues(new Uint8Array(12));
  const out = await webcrypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: Buffer.from(business) }, key, Buffer.from(text));
  return `${Buffer.from(iv).toString("base64")}.${Buffer.from(out).toString("base64")}`;
};

/** A connected coaching class with approved wording. Each customer owes one installment that is due in three days, so one reminder is due today. */
async function shop({ customers = 1, lang = "en", cap = 200, preset = "coaching" } = {}) {
  const made = build(preset), name = "Test shop";
  const id = await ask("/rest/v1/rpc/create_business", { method: "POST", as: owner, body: { p: { name, preset, person_label: "Student", plan_label: "Batch", pay: "UPI: test@bank", lang: "en", ...made } } });
  shops.push(id);
  const s = { id, token: `EAA${uuid()}`, waba: digits(15), number: digits(15), ...made };
  await wa.account({ token: s.token, waba_id: s.waba, phone_number_id: s.number });
  await table(`businesses?id=eq.${id}`, "PATCH", { send_mode: "auto", send_hour: 10, daily_cap: cap });
  await table(`subscriptions?business_id=eq.${id}`, "PATCH", { paid_until: india(14) }); // only a person's first business starts with free days
  await table("connections", "POST", { business_id: id, phone_number_id: s.number, waba_id: s.waba });
  await table("wa_secrets", "POST", { business_id: id, token: await seal(s.token, id) });
  s.templates = made.rules.flatMap((rule) => ["en", "hi", "mr"].map((l) => ({ rule, made: toTemplate(rule, l, { name, pay: "UPI: test@bank" }, made.types.find((t) => t.id === rule.type_id)?.label) })));
  await table("templates", "POST", s.templates.map(({ rule, made: t }) => ({ business_id: id, name: t.name, rule_id: rule.id, lang: t.language, status: "APPROVED", category: t.category })));
  await wa.templates(s.token, s.templates.map(({ made: t }) => ({ name: t.name, language: t.language, category: t.category, components: t.components })));
  s.customers = Array.from({ length: customers }, (_, i) => ({ id: uuid(), business_id: id, name: `Customer ${i + 1}`, phone: "919" + digits(9), lang, ok_service: india(-9), ok_offers: india(-9) }));
  s.plans = s.customers.map((c) => ({ id: uuid(), business_id: id, customer_id: c.id, title: "Class 10", person: "Aarav" }));
  await table("customers", "POST", s.customers);
  await table("plans", "POST", s.plans);
  await table("installments", "POST", s.plans.map((p) => ({ id: uuid(), business_id: id, plan_id: p.id, due: india(3), amount: 5000 })));
  return s;
}
/** The timer goes off, at a chosen time today in India. */
const timer = async (time = "11:00", secret = CRON) => {
  const response = await fetch(`${API}/functions/v1/reminders`, { method: "POST", headers: { "x-cron-secret": secret, "x-test-now": `${india()}T${time}:00+05:30` } });
  return { status: response.status, data: response.ok ? await response.json() : await response.text() };
};
const messages = (s) => table(`messages?business_id=eq.${s.id}&order=created_at,id`);
const asked = (s) => wa.requests(s.token, "messages");
const retryNow = (s) => table(`messages?business_id=eq.${s.id}&status=eq.queued`, "PATCH", { next_try: new Date(Date.now() - 1000).toISOString() });
const customer = async (s, i = 0) => (await table(`customers?id=eq.${s.customers[i].id}`))[0];
const connection = async (s) => (await table(`connections?business_id=eq.${s.id}`))[0];
const replies = (s) => table(`replies?business_id=eq.${s.id}&order=at`);

const webhook = async (event, { signature, raw = JSON.stringify(event) } = {}) => {
  const headers = { "Content-Type": "application/json" }, sign = signature ?? `sha256=${createHmac("sha256", APP_SECRET).update(raw).digest("hex")}`;
  if (sign) headers["x-hub-signature-256"] = sign;
  const response = await fetch(`${API}/functions/v1/whatsapp`, { method: "POST", headers, body: raw });
  return { status: response.status, text: await response.text() };
};
const event = (s, field, value) => ({ object: "whatsapp_business_account", entry: [{ id: s.waba, time: now(), changes: [{ field, value: { messaging_product: "whatsapp", metadata: { display_phone_number: "919000000000", phone_number_id: s.number }, ...value } }] }] });
const now = (plus = 0) => Math.floor(Date.now() / 1000) + plus;
const status = (s, id, status, more = {}) => webhook(event(s, "messages", { statuses: [{ id, status, timestamp: String(now()), recipient_id: s.customers[0].phone, ...more }] }));
const says = (s, body, { i = 0, id = `wamid.in${uuid()}`, at = now(), ...more } = {}) =>
  webhook(event(s, "messages", { messages: [{ from: s.customers[i].phone, from_user_id: `IN.${s.customers[i].phone}`, id, timestamp: String(at), type: "text", text: { body }, ...more }] }));

before(async () => {
  wa = await mockGraph();
  const email = `sending.${uuid()}@example.com`, password = uuid();
  me = (await ask("/auth/v1/admin/users", { method: "POST", body: { email, password, email_confirm: true } })).id;
  owner = (await ask("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } })).access_token;
});
after(() => ask(`/auth/v1/admin/users/${me}`, { method: "DELETE" }));
// One login may own three businesses, and no test should send for another one's shop.
afterEach(async () => { if (shops.length) await table(`businesses?id=in.(${shops.splice(0).join()})`, "DELETE"); });

test("a reminder goes from due to read, once, in the customer's language", async () => {
  const s = await shop({ lang: "mr" });
  assert.equal((await timer()).data.sent, 1);
  const [request, ...others] = await asked(s), [m] = await messages(s);
  assert.equal(others.length, 0);
  assert.equal(request.node, s.number);
  assert.equal(request.body.to, s.customers[0].phone);
  assert.equal(request.body.template.language.code, "mr");
  assert.equal(request.body.template.components[0].parameters.find((p) => p.parameter_name === "amount").text, "₹5,000");
  assert.deepEqual([m.status, m.via, m.attempts, m.day], ["sent", "auto", 1, india()]);
  assert.match(m.body, /₹5,000[\s\S]*UPI: test@bank/);
  assert.doesNotMatch(m.body, /[{}]/);
  assert.equal(request.body.biz_opaque_callback_data, m.id);
  assert.ok((await customer(s)).wa_user);

  assert.equal((await timer("11:15")).data.sent, 0);
  assert.equal((await asked(s)).length, 1);

  assert.equal((await status(s, m.wa_id, "delivered")).status, 200);
  assert.equal((await messages(s))[0].status, "delivered");
  await status(s, m.wa_id, "read");
  assert.equal((await status(s, m.wa_id, "sent")).status, 200);      // late
  assert.equal((await status(s, m.wa_id, "delivered")).status, 200); // repeated
  assert.equal((await messages(s))[0].status, "read");
});

test("two runs at the same moment send each message once", async () => {
  const s = await shop({ customers: 30 });
  const runs = await Promise.all([timer(), timer(), timer()]);
  assert.ok(runs.every((r) => r.status === 200));
  await timer(); // whatever was left
  const to = (await asked(s)).map((r) => r.body.to);
  assert.equal(to.length, 30);
  assert.equal(new Set(to).size, 30);
  assert.ok((await messages(s)).every((m) => m.status === "sent"));
});

test("a payment or a STOP while a message waits withdraws it, and it returns if it is due again", async () => {
  const s = await shop({ customers: 2 });
  await wa.fail(s.token, { on: "messages", code: 131056, times: 2 });
  await timer();
  assert.deepEqual((await messages(s)).map((m) => m.status), ["queued", "queued"]);
  const payment = uuid();
  await table("payments", "POST", { id: payment, business_id: s.id, plan_id: s.plans[0].id, amount: 5000, date: india(-5) });
  await says(s, "STOP", { i: 1 });
  await retryNow(s);
  await timer();
  assert.deepEqual((await messages(s)).map((m) => m.status), ["cancelled", "cancelled"]);
  assert.equal((await asked(s)).length, 2);

  await table(`payments?id=eq.${payment}`, "DELETE"); // it was recorded by mistake
  await timer();
  const all = await messages(s);
  assert.equal(all.find((m) => m.customer_id === s.customers[0].id).status, "sent");
  assert.equal(all.find((m) => m.customer_id === s.customers[1].id).status, "cancelled");
  assert.equal((await asked(s)).length, 3);
});

test("a payment made during a run still stops the messages that have not gone out", async () => {
  const s = await shop({ customers: 12 });
  await wa.fail(s.token, { on: "messages", delay: 400, code: 0, times: 0 });
  const run = timer();
  for (let i = 0; i < 60 && !(await asked(s)).length; i++) await new Promise((done) => setTimeout(done, 25));
  await table("payments", "POST", s.plans.map((p) => ({ id: uuid(), business_id: s.id, plan_id: p.id, amount: 5000, date: india(-5) })));
  await run;
  const all = await messages(s), count = (name) => all.filter((m) => m.status === name).length;
  assert.deepEqual([count("sent"), count("cancelled"), (await asked(s)).length], [8, 4, 8]); // 8 were already on their way
});

test("when WhatsApp is busy it tries again with growing gaps, four times at most", async () => {
  const s = await shop();
  await wa.fail(s.token, { on: "messages", code: 130429, status: 429, times: 0 });
  const gaps = [];
  for (let i = 0; i < 3; i++) {
    await timer();
    const [m] = await messages(s);
    assert.deepEqual([m.status, m.attempts], ["queued", i + 1]);
    gaps.push(Math.round((new Date(m.next_try) - Date.now()) / 60000));
    await timer(); // too early, so nothing happens
    assert.equal((await asked(s)).length, i + 1);
    await retryNow(s);
  }
  assert.deepEqual(gaps, [10, 40, 120]);
  await timer();
  await timer();
  const [m] = await messages(s);
  assert.deepEqual([m.status, (await asked(s)).length], ["failed", 4]);
  assert.match(m.error, /busy/);
});

test("without an answer it never sends again, and the delivery report settles it", async () => {
  const s = await shop();
  await wa.fail(s.token, { on: "messages", drop: "after" });
  await timer();
  let [m] = await messages(s);
  assert.deepEqual([m.status, m.wa_id], ["unsure", null]);
  await retryNow(s);
  await timer();
  assert.equal((await asked(s)).length, 1);
  assert.equal((await status(s, "wamid.lost" + m.id, "delivered", { biz_opaque_callback_data: m.id })).status, 200);
  [m] = await messages(s);
  assert.deepEqual([m.status, m.wa_id, m.error], ["delivered", "wamid.lost" + m.id, null]);
});

test("an error page from something in between counts as no answer", async () => {
  const s = await shop();
  await wa.fail(s.token, { on: "messages", bare: true, status: 504 });
  await timer();
  await timer();
  assert.equal((await messages(s))[0].status, "unsure");
  assert.equal((await asked(s)).length, 1);
});

test("a run finishes even if the timer stops waiting for it", async () => {
  const s = await shop({ customers: 6 });
  await wa.fail(s.token, { on: "messages", delay: 700, code: 0, times: 0 });
  await assert.rejects(fetch(`${API}/functions/v1/reminders`, { method: "POST", headers: { "x-cron-secret": CRON, "x-test-now": `${india()}T11:00:00+05:30` }, signal: AbortSignal.timeout(400) }));
  await new Promise((done) => setTimeout(done, 3000));
  assert.deepEqual((await messages(s)).map((m) => m.status), Array(6).fill("sent"));
});

test("a dead line leaves most of the queue for the next run", async () => {
  const s = await shop({ customers: 20 });
  await wa.fail(s.token, { on: "messages", drop: "before", times: 0 });
  await timer();
  const count = (list, name) => list.filter((m) => m.status === name).length, all = await messages(s);
  assert.ok(count(all, "unsure") <= 4, `${count(all, "unsure")} unsure`);
  assert.equal(count(all, "sending"), 0);
  assert.equal(count(all, "queued") + count(all, "unsure"), 20);
  await wa.calm(s.token);
  await timer();
  assert.equal(count(await messages(s), "sent"), count(all, "queued"));
});

test("one business with a dead connection or no payment method never holds up another", async () => {
  const [a, b, c] = [await shop(), await shop(), await shop()];
  await wa.fail(a.token, { on: "messages", code: 190, status: 401, times: 0 });
  await wa.fail(b.token, { on: "messages", code: 131042, times: 0 });
  await timer();
  assert.match((await connection(a)).problem, /Connect WhatsApp again/);
  assert.match((await connection(b)).problem, /payment method/);
  assert.equal((await connection(c)).problem, null);
  assert.equal((await messages(c))[0].status, "sent");
  assert.deepEqual((await messages(a)).map((m) => [m.status, m.attempts]), [["queued", 0]]);
  await timer();
  assert.equal((await asked(a)).length, 1); // stopped until the owner fixes it
  await wa.calm(b.token);
  await table(`connections?business_id=eq.${b.id}`, "PATCH", { problem: null });
  await timer();
  assert.equal((await messages(b))[0].status, "sent"); // and then it goes on by itself
});

test("a saved connection that can't be opened stops only that business", async () => {
  const [a, b] = [await shop(), await shop()];
  await table(`wa_secrets?business_id=eq.${a.id}`, "PATCH", { token: await seal(b.token, b.id) }); // a copied row is useless
  await timer();
  assert.match((await connection(a)).problem, /Connect WhatsApp again/);
  assert.equal((await asked(a)).length, 0);
  assert.equal((await asked(b)).length, 1);
});

test("the daily limit holds across runs", async () => {
  const s = await shop({ customers: 11, cap: 9 });
  await Promise.all([timer(), timer()]);
  await timer();
  await timer("19:45");
  assert.equal((await asked(s)).length, 9);
});

test("nothing goes out before the chosen hour or from 8 in the evening", async () => {
  const s = await shop();
  for (const time of ["00:05", "08:30", "09:59", "20:00", "23:30"]) assert.equal((await timer(time)).data.sent, 0, time);
  assert.equal((await messages(s)).length, 0);
  await timer("19:59");
  assert.equal((await asked(s)).length, 1);
});

test("nothing goes out without permission, approval, a paid subscription or automatic mode", async () => {
  const s = await shop({ customers: 2 }), quiet = async (why) => { await timer(); assert.equal((await asked(s)).length, 0, why); };
  await table(`customers?id=eq.${s.customers[1].id}`, "PATCH", { stopped: india() });
  await table(`customers?id=eq.${s.customers[0].id}`, "PATCH", { ok_service: null });
  await quiet("no permission");
  await table(`customers?id=eq.${s.customers[0].id}`, "PATCH", { ok_service: india() });
  await table(`templates?business_id=eq.${s.id}`, "PATCH", { status: "PENDING" });
  await quiet("not approved");
  await table(`templates?business_id=eq.${s.id}`, "PATCH", { status: "APPROVED" });
  await table(`subscriptions?business_id=eq.${s.id}`, "PATCH", { paid_until: india(-1) });
  await quiet("not paid");
  await table(`subscriptions?business_id=eq.${s.id}`, "PATCH", { paid_until: india() });
  await table(`businesses?id=eq.${s.id}`, "PATCH", { send_mode: "tap" });
  await quiet("by hand");
  await table(`businesses?id=eq.${s.id}`, "PATCH", { send_mode: "auto" });
  await timer();
  assert.equal((await asked(s)).length, 1);
});

test("a message already sent by hand is left alone", async () => {
  const s = await shop(), rule = s.rules.find((r) => r.money === "installment" && r.days === -3);
  const [{ id: row }] = await table(`installments?plan_id=eq.${s.plans[0].id}`);
  await table("messages", "POST", { business_id: s.id, key: `${rule.id}|${row}|${india(3)}`, rule_id: rule.id, customer_id: s.customers[0].id, group_id: s.plans[0].id, day: india(), status: "opened", via: "tap", body: "By hand" });
  await timer();
  assert.equal((await asked(s)).length, 0);
});

test("a refusal is explained in plain words and not repeated", async () => {
  const s = await shop({ customers: 2 });
  await wa.fail(s.token, { on: "messages", code: 131026, to: s.customers[0].phone, times: 0 });
  await wa.fail(s.token, { on: "messages", code: 132015, to: s.customers[1].phone, times: 0 });
  await timer();
  await timer();
  const all = await messages(s), of = (i) => all.find((m) => m.customer_id === s.customers[i].id);
  assert.equal((await asked(s)).length, 2);
  assert.deepEqual([of(0).status, of(1).status], ["failed", "failed"]);
  assert.match(of(0).error, /may not be on WhatsApp/);
  assert.match(of(1).error, /paused this wording/);
  assert.equal((await table(`templates?business_id=eq.${s.id}&status=eq.PAUSED`)).length, 1);
});

test("the timer and the webhook refuse strangers", async () => {
  const s = await shop();
  assert.equal((await timer("11:00", "wrong")).status, 401);
  assert.equal((await fetch(`${API}/functions/v1/reminders`, { method: "POST" })).status, 401);
  assert.equal((await fetch(`${API}/functions/v1/reminders`, { headers: { "x-cron-secret": CRON } })).status, 405);
  assert.equal((await asked(s)).length, 0);

  const stop = event(s, "messages", { messages: [{ from: s.customers[0].phone, id: `wamid.${uuid()}`, timestamp: String(now()), type: "text", text: { body: "STOP" } }] });
  const raw = JSON.stringify(stop), right = createHmac("sha256", APP_SECRET).update(raw).digest("hex");
  for (const signature of ["sha256=" + "0".repeat(64), "sha256=" + createHmac("sha256", "guess").update(raw).digest("hex"), right, "sha256=", " "]) assert.equal((await webhook(stop, { signature })).status, 401, signature);
  assert.equal((await fetch(`${API}/functions/v1/whatsapp`, { method: "POST", body: raw })).status, 401);
  assert.equal((await webhook(null, { raw: raw + " ", signature: "sha256=" + right })).status, 401); // one changed byte
  assert.equal((await customer(s)).stopped, null);
  assert.equal((await webhook(null, { raw: "x".repeat(3_100_000) })).status, 413);

  const hello = (query) => fetch(`${API}/functions/v1/whatsapp?${new URLSearchParams(query)}`);
  const good = await hello({ "hub.mode": "subscribe", "hub.verify_token": VERIFY, "hub.challenge": "12345" });
  assert.deepEqual([good.status, await good.text()], [200, "12345"]);
  assert.equal((await hello({ "hub.mode": "subscribe", "hub.verify_token": "guess", "hub.challenge": "12345" })).status, 403);
  assert.equal((await hello({ "hub.mode": "subscribe", "hub.verify_token": VERIFY, "hub.challenge": "<script>" })).status, 403);
});

test("STOP works in three languages as the whole message, and START undoes it", async () => {
  const s = await shop();
  for (const word of ["STOP", "Stop.", " stop 🙏 ", "Unsubscribe", "बंद करो", "मैसेज मत भेजो।", "बंद करा", "मेसेज पाठवू नका"]) {
    await says(s, word);
    assert.equal((await customer(s)).stopped, india(), word);
    assert.match((await customer(s)).stop_note, /on WhatsApp/);
    await says(s, "START");
    assert.equal((await customer(s)).stopped, null, word);
    await table(`replies?business_id=eq.${s.id}`, "DELETE"); // all of this happens in one second here
  }
  for (const text of ["Please don't stop the classes", "बंद है क्या दुकान?", "नको", "1 kg chocolate"]) {
    await says(s, text);
    assert.equal((await customer(s)).stopped, null, text);
  }
  assert.equal((await replies(s)).length, 4);
});

test("repeated and late messages change nothing", async () => {
  const s = await shop(), id = `wamid.stop${uuid()}`, at = now(-100);
  await says(s, "STOP", { id, at });
  await says(s, "START", { at: at + 50 });
  await says(s, "STOP", { id, at });                    // WhatsApp repeats the first one
  await says(s, "STOP", { at: at - 50 });               // and brings an even older one
  assert.equal((await customer(s)).stopped, null);
  assert.equal((await replies(s)).length, 3);
});

test("odd characters, odd times and odd events don't lose a STOP", async () => {
  const s = await shop({ customers: 3 });
  assert.equal((await says(s, "STOP x".slice(0, 5) + "🙏".repeat(1200))).status, 200); // cut in the middle of an emoji, a database refuses it
  assert.equal((await customer(s)).stopped, india());
  assert.equal((await says(s, "stop \u0000\ud83d", { i: 1, at: "soon" })).status, 200);
  assert.equal((await customer(s, 1)).stopped, india());
  const stop = event(s, "messages", { statuses: [null, 5, { id: 7, status: "sent" }, { status: "read" }], messages: [{ type: "text" }, { from: {}, id: "x", type: "unknown" }, { from: s.customers[2].phone, id: `wamid.${uuid()}`, timestamp: String(now()), type: "button", button: { text: "बंद करो" } }] });
  stop.entry.unshift(null, {}, { changes: [null, { field: "messages" }, { field: "messages", value: {} }, { field: "new_thing", value: { a: 1 } }] });
  assert.equal((await webhook(stop)).status, 200);
  assert.equal((await customer(s, 2)).stopped, india());
});

test("someone who hides their number is still recognised, and strangers are not kept", async () => {
  const s = await shop({ customers: 2 });
  await table(`customers?id=eq.${s.customers[1].id}`, "PATCH", { wa_user: "IN.hidden123" });
  const hidden = { id: `wamid.${uuid()}`, timestamp: String(now()), type: "text", text: { body: "stop" }, from_user_id: "IN.hidden123" };
  await webhook(event(s, "messages", { contacts: [{ profile: { username: "@someone" }, user_id: "IN.hidden123" }], messages: [hidden] }));
  assert.equal((await customer(s, 1)).stopped, india());
  assert.equal((await customer(s, 0)).stopped, null);
  await webhook(event(s, "messages", { messages: [{ ...hidden, id: `wamid.${uuid()}`, from_user_id: "IN.unknown" }, { ...hidden, id: `wamid.${uuid()}`, from_user_id: undefined, from: "918888888888" }] }));
  assert.equal((await replies(s)).length, 1);
});

test("another business's number, message or account is never touched", async () => {
  const [a, b] = [await shop(), await shop()];
  await wa.fail(a.token, { on: "messages", drop: "after" });
  await timer();
  const [lost] = await messages(a), [sent] = await messages(b);
  // b's number reports about a's message, by our own id and by WhatsApp's
  await status(b, "wamid.other", "read", { biz_opaque_callback_data: lost.id });
  await status(a, sent.wa_id, "read");
  assert.equal((await messages(a))[0].status, "unsure");
  assert.equal((await messages(b))[0].status, "sent");
  // a's customer writes to b, and to a number nobody here owns
  await webhook(event(b, "messages", { messages: [{ from: a.customers[0].phone, id: `wamid.${uuid()}`, timestamp: String(now()), type: "text", text: { body: "STOP" } }] }));
  await webhook(event({ ...a, number: "999" }, "messages", { messages: [{ from: a.customers[0].phone, id: `wamid.${uuid()}`, timestamp: String(now()), type: "text", text: { body: "STOP" } }] }));
  assert.equal((await customer(a)).stopped, null);
  await webhook(event({ ...b, waba: "999" }, "account_update", { event: "ACCOUNT_DELETED" }));
  await webhook(event(b, "account_update", { event: "PARTNER_REMOVED" }));
  assert.equal((await connection(a)).problem, null);
  assert.match((await connection(b)).problem, /disconnected/);
});

test("a report about an unknown message is asked for again while it is fresh", async () => {
  const s = await shop();
  assert.equal((await status(s, "wamid.unknown", "delivered")).status, 503);
  assert.equal((await status(s, "wamid.unknown", "delivered", { timestamp: String(now(-600)) })).status, 200);
});

test("refusals that arrive later are recorded, and switching off offers is respected", async () => {
  const s = await shop({ customers: 2 });
  await timer();
  const all = await messages(s), of = (i) => all.find((m) => m.customer_id === s.customers[i].id);
  await status(s, of(0).wa_id, "failed", { errors: [{ code: 131049, title: "x" }] });
  assert.match((await messages(s)).find((m) => m.id === of(0).id).error, /how many offers/);
  await status(s, of(1).wa_id, "failed", { errors: [{ code: 131050 }] });
  assert.equal((await customer(s, 1)).ok_offers, null);
  assert.ok((await customer(s, 1)).ok_service);

  const prefer = (value, timestamp) => webhook(event(s, "user_preferences", { user_preferences: [{ wa_id: s.customers[0].phone, category: "marketing_messages", value, timestamp }] }));
  await prefer("stop", now(-20 * 86400)); // before they gave permission again
  assert.ok((await customer(s)).ok_offers);
  await prefer("stop", now());
  assert.equal((await customer(s)).ok_offers, null);
});

test("news about wording and the account is recorded", async () => {
  const s = await shop(), t = s.templates[0].made.name, wording = async () => (await table(`templates?business_id=eq.${s.id}&name=eq.${t}`))[0];
  const news = (more) => webhook(event(s, "message_template_status_update", { message_template_name: t, message_template_language: "en", ...more }));
  await news({ event: "REJECTED", reason: "INCORRECT_CATEGORY" });
  assert.equal((await wording()).status, "REJECTED");
  assert.match((await wording()).reason, /as an offer/);
  await news({ event: "APPROVED", reason: "NONE" });
  assert.deepEqual([(await wording()).status, (await wording()).reason], ["APPROVED", null]);
  await news({ event: "SOMETHING_NEW" });
  assert.equal((await wording()).status, "APPROVED");
  await webhook(event(s, "template_category_update", { message_template_name: t, previous_category: "UTILITY", new_category: "MARKETING" }));
  assert.equal((await wording()).category, "MARKETING");
  await webhook(event(s, "account_update", { event: "DISABLED_UPDATE", ban_info: { waba_ban_state: "DISABLE" } }));
  assert.match((await connection(s)).problem, /switched off/);
  await webhook(event(s, "account_update", { event: "DISABLED_UPDATE", ban_info: { waba_ban_state: "REINSTATE" } }));
  assert.equal((await connection(s)).problem, null);
});
