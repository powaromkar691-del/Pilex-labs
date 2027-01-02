// The engine, the starting wording and the WhatsApp templates. Run: node --test tests/engine.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../supabase/functions/_shared/engine.js";
import presets, { build } from "../supabase/functions/_shared/presets.js";
import { render, toTemplate, values } from "../supabase/functions/_shared/template.js";

let count = 0;
const id = (kind = "id") => `${kind}-${++count}`;
const person = (more = {}) => ({ id: id("customer"), name: "Sunita", phone: "919000000001", lang: "en", ok_service: "2026-01-01", ok_offers: "2026-01-01", stopped: null, ...more });
const plan = (customer, rows, more = {}) => ({ id: id("plan"), customer_id: customer.id, title: "Batch A", person: "Aarav", pause: null, stopped: false, payments: [], rows: rows.map(([due, amount]) => ({ id: id("row"), due, amount })), ...more });
const pay = (amount, date, more = {}) => ({ id: id("pay"), amount, date, mode: "UPI", ...more });
const shop = (preset = "coaching", more = {}) => ({ business: { id: "b", name: "Sweet Crumbs", pay: "", lang: "en" }, ...build(preset), customers: [], plans: [], dates: [], messages: [], ...more });
const typeOf = (data, label) => data.types.find((t) => t.label === label).id;
const ruleOf = (data, find) => data.rules.find((r) => Object.entries(find).every(([k, v]) => r[k] === v));
const record = (data, m, day, status = "sent") => data.messages.push({ id: id("message"), key: m.key, rule_id: m.rule_id, customer_id: m.customer_id, group_id: m.group_id, day, status, via: "tap", body: m.text });
/** Live through some days, sending everything that may be sent. Returns [day, message] pairs. */
const live = (data, from, to, { each, status = "sent" } = {}) => {
  const out = [];
  for (let d = from; d <= to; d = E.add(d, 1)) {
    each?.(d);
    for (const m of E.due(data, d)) if (!m.blocked) { record(data, m, d, status); out.push([d, m]); }
  }
  return out;
};
const one = (rows, more) => { const data = shop(), c = person(more?.customer); data.customers.push(c); data.plans.push(plan(c, rows, more?.plan)); return data; };
const days = (sent) => sent.map(([d]) => d);

test("an installment is announced 3 days before, on the day, 3 days after, then every 7 days", () => {
  const data = one([["2027-01-10", 5000]]);
  assert.deepEqual(days(live(data, "2027-01-01", "2027-01-31")), ["2027-01-07", "2027-01-10", "2027-01-13", "2027-01-20", "2027-01-27"]);
});

test("the texts carry the right amounts, dates and names", () => {
  const data = one([["2027-01-10", 5000], ["2027-02-10", 7000]], { plan: { payments: [] } });
  data.business.pay = "UPI: sweet@bank";
  data.plans[0].payments.push(pay(2000, "2026-12-01"));
  const [m] = E.due(data, "2027-01-07");
  assert.match(m.text, /Hello Sunita, .* Batch A \(Aarav\)/);
  for (const line of ["Amount: ₹3,000", "Due on: 10 Jan 2027", "Paid so far: ₹2,000", "Total balance: ₹10,000", "UPI: sweet@bank"]) assert.ok(m.text.split("\n").includes(line), line);
  assert.equal(m.vars.next, "₹3,000, 10 Jan 2027");
  assert.doesNotMatch(m.text, /[{}]/);
  data.business.pay = "";
  assert.doesNotMatch(E.due(data, "2027-01-07")[0].text, /\n\n|UPI/);
});

test("a message about the customer themselves drops the name in brackets", () => {
  for (const who of ["", "Sunita", " sunita "]) {
    const [m] = E.due(one([["2027-01-10", 5000]], { plan: { person: who } }), "2027-01-07");
    assert.match(m.text, /for Batch A\.\n/);
    assert.ok(m.vars.person.trim());
  }
});

