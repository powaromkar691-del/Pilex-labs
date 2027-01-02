import { account, add, addMonths, diff, inYear, LANGS, link, MONTHS, overdue, phone, split } from "../supabase/functions/_shared/engine.js";
import { ask, block, button, field, fillWith, h, icon, openDialog, screen, toast } from "./ui.js";
import { store } from "./store.js";
import { bubble, customer, leaf, money, number, offerReceipt, plural, typeOf, when } from "./parts.js";

const id = () => crypto.randomUUID();
const view = { search: "", filter: "all" };
const language = (code) => LANGS.find(([c]) => c === code)?.[1] ?? code;
const plansOf = (c) => store.data.plans.filter((p) => p.customer_id === c.id);
const datesOf = (c) => store.data.dates.filter((d) => d.customer_id === c.id);
const lateOf = (c) => plansOf(c).reduce((n, p) => n + overdue(p, store.today), 0);
const leftOf = (c) => plansOf(c).filter((p) => !p.stopped).reduce((n, p) => n + account(p).remaining, 0);

/* ---------------------------------------------------------------- the list */

export function customersScreen() {
  const filters = [["all", "All", () => true], ["late", "Late", (c) => lateOf(c) > 0], ["ask", "No permission", (c) => !c.stopped && (!c.ok_service || !c.ok_offers)], ["stopped", "Stopped", (c) => c.stopped]];
  const list = h("div.list");
  const draw = () => {
    const words = view.search.toLowerCase(), digits = words.replace(/\D/g, ""), test = filters.find(([key]) => key === view.filter)[2];
    const people = [...store.data.customers].sort((a, b) => a.name.localeCompare(b.name)).filter(test)
      .filter((c) => !words || [c.name, ...plansOf(c).flatMap((p) => [p.person, p.title]), ...datesOf(c).map((d) => d.person)].some((t) => t.toLowerCase().includes(words)) || (digits.length > 2 && c.phone.includes(digits)));
    fillWith(list, people.map((c) => {
      const late = lateOf(c), left = leftOf(c), others = [...new Set([...plansOf(c), ...datesOf(c)].map((x) => x.person).filter(Boolean))];
      return h("a.row.go", { href: `#/customers/${c.id}` },
        h("span", h("b", c.name), h("span", others.length ? others.join(", ") : number(c.phone))),
        h("span.state", c.stopped ? h("em", "Stopped") : late ? h("em.late", `${money(late)} late`) : left ? `${money(left)} left` : !c.ok_service && !c.ok_offers ? h("em", "No permission") : ""),
        icon("next"));
    }), !people.length && h("p.lead", store.data.customers.length ? "Nobody matches this." : "No customers yet."));
  };
  const chips = h("div.chips", { role: "group", "aria-label": "Show" }, filters.map(([key, label, test]) => {
    const n = store.data.customers.filter(test).length;
    return (key === "all" || n > 0 || view.filter === key) && h("button.chip", { type: "button", id: "filter-" + key, "aria-pressed": String(view.filter === key), onclick: () => { view.filter = key; for (const b of chips.children) b.setAttribute("aria-pressed", String(b.id === "filter-" + key)); draw(); } }, `${label} ${n}`);
  }));
  draw();
  return screen("Customers", { action: store.active && button("Add", () => editCustomer(), { kind: "main", icon: "plus", "aria-label": "Add a customer" }) },
    store.data.customers.length > 0 && h("div.search", icon("search"), h("input", { type: "search", id: "search", placeholder: "Name or phone", "aria-label": "Search by name or phone", value: view.search, oninput: (e) => { view.search = e.target.value.trim(); draw(); } })),
    store.data.customers.length > 0 && chips, list);
}

/* ---------------------------------------------------------------- one customer */

const STATUS = { opened: "Opened, not confirmed", sent: "Sent", skipped: "Skipped", queued: "Waiting to go", sending: "Going out now", delivered: "Delivered", read: "Read", failed: "Not delivered", unsure: "Not sure if it went", cancelled: "Not needed any more" };

