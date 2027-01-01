// Attacks the database the way a stranger, a curious staff member or a second business would, through the real API.
// Needs the local stack: supabase start. Run: node --test tests/db.test.mjs
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID as id } from "node:crypto";

const URL = process.env.SUPABASE_TEST_URL ?? "http://127.0.0.1:54321";
// The local stack always uses this well-known secret and these fixed keys. They open nothing outside this computer.
const localKey = (role) => {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const text = `${part({ alg: "HS256", typ: "JWT" })}.${part({ iss: "supabase-demo", role, exp: 1983812996 })}`;
  return `${text}.${createHmac("sha256", "super-secret-jwt-token-with-at-least-32-characters-long").update(text).digest("base64url")}`;
};
const ANON = localKey("anon"), SERVER = localKey("service_role");

async function call(token, method, path, body, prefer = "return=representation") {
  const response = await fetch(URL + path, {
    method,
    headers: { apikey: token === SERVER ? SERVER : ANON, ...(token ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json", Prefer: prefer },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, ok: response.ok, data: text ? JSON.parse(text) : null };
}
const rest = (token, method, path, body) => call(token, method, `/rest/v1/${path}`, body);
const rpc = (token, name, args = {}) => rest(token, "POST", `rpc/${name}`, args);
const good = async (promise) => { const r = await promise; assert.ok(r.ok, `expected success, got ${r.status} ${JSON.stringify(r.data)}`); return r.data; };
/** Refused with an error. */
const refused = async (promise, code) => { const r = await promise; assert.ok(!r.ok, `expected a refusal, got ${r.status} ${JSON.stringify(r.data)}`); if (code) assert.equal(r.data.code, code, JSON.stringify(r.data)); return r.data; };
/** No error, but no rows either: the policies hide them. */
const nothing = async (promise) => { const r = await promise; if (r.ok) assert.deepEqual(r.data, []); return r; };

const PASSWORD = "correct-horse-battery";
async function person(name) {
  const email = `${name}-${id()}@example.test`;
  const user = await good(call(SERVER, "POST", "/auth/v1/admin/users", { email, password: PASSWORD, email_confirm: true }));
  return { email, id: user.id, token: await signIn(email) };
}
const signIn = async (email) => (await good(call(null, "POST", "/auth/v1/token?grant_type=password", { email, password: PASSWORD }))).access_token;

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const plus = (days) => new Date(Date.parse(today()) + days * 864e5).toISOString().slice(0, 10);
const phone = () => "91" + (6e9 + Math.floor(Math.random() * 4e9));
const rule = (more) => ({ id: id(), money: null, type_id: null, days: 0, every: 0, times: 0, kind: "service", enabled: true, text: { en: "Hello {name}" }, ...more });
function setup(more = {}) {
  const birthday = id(), enquiry = id();
  return {
    name: "Test shop", preset: "other", person_label: "Student", plan_label: "Course", pay: "", lang: "en",
    types: [{ id: birthday, label: "Birthday", repeat: "yearly" }, { id: enquiry, label: "Enquiry", repeat: "once", close: "Joined" }],
    rules: [rule({ money: "installment", days: 3, every: 7 }), rule({ type_id: birthday, kind: "offers" })], ...more,
  };
}
/** A shop with an owner, a staff member, one customer and one plan of 1,000 in two parts. */
async function shop(name) {
  const owner = await person(name), staff = await person(name + "-staff"), input = setup();
  const business = await good(rpc(owner.token, "create_business", { p: input }));
  await good(rest(owner.token, "POST", "invites", { business_id: business, email: staff.email }));
  await good(rpc(staff.token, "answer_invite", { p_business: business, p_join: true }));
  const customer = id(), plan = id();
  await good(rest(owner.token, "POST", "customers", { id: customer, business_id: business, name: "Asha", phone: phone(), lang: "mr", ok_service: today() }));
  const s = { owner, staff, business, customer, plan, birthday: input.types[0].id, enquiry: input.types[1].id, rule: input.rules[0].id };
  await good(rpc(owner.token, "save_plan", { p: planOf(s) }));
  return s;
}
const planOf = (s, amounts = [500, 500], more = {}) => ({ id: s.plan, business_id: s.business, customer_id: s.customer, title: "Batch A", person: "", rows: amounts.map((amount, i) => ({ id: id(), due: plus(i * 30), amount })), ...more });
const pay = (s, amount, more = {}) => ({ id: id(), business_id: s.business, plan_id: s.plan, amount, date: today(), mode: "UPI", ...more });
const message = (s, more = {}) => ({ id: id(), business_id: s.business, key: `k-${id()}`, rule_id: s.rule, customer_id: s.customer, group_id: s.plan, day: today(), status: "opened", body: "Hello", ...more });
const waiting = (s, more = {}) => message(s, { status: "queued", via: "auto", ...more });

let A, B, stranger;
before(async () => { [A, B, stranger] = await Promise.all([shop("a"), shop("b"), person("stranger")]); });

const TABLES = ["businesses", "members", "invites", "subscriptions", "customers", "date_types", "dates", "plans", "installments", "payments", "rules", "messages", "replies", "connections", "contacts", "templates", "audit_log"];

test("the owner sees the shop, with plans, installments and payments together", async () => {
  const [plan] = await good(rest(A.owner.token, "GET", `plans?select=*,rows:installments(*),payments(*)&id=eq.${A.plan}`));
  assert.equal(plan.rows.length, 2);
  assert.equal((await good(rest(A.owner.token, "GET", "businesses?select=*")))[0].name, "Test shop");
});

test("without signing in, every table and function is closed", async () => {
  await Promise.all([...TABLES, "price_plans", "wa_secrets"].map((t) => refused(rest(null, "GET", `${t}?select=*`))));
  await Promise.all([["create_business", { p: setup() }], ["save_plan", { p: planOf(A) }], ["my_invites", {}], ["claim_messages", { p_business: A.business, p_limit: 1 }]].map(([n, a]) => refused(rpc(null, n, a))));
});

test("another business and a stranger see nothing of this one", async () => {
  for (const token of [B.owner.token, stranger.token]) {
    await Promise.all(TABLES.map(async (t) => {
      const list = await good(rest(token, "GET", `${t}?select=*`));
      assert.ok(!JSON.stringify(list).includes(A.business), t);
    }));
  }
});

test("another business can't change or delete anything here", async () => {
  const t = B.owner.token, here = `business_id=eq.${A.business}`;
  await Promise.all([
    nothing(rest(t, "PATCH", `businesses?id=eq.${A.business}`, { name: "Taken" })), nothing(rest(t, "DELETE", `businesses?id=eq.${A.business}`)),
    nothing(rest(t, "PATCH", `customers?${here}`, { name: "Taken" })), nothing(rest(t, "DELETE", `customers?${here}`)),
    nothing(rest(t, "PATCH", `plans?${here}`, { stopped: true })), nothing(rest(t, "DELETE", `plans?${here}`)),
    nothing(rest(t, "PATCH", `rules?${here}`, { enabled: false })), nothing(rest(t, "DELETE", `members?${here}`)),
    refused(rest(t, "POST", "customers", { id: id(), business_id: A.business, name: "X", phone: phone(), lang: "en" })),
    refused(rest(t, "POST", "invites", { business_id: A.business, email: B.owner.email })),
    refused(rest(t, "POST", "messages", message(A))),
    refused(rpc(t, "save_plan", { p: planOf(A) }), "42501"),
    refused(rpc(t, "save_plan", { p: planOf(A, [1], { business_id: B.business }) }), "42501"),
  ]);
  assert.equal((await good(rest(A.owner.token, "GET", `customers?id=eq.${A.customer}`)))[0].name, "Asha");
});

test("a payment into another shop's plan is refused without revealing its balance", async () => {
  const [small, large] = await Promise.all([1, 99999999].map((n) => refused(rest(B.owner.token, "POST", "payments", pay(A, n)), "42501")));
  assert.equal(small.message, large.message);
});

test("rows can't be linked across businesses", async () => {
  const t = B.owner.token;
  await refused(rest(t, "POST", "dates", { id: id(), business_id: B.business, customer_id: A.customer, type_id: B.birthday, date: "01-02" }), "23503");
  await refused(rest(t, "POST", "dates", { id: id(), business_id: B.business, customer_id: B.customer, type_id: A.birthday, date: "01-02" }), "23503");
  await refused(rpc(t, "save_plan", { p: { ...planOf(B), id: id(), customer_id: A.customer } }), "23503");
  await refused(rest(t, "POST", "payments", pay(B, 1, { plan_id: A.plan })));
  await refused(rest(t, "POST", "rules", { ...rule({ type_id: A.birthday }), business_id: B.business }), "23503");
  await refused(rest(t, "POST", "messages", message(B, { customer_id: A.customer })), "23503");
  await refused(rest(t, "POST", "messages", message(B, { rule_id: A.rule })), "23503");
});

test("nobody can give themselves a role, a paid subscription or a WhatsApp connection", async () => {
  const mine = `business_id=eq.${A.business}`;
  await Promise.all([
    refused(rest(stranger.token, "POST", "members", { business_id: A.business, user_id: stranger.id, role: "owner", email: "x@y.z" }), "42501"),
    refused(rest(A.staff.token, "PATCH", `members?user_id=eq.${A.staff.id}`, { role: "owner" }), "42501"),
    ...[A.owner.token, A.staff.token].flatMap((t) => [
      refused(rest(t, "PATCH", `subscriptions?${mine}`, { paid_until: "2099-01-01" }), "42501"),
      refused(rest(t, "DELETE", `subscriptions?${mine}`), "42501"),
      refused(rest(t, "POST", "connections", { business_id: A.business, phone_number_id: id(), waba_id: "1" }), "42501"),
      refused(rest(t, "PATCH", "price_plans?id=eq.monthly", { price: 1 }), "42501"),
      refused(rest(t, "GET", "wa_secrets?select=*"), "42501"),
      refused(rest(t, "POST", "audit_log", { business_id: A.business, action: "x", subject: "y" }), "42501"),
      refused(rest(t, "DELETE", `audit_log?${mine}`), "42501"),
      refused(rpc(t, "claim_messages", { p_business: A.business, p_limit: 5 }), "42501"),
      refused(rpc(t, "message_status", { p_phone_number_id: "1", p_wa_id: "1", p_status: "read", p_error: null }), "42501"),
      refused(rpc(t, "mine"), "PGRST202"),
    ]),
    refused(rest(A.owner.token, "PATCH", `businesses?id=eq.${A.business}`, { created_at: "2020-01-01" }), "42501"),
  ]);
});

test("staff can do the daily work, but not the owner's", async () => {
  const t = A.staff.token, customer = id();
  await good(rest(t, "POST", "customers", { id: customer, business_id: A.business, name: "Ravi", phone: phone(), lang: "hi" }));
  await good(rest(t, "POST", "dates", { id: id(), business_id: A.business, customer_id: customer, type_id: A.birthday, person: "", date: "02-29" }));
  const payment = pay(A, 100);
  await good(rest(t, "POST", "payments", payment));
  await Promise.all([
    nothing(rest(t, "DELETE", `payments?id=eq.${payment.id}`)), nothing(rest(t, "DELETE", `customers?id=eq.${customer}`)), nothing(rest(t, "DELETE", `plans?id=eq.${A.plan}`)),
    nothing(rest(t, "PATCH", `rules?business_id=eq.${A.business}`, { enabled: false })), nothing(rest(t, "PATCH", `businesses?id=eq.${A.business}`, { pay: "thief@upi" })),
    nothing(rest(t, "GET", "audit_log?select=*")), nothing(rest(t, "GET", "invites?select=*")),
    refused(rest(t, "POST", "rules", { ...rule({ money: "payment" }), business_id: A.business }), "42501"),
    refused(rest(t, "POST", "invites", { business_id: A.business, email: "friend@example.test" }), "42501"),
    refused(rest(t, "PATCH", `payments?id=eq.${payment.id}`, { amount: 1 }), "42501"),
    refused(rest(A.owner.token, "PATCH", `payments?id=eq.${payment.id}`, { amount: 1 }), "42501"),
    refused(rest(t, "POST", "installments", { id: id(), business_id: A.business, plan_id: A.plan, due: today(), amount: 5 }), "42501"),
  ]);
  assert.equal((await good(rest(A.owner.token, "DELETE", `payments?id=eq.${payment.id}`))).length, 1);
  const history = await good(rest(A.owner.token, "GET", `audit_log?subject=eq.payments&row_id=eq.${payment.id}&order=id`));
  assert.deepEqual(history.map((h) => [h.action, h.user_id, h.detail.amount]), [["insert", A.staff.id, 100], ["delete", A.owner.id, 100]]);
});

test("the history keeps the names of changed fields, not a customer's details", async () => {
  await good(rest(A.owner.token, "PATCH", `customers?id=eq.${A.customer}`, { stop_note: "asked by phone" }));
  const list = await good(rest(A.owner.token, "GET", `audit_log?subject=eq.customers&row_id=eq.${A.customer}`));
  assert.ok(list.some((h) => h.action === "update" && h.detail.changed[0] === "stop_note"));
  assert.ok(!/Asha|asked by phone/.test(JSON.stringify(list)));
});

test("invitations: only the invited person, only by saying yes", async () => {
  const friend = await person("friend"), other = await person("other");
  await good(rest(A.owner.token, "POST", "invites", { business_id: A.business, email: friend.email }));
  assert.deepEqual(await good(rpc(friend.token, "my_invites")), [{ business_id: A.business, name: "Test shop" }]);
  assert.deepEqual(await good(rest(friend.token, "GET", "customers?select=*")), [], "invited is not joined");
  assert.deepEqual(await good(rpc(other.token, "my_invites")), []);
  await refused(rpc(other.token, "answer_invite", { p_business: A.business, p_join: true }), "P0001");
  await good(rpc(friend.token, "answer_invite", { p_business: A.business, p_join: true }));
  assert.ok((await good(rest(friend.token, "GET", "customers?select=*"))).length > 0);
  await refused(rpc(friend.token, "answer_invite", { p_business: A.business, p_join: true }), "P0001");
  assert.equal((await good(rest(friend.token, "DELETE", `members?business_id=eq.${A.business}`))).length, 1, "staff can leave, and remove nobody else");
  assert.deepEqual(await good(rest(friend.token, "GET", "customers?select=*")), [], "access ends at once");
  await nothing(rest(A.owner.token, "DELETE", `members?user_id=eq.${A.owner.id}`));
});

test("a trial is given once, and one login owns at most three businesses", async () => {
  const p = await person("trial"), until = async (b) => (await good(rest(p.token, "GET", `subscriptions?business_id=eq.${b}`)))[0].paid_until;
  const first = await good(rpc(p.token, "create_business", { p: setup() }));
  assert.equal(await until(first), plus(14));
  assert.equal((await good(rest(p.token, "DELETE", `businesses?id=eq.${first}`))).length, 1);
  const again = await good(rpc(p.token, "create_business", { p: setup() }));
  assert.equal(await until(again), plus(-1));
  const many = await Promise.all([1, 2, 3, 4].map(() => rpc(p.token, "create_business", { p: setup() })));
  assert.equal(many.filter((r) => r.ok).length, 2, "even when asked at the same moment");
});

test("a business with a running subscription can't be deleted by accident", async () => {
  const p = await person("payer"), b = await good(rpc(p.token, "create_business", { p: setup() }));
  await good(rest(SERVER, "PATCH", `subscriptions?business_id=eq.${b}`, { razorpay_id: `sub_${id()}`, live: true })); // still on the free trial, but the payment is already approved
  assert.match((await refused(rest(p.token, "DELETE", `businesses?id=eq.${b}`), "P0001")).message, /Cancel the subscription/);
  await good(rest(SERVER, "PATCH", `subscriptions?business_id=eq.${b}`, { live: false }));
  assert.equal((await good(rest(p.token, "DELETE", `businesses?id=eq.${b}`))).length, 1);
});

test("a lapsed subscription can read, delete, correct a person and record a stop, but not add or send", async () => {
  const S = await shop("lapsed"), t = S.owner.token;
  await good(rest(SERVER, "PATCH", `subscriptions?business_id=eq.${S.business}`, { paid_until: plus(-1) }));
  assert.equal((await good(rest(t, "GET", "customers?select=*"))).length, 1);
  await Promise.all([
    refused(rest(t, "POST", "customers", { id: id(), business_id: S.business, name: "X", phone: phone(), lang: "en" }), "42501"),
    refused(rest(t, "POST", "payments", pay(S, 1)), "42501"), refused(rest(t, "POST", "messages", message(S)), "42501"),
    refused(rpc(t, "save_plan", { p: planOf(S) }), "42501"), refused(rest(t, "PATCH", `rules?id=eq.${S.rule}`, { days: 5 }), "42501"),
    refused(rest(t, "POST", "invites", { business_id: S.business, email: "x@example.test" }), "42501"),
  ]);
  assert.equal((await good(rest(t, "PATCH", `customers?id=eq.${S.customer}`, { name: "Y", stopped: today() }))).length, 1);
  assert.equal((await good(rest(t, "DELETE", `customers?id=eq.${S.customer}`))).length, 1);
});

test("with two-step login on, a password alone opens nothing", async () => {
  const S = await shop("twostep"), t = S.owner.token;
  const factor = await good(call(t, "POST", "/auth/v1/factors", { factor_type: "totp", friendly_name: "phone" }));
  const code = () => { // the six digits an authenticator app would show
    const bits = [...factor.totp.secret].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
    const secret = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2))), counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
    const hash = createHmac("sha1", secret).update(counter).digest(), at = hash[19] & 15;
    return String((hash.readUInt32BE(at) & 0x7fffffff) % 1e6).padStart(6, "0");
  };
  const challenge = await good(call(t, "POST", `/auth/v1/factors/${factor.id}/challenge`, {}));
  const full = (await good(call(t, "POST", `/auth/v1/factors/${factor.id}/verify`, { challenge_id: challenge.id, code: code() }))).access_token;
  const half = await signIn(S.owner.email); // someone who only knows the password
  assert.deepEqual(await good(rest(half, "GET", "customers?select=*")), []);
  assert.deepEqual(await good(rest(half, "GET", "members?select=*")), []);
  await refused(rest(half, "POST", "payments", pay(S, 1)), "42501");
  await refused(rpc(half, "save_plan", { p: planOf(S) }), "42501");
  await refused(rpc(half, "create_business", { p: setup() }), "42501");
  assert.equal((await good(rest(full, "GET", "customers?select=*"))).length, 1);
});

test("a plan is saved completely or not at all", async () => {
  const S = await shop("plans"), t = S.owner.token;
  const rows = async () => (await good(rest(t, "GET", `installments?plan_id=eq.${S.plan}&order=due`))).map((r) => r.amount);
  const same = id();
  await refused(rpc(t, "save_plan", { p: planOf(S, [], { title: "New name", rows: [{ id: same, due: today(), amount: 5 }, { id: same, due: today(), amount: 5 }] }) }));
  await refused(rpc(t, "save_plan", { p: planOf(S, [300, 0], { title: "New name" }) }), "23514");
  await refused(rpc(t, "save_plan", { p: planOf(S, []) }), "P0001");
  await refused(rpc(t, "save_plan", { p: { ...planOf(S), rows: undefined } }), "P0001");
  assert.deepEqual(await rows(), [500, 500]);
  assert.equal((await good(rest(t, "GET", `plans?id=eq.${S.plan}`)))[0].title, "Batch A");
  await good(rest(t, "POST", "payments", pay(S, 600)));
  await refused(rpc(t, "save_plan", { p: planOf(S, [599]) }), "P0001");
  await good(rpc(t, "save_plan", { p: planOf(S, [600, 100, 100], { title: "New name" }) }));
  assert.deepEqual(await rows(), [600, 100, 100]);
});

test("payments: never more than the balance, never in the future, never twice", async () => {
  const S = await shop("money"), t = S.owner.token, once = pay(S, 100);
  await refused(rest(t, "POST", "payments", pay(S, 1001)), "P0001");
  await refused(rest(t, "POST", "payments", pay(S, 0)), "23514");
  await refused(rest(t, "POST", "payments", pay(S, 10, { date: plus(2) })), "42501");
  await good(rest(t, "POST", "payments", once));
  await refused(rest(t, "POST", "payments", once), "23505");
  const both = await Promise.all([S.owner, S.staff].map((p) => rest(p.token, "POST", "payments", pay(S, 900)))); // two people take the last 900 at the same moment
  assert.equal(both.filter((r) => r.ok).length, 1);
  assert.equal((await good(rest(t, "GET", `payments?plan_id=eq.${S.plan}`))).reduce((n, p) => n + p.amount, 0), 1000);
});

test("customers and dates are checked", async () => {
  const t = A.owner.token, customer = (more) => ({ id: id(), business_id: A.business, name: "X", phone: phone(), lang: "en", ...more });
  const date = (type_id, d) => ({ id: id(), business_id: A.business, customer_id: A.customer, type_id, date: d });
  const [asha] = await good(rest(t, "GET", `customers?id=eq.${A.customer}`));
  await refused(rest(t, "POST", "customers", customer({ phone: asha.phone })), "23505");
  await refused(rest(t, "POST", "customers", customer({ phone: "+91 98" })), "23514");
  await refused(rest(t, "POST", "customers", customer({ name: "  " })), "23514");
  await good(rest(t, "POST", "dates", date(A.birthday, "02-29")));
  await good(rest(t, "POST", "dates", date(A.enquiry, plus(-1))));
  await refused(rest(t, "POST", "dates", date(A.birthday, "02-30")));
  await refused(rest(t, "POST", "dates", date(A.enquiry, "2027-02-29")));
  await refused(rest(t, "POST", "dates", date(A.birthday, "2027-01-01")), "P0001");
  await refused(rest(t, "POST", "dates", date(A.enquiry, "01-01")), "P0001");
  await refused(rest(t, "POST", "dates", date(A.birthday, "ab-cd")), "23514");
  await refused(rest(t, "PATCH", `rules?id=eq.${A.rule}`, { text: { en: "Hi", hi: 5 } }), "23514");
  await refused(rest(t, "PATCH", `rules?id=eq.${A.rule}`, { text: { hi: "नमस्ते" } }), "23514");
});

test("messages by hand: one per key, undo works, automatic ones can't be faked", async () => {
  const t = A.staff.token, one = message(A);
  await good(rest(t, "POST", "messages", one));
  await refused(rest(A.owner.token, "POST", "messages", message(A, { key: one.key })), "23505");
  await good(rest(t, "PATCH", `messages?id=eq.${one.id}`, { status: "sent" }));
  assert.equal((await good(rest(t, "DELETE", `messages?id=eq.${one.id}`))).length, 1);
  await refused(rest(t, "POST", "messages", message(A, { via: "auto" })), "42501");
  await refused(rest(t, "POST", "messages", message(A, { status: "delivered" })), "42501");
  await refused(rest(t, "POST", "messages", message(A, { status: "queued" })), "42501");
  const two = message(A);
  await good(rest(t, "POST", "messages", two));
  await refused(rest(t, "PATCH", `messages?id=eq.${two.id}`, { status: "queued" }), "42501");
  await refused(rest(t, "PATCH", `messages?id=eq.${two.id}`, { via: "auto" }), "42501");
  await refused(rest(t, "PATCH", `messages?id=eq.${two.id}`, { status: "failed" }), "42501");
  await refused(rest(t, "PATCH", `messages?id=eq.${two.id}`, { wa_id: "x" }), "42501");
});

test("a person can take over a waiting or failed message, and it never goes out twice", async () => {
  const S = await shop("takeover"), t = S.staff.token;
  const [wait, fail, sent] = await good(rest(SERVER, "POST", "messages", [waiting(S, { attempts: 0 }), waiting(S, { status: "failed", attempts: 1 }), waiting(S, { status: "sent", attempts: 1 })]));
  await nothing(rest(t, "PATCH", `messages?id=eq.${sent.id}`, { status: "opened", via: "tap" }));
  for (const m of [wait, fail]) assert.equal((await good(rest(t, "PATCH", `messages?id=eq.${m.id}`, { status: "opened", via: "tap" }))).length, 1);
  assert.deepEqual(await good(rpc(SERVER, "claim_messages", { p_business: S.business, p_limit: 10 })), []);
  await nothing(rest(t, "DELETE", `messages?id=eq.${fail.id}`));
  assert.equal((await good(rest(t, "PATCH", `messages?id=eq.${fail.id}`, { status: "failed" })))[0].status, "failed");
  assert.equal((await good(rest(t, "DELETE", `messages?id=eq.${wait.id}`))).length, 1);
});

test("overlapping runs never claim the same message", async () => {
  const S = await shop("claims");
  await good(rest(SERVER, "POST", "messages", Array.from({ length: 30 }, () => waiting(S))));
  await good(rest(SERVER, "POST", "messages", waiting(S, { next_try: new Date(Date.now() + 6e5).toISOString() })));
  const runs = await Promise.all(Array.from({ length: 6 }, () => good(rpc(SERVER, "claim_messages", { p_business: S.business, p_limit: 10 }))));
  const ids = runs.flat().map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
  while ((await good(rpc(SERVER, "claim_messages", { p_business: S.business, p_limit: 10 }))).map((m) => ids.push(m.id)).length);
  assert.equal(ids.length, 30, "all of them, once each, and not the one that must wait");
  assert.equal(new Set(ids).size, 30);
  assert.ok(runs.flat().every((m) => m.status === "sending" && m.attempts === 1));
});

test("a message whose run died becomes unsure and is not sent again", async () => {
  const S = await shop("stale");
  const [old, fresh] = await good(rest(SERVER, "POST", "messages", [
    waiting(S, { status: "sending", attempts: 1, updated_at: new Date(Date.now() - 11 * 6e4).toISOString() }), waiting(S, { status: "sending", attempts: 1, updated_at: new Date().toISOString() })]));
  assert.deepEqual(await good(rpc(SERVER, "claim_messages", { p_business: S.business, p_limit: 10 })), []);
  const now = Object.fromEntries((await good(rest(S.owner.token, "GET", "messages?select=*"))).map((m) => [m.id, m]));
  assert.equal(now[old.id].status, "unsure");
  assert.match(now[old.id].error, /Check the chat/);
  assert.equal(now[fresh.id].status, "sending");
});

test("delivery reports only move forward, and only through the right number", async () => {
  const S = await shop("reports"), number = `pn-${id()}`, wa = `wamid.${id()}`;
  await good(rest(SERVER, "POST", "connections", { business_id: S.business, phone_number_id: number, waba_id: "1" }));
  const [m] = await good(rest(SERVER, "POST", "messages", waiting(S, { status: "sent", attempts: 1, wa_id: wa })));
  const report = (status, phone = number, error = null) => good(rpc(SERVER, "message_status", { p_phone_number_id: phone, p_wa_id: wa, p_status: status, p_error: error }));
  const status = async () => (await good(rest(S.owner.token, "GET", `messages?id=eq.${m.id}`)))[0].status;
  assert.equal(await report("read", "someone-else"), false);
  assert.equal(await status(), "sent");
  assert.equal(await report("read"), true);
  for (const late of ["delivered", "sent", "failed", "nonsense"]) { assert.equal(await report(late), true); assert.equal(await status(), "read"); }
  const failing = `wamid.${id()}`;
  await good(rest(SERVER, "POST", "messages", waiting(S, { status: "sent", attempts: 1, wa_id: failing })));
  await good(rpc(SERVER, "message_status", { p_phone_number_id: number, p_wa_id: failing, p_status: "failed", p_error: "Not on WhatsApp" }));
  await good(rpc(SERVER, "message_status", { p_phone_number_id: number, p_wa_id: failing, p_status: "delivered", p_error: null }));
  const [f] = await good(rest(S.owner.token, "GET", `messages?wa_id=eq.${failing}`));
  assert.deepEqual([f.status, f.error], ["failed", "Not on WhatsApp"]);
});

test("deleting a customer removes everything about them", async () => {
  const S = await shop("erase");
  await good(rest(S.owner.token, "POST", "payments", pay(S, 100)));
  await good(rest(S.owner.token, "POST", "messages", message(S)));
  await good(rest(SERVER, "POST", "replies", { business_id: S.business, customer_id: S.customer, wa_id: id(), body: "ok", at: new Date().toISOString() }));
  await good(rest(S.owner.token, "DELETE", `customers?id=eq.${S.customer}`));
  for (const t of ["customers", "plans", "installments", "payments", "messages", "replies"]) assert.deepEqual(await good(rest(S.owner.token, "GET", `${t}?select=*`)), [], t);
});

test("a phone book is seen and thrown away by the owner only", async () => {
  await good(rest(SERVER, "POST", "contacts", { business_id: A.business, phone: phone(), name: "Private friend" }));
  const path = `contacts?business_id=eq.${A.business}`;
  for (const t of [A.staff.token, B.owner.token, stranger.token]) {
    assert.deepEqual(await good(rest(t, "GET", path)), []);
    await nothing(rest(t, "DELETE", path));
  }
  await refused(rest(A.owner.token, "POST", "contacts", { business_id: A.business, phone: phone(), name: "x" }), "42501");
  assert.equal((await good(rest(A.owner.token, "GET", path))).length, 1);
  assert.equal((await good(rest(A.owner.token, "DELETE", path))).length, 1);
});
