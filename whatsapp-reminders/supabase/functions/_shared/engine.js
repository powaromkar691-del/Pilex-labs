/* The engine: a date + a customer + a message. It decides what goes out, to whom, and when to stop.
   It has no screen and no server code, so the app and the server run this same file.
   Dates are "YYYY-MM-DD" text, yearly dates are "MM-DD", and money is whole rupees. */

export const LANGS = [["en", "English"], ["hi", "Hindi"], ["mr", "Marathi"]];
export const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
  mr: ["जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून", "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"],
};
const KEEP = 6;    // a one-time follow-up missed on its day can still go out for this many days
const RECEIPT = 3; // a payment message is offered for this many days after the payment
const GAP = 2;     // smallest gap, in days, before a follow-up after any other message or a payment
const OPEN = new Set(["opened", "queued", "cancelled"]); // started, waiting or called off: not done yet

const pad = (n) => String(n).padStart(2, "0");
const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const iso = (n) => new Date(n * 864e5).toISOString().slice(0, 10);

/** A date as a day number, so days can be counted. */
export const num = (date) => { const [y, m, d] = date.split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
export const add = (date, days) => iso(num(date) + days);
export const diff = (a, b) => num(a) - num(b);
/** The same day of a later month. The 31st becomes the last day of a shorter month. */
export const addMonths = (date, n) => {
  const [y, m, d] = date.split("-").map(Number);
  const at = y * 12 + m - 1 + n, year = Math.floor(at / 12), month = at - year * 12 + 1;
  return `${year}-${pad(month)}-${pad(Math.min(d, lastDay(year, month)))}`;
};
/** A yearly date in one year. 29 February is kept on 28 February when there is no 29th. */
export const inYear = (date, year) => {
  const [m, d] = date.slice(-5).split("-").map(Number);
  return `${year}-${pad(m)}-${pad(Math.min(d, lastDay(year, m)))}`;
};
/** Today's date where the business is, not where the server is. */
export const todayIn = (timeZone = "Asia/Kolkata", now = new Date()) => {
  const part = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now).map((p) => [p.type, p.value]));
  return `${part.year}-${part.month}-${part.day}`;
};
export const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
export const day = (date, lang = "en", year = true) => {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${(MONTHS[lang] || MONTHS.en)[m - 1]}${year ? " " + y : ""}`;
};

const byDue = (a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
/** Oldest payment first. Two on the same day keep the order they were entered in. */
const inOrder = (payments) => payments.map((p, i) => [p, i]).sort(([a, i], [b, j]) =>
  a.date < b.date ? -1 : a.date > b.date ? 1 : (a.created_at || "") < (b.created_at || "") ? -1 : (a.created_at || "") > (b.created_at || "") ? 1 : i - j).map(([p]) => p);

/** What a plan looks like after its payments. Money settles the oldest installment first. */
export const account = (plan) => {
  const total = plan.rows.reduce((n, r) => n + r.amount, 0);
  const paid = plan.payments.reduce((n, p) => n + p.amount, 0);
  let pot = paid;
  const rows = [...plan.rows].sort(byDue).map((r) => {
    const used = Math.min(pot, r.amount);
    pot -= used;
    return { ...r, paid: used, left: r.amount - used };
  });
  return { total, paid, remaining: Math.max(0, total - paid), rows, next: rows.find((r) => r.left > 0) || null };
};
/** Rupees that should already have been paid. */
export const overdue = (plan, today) => plan.stopped ? 0 : account(plan).rows.filter((r) => r.due < today).reduce((n, r) => n + r.left, 0);

/** Split a total into monthly installments. The last one carries the rounding. */
export const split = (total, count, first) => {
  const n = Math.max(1, Math.min(count, total)), each = Math.floor(total / n);
  return Array.from({ length: n }, (_, i) => ({ due: addMonths(first, i), amount: i === n - 1 ? total - each * (n - 1) : each }));
};

/** Indian numbers may be typed any way, in Devanagari digits too. Returns digits with the country code, or "" if it cannot be a phone number. */
export const phone = (typed) => {
  const text = String(typed).trim().replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)), digits = text.replace(/\D/g, "");
  const abroad = text.startsWith("+") ? digits : text.startsWith("00") ? digits.slice(2) : "";
  if (abroad && !abroad.startsWith("91")) return /^[1-9]\d{7,14}$/.test(abroad) ? abroad : "";
  const local = (abroad ? abroad.slice(2) : digits).replace(/^0/, "");
  if (/^[6-9]\d{9}$/.test(local)) return "91" + local;
  return !abroad && /^91[6-9]\d{9}$/.test(local) ? local : "";
};

/** The words a rule may use in its message. */
export const words = (rule) => ["name", "person",
  ...(rule.money === "installment" ? ["plan", "amount", "due", "paid", "remaining", "total", "next"]
    : rule.money === "payment" ? ["plan", "received", "date", "paid", "remaining", "total", "next"]
    : rule.money === "cleared" ? ["plan", "received", "date", "total"] : ["date"]),
  "pay", "business"];
/** The language a customer will really read: their own if the message is written in it, or else English. */
export const spoken = (rule, lang) => (rule.text[lang] || "").trim() ? lang : "en";
export const wording = (rule, lang) => (rule.text[spoken(rule, lang)] || "").trim();

/** Fill the {words}. "({person})" disappears when the message is about the customer themselves, and a line holding only an empty word disappears too. */
export const fill = (text, vars) => {
  const same = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const v = { ...vars, person: vars.person || vars.name };
  return text
    .replace(/\s*\(\{person\}\)/g, (hit) => (same(v.person, v.name) ? "" : hit))
    .split("\n")
    .filter((line) => { const only = line.match(/^\s*\{(\w+)\}\s*$/); return !only || !(only[1] in v) || String(v[only[1]] ?? "") !== ""; })
    .join("\n")
    .replace(/\{(\w+)\}/g, (hit, key) => (Object.hasOwn(v, key) ? String(v[key] ?? "") : hit))
    .trim();
};

/** The rule whose turn it is. A later stage replaces an earlier one, so nobody gets two messages for one date. */
const stage = (rules, base, today) => {
  const at = diff(today, base);
  return rules
    .filter((r) => r.days < 0 ? at >= r.days && at < 0 : r.days === 0 ? at === 0 : at >= r.days && (r.every > 0 || at <= r.days + KEEP))
    .sort((a, b) => b.days - a.days)[0];
};
const newest = (list) => list.reduce((d, m) => (m.day > d ? m.day : d), "");
const group = (list, key) => { const map = new Map(); for (const x of list) map.get(x[key])?.push(x) ?? map.set(x[key], [x]); return map; };

/** Every message that is due on a day and is not done. Nobody blocked is left out: `blocked` says why it must not be sent. */
export const due = (data, today) => {
  const out = [], { business } = data;
  const customers = new Map(data.customers.map((c) => [c.id, c])), types = new Map(data.types.map((t) => [t.id, t]));
  const finished = data.messages.filter((m) => !OPEN.has(m.status));
  const done = new Set(finished.map((m) => m.key)), history = group(finished, "group_id");
  const active = data.rules.filter((r) => r.enabled);
  const reminders = new Set(data.rules.filter((r) => r.money === "installment").map((r) => r.id));

  const push = (customer, rule, key, group_id, date, extra) => {
    if (done.has(key)) return;
    const lang = spoken(rule, customer.lang), more = extra(lang);
    const vars = { name: customer.name, business: business.name, pay: business.pay || "", ...more, person: more.person || customer.name };
    out.push({
      key, rule_id: rule.id, money: rule.money ?? null, type_id: rule.type_id ?? null, days: rule.days, kind: rule.kind, customer_id: customer.id, group_id, date,
      blocked: customer.stopped ? "stopped" : (rule.kind === "offers" ? customer.ok_offers : customer.ok_service) ? "" : "permission",
      text: fill(wording(rule, lang), vars), vars,
    });
  };
  /** Which follow-up this is, 1 for the first, or 0 if none should go out today. */
  const turn = (rule, prefix, past, paidOn = "") => {
    const sent = past.filter((m) => m.key.startsWith(prefix)).length;
    if (sent && (!rule.every || (rule.times && sent >= rule.times))) return 0;
    const before = newest(past), same = newest(past.filter((m) => m.key.startsWith(rule.id + "|")));
    if (before && diff(today, before) < GAP) return 0;
    if (paidOn && diff(today, paidOn) < GAP) return 0;
    if (same && rule.every && diff(today, same) < rule.every) return 0;
    return sent + 1;
  };

  for (const plan of data.plans) {
    const customer = customers.get(plan.customer_id);
    if (!customer || plan.stopped || !plan.rows.length) continue;
    const payments = inOrder(plan.payments), now = account(plan), past = history.get(plan.id) || [];
    const shared = (a) => (lang) => ({
      person: plan.person, plan: plan.title, total: money(a.total), paid: money(a.paid), remaining: money(a.remaining),
      next: a.next ? `${money(a.next.left)}, ${day(a.next.due, lang)}` : "",
    });

    // Receipts. Each shows the balance as it was after that payment. The one that clears the plan replaces the others.
    payments.forEach((p, i) => {
      const ago = diff(today, p.date);
      if (ago < 0 || ago > RECEIPT || (now.remaining === 0 && i < payments.length - 1)) return;
      const rule = active.find((r) => r.money === (now.remaining === 0 ? "cleared" : "payment"));
      if (rule) push(customer, rule, `${rule.id}|${p.id}`, plan.id, p.date, (lang) => ({ ...shared(account({ ...plan, payments: payments.slice(0, i + 1) }))(lang), received: money(p.amount), date: day(p.date, lang) }));
    });

    const paidOn = payments.at(-1)?.date || "";
    if (now.remaining === 0 || (plan.pause && today < plan.pause)) continue;
    if (paidOn === today) continue; // the receipt already tells them the balance
    if (past.some((m) => m.day === today && reminders.has(m.key.split("|")[0]))) continue; // one reminder per plan per day

    const rules = active.filter((r) => r.money === "installment"), open = now.rows.filter((r) => r.left > 0);
    const coming = open.map((row) => ({ row, rule: stage(rules.filter((r) => r.days <= 0), row.due, today) }))
      .find(({ row, rule }) => rule && !done.has(`${rule.id}|${row.id}|${row.due}`));
    if (coming) {
      const { row, rule } = coming;
      push(customer, rule, `${rule.id}|${row.id}|${row.due}`, plan.id, row.due, (lang) => ({ ...shared(now)(lang), amount: money(row.left), due: day(row.due, lang) }));
      continue;
    }
    // Late ones go in one message with one total. The newest that is late enough decides the timing, so each installment gets its own round of follow-ups.
    const late = open.filter((r) => r.due < today), after = rules.filter((r) => r.days > 0);
    const row = late.findLast((r) => stage(after, r.due, today));
    if (!row) continue;
    const rule = stage(after, row.due, today), prefix = `${rule.id}|${row.id}|${row.due}|`, n = turn(rule, prefix, past, paidOn), by = late.at(-1).due;
    if (n) push(customer, rule, prefix + n, plan.id, by, (lang) => ({ ...shared(now)(lang), amount: money(late.reduce((sum, r) => sum + r.left, 0)), due: day(by, lang) }));
  }

  const year = Number(today.slice(0, 4));
  for (const item of data.dates) {
    const customer = customers.get(item.customer_id), type = types.get(item.type_id);
    if (!customer || !type || item.closed) continue;
    const yearly = type.repeat === "yearly", rules = active.filter((r) => r.type_id === type.id);
    // Last year and next year too, so a birthday on 2 January is remembered in December.
    for (const base of yearly ? [year - 1, year, year + 1].map((y) => inYear(item.date, y)) : [item.date]) {
      const rule = stage(rules, base, today);
      if (!rule) continue;
      const about = (lang) => ({ person: item.person, date: day(base, lang, !yearly) }), start = `${rule.id}|${item.id}|${base}`;
      if (rule.days <= 0) push(customer, rule, start, item.id, base, about);
      else {
        const n = turn(rule, start + "|", history.get(item.id) || []);
        if (n) push(customer, rule, `${start}|${n}`, item.id, base, about);
      }
      break;
    }
  }
  return out;
};

/** What is coming after today. Each message is listed once, on the first day it can go out. */
export const ahead = (data, today, days) => {
  const seen = new Set(due(data, today).map((m) => m.key)), out = [];
  for (let i = 1; i <= days; i++) {
    const on_day = add(today, i);
    for (const m of due(data, on_day)) {
      if (seen.has(m.key)) continue;
      seen.add(m.key);
      if (!m.blocked) out.push({ ...m, on_day });
    }
  }
  return out;
};

/** Opens WhatsApp with the message typed in. The person still presses send. */
export const link = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