export function customerScreen(key) {
  const c = customer(key);
  if (!c) return screen("Customer not found", { back: "#/customers" }, h("p.lead", "This customer was deleted."));
  // Without a subscription, details and permission can still be corrected, and a customer can always be stopped or deleted.
  const { active, owner } = store, plans = plansOf(c), dates = datesOf(c), replies = store.replies.filter((r) => r.customer_id === c.id);
  const history = [...store.data.messages.filter((m) => m.customer_id === c.id).map((m) => ({ at: m.created_at, m })), ...replies.map((r) => ({ at: r.at, r }))].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 60);
  const permit = (label, on) => h(on ? "p.yes" : "p.no", icon(on ? "check" : "close"), h("span", label, h("small", on ? `Agreed on ${when(on, true)}` : "Not agreed yet")));

  return screen(c.name, { back: "#/customers", action: button("Edit", () => editCustomer(c), { icon: "edit" }) },
    h("p.contact", h("a", { href: link(c.phone, ""), target: "_blank", rel: "noopener noreferrer" }, number(c.phone)), h("span", `Messages in ${language(c.lang)}`)),
    c.stopped && h("div.notice.bad", h("p", h("b", `Asked for no more messages on ${when(c.stopped, true)}.`), " Nothing will be sent.", c.stop_note && h("small", c.stop_note)),
      button("They asked to start again", async () => { if (await ask(`Only do this if ${c.name} told you they want messages again.`, "Start messages again", { kind: "main" })) await store.put("customers", { id: c.id, stopped: null, stop_note: null }); })),

    block("Payments", plans.map((p) => planCard(p)), !plans.length && h("p.lead", "No payment plan."), active && button("Add a payment plan", () => editPlan(c), { icon: "plus" })),

    block("Dates", dates.map((d) => dateRow(d)), !dates.length && h("p.lead", "No dates."), active && button("Add a date", () => editDate(c), { icon: "plus" })),

    block("Permission to message", permit("Payments and service messages", c.ok_service), permit("Wishes and offers", c.ok_offers),
      h("div.actions", button("Change permission", () => editPermission(c)), !c.stopped && button("Stop all messages", async () => {
        if (await ask(`${c.name} will get no messages at all, not even payment reminders.`, "Stop messages", { title: "Stop all messages?" })) await store.put("customers", { id: c.id, stopped: store.today, stop_note: "Asked in person or by phone" });
      }, { kind: "quiet" }))),

    history.length > 0 && block("Messages", history.map(({ m, r }) => r ? h("div.past.theirs", h("small", `Reply, ${stamp(r.at)}`), bubble(r.body)) : h("details.past", h("summary", h("span", STATUS[m.status]), h("small", when(m.day))), bubble(m.body, c.lang), m.error && h("p.why", icon("warn"), m.error)))),

    owner && h("div.danger-zone", button("Delete this customer", async () => {
      if (!await ask(`This removes ${c.name}, with every payment, date and message. It can't be undone.`, "Delete", { title: `Delete ${c.name}?` })) return;
      await store.remove("customers", c.id); location.hash = "#/customers"; toast(`${c.name} was deleted.`);
    }, { kind: "danger", icon: "trash" })));
}
const stamp = (at) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date(at));

