import { ahead, day, due } from "../supabase/functions/_shared/engine.js";
import { block, button, h, icon, screen, toast } from "./ui.js";
import { store, unsent } from "./store.js";
import { bubble, card, customer, goesAlone, hourNow, leaf, money, planned, plural, reason, send, totals } from "./parts.js";

const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Everything about today, worked out once for the calendar page and the list. */
export function look() {
  const { data, today } = store, failed = unsent(), all = due(data, today), retry = new Set(failed.map((m) => m.key));
  const ready = all.filter((m) => !m.blocked && !retry.has(m.key));
  const opened = (m) => data.messages.some((x) => x.key === m.key && x.status === "opened");
  const alone = ready.filter((m) => !opened(m) && goesAlone(m));
  return { failed, alone, hand: ready.filter((m) => !alone.includes(m)).sort((a, b) => opened(b) - opened(a)), blocked: all.filter((m) => m.blocked === "permission") };
}

/** The wall calendar: today's page of a tear-off pad. */
export function calendar() {
  const { today } = store, [y, m, d] = today.split("-").map(Number), week = new Date(today + "T00:00:00Z").getUTCDay();
  const { late, left } = totals(), { hand, failed, alone } = look(), waiting = hand.length + failed.length;
  return h(week === 0 ? "div.calendar.sunday" : "div.calendar",
    h("div.band", WEEK[week]),
    h("div.page", h("time.numeral", { datetime: today }, String(d)), h("div.month", `${FULL[m - 1]} ${y}`)),
    h("dl.sums",
      h("div", h("dt", "To send"), h("dd", String(waiting))),
      alone.length > 0 && h("div", h("dt", "Going by themselves"), h("dd", String(alone.length))),
      left > 0 && h("div", h("dt", "Late"), h("dd", { class: late ? "late" : "" }, money(late))),
      left > 0 && h("div", h("dt", "Total balance"), h("dd", money(left)))));
}

const GROUPS = [["Payments", (m) => m.money], ["Wishes and offers", (m) => !m.money && m.kind === "offers"], ["Follow-ups", (m) => !m.money && m.kind !== "offers"]];

export function todayScreen() {
  const { data, today } = store, { failed, alone, hand, blocked } = look();
  const sent = data.messages.filter((m) => m.day === today && !["opened", "queued", "sending", "cancelled", "failed", "unsure"].includes(m.status));
  const replies = store.replies.filter((r) => !r.seen).sort((a, b) => (a.at < b.at ? 1 : -1));
  const waiting = hand.length + failed.length;
  const title = waiting ? `${plural(waiting, "message")} to send` : !data.customers.length ? "Add your first customer" : alone.length ? "Nothing for you to send" : "Nothing left to send today";

  return screen(title,
    !data.customers.length && h("div.empty", h("p", "Write down who your customers are and which dates matter. Their messages will appear here on the right day."), h("a.button.main", { href: "#/customers?new" }, icon("plus"), "Add a customer")),

    replies.length > 0 && block(plural(replies.length, "new reply", "new replies"), replies.map((r) => h("div.row.reply",
      h("div", h("a.who", { href: `#/customers/${r.customer_id}` }, customer(r.customer_id)?.name), h("p", r.body)),
      button("Seen", () => store.put("replies", { id: r.id, seen: true }), { kind: "plain", "aria-label": `Mark the reply from ${customer(r.customer_id)?.name} as seen` })))),

    failed.length > 0 && block("These could not go by themselves", failed.map((m) => card(m, { problem: `${m.stored.error || "WhatsApp did not accept it."}` }))),

    GROUPS.map(([name, test]) => [name, hand.filter(test)]).filter(([, list]) => list.length).map(([name, list]) => block(name, list.map((m) => card(m)))),

    alone.length > 0 && block(hourNow() < data.business.send_hour ? `Going by themselves at ${data.business.send_hour}:00` : "Going by themselves in the next few minutes",
      alone.map((m) => h("details.row", h("summary", h("b", customer(m.customer_id).name), h("span", reason(m))), bubble(m.text, customer(m.customer_id).lang), h("button.quiet", { type: "button", onclick: (e) => send(m, e.currentTarget) }, "Send it by hand instead")))),

    blocked.length > 0 && block(`${plural(blocked.length, "message")} waiting for permission`,
      h("p.lead", "Ask these customers if you may message them, then tick it on their page."),
      blocked.map((m) => h("a.row.go", { href: `#/customers/${m.customer_id}` }, h("span", h("b", customer(m.customer_id).name), h("span", reason(m))), icon("next")))),

    comingUp(),

    sent.length > 0 && h("details.block.fold", { id: "done-today" }, h("summary", h("h2", `Done today: ${sent.length}`)), sent.map((m) => h("div.row",
      h("span", h("b", customer(m.customer_id)?.name), h("span", m.status === "skipped" ? "Skipped" : m.via === "auto" ? `Sent by itself, ${m.status}` : "Sent by hand")),
      m.via === "tap" && !m.attempts && store.active && button("Undo", async () => { await store.unmark(m); toast("It is back in the list."); }, { kind: "quiet", "aria-label": `Undo for ${customer(m.customer_id)?.name}` })))));
}

function comingUp() {
  const { data, today } = store, next = ahead(data, today, 7);
  if (!next.length) return null;
  const days = Map.groupBy ? Map.groupBy(next, (m) => m.on_day) : next.reduce((map, m) => map.set(m.on_day, [...(map.get(m.on_day) ?? []), m]), new Map());
  return block("Next 7 days", [...days].map(([date, list]) => h("div.coming", leaf(date),
    h("div", h("span.hidden", day(date)), h("ul", list.map((m) => h("li", h("a", { href: `#/customers/${m.customer_id}` }, customer(m.customer_id).name), h("span", planned(m)))))))));
}
