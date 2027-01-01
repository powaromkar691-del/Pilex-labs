import { LANGS } from "../supabase/functions/_shared/engine.js";
import presets, { build } from "../supabase/functions/_shared/presets.js";
import { accountScreens } from "./account.js";
import { act, ask, block, button, field, fillWith, h, icon, openDialog, read, screen, toast } from "./ui.js";
import { store } from "./store.js";
import { customer, legal, money, plural } from "./parts.js";

/* ---------------------------------------------------------------- the first screen of a new business */

export function setupScreen() {
  const problem = h("div");
  const kinds = h("fieldset.kinds", h("legend", "What kind of business is it?"), Object.entries(presets).map(([key, p], i) => h("label.kind", h("input", { type: "radio", name: "preset", value: key, checked: i === 0 }), h("span", h("b", p.name), h("small", p.hint)))));
  const form = h("form.setup", { onsubmit: (event) => {
    event.preventDefault();
    const v = read(form), preset = form.querySelector("[name=preset]:checked").value, p = presets[preset];
    act(form.querySelector("button.main"), async () => {
      if (!v.name) throw new Error("Write the name of your business.");
      await store.addBusiness({ name: v.name, preset, person_label: p.person_label, plan_label: p.plan_label, pay: v.pay, lang: v.lang, ...build(preset) });
      location.hash = "#/";
    }, problem);
  } },
  field({ label: "Name of your business", name: "name", required: true, maxlength: 80, hint: "Customers see this in every message.", autocomplete: "organization" }), kinds,
  field({ label: "Language most customers read", name: "lang", type: "select", value: "mr", options: LANGS, hint: "You can choose another one for each customer." }),
  field({ label: "How customers pay you (can be empty)", name: "pay", maxlength: 200, placeholder: "UPI: yourshop@bank", hint: "Added to payment reminders." }),
  problem, h("button.main.wide", { type: "submit" }, "Start"));
  return screen("Set up your business", { back: store.businesses.length ? "#/settings" : undefined }, form,
    !store.businesses.length && button("Sign out", () => store.signOut(), { kind: "quiet" }));
}

/* ---------------------------------------------------------------- settings */

const PAGES = {
  business: ["Business", "Name, language and payment details", true],
  whatsapp: ["WhatsApp", "Connect your number and send automatically", true],
  subscription: ["Subscription", "Your plan and payments", true],
  team: ["Team", "Who can use this with you", true],
  security: ["Security", "Password and two-step login", false],
  activity: ["Activity", "Who changed what", true],
  data: ["Your data", "Download or delete everything", true],
};
export function settingsScreen() {
  const { owner, businesses, demo } = store;
  return screen("Settings",
    businesses.length > 1 && field({ label: "Business", type: "select", name: "business", value: store.data.business.id, options: businesses.map((b) => [b.id, b.name]), onchange: (e) => act(null, () => store.switchBusiness(e.target.value)) }),
    h("div.list", Object.entries(PAGES).filter(([, p]) => owner || !p[2]).map(([key, [title, note]]) => h("a.row.go", { href: `#/settings/${key}` }, h("span", h("b", title), h("span", note)), icon("next")))),
    h("div.actions", !demo && owner && h("a.button.plain", { href: "#/new" }, icon("plus"), "Add another business"), !demo && button("Sign out", () => store.signOut(), { kind: "quiet" })), legal());
}

export function settingsPage(key) {
  const page = PAGES[key];
  if (!page || (page[2] && !store.owner)) return screen("Only for the owner", { back: "#/settings" }, h("p.lead", "Ask the owner of the business to change this."));
  const back = { back: "#/settings" };
  if (key === "business") return screen(page[0], back, businessForm());
  if (key === "activity") return screen(page[0], back, activity());
  if (key === "data") return screen(page[0], back, ownData());
  return screen(page[0], back, accountScreens[key]());
}