export function editCustomer(c) {
  const { business } = store.data;
  openDialog({
    title: c ? "Edit customer" : "Add a customer",
    body: [
      field({ label: "Name", name: "name", value: c?.name, required: true, maxlength: 80, autocomplete: "off", hint: business.preset === "coaching" ? "The parent or whoever gets the messages." : undefined }),
      field({ label: "WhatsApp number", name: "phone", type: "tel", value: c ? number(c.phone) : "", required: true, autocomplete: "off", hint: "10 digits. For another country start with + and its code." }),
      field({ label: "Language of messages", name: "lang", type: "select", value: c?.lang ?? business.lang, options: LANGS }),
      !c && h("fieldset", h("legend", "What did they agree to receive?"), permissionFields()),
    ],
    actions: [{ label: "Cancel" }, {
      label: "Save", kind: "main", run: async (v) => {
        const digits = c && v.phone === number(c.phone) ? c.phone : phone(v.phone);
        if (!digits) throw new Error("This is not a complete WhatsApp number. Check the digits.");
        const row = { id: c?.id ?? id(), name: v.name, phone: digits, lang: v.lang };
        if (!c) Object.assign(row, { ok_service: v.service ? store.today : null, ok_offers: v.offers ? store.today : null });
        await store.put("customers", row);
        if (!c) location.hash = `#/customers/${row.id}`;
      },
    }],
  });
}
const permissionFields = (c) => [
  field({ type: "checkbox", name: "service", label: "Payments and service messages", value: c?.ok_service, hint: "Reminders, receipts and follow-ups." }),
  field({ type: "checkbox", name: "offers", label: "Wishes and offers", value: c?.ok_offers, hint: "Birthday wishes and anything that sells." }),
];
const editPermission = (c) => openDialog({
  title: `What did ${c.name} agree to?`,
  body: [h("p", "Tick only what they said yes to, in person, on a form or on WhatsApp. Today's date is saved with it."), permissionFields(c)],
  actions: [{ label: "Cancel" }, { label: "Save", kind: "main", run: async (v) => { await store.put("customers", { id: c.id, ok_service: v.service ? c.ok_service ?? store.today : null, ok_offers: v.offers ? c.ok_offers ?? store.today : null }); } }],
});

/* ---------------------------------------------------------------- payment plans */

function planCard(p) {
  const a = account(p), { active, owner, today } = store, open = a.remaining > 0 && !p.stopped, paused = open && p.pause && p.pause > today;
  const state = (r) => !r.left ? h("span.paid", icon("check"), "Paid") : r.due < today ? h("em.late", r.paid ? `${money(r.left)} late` : "Late") : r.paid ? `${money(r.left)} left` : r.due === today ? "Due today" : "";
  const meter = h("progress", { max: a.total, "aria-label": "Paid so far" }); meter.value = a.paid;
  return h(p.stopped ? "article.plan.off" : "article.plan",
    h("header", h("h3", p.title, p.person && h("small", p.person)), h("strong", a.remaining ? `${money(a.remaining)} left` : "Paid in full")),
    meter, h("p.quiet-note", `${money(a.paid)} paid of ${money(a.total)}`),
    p.stopped && h("p.why", icon("warn"), "Stopped. No reminders go out."),
    paused && h("p.why", icon("clock"), `Promised for ${when(p.pause)}. Reminders wait until then.`),
    h("table", h("caption.hidden", `Installments for ${p.title}`), h("tbody", a.rows.map((r) => h("tr", h("td", leaf(r.due), h("span.hidden", when(r.due, true))), h("td", money(r.amount)), h("td", state(r)))))),
    p.payments.length > 0 && h("details", { id: "paid-" + p.id }, h("summary", plural(p.payments.length, "payment")), p.payments.map((x) => h("div.row", h("span", h("b", money(x.amount)), h("span", `${when(x.date, true)}, ${x.mode}`)),
      owner && active && button("Remove", async () => { if (await ask(`${money(x.amount)} from ${when(x.date, true)} will be taken out of this plan. The activity log keeps a note of it.`, "Remove payment", { title: "Remove this payment?" })) await store.removePayment(x.id); }, { kind: "quiet", "aria-label": `Remove the payment of ${money(x.amount)}` })))),
    active && h("div.actions",
      open && button("Record a payment", () => recordPayment(p), { kind: "main" }),
      open && (paused ? button("Remind again now", () => store.put("plans", { id: p.id, pause: null })) : button("They promised a date", () => pausePlan(p))),
      button("Edit", () => editPlan(customer(p.customer_id), p), { kind: "quiet" }),
      p.stopped ? button("Start again", () => store.put("plans", { id: p.id, stopped: false }), { kind: "quiet" }) : a.remaining > 0 && button("Stop plan", async () => { if (await ask("No more reminders for this plan. Everything stays saved, and you can start it again.", "Stop plan", { title: "Stop this plan?" })) await store.put("plans", { id: p.id, stopped: true }); }, { kind: "quiet" }),
      p.stopped && owner && button("Delete", async () => { if (await ask("The plan and its payments will be removed. It can't be undone.", "Delete plan", { title: "Delete this plan?" })) await store.remove("plans", p.id); }, { kind: "danger" })));
}

