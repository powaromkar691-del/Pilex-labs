// Connecting WhatsApp and paying for the subscription, against the real local functions with stand-ins for WhatsApp and Razorpay.
// Needs the local Supabase stack. Makes its own people and businesses, and removes only those.
import { local } from "./local.mjs";
import { readFileSync } from "node:fs";
import { build as bundle } from "esbuild";
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { mockGraph } from "./mock-graph.mjs";
import { mockRazorpay } from "./mock-razorpay.mjs";
import { build } from "../supabase/functions/_shared/presets.js";

const API = process.env.API_URL ?? "http://127.0.0.1:54321", PUBLIC = local.PUBLISHABLE_KEY, SECRET = local.SECRET_KEY;
const run = randomUUID().slice(0, 8), people = [], shops = [], seen = [], hidden = new Set();
let wa, pay;

const ask = async (path, { method = "GET", body, as, headers } = {}) => {
  const response = await fetch(API + path, { method, headers: { apikey: as ? PUBLIC : SECRET, ...(as ? { Authorization: `Bearer ${as}` } : {}), "Content-Type": "application/json", ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await response.text();
  if (as) seen.push(text);
  return { status: response.status, data: text ? JSON.parse(text) : undefined, headers: response.headers };
};
const table = async (path, options) => { const r = await ask(`/rest/v1/${path}`, options); assert.ok(r.status < 300, `${path}: ${r.status} ${JSON.stringify(r.data)}`); return r.data; };
const change = (path, body) => table(path, { method: "PATCH", body, headers: { Prefer: "return=representation" } });
const login = async (person) => (await ask("/auth/v1/token?grant_type=password", { method: "POST", body: { email: person.email, password: person.password } })).data.access_token;
const person = async (name) => {
  const p = { email: `${name}.${run}.${randomUUID().slice(0, 4)}@example.com`, password: randomUUID() };
  p.id = (await ask("/auth/v1/admin/users", { method: "POST", body: { ...p, email_confirm: true } })).data.id;
  people.push(p.id);
  return Object.assign(p, { token: await login(p) });
};
const shop = async (owner, preset = "coaching") => {
  const id = (await ask("/rest/v1/rpc/create_business", { method: "POST", as: owner.token, body: { p: { name: "Test shop", preset, person_label: "Student", plan_label: "Batch", pay: "", lang: "en", ...build(preset) } } })).data;
  assert.match(id, /^[0-9a-f-]{36}$/, JSON.stringify(id));
  shops.push(id);
  return id;
};
/** A new person with a new business. */
const fresh = async (name, preset) => { const who = await person(name); return [who, await shop(who, preset)]; };
const connect = (who, business_id, action, more) => ask("/functions/v1/connect", { method: "POST", as: who?.token ?? who, body: { business_id, action, ...more } });
const billing = (who, business_id, action, more) => ask("/functions/v1/billing", { method: "POST", as: who?.token ?? who, body: { business_id, action, ...more } });
const digits = (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)).join("");
/** A WhatsApp account that exists at the stand-in, with a token nobody may ever see. */
const account = async (more = {}) => {
  const a = { token: `EAAsecret${randomUUID().replaceAll("-", "")}`, waba_id: digits(15), phone_number_id: digits(15), ...more };
  hidden.add(a.token);
  await wa.account(a);
  return a;
};
const link = (who, business, a, more) => connect(who, business, "link", { code: `code-${a.token}`, waba_id: a.waba_id, phone_number_id: a.phone_number_id, shared: false, ...more });
const row = async (name, business, columns = "*") => (await table(`${name}?select=${columns}&business_id=eq.${business}`))[0];
/** The six digits an authenticator app would show. */
const totp = (secret) => {
  const bits = [...secret].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const time = Buffer.alloc(8);
  time.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const mac = createHmac("sha1", Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)))).update(time).digest();
  return String((mac.readUInt32BE(mac[19] & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
};
const india = (plus = 0, from = Date.now()) => new Date(from + 5.5 * 36e5 + plus * 864e5).toISOString().slice(0, 10);

let owner, staff, stranger, main;
before(async () => {
  [wa, pay] = await Promise.all([mockGraph(), mockRazorpay()]);
  [owner, staff, stranger] = await Promise.all(["owner", "staff", "stranger"].map(person));
  main = await shop(owner);
  await shop(stranger);
  await table("members", { method: "POST", body: { business_id: main, user_id: staff.id, role: "staff", email: staff.email } });
  await table("price_plans", { method: "POST", body: [
    { id: `m-${run}`, name: "Test monthly", price: 499, months: 1, razorpay_plan_id: `plan_m${run}` }, { id: `y-${run}`, name: "Test yearly", price: 4990, months: 12, razorpay_plan_id: `plan_y${run}` },
    { id: `closed-${run}`, name: "Closed", price: 1, months: 1, razorpay_plan_id: null }] });
});
after(async () => {
  await pay.close();
  const mine = `in.(${shops.join(",")})`;
  await change(`subscriptions?business_id=${mine}`, { live: false }); // a business whose card may still be charged can't be deleted
  await table(`businesses?id=${mine}`, { method: "DELETE" });
  await table(`price_plans?id=like.*-${run}`, { method: "DELETE" });
  await Promise.all(people.map((id) => ask(`/auth/v1/admin/users/${id}`, { method: "DELETE" })));
});

test("only the owner gets in", async () => {
  for (const call of [connect, billing]) {
    const action = call === connect ? "unlink" : "cancel";
    assert.equal((await call(null, main, action)).status, 401);
    assert.equal((await call("eyJhbGciOiJub25lIn0.eyJzdWIiOiIxIn0.", main, action)).status, 401);
    assert.equal((await call(staff, main, action)).status, 403);
    assert.equal((await call(stranger, main, action)).status, 403);
    assert.equal((await call(owner, "not-a-business", action)).status, 400);
    assert.equal((await call(owner, `${main}&role=eq.owner`, action)).status, 400);
    assert.equal((await call(owner, main, "something")).status, 400);
  }
});

test("with two-step login on, a password alone is refused", async () => {
  const [careful, business] = await fresh("careful");
  const factor = (await ask("/auth/v1/factors", { method: "POST", as: careful.token, body: { factor_type: "totp", friendly_name: "phone" } })).data;
  const challenge = async (token) => {
    const { id } = (await ask(`/auth/v1/factors/${factor.id}/challenge`, { method: "POST", as: token, body: {} })).data;
    return (await ask(`/auth/v1/factors/${factor.id}/verify`, { method: "POST", as: token, body: { challenge_id: id, code: totp(factor.totp.secret) } })).data.access_token;
  };
  const full = await challenge(careful.token), password = await login(careful);
  assert.ok(full && password);
  for (const [call, action] of [[connect, "unlink"], [billing, "cancel"]]) {
    assert.equal((await call(password, business, action)).status, 403);
    assert.notEqual((await call(full, business, action)).status, 403);
  }
});

test("a new number is checked, registered with a secret PIN and stored encrypted", async () => {
  const a = await account({ number: "+91 98765 00000", name: "Bright Classes" });
  const answer = await link(owner, main, a);
  assert.deepEqual([answer.status, answer.data], [200, { number: "+91 98765 00000", name: "Bright Classes" }]);
  const saved = await row("connections", main);
  assert.equal(saved.phone_number_id, a.phone_number_id);
  assert.equal(saved.shared, false);
  const [{ body }] = await wa.requests(a.token, "register");
  assert.match(body.pin, /^\d{6}$/);
  assert.equal((await wa.requests(a.token, "subscribed_apps")).length, 1);
  const [asked] = await wa.requests(a.token, "oauth");
  assert.equal(asked.query.client_secret, "test-app-secret");
  const kept = await row("wa_secrets", main);
  assert.ok(!JSON.stringify(kept).includes(a.token) && kept.token.length > 60);
  assert.ok(kept.pin && !kept.pin.includes(body.pin));
  hidden.add(kept.token).add(kept.pin);
});

test("a number that is on the WhatsApp Business app is never registered, whatever the browser says", async () => {
  const phone = { id: digits(15), display_phone_number: "+91 98765 11111", verified_name: "Cake Corner", quality_rating: "GREEN", is_on_biz_app: true, platform_type: "CLOUD_API" };
  const [who, business] = await fresh("cakes", "cakes");
  for (const said of [{ shared: true, phone_number_id: undefined }, { shared: false }]) {
    const a = await account({ phones: [{ id: digits(15), display_phone_number: "+91 98765 22222", is_on_biz_app: false }, phone], phone_number_id: phone.id });
    assert.equal((await link(who, business, a, said)).status, 200);
    assert.equal((await wa.requests(a.token, "register")).length, 0);
    const saved = await row("connections", business);
    assert.deepEqual([saved.phone_number_id, saved.shared], [phone.id, true]);
  }
});

test("what the browser claims must be true", async () => {
  const [who, business] = await fresh("honest");
  const a = await account(), other = await account();
  const refused = async (more, words) => { const r = await link(who, business, a, more); assert.equal(r.status, 400); assert.match(r.data.error, words); };
  await refused({ phone_number_id: other.phone_number_id }, /does not belong/);
  await refused({ waba_id: other.waba_id }, /did not let us open/);
  await refused({ code: "code-somethingelse" }, /did not confirm/);
  await refused({ waba_id: `${a.waba_id}/../${other.waba_id}` }, /long number/);
  await refused({ phone_number_id: "12345?x=1" }, /long number/);
  await refused({ code: { a: 1 } }, /not look complete/);
  const two = await account({ phones: [{ id: digits(15) }, { id: digits(15) }] });
  assert.match((await link(who, business, two, { phone_number_id: undefined })).data.error, /more than one number/);
  await wa.fail(a.token, { on: "register", code: 133005 });
  assert.match((await link(who, business, a)).data.error, /two-step verification/);
  await wa.fail(a.token, { on: "phone_numbers", drop: "before" });
  assert.equal((await link(who, business, a)).status, 502);
  assert.equal(await row("connections", business), undefined, "nothing is saved after a refusal");
  assert.equal(await row("wa_secrets", business), undefined);
});

test("one number belongs to one business", async () => {
  const [[one, first], [two, second]] = await Promise.all([fresh("one"), fresh("two")]);
  const a = await account();
  assert.equal((await link(one, first, a)).status, 200);
  const copy = await account({ waba_id: a.waba_id, phone_number_id: a.phone_number_id });
  const refused = await link(two, second, copy);
  assert.equal(refused.status, 409);
  assert.match(refused.data.error, /already connected/);
  assert.equal((await wa.requests(copy.token, "register")).length, 0, "the working number is left alone");
  assert.equal((await row("connections", first)).phone_number_id, a.phone_number_id);
  assert.equal(await row("wa_secrets", second), undefined);
});

test("a pasted token must be permanent, complete and made for our app", async () => {
  const [who, business] = await fresh("pilot");
  const paste = (a) => connect(who, business, "token", { token: a.token, waba_id: a.waba_id, phone_number_id: a.phone_number_id });
  for (const [about, words] of [
    [{ is_valid: false }, /does not accept/], [{ app_id: "999" }, /different app/], [{ scopes: ["whatsapp_business_management"] }, /whatsapp_business_messaging/],
    [{ expires_at: Math.floor(Date.now() / 1000) + 3600 }, /temporary/]]) {
    const refused = await paste(await account({ about }));
    assert.equal(refused.status, 400);
    assert.match(refused.data.error, words);
  }
  assert.match((await connect(who, business, "token", { token: "EAA unknown token", waba_id: "123456", phone_number_id: "123456" })).data.error, /not look complete/);
  assert.equal(await row("connections", business), undefined);
  const a = await account({ phones: [{ id: "555000111222333", display_phone_number: "+91 98765 33333", platform_type: "CLOUD_API" }], phone_number_id: "555000111222333" });
  await table("connections?phone_number_id=eq.555000111222333", { method: "DELETE" });
  assert.equal((await paste(a)).status, 200);
  assert.equal((await wa.requests(a.token, "register")).length, 0, "a number that already works is not registered again");
});

test("the day a connection ends is saved", async () => {
  const [who, business] = await fresh("pilot"), soon = Math.floor(Date.now() / 1000) + 60 * 86400;
  const ends = async () => { const { expires_at } = await row("connections", business); return expires_at && Math.round(Date.parse(expires_at) / 1000); };
  await link(who, business, await account({ exchange: { expires_in: 60 * 86400 } }));
  assert.ok(Math.abs(await ends() - soon) < 60, "from the answer to the code");
  await link(who, business, await account({ about: { expires_at: 0 } }));
  assert.equal(await ends(), null, "0 means never");
  await link(who, business, await account({ about: { expires_at: soon } }));
  assert.equal(await ends(), soon, "asked, when the answer to the code doesn't say");
  const a = await account({ about: { expires_at: soon + 5 } });
  assert.equal((await connect(who, business, "token", a)).status, 200);
  assert.equal(await ends(), soon + 5, "pasted");
});

/** The helper that the reminders function uses, run here against the same database and the stand-in. */
const renewing = async () => {
  const secrets = Object.fromEntries(readFileSync(new URL("../supabase/functions/.env", import.meta.url), "utf8").split("\n").filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
  const values = { ...secrets, GRAPH_URL: wa.url, SUPABASE_URL: API, SUPABASE_SERVICE_ROLE_KEY: SECRET, SUPABASE_ANON_KEY: PUBLIC };
  globalThis.Deno = { env: { get: (name) => values[name] } };
  const made = await bundle({ entryPoints: [new URL("../supabase/functions/connect/renew.ts", import.meta.url).pathname], bundle: true, write: false, format: "esm" });
  return import(`data:text/javascript;base64,${Buffer.from(made.outputFiles[0].contents).toString("base64")}`);
};

test("a connection is renewed before it ends, and a failed renewal changes nothing", async (t) => {
  const [who, business] = await fresh("pilot"), { renew } = await renewing(), log = t.mock.method(console, "error", () => {});
  const soon = Math.floor(Date.now() / 1000) + 10 * 86400, kept = () => row("wa_secrets", business), ends = async () => Date.parse((await row("connections", business)).expires_at) / 1000;
  for (const [more, rule] of [
    [{}, { on: "renew", code: 190, status: 400 }], [{}, { on: "renew", drop: "before" }], [{}, "other number"],
    [{ renewed: { scopes: ["whatsapp_business_messaging"] } }], [{ renewed: { app_id: "999" } }], [{ renewed: { is_valid: false } }], [{ renewed: { expires_at: soon } }]]) {
    const a = await account({ about: { expires_at: soon }, ...more });
    await link(who, business, a);
    const before = await kept();
    if (rule === "other number") await wa.account({ ...a, phone_number_id: "1" }); else if (rule) await wa.fail(a.token, rule);
    assert.equal(await renew(business), false, JSON.stringify(more) + JSON.stringify(rule));
    assert.deepEqual([await kept(), await ends()], [before, soon]);
    assert.equal((await connect(who, business, "templates")).status, 200, "the old token still works");
  }

  const a = await account({ about: { expires_at: soon } });
  hidden.add(`${a.token}-new`);
  await link(who, business, a);
  const before = await kept();
  assert.equal(await renew(business), true);
  const [{ query }] = await wa.requests(a.token, "renew");
  assert.equal(query.set_token_expires_in_60_days, "true");
  assert.ok(await ends() > soon + 49 * 86400);
  const after = await kept();
  assert.notEqual(after.token, before.token);
  assert.equal(after.pin, before.pin, "the PIN stays");
  const asked = (await wa.requests(a.token, "templates")).length;
  assert.equal((await connect(who, business, "templates")).status, 200);
  assert.ok((await wa.requests(`${a.token}-new`, "templates")).length > asked, "the new token is in use");

  await connect(who, business, "unlink");
  assert.equal(await renew(business), false, "nothing to renew");
  assert.ok(!log.mock.calls.some((c) => c.arguments.join(" ").match(/EAAsecret|test-app-secret/)), "no secret in the log");
});

test("messages are sent for approval in the languages in use, once", async () => {
  const [someone, business] = await fresh("templates"), a = await account();
  assert.equal((await connect(someone, business, "templates")).status, 400, "nothing to do before connecting");
  await link(someone, business, a);
  await table("customers", { method: "POST", as: someone.token, body: { business_id: business, name: "Asha", phone: "919876543210", lang: "mr" } });
  const rules = await table(`rules?business_id=eq.${business}&order=id`);
  await change(`rules?id=eq.${rules[0].id}`, { enabled: false });
  await change(`rules?id=eq.${rules[1].id}`, { text: { ...rules[1].text, en: "{name}, hello from us" } });
  const enabled = rules.length - 1;

  const first = await connect(someone, business, "templates");
  assert.equal(first.status, 200, JSON.stringify(first.data));
  assert.deepEqual(first.data.problems.map((p) => [p.rule_id, p.lang]), [[rules[1].id, "en"]]);
  assert.match(first.data.problems[0].problem, /cannot start/);
  assert.equal(first.data.templates.length, enabled * 2 - 1, "English and Marathi, not Hindi");
  assert.deepEqual([...new Set(first.data.templates.map((t) => t.lang))].sort(), ["en", "mr"]);
  assert.ok(first.data.templates.every((t) => t.status === "PENDING"));
  const made = (await wa.requests(a.token, "templates")).filter((r) => r.method === "POST");
  assert.equal(made.length, enabled * 2 - 1);
  assert.ok(made.every((r) => r.body.parameter_format === "NAMED" && /^[a-z0-9_]+$/.test(r.body.name)));

  const [one, two] = first.data.templates.filter((t) => t.rule_id !== rules[1].id);
  await wa.templates(a.token, [{ name: one.name, language: one.lang, status: "APPROVED", category: "MARKETING" }, { name: two.name, language: two.lang, status: "REJECTED", category: two.category, rejected_reason: "INVALID_FORMAT" }]);
  await change(`rules?id=eq.${rules[1].id}`, { enabled: false });
  const again = (await connect(someone, business, "templates")).data;
  assert.equal((await wa.requests(a.token, "templates")).filter((r) => r.method === "POST").length, made.length, "nothing is made twice");
  const now = (t) => again.templates.find((x) => x.name === t.name);
  assert.deepEqual([now(one).status, now(one).category], ["APPROVED", "MARKETING"]);
  assert.match(now(one).reason, /costs more/);
  assert.equal(now(two).status, "REJECTED");
  assert.match(now(two).reason, /^Something in the wording/, "plain words, not WhatsApp's code");
  await change(`templates?business_id=eq.${business}&name=eq.${two.name}`, { reason: "Longer advice from WhatsApp." });
  assert.equal((await connect(someone, business, "templates")).data.templates.find((t) => t.name === two.name).reason, "Longer advice from WhatsApp.");
  assert.ok(!again.templates.some((t) => t.rule_id === rules[1].id), "a switched-off rule leaves the list");

  await change(`rules?id=eq.${rules[0].id}`, { enabled: true });
  await wa.fail(a.token, { on: "templates", method: "POST", code: 80008, times: 0 });
  const slow = (await connect(someone, business, "templates")).data;
  assert.equal(slow.problems.length, 2);
  assert.match(slow.problems[0].problem, /slow down/);
  await wa.calm(a.token);
  await wa.fail(a.token, { on: "templates", method: "GET", code: 190, status: 401 });
  assert.match((await connect(someone, business, "templates")).data.error, /connect again/i);
  assert.match((await row("connections", business)).problem, /connect again/i);
});

test("after a problem the owner can try again", async () => {
  const [who, business] = await fresh("leaving"), other = await shop(who), phones = [{ id: digits(15) }, { id: digits(15), quality_rating: "YELLOW" }], a = await account({ phones });
  assert.equal((await connect(who, business, "retry")).status, 400, "not connected yet");
  await link(who, business, a, { phone_number_id: phones[1].id });
  await link(who, other, a, { phone_number_id: phones[0].id });
  const problem = async (id) => (await row("connections", id)).problem;

  await wa.fail(a.token, { on: "templates", method: "GET", code: 190, status: 401 });
  await connect(who, business, "templates");
  assert.match(await problem(business), /connect again/i);
  assert.equal(await problem(other), null, "another business on the same WhatsApp account is left alone");

  await change(`connections?business_id=eq.${business}`, { problem: "Add or fix the payment method.", quality: "RED" });
  for (const [rule, status] of [[{ code: 190, status: 401 }, 400], [{ code: 200, status: 403 }, 400], [{ drop: "before" }, 502]]) {
    await wa.fail(a.token, { on: "phone", ...rule });
    assert.equal((await connect(who, business, "retry")).status, status);
    assert.match(await problem(business), /payment method/, "it stays while WhatsApp says no");
  }
  assert.equal((await connect(staff, business, "retry")).status, 403);
  assert.equal((await connect(who, business, "retry")).status, 200);
  const saved = await row("connections", business);
  assert.deepEqual([saved.problem, saved.quality], [null, "YELLOW"]);
});

test("disconnecting stops everything and forgets the secrets", async () => {
  const [someone, business] = await fresh("leaving"), a = await account();
  await link(someone, business, a);
  await change(`businesses?id=eq.${business}`, { send_mode: "auto" });
  const [customer] = await table("customers", { method: "POST", body: { business_id: business, name: "Asha", phone: "919876543211", lang: "en" }, headers: { Prefer: "return=representation" } });
  await table("messages", { method: "POST", body: { business_id: business, key: "k", customer_id: customer.id, group_id: randomUUID(), day: india(), status: "queued", via: "auto", body: "x" } });
  await wa.fail(a.token, { on: "subscribed_apps", method: "DELETE", drop: "before" }); // even when WhatsApp doesn't answer
  assert.equal((await connect(someone, business, "unlink")).status, 200);
  assert.equal((await table(`businesses?id=eq.${business}`))[0].send_mode, "tap");
  assert.equal((await row("messages", business)).status, "cancelled");
  for (const name of ["connections", "wa_secrets", "templates"]) assert.equal(await row(name, business), undefined, name);
  assert.equal((await wa.requests(a.token, "subscribed_apps")).at(-1).method, "DELETE");

  // Two shops of one owner on one WhatsApp account: leaving with one keeps the reports of the other.
  const other = await shop(someone), phones = [{ id: digits(15) }, { id: digits(15) }], both = await account({ phones });
  await link(someone, business, both, { phone_number_id: phones[0].id });
  await link(someone, other, both, { phone_number_id: phones[1].id });
  await connect(someone, business, "unlink");
  assert.ok((await wa.requests(both.token, "subscribed_apps")).every((r) => r.method === "POST"));
  assert.ok(await row("wa_secrets", other));
});

const HOOK = `${API}/functions/v1/razorpay`;
const unix = (days) => Math.floor(Date.now() / 1000) + days * 86400;
const starts = (id) => pay.requests.filter((r) => r.path === "/v1/subscriptions" && r.body.notes.business_id === id);
/** A business with a running, paid subscription. */
const paying = async (name, days = 30) => {
  const [p, business] = await fresh(name);
  await billing(p, business, "start", { plan: `m-${run}` });
  const { razorpay_id: id } = await row("subscriptions", business);
  Object.assign(pay.subscriptions.get(id), { status: "active", current_end: unix(days) });
  assert.equal((await pay.send(HOOK, "subscription.charged", id)).status, 200);
  return { token: p.token, business, id };
};

test("starting opens one payment page, and the free days come first", async () => {
  const [p, business] = await fresh("starter"), go = (plan) => billing(p, business, "start", { plan });
  const { paid_until } = await row("subscriptions", business);
  assert.equal((await go(`closed-${run}`)).status, 400);
  assert.equal((await go("nothing")).status, 400);
  assert.equal((await go({ $ne: 1 })).status, 400);
  assert.equal(starts(business).length, 0);
  const first = await go(`m-${run}`);
  assert.match(first.data.url, /^https:\/\/rzp\.io\//);
  assert.equal(starts(business)[0].body.start_at, Date.parse(`${paid_until}T00:00:00+05:30`) / 1000 + 86400);
  assert.equal(starts(business)[0].body.total_count, 120);
  assert.deepEqual((await go(`m-${run}`)).data, first.data, "the same page opens again");
  assert.equal(starts(business).length, 1);
  assert.equal((await row("subscriptions", business)).paid_until, paid_until, "opening the page gives nothing");

  const old = (await row("subscriptions", business)).razorpay_id;
  const yearly = await go(`y-${run}`);
  assert.notEqual(yearly.data.url, first.data.url);
  assert.equal(pay.subscriptions.get(old).status, "cancelled");
  assert.equal(starts(business)[1].body.total_count, 10);

  const { razorpay_id: id } = await row("subscriptions", business);
  pay.subscriptions.get(id).status = "authenticated";
  await pay.send(HOOK, "subscription.authenticated", id);
  let now = await row("subscriptions", business);
  assert.deepEqual([now.status, now.price_plan, now.paid_until], ["trial", `y-${run}`, paid_until]);
  assert.equal((await go(`m-${run}`)).status, 409, "no second live subscription");
  // Ended before the first payment: the free days stay.
  assert.equal((await billing(p, business, "cancel")).status, 200);
  assert.equal(pay.subscriptions.get(id).status, "cancelled");
  now = await row("subscriptions", business);
  assert.deepEqual([now.status, now.price_plan, now.live, now.paid_until], ["trial", null, false, paid_until]);
  assert.equal((await billing(p, business, "cancel")).status, 400);
});

test("two people pressing at once still make one subscription", async () => {
  const [p, business] = await fresh("double");
  await Promise.all([1, 2, 3].map(() => billing(p, business, "start", { plan: `m-${run}` })));
  const { razorpay_id } = await row("subscriptions", business);
  const live = [...pay.subscriptions.values()].filter((s) => s.notes.business_id === business && s.status !== "cancelled");
  assert.deepEqual(live.map((s) => s.id), [razorpay_id]);
});

test("only a real payment adds days, and only to the right business", async () => {
  const [p, business] = await fresh("payer");
  await billing(p, business, "start", { plan: `m-${run}` });
  const { razorpay_id: id, paid_until: free } = await row("subscriptions", business), until = async () => (await row("subscriptions", business)).paid_until;
  const end = unix(40), theirs = pay.subscriptions.get(id);

  assert.equal((await pay.send(HOOK, "subscription.charged", id, { current_end: end }, { signature: "0".repeat(64) })).status, 401);
  assert.equal((await fetch(HOOK, { method: "POST", body: "{}" })).status, 401);
  assert.equal((await fetch(HOOK)).status, 405);
  assert.equal(await until(), free);
  for (const event of ["subscription.authenticated", "subscription.pending", "subscription.halted", "subscription.updated"]) await pay.send(HOOK, event, id, { status: "halted", current_end: end });
  assert.equal(await until(), free, "these name a period nobody has paid for");
  Object.assign(theirs, { status: "active" });
  await pay.send(HOOK, "subscription.activated", id, { current_end: end });
  assert.equal(await until(), free, "activated without a payment");
  await pay.send(HOOK, "subscription.charged", id, { current_end: "9999999999" });
  assert.equal(await until(), free, "not a date");

  // A payer can put anything in the notes of a subscription made elsewhere. It must not count.
  assert.equal((await pay.send(HOOK, "subscription.charged", "sub_unknown123", { current_end: end, notes: { business_id: business } })).status, 200);
  assert.equal(await until(), free);

  assert.equal((await pay.send(HOOK, "subscription.activated", id, { current_end: end }, { payment: { status: "captured", amount: 49900 } })).status, 200);
  assert.equal(await until(), india(3, end * 1000), "the paid period and three days more");
  const next = unix(70);
  for (let i = 0; i < 3; i++) await pay.send(HOOK, "subscription.charged", id, { current_end: next });
  assert.equal(await until(), india(3, next * 1000), "repeats add nothing");
  await pay.send(HOOK, "subscription.charged", id, { current_end: end });
  const now = await row("subscriptions", business);
  assert.deepEqual([now.paid_until, now.status, now.price_plan], [india(3, next * 1000), "active", `m-${run}`], "an old event changes nothing");
});

test("a failed or ended subscription keeps the days that were paid for", async () => {
  const s = await paying("halted"), before = await row("subscriptions", s.business);
  assert.equal(before.status, "active");
  pay.subscriptions.get(s.id).status = "halted";
  await pay.send(HOOK, "subscription.halted", s.id, { current_end: unix(60) });
  let now = await row("subscriptions", s.business);
  assert.deepEqual([now.status, now.paid_until], ["stopped", before.paid_until]);
  assert.match((await billing(s, s.business, "start", { plan: `m-${run}` })).data.url, /^https/, "the same page lets them pay again");
  assert.equal(starts(s.business).length, 1);
  await pay.send(HOOK, "subscription.charged", s.id, { current_end: unix(30) }); // a late repeat must not hide the failure
  assert.equal((await row("subscriptions", s.business)).status, "stopped");
  pay.subscriptions.get(s.id).status = "cancelled";
  await pay.send(HOOK, "subscription.cancelled", s.id, { current_end: null });
  now = await row("subscriptions", s.business);
  assert.deepEqual([now.status, now.paid_until], ["ending", before.paid_until]);

  await change(`subscriptions?business_id=eq.${s.business}`, { paid_until: india(-1) });
  await pay.send(HOOK, "subscription.completed", s.id, { current_end: null });
  assert.equal((await row("subscriptions", s.business)).status, "stopped");
  pay.breakOnce();
  assert.equal((await pay.send(HOOK, "subscription.completed", s.id)).status, 500, "Razorpay will send it again");
});

test("ending happens after the paid period, and coming back does not cost days", async () => {
  const s = await paying("ending"), { paid_until } = await row("subscriptions", s.business);
  assert.equal((await billing(s, s.business, "start", { plan: `y-${run}` })).status, 409);
  const answer = await billing(s, s.business, "cancel");
  assert.deepEqual([answer.status, answer.data.paid_until], [200, paid_until]);
  assert.equal(pay.subscriptions.get(s.id).status, "active", "not cut off now");
  assert.equal(pay.subscriptions.get(s.id).ending, true);
  assert.equal((await row("subscriptions", s.business)).status, "ending");
  await billing(s, s.business, "cancel");
  assert.equal(pay.requests.filter((r) => r.path === `/v1/subscriptions/${s.id}/cancel`).length, 1, "asked once");
  await pay.send(HOOK, "subscription.updated", s.id);
  assert.equal((await row("subscriptions", s.business)).status, "ending");

  assert.equal((await billing(s, s.business, "start", { plan: `y-${run}` })).status, 200);
  assert.equal(starts(s.business)[1].body.start_at, pay.subscriptions.get(s.id).current_end, "the new one starts when the old one ends");
  const { razorpay_id: newer, status } = await row("subscriptions", s.business);
  assert.equal(status, "ending", "until they approve the new one");
  pay.subscriptions.get(s.id).status = "cancelled";
  await pay.send(HOOK, "subscription.cancelled", s.id);
  pay.subscriptions.get(newer).status = "authenticated";
  await pay.send(HOOK, "subscription.authenticated", newer);
  const now = await row("subscriptions", s.business);
  assert.deepEqual([now.status, now.price_plan, now.paid_until], ["active", `y-${run}`, paid_until]);
});

/** The owner deletes the business from the screen. Gives true when it is gone. */
const remove = async (who, business) => {
  const answer = await ask(`/rest/v1/businesses?id=eq.${business}`, { method: "DELETE", as: who.token });
  if (answer.status >= 300) assert.match(answer.data.message, /Cancel the subscription first/);
  return !(await table(`businesses?id=eq.${business}`)).length;
};
const live = async (business) => (await row("subscriptions", business)).live;

test("a business can't be deleted while its owner could still be charged", async () => {
  const [p, business] = await fresh("starter");
  assert.equal(await live(business), false);
  await billing(p, business, "start", { plan: `m-${run}` });
  assert.equal(await live(business), true, "from the moment the page exists");
  const { razorpay_id: id } = await row("subscriptions", business);
  pay.subscriptions.get(id).status = "authenticated";
  await pay.send(HOOK, "subscription.authenticated", id);
  assert.equal(await remove(p, business), false, "approved during the free days");
  assert.equal((await billing(p, business, "cancel")).status, 200);
  assert.equal(pay.subscriptions.get(id).status, "cancelled");
  await pay.send(HOOK, "subscription.cancelled", id);
  assert.equal(await live(business), false);
  assert.equal(await remove(p, business), true);

  const s = await paying("halted");
  pay.subscriptions.get(s.id).status = "halted";
  await pay.send(HOOK, "subscription.halted", s.id);
  assert.equal(await remove(s, s.business), false, "a repaired card would be charged");
  assert.equal((await billing(s, s.business, "cancel")).status, 200);
  assert.equal(await remove(s, s.business), true);

  const e = await paying("ending");
  assert.equal(await remove(e, e.business), false);
  await billing(e, e.business, "cancel");
  await pay.send(HOOK, "subscription.updated", e.id);
  assert.equal(await live(e.business), false, "a late event doesn't switch it back on");
  assert.equal(await remove(e, e.business), true, "the end is arranged");
});

test("nobody gets stuck when Razorpay has already ended it", async () => {
  for (const gone of ["completed", "unknown"]) {
    const s = await paying("payer"), { paid_until } = await row("subscriptions", s.business);
    if (gone === "unknown") pay.subscriptions.delete(s.id); else pay.subscriptions.get(s.id).status = gone;
    assert.equal(await remove(s, s.business), false);
    assert.equal((await billing(s, s.business, "cancel")).status, 200, gone);
    const now = await row("subscriptions", s.business);
    assert.deepEqual([now.live, now.status, now.paid_until], [false, "ending", paid_until]);
    assert.equal((await billing(s, s.business, "cancel")).status, 400, "nothing is left to end");
    assert.equal(await remove(s, s.business), true);
  }
});

test("a payment that was on its way when the owner ended it still adds its days", async () => {
  const s = await paying("payer", 5);
  pay.subscriptions.get(s.id).status = "pending";
  await billing(s, s.business, "cancel");
  assert.equal(pay.subscriptions.get(s.id).status, "cancelled");
  const end = unix(35);
  await pay.send(HOOK, "subscription.charged", s.id, { current_end: end });
  const now = await row("subscriptions", s.business);
  assert.deepEqual([now.paid_until, now.status, now.live], [india(3, end * 1000), "ending", false]);
  await billing(s, s.business, "start", { plan: `m-${run}` });
  assert.equal(starts(s.business)[1].body.start_at, Date.parse(`${now.paid_until}T00:00:00+05:30`) / 1000 + 86400, "a new one starts after all of them");
  assert.equal(await live(s.business), true);
});

test("when Razorpay is down nothing changes and the message is plain", async () => {
  const s = await paying("down"), before = await row("subscriptions", s.business);
  pay.breakOnce("rzp internal detail");
  const answer = await billing(s, s.business, "cancel");
  assert.equal(answer.status, 502);
  assert.doesNotMatch(answer.data.error, /internal/);
  assert.deepEqual(await row("subscriptions", s.business), before);
});

test("nobody can give themselves days, or read a secret", async () => {
  for (const [path, body] of [[`subscriptions?business_id=eq.${main}`, { paid_until: "2099-01-01" }], [`connections?business_id=eq.${main}`, { waba_id: "1" }], [`price_plans?id=eq.m-${run}`, { price: 1 }], [`templates?business_id=eq.${main}`, { status: "APPROVED" }]]) {
    assert.equal((await ask(`/rest/v1/${path}`, { method: "PATCH", as: owner.token, body })).status, 403, path);
  }
  assert.equal((await ask("/rest/v1/wa_secrets", { as: owner.token })).status, 403);
  for (const name of ["businesses", "members", "subscriptions", "connections", "templates", "audit_log", "messages", "price_plans"]) await table(name, { as: owner.token });
  const everything = seen.join("\n");
  assert.ok(hidden.size > 10);
  for (const secret of hidden) assert.ok(!everything.includes(secret), "a secret was shown");
  assert.ok(!/test-app-secret|test-razorpay/.test(everything));
});
