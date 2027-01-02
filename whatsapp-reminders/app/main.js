import { h, fillWith, button, icon, plain, toast } from "./ui.js";
import { store } from "./store.js";
import { signIn } from "./account.js";
import { calendar, todayScreen } from "./today.js";
import { customerScreen, customersScreen, editCustomer } from "./customers.js";
import { rulesScreen } from "./rules.js";
import { settingsPage, settingsScreen, setupScreen } from "./settings.js";
import { expiry, legal, when } from "./parts.js";

// Missing when the demo file is opened over plain http.
crypto.randomUUID ??= () => "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));

const app = document.querySelector("#app");
const TABS = [["", "Today", "today"], ["customers", "Customers", "people"], ["rules", "Rules", "rules"], ["settings", "Settings", "settings"]];
const route = () => location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
let shown = "", day = "";

function banner(page) {
  if (store.demo) return !page && h("div.banner", h("p", h("b", "Demo."), " These people and numbers are made up. Nothing is saved."),
    h("div.actions", ["coaching", "cakes"].map((key) => h("button.chip", { type: "button", id: "demo-" + key, "aria-pressed": String(store.data?.business.preset === key), onclick: () => { location.hash = "#/"; store.startDemo(key); } }, { coaching: "Coaching class", cakes: "Cake shop" }[key])),
      store.online && button("Leave demo", () => store.leaveDemo(), { kind: "quiet" })));
  if (!store.data || !store.subscription) return null;
  const { paid_until, status } = store.subscription, left = Math.round((Date.parse(paid_until) - Date.parse(store.today)) / 864e5);
  const act = store.owner ? h("a.button.main", { href: "#/settings/subscription" }, "See plans") : null;
  if (left < 0) return h("div.banner.bad", h("p", h("b", "Your subscription has ended."), " You can still read and download everything, correct a customer's details and stop their messages. Adding, recording payments and sending are closed. ", !store.owner && "Ask the owner to renew it."), act);
  if (status === "trial" && left <= 5) return h("div.banner", h("p", left ? `Your free days end on ${when(paid_until)}.` : "Today is your last free day."), act);
  if (store.connection?.problem && store.data.business.send_mode === "auto") return h("div.banner.bad", h("p", h("b", "Messages are not going by themselves. "), store.connection.problem), store.owner && h("a.button.main", { href: "#/settings/whatsapp" }, "Fix it"));
  const days = expiry();
  if (!page && store.owner && store.data.business.send_mode === "auto" && days < 7) return h("div.banner.bad", days < 0
    ? h("p", h("b", "Messages are not going by themselves. "), "The connection to WhatsApp has run out. Connect again, or send them by hand below.")
    : h("p", h("b", `The connection to WhatsApp ends ${days < 1 ? "within a day" : `in ${Math.floor(days)} ${days < 2 ? "day" : "days"}`}. `), "Connect again before then, or messages stop going by themselves."),
  h("a.button.main", { href: "#/settings/whatsapp" }, "Connect again"));
  return null;
}

const invitations = () => store.invitations.map((i) => h("div.banner", h("p", h("b", i.name), " invited you to their team."), h("div.actions", button("Join", () => store.answer(i, true), { kind: "main" }), button("No", () => store.answer(i, false), { kind: "quiet" }))));

function outside() {
  if (!store.ready) return h("main.outside", { "aria-busy": "true" }, h("p.lead", "Opening…"));
  if (store.problem) return h("main.outside", h("h1", "It did not open"), h("p", { role: "alert" }, store.problem), button("Try again", () => start(), { kind: "main" }));
  if (!store.demo && (!store.user || store.needsCode || store.recovering)) return h("main.outside", signIn(), !store.user && h("p.try", button("Try it with sample data first", () => store.startDemo(), { kind: "quiet" })), legal());
  if (!store.data) return h("main.outside", invitations(), setupScreen());
  return null;
}

function render() {
  const out = outside(), [page, key] = route(), here = location.hash;
  if (out) { const typing = document.activeElement; shown = ""; fillWith(app, out); if (app.contains(typing)) typing.focus({ preventScroll: true }); return; }
  day = store.today;
  const active = document.activeElement, inside = app.contains(active), focus = active?.id, unfolded = [...app.querySelectorAll("details[open][id]")].map((d) => d.id), moved = shown !== here, top = moved ? 0 : scrollY;
  const view = page === "customers" ? (key ? customerScreen(key) : customersScreen()) : page === "rules" ? rulesScreen() : page === "settings" ? (key ? settingsPage(key) : settingsScreen()) : page === "new" ? setupScreen() : todayScreen();
  const list = view.querySelector("h1").textContent;
  document.title = page ? `${list} | ${store.data.business.name}` : store.data.business.name;
  fillWith(app, h("a.skip", { href: "#main", onclick: (e) => { e.preventDefault(); app.querySelector("h1").focus(); } }, "Skip to content"),
    h(page ? "div.shell" : "div.shell.at-today", h("aside", h("p.business", store.data.business.name), calendar(),
      h("nav.tabs", { "aria-label": "Main" }, TABS.map(([to, label, sign]) => h("a", { href: `#/${to}`, "aria-current": page === to ? "page" : undefined }, icon(sign), label)))),
    h("main", { id: "main" }, banner(page), invitations(), view)));
  for (const id of unfolded) { const d = document.getElementById(id); if (d) d.open = true; }
  scrollTo(0, top);
  // Keep the keyboard and the screen reader where they were, or at the heading when that button is gone.
  if (moved ? shown : inside) ((!moved && focus && document.getElementById(focus)) || view.querySelector("h1")).focus({ preventScroll: true });
  shown = here;
  if (here.endsWith("?new")) { history.replaceState(null, "", "#/customers"); shown = "#/customers"; editCustomer(); }
}

async function start() {
  store.problem = "";
  try { await store.load(); } catch (error) { console.error(error); store.ready = true; store.problem = plain(error); render(); }
}

store.on(render);
addEventListener("hashchange", () => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); render(); });

// Another phone may have sent something meanwhile, and midnight brings new messages.
let last = Date.now();
async function again() {
  if (document.hidden || !store.data || Date.now() - last < 5000 || app.querySelector("form[data-typed]")) return; // never under someone's typing
  last = Date.now();
  try { await store.refresh(); } catch { /* offline for a moment: what is on the screen stays */ }
  if (store.data && day && day !== store.today) render();
}
app.addEventListener("input", (e) => { e.target.form?.setAttribute("data-typed", ""); });
addEventListener("focus", again);
document.addEventListener("visibilitychange", again);
setInterval(() => { if (Date.now() - last > 55_000) again(); }, 60_000);

render();
start();