test("reminders stop the moment everything is paid", () => {
  const data = one([["2027-01-10", 5000]]);
  const sent = live(data, "2027-01-01", "2027-03-31", { each: (d) => { if (d === "2027-01-15") data.plans[0].payments.push(pay(5000, d)); } });
  assert.deepEqual(sent.map(([d, m]) => [d, m.money]), [["2027-01-07", "installment"], ["2027-01-10", "installment"], ["2027-01-13", "installment"], ["2027-01-15", "cleared"]]);
  assert.match(sent.at(-1)[1].text, /₹5,000 on 15 Jan 2027.*fully paid/);
});

test("a part payment settles the oldest installment first and the reminder shows only what is left", () => {
  const p = plan(person(), [["2027-02-10", 4000], ["2027-01-10", 4000], ["2027-03-10", 2000]], { payments: [pay(5000, "2027-01-02")] });
  const a = E.account(p);
  assert.deepEqual(a.rows.map((r) => [r.due, r.paid, r.left]), [["2027-01-10", 4000, 0], ["2027-02-10", 1000, 3000], ["2027-03-10", 0, 2000]]);
  assert.deepEqual([a.total, a.paid, a.remaining, a.next.due], [10000, 5000, 5000, "2027-02-10"]);
  assert.equal(E.overdue(p, "2027-02-10"), 0);
  assert.equal(E.overdue(p, "2027-02-11"), 3000);
  assert.equal(E.overdue({ ...p, stopped: true }, "2027-05-01"), 0);
  assert.equal(E.account({ rows: [], payments: [] }).remaining, 0);
});

test("a paid installment is not announced, the next unpaid one is", () => {
  const data = one([["2027-01-10", 4000], ["2027-02-10", 4000]], { plan: { payments: [pay(4000, "2026-12-20")] } });
  assert.deepEqual(days(live(data, "2027-01-01", "2027-02-10")), ["2027-02-07", "2027-02-10"]);
});

test("nobody gets a second reminder for one plan on the same day", () => {
  const data = one([["2027-01-10", 4000], ["2027-01-13", 4000]]); // on the 10th: due today, and the other is 3 days away
  const first = E.due(data, "2027-01-10");
  assert.equal(first.length, 1);
  assert.equal(first[0].days, 0);
  record(data, first[0], "2027-01-10");
  assert.deepEqual(E.due(data, "2027-01-10"), []);
  assert.equal(E.due(data, "2027-01-11")[0].days, -3);
});

test("the same is true when today's one was skipped, or its rule was switched off afterwards", () => {
  const data = one([["2027-01-10", 4000], ["2027-01-13", 4000]]), [m] = E.due(data, "2027-01-10");
  record(data, m, "2027-01-10", "skipped");
  ruleOf(data, { id: m.rule_id }).enabled = false;
  assert.deepEqual(E.due(data, "2027-01-10"), []);
});

test("one date never brings two messages: a later stage replaces an earlier one", () => {
  const data = one([["2027-01-10", 4000]]);
  data.rules.push({ ...ruleOf(data, { money: "installment", days: -3 }), id: "minus1", days: -1 });
  assert.deepEqual(live(data, "2027-01-09", "2027-01-10").map(([d, m]) => [d, m.days]), [["2027-01-09", -1], ["2027-01-10", 0]]);
  const enquiry = shop(), c = person();
  enquiry.customers.push(c);
  enquiry.dates.push({ id: "e", customer_id: c.id, type_id: typeOf(enquiry, "Admission enquiry"), person: "", date: "2027-01-01", closed: false });
  assert.deepEqual(live(enquiry, "2027-01-05", "2027-01-08").map(([d, m]) => [d, m.days]), [["2027-01-05", 4]]); // the +1 message does not follow the +4 one
});