function recordPayment(p) {
  const a = account(p), late = overdue(p, store.today), payment = id();
  openDialog({
    title: "Record a payment",
    body: [
      field({ label: "Amount in rupees", name: "amount", type: "number", value: late || a.next.left, min: 1, max: a.remaining, step: 1, required: true, hint: `Balance: ${money(a.remaining)}` }),
      field({ label: "Paid on", name: "date", type: "date", value: store.today, max: store.today, required: true }),
      field({ label: "Paid by", name: "mode", type: "select", value: "UPI", options: ["UPI", "Cash", "Bank", "Card", "Other"].map((m) => [m, m]) }),
    ],
    actions: [{ label: "Cancel" }, { label: "Save payment", kind: "main", run: async (v, close) => { await store.addPayment({ id: payment, plan_id: p.id, amount: Number(v.amount), date: v.date, mode: v.mode }); close(); offerReceipt(p.id, payment); } }],
  });
}
const pausePlan = (p) => openDialog({
  title: "When did they promise to pay?",
  body: [h("p", "No reminders go out before this day."), field({ label: "Promised date", name: "pause", type: "date", value: add(store.today, 3), min: add(store.today, 1), max: add(store.today, 365), required: true })],
  actions: [{ label: "Cancel" }, { label: "Wait until then", kind: "main", run: async (v) => { await store.put("plans", { id: p.id, pause: v.pause }); } }],
});

export function editPlan(c, p) {
  const { business } = store.data, plan = p?.id ?? id(), payment = id(), box = h("div.rows"), sum = h("p.sum", { role: "status" });
  let rows = p ? account(p).rows.map(({ id, due, amount }) => ({ id, due, amount })) : [];
  const total = () => rows.reduce((n, r) => n + (r.amount || 0), 0);
  const say = () => { const want = p ? null : Number(setup.total.input.value) || 0, have = total(); fillWith(sum, !rows.length ? "" : want === null || want === have ? `Total: ${money(have)}` : h("em.late", `These add up to ${money(have)}, not ${money(want)}.`)); };
  const draw = () => {
    fillWith(box, rows.map((r, i) => h("div.installment",
      h("input", { type: "date", value: r.due, required: true, "aria-label": `Due date ${i + 1}`, onchange: (e) => { r.due = e.target.value; } }),
      h("input", { type: "number", value: r.amount, min: 1, step: 1, max: 1e8, required: true, "aria-label": `Amount ${i + 1} in rupees`, inputmode: "numeric", oninput: (e) => { r.amount = Number(e.target.value); say(); } }),
      h("button.quiet.square", { type: "button", "aria-label": `Remove installment ${i + 1}`, disabled: rows.length === 1, onclick: () => { rows.splice(i, 1); draw(); } }, icon("trash")))),
    rows.length > 0 && rows.length < 60 && button("Add an installment", () => { const last = rows.at(-1); rows.push({ id: id(), due: addMonths(last.due, 1), amount: last.amount }); draw(); }, { kind: "quiet", icon: "plus" }));
    say();
  };
  const divide = () => {
    const all = Number(setup.total.input.value), now = Number(setup.now.input.value) || 0, count = Number(setup.count.input.value), first = setup.first.input.value, rest = all - now;
    if (!(all > 0) || !Number.isInteger(all) || now > all || !first || !(count >= 1 && count <= 60) || (rest && rest < count)) { rows = []; draw(); return; }
    rows = [...(now ? [{ due: store.today, amount: now }] : []), ...(rest ? split(rest, count, first) : [])].map((r) => ({ id: id(), ...r }));
    draw();
  };
  const setup = p ? {} : {
    total: field({ label: "Total amount in rupees", name: "total", type: "number", min: 1, max: 1e8, step: 1, required: true, oninput: divide }),
    now: field({ label: "Paid today, if anything", name: "now", type: "number", min: 0, step: 1, oninput: divide }),
    count: field({ label: "Number of monthly installments", name: "count", type: "number", value: 3, min: 1, max: 60, step: 1, required: true, oninput: divide }),
    first: field({ label: "First installment on", name: "first", type: "date", value: addMonths(store.today, 1), required: true, onchange: divide }),
  };
  draw();
  openDialog({
    title: p ? "Edit payment plan" : "New payment plan",
    body: [
      field({ label: business.plan_label, name: "title", value: p?.title, required: true, maxlength: 80 }),
      field({ label: `${business.person_label} (can be empty)`, name: "person", value: p?.person, maxlength: 80, hint: `Leave it empty if it is ${c.name}.` }),
      Object.values(setup), h("fieldset", h("legend", "Installments"), h("p.quiet-note", "You can change any date or amount."), box, sum),
    ],
    actions: [{ label: "Cancel" }, {
      label: "Save plan", kind: "main", run: async (v) => {
        if (!rows.length) throw new Error("Check the total, the number of installments and the first date.");
        if (!p && total() !== Number(v.total)) throw new Error(`The installments add up to ${money(total())}, not ${money(Number(v.total))}.`);
        await store.savePlan({ id: plan, customer_id: c.id, title: v.title, person: v.person, rows });
        if (!p && Number(v.now) > 0) { await store.addPayment({ id: payment, plan_id: plan, amount: Number(v.now), date: store.today, mode: "Cash" }); setTimeout(() => offerReceipt(plan, payment)); }
      },
    }],
  });
}