function businessForm() {
  const { business } = store.data, { active } = store, problem = h("div");
  const form = h("form", { onsubmit: (event) => {
    event.preventDefault();
    const v = read(form);
    act(form.querySelector("button.main"), async () => {
      if (!v.name || !v.person_label || !v.plan_label) throw new Error("Fill in the name and both words.");
      await store.saveBusiness({ name: v.name, lang: v.lang, pay: v.pay, person_label: v.person_label, plan_label: v.plan_label });
      toast("Saved.");
    }, problem);
  } },
  field({ label: "Name of your business", name: "name", value: business.name, required: true, maxlength: 80, hint: store.connection ? "Changing this changes your messages, so WhatsApp has to approve them again." : "Customers see this in every message." }),
  field({ label: "How customers pay you", name: "pay", value: business.pay, maxlength: 200, placeholder: "UPI: yourshop@bank", hint: "Added to payment reminders. Empty leaves it out." }),
  field({ label: "Language most customers read", name: "lang", type: "select", value: business.lang, options: LANGS }),
  h("fieldset", h("legend", "Your own words"), h("div.pair", field({ label: "Person", name: "person_label", value: business.person_label, required: true, maxlength: 40 }), field({ label: "Plan", name: "plan_label", value: business.plan_label, required: true, maxlength: 40 }))),
  problem, h("button.main", { type: "submit", disabled: !active }, "Save"));
  return form;
}

const DID = { insert: "added", update: "changed", delete: "removed", started: "started" };
const WHAT = { payments: "a payment", plans: "a payment plan", customers: "a customer", rules: "a rule", date_types: "a kind of date", members: "a team member", businesses: "the business", connections: "the WhatsApp connection" };
const FIELD = { ok_service: "permission for service messages", ok_offers: "permission for offers", stopped: "messages stopped", stop_note: "", pay: "how to pay", person_label: "own words", plan_label: "own words", send_mode: "how messages go out", send_hour: "sending time", daily_cap: "daily limit", text: "wording", enabled: "on or off", days: "timing", every: "repeat", times: "repeat", lang: "language", pause: "promised date" };
function activity() {
  const list = h("div", h("p.lead", "Loading…"));
  store.activity().then((rows) => fillWith(list, rows.map((r) => {
    const who = store.members.find((m) => m.user_id === r.user_id)?.email ?? (store.demo ? "You" : r.user_id ? "Someone who left" : "WhatsApp or the system"), about = r.subject === "customers" && customer(r.row_id)?.name;
    const changed = [...new Set((r.detail?.changed ?? []).map((k) => FIELD[k] ?? k.replaceAll("_", " ")).filter(Boolean))].join(", ");
    return h("div.row", h("span", h("b", `${who} ${DID[r.action] ?? r.action} ${about || WHAT[r.subject] || r.subject}`), h("span", [r.detail?.amount && `${money(r.detail.amount)} by ${r.detail.mode}`, changed, new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(r.at))].filter(Boolean).join(". "))));
  }), !rows.length && h("p.lead", "Nothing yet.")), (error) => fillWith(list, h("p.problem", { role: "alert" }, error.message)));
  return list;
}

function ownData() {
  const { business, customers } = store.data;
  return [
    block("Download", h("p", `All ${plural(customers.length, "customer")}, payments, dates and messages in one file. Keep it somewhere safe: it holds phone numbers.`), button("Download my data", async () => {
      const file = URL.createObjectURL(new Blob([JSON.stringify(await store.export(), null, 2)], { type: "application/json" }));
      h("a", { href: file, download: `${business.name.replace(/[^\p{L}\p{N}]+/gu, "-")}-${store.today}.json` }).click();
      setTimeout(() => URL.revokeObjectURL(file), 10_000);
    }, { icon: "download" })),
    block("Delete", h("p", "Removes the business with all its customers, payments and messages."), button("Delete this business", async () => {
      if (store.subscription.live) return openDialog({
        title: "End your subscription first", body: h("p", "Razorpay may still take money for this business, even in your free days. End the subscription, then come back here to delete everything."),
        actions: [{ label: "Cancel" }, { label: "Go to Subscription", kind: "main", run: () => { location.hash = "#/settings/subscription"; } }],
      });
      if (await ask(`Everything in ${business.name} will be gone for you and your team. It can't be undone.`, "Delete everything", { title: `Delete ${business.name}?` })) { await store.deleteBusiness(); location.hash = "#/"; toast("The business was deleted."); }
    }, { kind: "danger", icon: "trash" })),
  ];
}