test("a missed day: 3 days before can still go out until the day, the day itself passes", () => {
  const before = one([["2027-01-10", 5000]]);
  assert.equal(E.due(before, "2027-01-09")[0].days, -3);
  assert.deepEqual(E.due(before, "2027-01-11"), []);
  assert.deepEqual(E.due(before, "2027-01-12"), []);
  assert.equal(E.due(before, "2027-01-13")[0].days, 3);
  const late = one([["2027-01-10", 5000]]); // first looked at 20 days late: 7 days are counted from when it was sent
  assert.deepEqual(days(live(late, "2027-01-30", "2027-02-10")), ["2027-01-30", "2027-02-06"]);
});

test("several late installments go in one message with one total, and each has its own round of follow-ups", () => {
  const data = one([["2027-01-10", 4000], ["2027-02-10", 4000]]), rule = ruleOf(data, { money: "installment", days: 3 });
  rule.times = 2;
  const sent = live(data, "2027-01-11", "2027-04-01").filter(([, m]) => m.days === 3);
  assert.deepEqual(days(sent), ["2027-01-13", "2027-01-20", "2027-02-13", "2027-02-20"]);
  assert.match(sent[2][1].text, /due by 10 Feb 2027[\s\S]*Amount: ₹8,000/);
});

test("a long gap between follow-ups is not pushed away for ever by the monthly reminders", () => {
  const data = one(E.split(12000, 12, "2027-01-10").map((r) => [r.due, r.amount]));
  ruleOf(data, { money: "installment", days: 3 }).every = 30;
  assert.ok(live(data, "2027-01-01", "2027-12-31").filter(([, m]) => m.days === 3).length >= 9);
});

test("a receipt shows the balance after that payment, and the next installment", () => {
  const data = one([["2027-01-10", 4000], ["2027-02-10", 4000]]);
  data.plans[0].payments.push(pay(1000, "2027-01-05"), pay(4000, "2027-01-04"));
  const [a, b] = E.due(data, "2027-01-05");
  assert.match(a.text, /received: ₹4,000\nDate: 4 Jan 2027\nPaid so far: ₹4,000 out of ₹8,000\nBalance: ₹4,000\nNext installment: ₹4,000, 10 Feb 2027/);
  assert.match(b.text, /received: ₹1,000[\s\S]*Paid so far: ₹5,000[\s\S]*Balance: ₹3,000\nNext installment: ₹3,000, 10 Feb 2027/);
  record(data, a, "2027-01-05"); record(data, b, "2027-01-05");
  assert.deepEqual(E.due(data, "2027-01-06"), []);
});

test("receipts are offered for 3 days, never for old or future payments", () => {
  const data = one([["2027-06-10", 4000]]);
  data.plans[0].payments.push(pay(1000, "2027-01-05"));
  assert.deepEqual(["2027-01-04", "2027-01-05", "2027-01-08", "2027-01-09"].map((d) => E.due(data, d).length), [0, 1, 1, 0]);
});

test("the payment that clears the plan brings one message, not two", () => {
  const data = one([["2027-01-10", 4000]]);
  data.plans[0].payments.push(pay(3000, "2027-01-05", { created_at: "2027-01-05T11:00:00Z" }), pay(1000, "2027-01-05", { created_at: "2027-01-05T10:00:00Z" }));
  const all = E.due(data, "2027-01-05");
  assert.equal(all.length, 1);
  assert.equal(all[0].money, "cleared");
  assert.match(all[0].text, /₹3,000/); // the later one, whatever order the rows arrive in
});

test("someone who paid today or yesterday is not chased", () => {
  const data = one([["2027-01-10", 4000]]);
  const reminders = (d) => E.due(data, d).filter((m) => m.money === "installment");
  assert.equal(reminders("2027-01-20").length, 1);
  data.plans[0].payments.push(pay(1000, "2027-01-20"));
  assert.equal(reminders("2027-01-20").length, 0);
  assert.equal(reminders("2027-01-21").length, 0);
  assert.equal(reminders("2027-01-22").length, 1);
});

