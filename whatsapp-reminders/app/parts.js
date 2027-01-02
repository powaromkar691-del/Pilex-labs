// Pieces that several screens share: calendar leaves, message bubbles and the send steps.
import { account, day, diff, due, link, money, overdue } from "../supabase/functions/_shared/engine.js";
import { toTemplate } from "../supabase/functions/_shared/template.js";
import { act, button, h, icon, openDialog, toast } from "./ui.js";
import { store } from "./store.js";

/** A date in words. The year is added when it is not obvious. */
export const when = (date, year = Math.abs(diff(date, store.today)) > 180) => day(date, "en", year);
export const customer = (id) => store.data.customers.find((c) => c.id === id);
export const ruleOf = (id) => store.data.rules.find((r) => r.id === id);
export const typeOf = (id) => store.data.types.find((t) => t.id === id);
export const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
export const number = (phone) => (phone.startsWith("91") && phone.length === 12 ? `+91 ${phone.slice(2, 7)} ${phone.slice(7)}` : "+" + phone);

/* global BUILD */
/** Links to the public pages. The one-file demo doesn't have them. */
export const legal = () => BUILD.PAGES && h("p.legal-links", [["privacy", "Privacy"], ["terms", "Terms"], ["refunds", "Cancelling and refunds"], ["data-deletion", "Deleting your data"]].map(([file, label]) => h("a", { href: `${file}.html`, target: "_blank", rel: "noopener" }, label)));

/** A small tear-off calendar page. Sundays are red, as on the wall. */
export function leaf(date) {
  const sunday = new Date(date + "T00:00:00Z").getUTCDay() === 0;
  return h(sunday ? "span.leaf.sunday" : "span.leaf", { "aria-hidden": "true" }, h("b", String(Number(date.slice(8)))), h("i", day(date, "en", false).replace(/^\d+ /, "")));
}
/** The message as the customer will see it. */
export const bubble = (text, lang) => h("div.bubble", { lang }, text);

/** Why this message is due, in a few words. */
export function reason(m) {
  const on = m.date === store.today ? "today" : `on ${when(m.date)}`;
  if (m.money === "payment") return `Receipt, paid ${on}`;
  if (m.money === "cleared") return `Paid in full ${on}`;
  if (m.money === "installment") return m.days < 0 ? `Installment due ${on}` : m.days === 0 ? "Installment due today" : `Installment late since ${when(m.date)}`;
  const label = typeOf(m.type_id)?.label ?? "Date";
  return m.days <= 0 ? `${label} ${on}` : `${label} was on ${when(m.date)}`;
}
/** The same for a message that is still to come. */
export function planned(m) {
  const on = when(m.date), label = typeOf(m.type_id)?.label ?? "Date";
  if (m.money) return m.days < 0 ? `Installment due on ${on}` : m.days === 0 ? "Installment due that day" : `If ${on} is still unpaid`;
  return m.days < 0 ? `${label} on ${on}` : m.days === 0 ? `${label} that day` : `Follow-up, ${label.toLowerCase()}`;
}
/** When a rule sends, as a sentence. */
export function describe(rule) {
  if (rule.money === "payment") return "After each payment";
  if (rule.money === "cleared") return "When everything is paid";
  const n = Math.abs(rule.days), days = plural(n, "day");
  if (rule.days < 0) return `${days} before`;
  if (rule.days === 0) return "On the day";
  const end = rule.money ? "until paid" : "until closed";
  return `${days} after` + (rule.every ? `, then every ${rule.every} days ${end}${rule.times ? `, ${plural(rule.times, "time")} at most` : ""}` : "");
}

/** Days until the permission to send from this WhatsApp number runs out. Below 0 it has. */
export const expiry = () => (store.connection?.expires_at ? (Date.parse(store.connection.expires_at) - Date.now()) / 864e5 : Infinity);

/** Will the server send this by itself? Otherwise it is sent by hand. */
export function goesAlone(m) {
  const { business } = store.data, { connection } = store;
  if (business.send_mode !== "auto" || !connection || connection.problem || expiry() < 0 || !store.active || hourNow() >= 20) return false;
  const rule = ruleOf(m.rule_id), { name } = toTemplate(rule, customer(m.customer_id).lang, business, typeOf(rule.type_id)?.label);
  return store.templates.some((t) => t.name === name && t.status === "APPROVED");
}
export const hourNow = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" }).format(new Date()));

/** Notes the message first, so two people can't both send it, and then opens WhatsApp with the text ready. */
export async function send(m, trigger) {
  const tab = window.open("", "_blank"); // must open during the tap itself, or browsers block it
  const done = await act(trigger, async () => { await store.mark(m, "opened"); return true; });
  if (!tab) { if (done) toast("Your browser blocked the new window. Tap “Open again”."); return; }
  if (!done) return tab.close();
  tab.opener = null;
  tab.location.replace(link(customer(m.customer_id).phone, m.text));
}

/** One message with its next step: send, then say whether it went. */
export function card(m, { problem, after } = {}) {
  const who = customer(m.customer_id), stored = store.data.messages.find((x) => x.key === m.key), open = stored?.status === "opened";
  const step = (status, note) => async () => { await store.mark(m, status); toast(note, stored?.attempts ? {} : { action: ["Undo", () => act(null, () => store.unmark(m))] }); after?.(); };
  return h(open ? "article.message.open" : "article.message", { "aria-label": `Message to ${who.name}` },
    h("header", h("a.who", { href: `#/customers/${who.id}` }, who.name), h("span", reason(m))),
    problem && h("p.why", icon("warn"), problem),
    bubble(m.text, who.lang),
    !store.active ? h("p.quiet-note", "Renew your subscription to send this.")
      : open ? h("footer", { role: "group", "aria-label": "Did it go?" }, h("strong", "Did it go?"),
        button("Yes, sent", step("sent", `Marked as sent to ${who.name}.`), { kind: "main", icon: "check" }),
        button("No", () => store.unmark(m)),
        h("a.button.quiet", { href: link(who.phone, m.text), target: "_blank", rel: "noopener noreferrer" }, "Open again"))
      : h("footer", h("button.send", { type: "button", onclick: (e) => send(m, e.currentTarget) }, icon("send"), "Send on WhatsApp"), button("Skip", step("skipped", `Skipped for ${who.name}.`), { kind: "quiet" })));
}

/** After a payment: its receipt, ready to send. */
export function offerReceipt(plan_id, payment_id) {
  const m = due(store.data, store.today).find((d) => d.group_id === plan_id && (d.money === "cleared" || (d.money === "payment" && d.key.endsWith(`|${payment_id}`))));
  if (!m || m.blocked) return toast(m?.blocked === "permission" ? "Payment saved. There is no permission to send a receipt." : "Payment saved.");
  if (goesAlone(m)) return toast("Payment saved. The receipt will go by itself.");
  const place = h("div");
  const draw = () => { if (store.data.messages.some((x) => x.key === m.key && x.status !== "opened")) stop(); else place.replaceChildren(card(m, { after: stop })); };
  const off = store.on(draw);
  const dialog = openDialog({ title: "Payment saved. Send the receipt?", body: place, actions: [{ label: "Later" }], onclose: () => off() });
  const stop = () => dialog.close();
  draw();
}

/** Money still to come and money that is late, over all running plans. */
export function totals() {
  let late = 0, left = 0;
  for (const p of store.data.plans) if (!p.stopped) { late += overdue(p, store.today); left += account(p).remaining; }
  return { late, left };
}
export { money };