/* ---------------------------------------------------------------- dates */

function dateRow(d) {
  const type = typeOf(d.type_id), { active, today } = store, yearly = type.repeat === "yearly", year = Number(today.slice(0, 4));
  const next = yearly ? [inYear(d.date, year), inYear(d.date, year + 1)].find((x) => x >= today) : d.date, days = diff(next, today);
  const note = d.closed ? type.close : yearly ? (days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`) : when(d.date, true);
  return h(d.closed ? "div.row.off" : "div.row", leaf(next), h("span", h("b", d.person ? `${type.label}, ${d.person}` : type.label), h("span", note)),
    active && h("div.actions",
      !yearly && button(d.closed ? "Open again" : type.close, () => store.put("dates", { id: d.id, closed: !d.closed })),
      button("Edit", () => editDate(customer(d.customer_id), d), { kind: "quiet", "aria-label": `Edit ${type.label}` })));
}

export function editDate(c, d) {
  const { types, business } = store.data;
  if (!types.length) return toast("Add a kind of date on the Rules page first.");
  const place = h("div"), kind = field({ label: "What is the date?", name: "type_id", type: "select", value: d?.type_id ?? types[0].id, options: types.map((t) => [t.id, t.label]), onchange: () => draw() });
  const draw = () => {
    const yearly = typeOf(kind.input.value).repeat === "yearly", [m, day] = d && d.date.length === 5 ? d.date.split("-").map(Number) : store.today.slice(5).split("-").map(Number);
    fillWith(place, yearly
      ? h("div.pair", field({ label: "Day", name: "day", type: "select", value: day, options: Array.from({ length: 31 }, (_, i) => [i + 1, String(i + 1)]) }), field({ label: "Month", name: "month", type: "select", value: m, options: MONTHS.en.map((name, i) => [i + 1, name]) }))
      : field({ label: "Date", name: "date", type: "date", value: d?.date.length === 10 ? d.date : store.today, required: true }));
  };
  draw();
  openDialog({
    title: d ? "Edit date" : "Add a date",
    body: [kind, field({ label: `${business.person_label} (can be empty)`, name: "person", value: d?.person, maxlength: 80, hint: `Leave it empty if it is ${c.name}.` }), place],
    actions: [d && { label: "Delete", kind: "quiet", run: async () => { await store.remove("dates", d.id); } }, { label: "Cancel" }, {
      label: "Save", kind: "main", run: async (v) => {
        const date = v.date ?? `${v.month.padStart(2, "0")}-${v.day.padStart(2, "0")}`;
        if (!v.date && Number(v.day) > new Date(Date.UTC(2024, Number(v.month), 0)).getUTCDate()) throw new Error(`${MONTHS.en[v.month - 1]} does not have ${v.day} days.`);
        await store.put("dates", { id: d?.id ?? id(), customer_id: c.id, type_id: v.type_id, person: v.person, date });
      },
    }].filter(Boolean),
  });
}