test("moving a due date starts its reminders again", () => {
  const data = one([["2027-01-10", 4000]]);
  live(data, "2027-01-05", "2027-01-08");
  assert.equal(data.messages.length, 1);
  data.plans[0].rows[0].due = "2027-01-25";
  assert.deepEqual(days(live(data, "2027-01-09", "2027-01-25")), ["2027-01-22", "2027-01-25"]);
});

test("a paused plan waits for its date, a stopped plan stays quiet", () => {
  const data = one([["2027-01-10", 4000]], { plan: { pause: "2027-01-18" } });
  assert.deepEqual(days(live(data, "2027-01-05", "2027-01-26")), ["2027-01-18", "2027-01-25"]);
  const paid = one([["2027-01-10", 4000]], { plan: { pause: "2027-02-18", payments: [pay(500, "2027-01-12")] } });
  assert.deepEqual(E.due(paid, "2027-01-12").map((m) => m.money), ["payment"]); // receipts still go out
  const stopped = one([["2027-01-10", 4000]], { plan: { stopped: true, payments: [pay(500, "2027-01-12")] } });
  assert.deepEqual(live(stopped, "2027-01-01", "2027-03-01"), []);
});

test("without permission a message is held back, and STOP beats permission", () => {
  const data = one([["2027-01-10", 4000]], { customer: { ok_service: null } });
  data.dates.push({ id: "d", customer_id: data.customers[0].id, type_id: typeOf(data, "Birthday"), person: "", date: "01-07", closed: false });
  const blocked = () => Object.fromEntries(E.due(data, "2027-01-07").map((m) => [m.kind, m.blocked]));
  assert.deepEqual(blocked(), { service: "permission", offers: "" });
  Object.assign(data.customers[0], { ok_service: "2026-01-01", ok_offers: null });
  assert.deepEqual(blocked(), { service: "", offers: "permission" });
  Object.assign(data.customers[0], { ok_offers: "2026-01-01", stopped: "2027-01-06" });
  assert.deepEqual(blocked(), { service: "stopped", offers: "stopped" });
  assert.deepEqual(E.ahead(data, "2027-01-07", 7), []);
});

const birthday = (date, more = {}) => {
  const data = shop("cakes"), c = person();
  data.customers.push(c);
  data.dates.push({ id: id("date"), customer_id: c.id, type_id: typeOf(data, "Birthday"), person: "Aarav", date, closed: false, ...more });
  return data;
};

test("birthdays come every year, 5 days before and on the day, across the new year too", () => {
  const data = birthday("01-03"), sent = live(data, "2026-12-01", "2028-01-31");
  assert.deepEqual(days(sent), ["2026-12-29", "2027-01-03", "2027-12-29", "2028-01-03"]);
  assert.match(sent[0][1].text, /a birthday \(Aarav\) is coming up on 3 Jan\./);
  assert.equal(sent[0][1].date, "2027-01-03");
  assert.match(sent[1][1].text, /^Happy birthday, Aarav!/);
});

test("29 February is kept on the 28th in other years", () => {
  assert.deepEqual(days(live(birthday("02-29"), "2027-02-01", "2028-03-31")), ["2027-02-23", "2027-02-28", "2028-02-24", "2028-02-29"]);
});

test("a missed birthday is not wished late, and a closed date is quiet", () => {
  assert.deepEqual(E.due(birthday("01-03"), "2027-01-04"), []);
  assert.deepEqual(live(birthday("01-03", { closed: true }), "2026-12-01", "2027-02-01"), []);
});

test("a follow-up after a yearly date near the new year works", () => {
  const data = birthday("12-30"), rule = ruleOf(data, { type_id: typeOf(data, "Birthday"), days: 0 });
  data.rules.push({ ...rule, id: "after", days: 5 });
  assert.deepEqual(live(data, "2027-01-01", "2027-01-20").map(([d, m]) => [d, m.key]), [["2027-01-04", `after|${data.dates[0].id}|2026-12-30|1`]]);
});

