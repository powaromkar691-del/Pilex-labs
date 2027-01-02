// Made-up people for the demo. Dates move with today, so every kind of message always has an example.
// Indian mobile numbers never start with 0, so these numbers can't belong to anyone.
import presets, { build } from "../supabase/functions/_shared/presets.js";
import { add, addMonths, due, split } from "../supabase/functions/_shared/engine.js";

const id = () => crypto.randomUUID();

export function sample(preset, today) {
  const kind = presets[preset], { types, rules } = build(preset);
  const business = {
    id: id(), name: preset === "cakes" ? "Sample Cake Shop" : preset === "coaching" ? "Sample Classes" : "Sample Business", preset,
    person_label: kind.person_label, plan_label: kind.plan_label, pay: "UPI: sample@upi", lang: "mr", send_mode: "tap", send_hour: 10, daily_cap: 200,
  };
  const data = { business, types, rules, customers: [], plans: [], dates: [], messages: [] };
  const replies = [], activity = [];
  let n = 0;
  const person = (name, lang, more = {}) => {
    const row = { id: id(), business_id: business.id, name, lang, phone: "910000000" + String(++n).padStart(3, "0"), ok_service: add(today, -40), ok_offers: add(today, -40), stopped: null, stop_note: null, ...more };
    data.customers.push(row);
    return row.id;
  };
  const plan = (customer_id, title, who, rows, paid = []) => data.plans.push({
    id: id(), customer_id, title, person: who, pause: null, stopped: false,
    rows: rows.map((r) => ({ id: id(), ...r })),
    payments: paid.map(([date, amount, mode = "UPI"]) => ({ id: id(), date, amount, mode, created_at: date + "T06:00:00Z" })),
  });
  const type = (label) => types.find((t) => t.label === label);
  const date = (customer_id, label, who, on) => data.dates.push({ id: id(), customer_id, type_id: type(label).id, person: who, date: type(label).repeat === "yearly" ? on.slice(5) : on, closed: false });

  if (preset === "coaching") {
    const science = "Class 10 Science", neet = "NEET batch";
    plan(person("Sunita Patil", "mr"), science, "Aarav", split(18000, 3, add(today, 3)));
    plan(person("Rakesh Gupta", "hi"), neet, "Riya", [-1, 0, 1, 2].map((m) => ({ due: addMonths(today, m), amount: 15000 })), [[addMonths(today, -1), 15000]]);
    const farida = person("Farida Shaikh", "en");
    plan(farida, science, "Zoya", split(18000, 3, add(today, -3)), [[add(today, -20), 2000, "Cash"]]);
    plan(person("Meera Joshi", "mr"), neet, "Om", split(60000, 4, addMonths(add(today, 12), -1)), [[today, 15000]]);
    plan(person("Prakash Rao", "en"), science, "Kavya", split(18000, 2, addMonths(today, -1)), [[addMonths(today, -1), 9000], [today, 9000, "Bank"]]);
    date(person("Anita Kulkarni", "mr"), "Admission enquiry", "Isha", add(today, -1));
    date(person("Manoj Yadav", "hi"), "Admission enquiry", "Rohan", add(today, -4));
    date(person("Neha Verma", "hi"), "Birthday", "", today);
    date(farida, "Birthday", "Zoya", add(today, 4));
    plan(person("Vikas More", "mr", { ok_service: null, ok_offers: null }), science, "Tanvi", split(18000, 3, add(today, 2)));
    plan(person("Deepa Nair", "en", { stopped: add(today, -6), stop_note: "Replied STOP on WhatsApp" }), science, "Arjun", split(18000, 3, add(today, -10)));
    plan(person("Sachin Pawar", "mr"), neet, "Siddhi", split(60000, 4, today));
    plan(person("Kiran Bhosale", "mr"), science, "Sara", split(18000, 3, add(today, 8)));
    replies.push({ id: id(), customer_id: farida, body: "Hello sir, I will pay on Friday evening.", at: new Date(Date.now() - 36e5).toISOString(), seen: false });
  } else {
    const special = type("Birthday") && type("Anniversary");
    const first = person("Pooja Deshpande", "mr");
    date(first, "Birthday", "Anvi", add(today, preset === "cakes" ? 5 : 4));
    date(person("Rahul Mehta", "hi"), "Birthday", "", today);
    if (special) {
      date(person("Shalini Iyer", "en"), "Anniversary", "Shalini and Karthik", add(today, 5));
      date(person("Ganesh Shinde", "mr"), "Anniversary", "Ganesh and Swati", today);
      date(person("Nilesh Jadhav", "mr", { ok_offers: null }), "Birthday", "Vihaan", add(today, 3));
      date(person("Ritu Saxena", "hi", { stopped: add(today, -20), stop_note: "Replied STOP on WhatsApp" }), "Birthday", "Kabir", add(today, 4));
      date(person("Sana Sayyed", "en"), "Birthday", "Ayaan", add(today, 9));
      replies.push({ id: id(), customer_id: first, body: "Yes please, 1 kg chocolate. What is the price?", at: new Date(Date.now() - 24e5).toISOString(), seen: false });
    } else {
      const renewal = types.find((t) => t.repeat === "once").label;
      date(person("Shalini Iyer", "en"), renewal, "", add(today, 7));
      date(person("Ganesh Shinde", "mr"), renewal, "", add(today, -1));
    }
    plan(person("Amol Kadam", "mr"), "Wedding cake", "", [{ due: add(today, -7), amount: 3000 }, { due: add(today, 3), amount: 5000 }], [[add(today, -7), 3000]]);
    plan(person("Divya Reddy", "en"), "Two-tier birthday cake", "", [{ due: today, amount: 2400 }]);
    plan(person("Sanjay Tiwari", "hi"), "Office party cakes", "", [{ due: add(today, -3), amount: 4500 }]);
    plan(person("Leena D'Souza", "en"), "Christening cake", "", [{ due: today, amount: 2000 }, { due: add(today, 10), amount: 2500 }], [[today, 2000, "Cash"]]);
    plan(person("Harish Pai", "mr"), "Anniversary cake", "", [{ due: today, amount: 1800 }], [[today, 1800]]);
  }

  // One that "could not go by itself", and two that went out before.
  const failing = data.customers.find((c) => c.name === "Sachin Pawar" || c.name === "Divya Reddy"), waiting = due(data, today).find((m) => m.customer_id === failing.id);
  const stored = (m, more) => ({ id: id(), key: m.key, rule_id: m.rule_id, customer_id: m.customer_id, group_id: m.group_id, body: m.text, wa_id: null, error: null, attempts: 1, created_at: more.day + "T04:30:00Z", ...more });
  if (waiting) data.messages.push(stored(waiting, { day: today, status: "failed", via: "auto", error: "WhatsApp could not deliver it. Try it by hand." }));
  for (const [ago, status] of [[30, "read"], [33, "delivered"]]) {
    const day = add(today, -ago), past = due({ ...data, messages: [], plans: data.plans.map((p) => ({ ...p, payments: p.payments.filter((x) => x.date < day) })) }, day).find((m) => !m.blocked && !data.messages.some((x) => x.key === m.key));
    if (past) data.messages.push(stored(past, { day, status, via: "auto" }));
  }
  activity.push({ id: 1, at: new Date().toISOString(), action: "insert", subject: "payments", detail: { amount: preset === "coaching" ? 15000 : 2000, mode: "UPI", date: today }, user_id: null });
  return {
    data, replies, activity, subscription: { business_id: business.id, status: "trial", paid_until: add(today, 14), price_plan: null },
    connection: null, templates: [], members: [{ user_id: "you", role: "owner", email: "you@example.com" }], invites: [], prices: [],
  };
}