test("admission follow-ups end after their number of times, or when the enquiry is closed", () => {
  const start = () => { const data = shop(), c = person(); data.customers.push(c); data.dates.push({ id: "e", customer_id: c.id, type_id: typeOf(data, "Admission enquiry"), person: "", date: "2027-01-01", closed: false }); return data; };
  assert.deepEqual(days(live(start(), "2027-01-01", "2027-12-31")), ["2027-01-02", "2027-01-05", "2027-01-12", "2027-01-19"]);
  const data = start();
  assert.deepEqual(days(live(data, "2027-01-01", "2027-12-31", { each: (d) => { if (d === "2027-01-10") data.dates[0].closed = true; } })), ["2027-01-02", "2027-01-05"]);
  const late = start(); // the first one went out a day before the second stage: leave a gap
  assert.deepEqual(days(live(late, "2027-01-04", "2027-01-08")), ["2027-01-04", "2027-01-06"]);
});

test("which statuses count as done", () => {
  const data = one([["2027-01-10", 4000]]), [m] = E.due(data, "2027-01-07");
  for (const status of ["sent", "skipped", "sending", "delivered", "read", "failed", "unsure"]) {
    data.messages = []; record(data, m, "2027-01-07", status);
    assert.deepEqual(E.due(data, "2027-01-08"), [], status);
  }
  for (const status of ["opened", "queued", "cancelled"]) {
    data.messages = []; record(data, m, "2027-01-07", status);
    assert.equal(E.due(data, "2027-01-07")[0]?.key, m.key, status);
  }
  // A waiting follow-up keeps its own number, so the server can find it again.
  const [late] = E.due(data, "2027-01-13");
  data.messages = []; record(data, late, "2027-01-13", "queued");
  assert.equal(E.due(data, "2027-01-13")[0].key, late.key);
});

test("switched-off rules, missing customers and plans without installments are quiet", () => {
  const data = one([["2027-01-10", 4000]]);
  data.plans.push(plan({ id: "gone" }, [["2027-01-10", 1]]), plan(data.customers[0], [], { payments: [pay(5, "2027-01-07")] }));
  assert.equal(E.due(data, "2027-01-07").length, 1);
  data.rules.forEach((r) => { r.enabled = false; });
  assert.deepEqual(E.due(data, "2027-01-07"), []);
});

test("the language is the customer's, with their month names, and English when it is not written", () => {
  const data = one([["2027-02-10", 4000]], { customer: { lang: "mr" } });
  assert.match(E.due(data, "2027-02-07")[0].text, /^नमस्कार Sunita[\s\S]*10 फेब्रुवारी 2027/);
  data.customers[0].lang = "hi";
  assert.match(E.due(data, "2027-02-07")[0].text, /^नमस्ते Sunita जी[\s\S]*10 फ़रवरी 2027/);
  ruleOf(data, { money: "installment", days: -3 }).text.hi = "  ";
  assert.match(E.due(data, "2027-02-07")[0].text, /^Hello Sunita[\s\S]*10 Feb 2027/);
});

test("coming up lists each message once, on its first day", () => {
  const data = one([["2027-01-10", 4000]]);
  assert.deepEqual(E.ahead(data, "2027-01-01", 14).map((m) => [m.on_day, m.days]), [["2027-01-07", -3], ["2027-01-10", 0], ["2027-01-13", 3]]);
  assert.deepEqual(E.ahead(data, "2027-01-07", 2), []); // it is due today, so it is not "coming"
});

test("installments split evenly and month ends behave", () => {
  assert.deepEqual(E.split(10000, 3, "2027-01-31"), [{ due: "2027-01-31", amount: 3333 }, { due: "2027-02-28", amount: 3333 }, { due: "2027-03-31", amount: 3334 }]);
  assert.deepEqual(E.split(2, 5, "2027-01-01").map((r) => r.amount), [1, 1]);
  assert.equal(E.addMonths("2027-11-30", 3), "2028-02-29");
  assert.equal(E.addMonths("2027-01-31", -2), "2026-11-30");
  assert.equal(E.addMonths("2027-12-15", 12), "2028-12-15");
  assert.equal(E.add("2028-02-28", 1), "2028-02-29");
  assert.equal(E.diff("2027-03-01", "2027-02-01"), 28);
});

test("today is the day in India, not on the server", () => {
  assert.equal(E.todayIn("Asia/Kolkata", new Date("2026-12-31T18:29:00Z")), "2026-12-31");
  assert.equal(E.todayIn("Asia/Kolkata", new Date("2026-12-31T18:31:00Z")), "2027-01-01");
  assert.match(E.todayIn(), /^\d{4}-\d\d-\d\d$/);
});

test("phone numbers typed in any usual way", () => {
  const ok = "919876543210";
  for (const typed of ["9876543210", "98765 43210", "+91 98765-43210", "09876543210", "919876543210", "0091 9876543210", "+91 09876543210", "0919876543210", " (98765) 43210 ", "९८७६५४३२१०"]) assert.equal(E.phone(typed), ok, typed);
  assert.equal(E.phone("9198765432"), "919198765432"); // ten digits that happen to start with 91
  assert.equal(E.phone("+971 50 123 4567"), "971501234567");
  for (const typed of ["", "12345", "1234567890", "98765432101", "+91 1234567890", "+911234", "abc", null, undefined]) assert.equal(E.phone(typed), "", String(typed));
});

test("rupees the Indian way", () => {
  assert.deepEqual([0, 999, 1000, 100000, 12345678].map(E.money), ["₹0", "₹999", "₹1,000", "₹1,00,000", "₹1,23,45,678"]);
});

test("filling is safe with odd words and names", () => {
  assert.equal(E.fill("Hi {name} {foo} {constructor}", { name: "{business}", business: "X" }), "Hi {business} {foo} {constructor}");
  assert.equal(E.fill("A\n{pay}\nB ({person}).", { name: "Riya", person: "", pay: "" }), "A\nB.");
  assert.equal(E.link("919876543210", "₹5 & more\nनमस्कार"), `https://wa.me/919876543210?text=${encodeURIComponent("₹5 & more\nनमस्कार")}`);
});

/* ---------------------------------------------------------------- templates */

const every = [];
for (const key of Object.keys(presets)) {
  const { types, rules } = build(key);
  for (const rule of rules) for (const [lang] of E.LANGS) every.push({ key, rule, lang, label: types.find((t) => t.id === rule.type_id)?.label });
}

test("every starting message is written in all three languages and WhatsApp would accept its form", () => {
  for (const { key, rule, lang, label } of every) for (const pay of ["", "UPI: sweet@bank"]) {
    const where = `${key} ${rule.money ?? label} ${rule.days} ${lang}`, t = toTemplate(rule, lang, { name: "Sweet Crumbs", pay }, label);
    assert.deepEqual(t.problems, [], where);
    assert.equal(t.language, lang, where);
    assert.match(t.name, /^[a-z0-9_]{5,512}$/, where);
    assert.equal(t.category, rule.kind === "offers" ? "MARKETING" : "UTILITY");
    assert.equal(t.body.includes("UPI"), pay !== "" && rule.text[lang].includes("{pay}"), where);
    assert.deepEqual([...rule.text[lang].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort(), [...rule.text.en.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort(), where);
    const example = t.components[0].example?.body_text_named_params ?? [];
    assert.deepEqual(example.map((e) => e.param_name), t.params);
    assert.ok(example.every((e) => e.example && e.example !== "-"), where);
    // Meta is reported to refuse a template that is mostly variables. Keep well clear of that.
    const fixed = t.body.replace(/\{\{.*?\}\}/g, " ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    assert.ok(fixed > 2 * t.params.length, `${where}: ${fixed} words for ${t.params.length} variables`);
  }
});

test("template names follow the wording", () => {
  const rule = build("cakes").rules[0], shopA = { name: "Sweet Crumbs", pay: "" }, name = (r, l = "en", b = shopA, label = "Birthday") => toTemplate(r, l, b, label).name;
  assert.match(name(rule), /^birthday_before5_[a-z0-9]{11}$/);
  assert.equal(name(rule), name({ ...rule }));
  const changed = [name(rule), name(rule, "hi"), name({ ...rule, kind: "service" }), name({ ...rule, text: { ...rule.text, en: rule.text.en + "!" } }), name(rule, "en", { ...shopA, name: "Other" })];
  assert.equal(new Set(changed).size, 5);
  assert.match(name(rule, "en", shopA, "वाढदिवस"), /^date_before5_/);
  assert.equal(name({ ...rule, text: { en: rule.text.en } }, "mr"), name(rule)); // not written in Marathi: the English template is used
});

test("problems are found and explained", () => {
  const check = (en, more = {}) => toTemplate({ money: "installment", type_id: null, days: 0, kind: "service", text: { en }, ...more }, "en", { name: "Shop", pay: "" }).problems;
  assert.deepEqual(check("Hello {name}, pay {amount} today."), []);
  for (const [text, word] of [["{name}, hello.", /start/], ["Hello {name}", /end/], ["Hello {name}, {amount} {due} please.", /side by side/], ["Hello {name}\n{amount}.", /side by side/], ["Hello {name}, {name}.", /only once/],
    ["Hello {nam}, hi.", /\{nam\} cannot/], ["Hello {नाव}, hi.", /cannot/], ["Hello {name, hi.", /bracket/], ["Hello {name}} hi.", /bracket/], ["", /empty/], ["a".repeat(1025), /1025/]]) {
    const found = check(text);
    assert.equal(found.length, 1, `${text}: ${found}`);
    assert.match(found[0], word);
  }
  assert.equal(check("a".repeat(1024)).length, 0);
  assert.match(check("Hello {name}, {received} today.")[0], /\{received\} cannot/); // that word belongs to receipts
  assert.deepEqual(check("Hello {name}, regards {business}"), []); // the business name is fixed text
});

test("a business name or payment line cannot break a template", () => {
  const rule = ruleOf(build("coaching"), { money: "installment", days: 0 });
  const t = toTemplate(rule, "en", { name: "A {{1}} $& B", pay: "UPI:\t\n x@y {name}" });
  assert.deepEqual(t.problems, []);
  assert.ok(t.body.includes("UPI: x@y (name)") && t.body.endsWith("A ((1)) $& B"));
  assert.equal(t.params.filter((p) => p === "name").length, 1);
});

test("values are never empty and never carry line breaks, and the record matches what is sent", () => {
  const data = one([["2027-01-10", 4000]], { plan: { person: "", title: "Batch\tA\n     evening" } }), [m] = E.due(data, "2027-01-07");
  const t = toTemplate(ruleOf(data, { id: m.rule_id }), "en", data.business), sent = values(t, m.vars);
  assert.deepEqual(sent.map((v) => v.parameter_name), t.params);
  for (const v of sent) { assert.equal(v.type, "text"); assert.ok(v.text); assert.doesNotMatch(v.text, /[\n\t]| {2}/); }
  assert.equal(sent.find((v) => v.parameter_name === "person").text, "Sunita");
  assert.equal(values({ params: ["next"] }, { next: "" })[0].text, "-");
  assert.match(render(t, m.vars), /for Batch A evening \(Sunita\)\.\nAmount: ₹4,000/);
  assert.doesNotMatch(render(t, m.vars), /\{\{/);
});

/* ---------------------------------------------------------------- a whole year */

test("a year, day by day, for 60 mixed customers", () => {
  let seed = 7;
  const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, upTo = (n) => Math.floor(random() * n);
  for (const preset of Object.keys(presets)) {
    const data = shop(preset), start = "2026-12-20", end = "2028-01-10", cleared = new Map();
    for (let i = 0; i < 60; i++) {
      const c = person({ name: `Customer ${i}`, lang: ["en", "hi", "mr"][i % 3], ok_service: i % 11 ? "2026-01-01" : null, ok_offers: i % 7 ? "2026-01-01" : null });
      data.customers.push(c);
      for (let k = 0; k < i % 3; k++) {
        const rows = E.split(1000 + upTo(50000), 1 + upTo(12), E.add(start, upTo(120) - 30));
        if (i % 5 === 0) rows.forEach((r, n) => { r.due = E.add(rows[0].due, n * 7); }); // weekly
        data.plans.push(plan(c, rows.map((r) => [r.due, r.amount]), { person: k ? "" : `Child ${i}` }));
      }
      for (const t of data.types) if (random() < 0.6) data.dates.push({ id: id("date"), customer_id: c.id, type_id: t.id, person: "", closed: false, date: t.repeat === "yearly" ? E.add("2028-01-01", upTo(366)).slice(5) : E.add(start, upTo(200)) });
    }
    const keys = new Set(), perDay = new Set();
    let total = 0;
    for (let d = start; d <= end; d = E.add(d, 1)) {
      for (const p of data.plans) {
        const left = E.account(p).remaining;
        if (left && random() < 0.02) p.payments.push(pay(random() < 0.3 ? left : 1 + upTo(left), d));
        if (random() < 0.002) p.pause = E.add(d, 10);
        if (!E.account(p).remaining && !cleared.has(p.id)) cleared.set(p.id, d);
      }
      if (random() < 0.02) data.customers[upTo(60)].stopped = d;
      if (random() < 0.05) continue; // nobody looked at the app today
      for (const m of E.due(data, d)) {
        const c = data.customers.find((x) => x.id === m.customer_id);
        assert.doesNotMatch(m.text, /[{}]|undefined|NaN/);
        if (m.blocked) { assert.ok(c.stopped || !c.ok_service || !c.ok_offers); continue; }
        assert.ok(!c.stopped && (m.kind === "offers" ? c.ok_offers : c.ok_service));
        assert.ok(!keys.has(m.key), `sent twice: ${m.key}`);
        keys.add(m.key);
        if (m.money === "installment") {
          assert.ok(!perDay.has(m.group_id + d), "two reminders for one plan in a day");
          perDay.add(m.group_id + d);
          assert.ok(!cleared.has(m.group_id), "a reminder after everything was paid");
        } else if (m.money) assert.equal(m.money === "cleared", cleared.has(m.group_id));
        const t = toTemplate(data.rules.find((r) => r.id === m.rule_id), c.lang, data.business);
        assert.deepEqual(t.problems, []);
        assert.ok(values(t, m.vars).every((v) => v.text !== "-"), `${m.key} has an empty value`);
        if (random() < 0.95) record(data, m, d, random() < 0.1 ? "skipped" : "sent"); else keys.delete(m.key); // left for tomorrow
        total++;
      }
    }
    assert.ok(total > 150, `${preset}: only ${total}`);
    // Follow-ups about one plan are never closer than the rule says.
    for (const p of data.plans) {
      const after = data.messages.filter((m) => m.group_id === p.id && m.rule_id === ruleOf(data, { money: "installment", days: 3 }).id).map((m) => m.day);
      after.slice(1).forEach((d, i) => assert.ok(E.diff(d, after[i]) >= 7));
    }
  }
});

test("a large list is still quick", () => {
  const data = shop();
  for (let i = 0; i < 3000; i++) { const c = person(); data.customers.push(c); data.plans.push(plan(c, E.split(12000, 12, "2027-01-10").map((r) => [r.due, r.amount]))); }
  for (const p of data.plans) for (let i = 0; i < 5; i++) data.messages.push({ id: id(), key: `x|${p.id}|${i}`, customer_id: p.customer_id, group_id: p.id, day: "2026-12-01", status: "sent" });
  const from = performance.now();
  assert.equal(E.due(data, "2027-01-07").length, 3000);
  assert.ok(performance.now() - from < 2000);
});
