// Signing in, and the settings that belong to the account: WhatsApp connection, subscription, team and security.
import { day, LANGS, money } from "../supabase/functions/_shared/engine.js";
import { toTemplate } from "../supabase/functions/_shared/template.js";
import { act, ask, block, button, field, fillWith, h, icon, openDialog, plain, read, toast } from "./ui.js";
import { store } from "./store.js";
import { describe, expiry, plural, when } from "./parts.js";

/* global BUILD */
const DEMO = "This is the demo. Create an account to use this.";
const LENGTH = 10; // the shortest password

/* ---------------------------------------------------------------- signing in */

const WORDS = {
  invalid_credentials: "The email or the password is not right.",
  email_not_confirmed: "Please open the link in the email we sent you first. Then sign in.",
  email_address_invalid: "Check the email address.",
  validation_failed: "Check the email address.",
  weak_password: "This password is too easy to guess. Choose a longer one that you don't use anywhere else.",
  same_password: "This is your old password. Choose a new one.",
  mfa_verification_failed: "This code is not right. Wait for the next one in your app and try again.",
  mfa_challenge_expired: "That took too long. Type the newest code.",
  reauthentication_not_valid: "The code from the email is not right.",
  otp_expired: "This link or code is too old. Ask for a new one.",
  signup_disabled: "New accounts are closed at the moment.",
  over_email_send_rate_limit: "We have just sent an email. Wait a few minutes before you ask for another.",
  over_request_rate_limit: "Too many tries. Wait a few minutes and try again.",
  session_not_found: "You have been signed out. Open the page again and sign in.",
  session_expired: "You have been signed out. Open the page again and sign in.",
};
/** Waits for a sign-in call. A problem becomes a sentence for the screen, with its code kept. */
async function auth(work) {
  if (store.demo) throw new Error(DEMO);
  const { data, error } = await work(store.client.auth);
  if (!error) return data;
  if (!WORDS[error.code]) console.error(error);
  throw Object.assign(new Error(WORDS[error.code] ?? (error.status === 429 ? WORDS.over_request_rate_limit : error.status ? "Something went wrong. Please try again." : "No connection. Check your internet and try again.")), { code: error.code });
}
const home = () => location.origin + location.pathname;
const checked = (password) => { if (password.length < LENGTH) throw new Error(`The password needs at least ${LENGTH} characters.`); return password; };

const email = (value = "") => field({ label: "Email", name: "email", type: "email", value, required: true, maxlength: 254, autocomplete: "username", autocapitalize: "none", spellcheck: "false" });
const newPassword = (label = "Password") => field({ label, name: "password", type: "password", required: true, autocomplete: "new-password", hint: `At least ${LENGTH} characters. Three or four words that don't belong together are easy to remember and hard to guess.` });
const digits = (label, hint) => field({ label, name: "code", required: true, inputmode: "numeric", autocomplete: "one-time-code", maxlength: 10, hint });

/** A form for one step. `work` gets the values. */
function step(title, lead, fields, label, work, ...more) {
  const problem = h("div");
  const form = h("form", { novalidate: true, onsubmit: (event) => { event.preventDefault(); act(form.querySelector("button.main"), () => work(read(form)), problem); } },
    fields, problem, h("button.main.wide", { type: "submit" }, label));
  return h("section.block", h("h1", title), lead && h("p.lead", lead), form, h("div.actions", more));
}

// A link from an email that could not sign this browser in. Read before supabase-js tidies the address.
const came = new URLSearchParams(location.search + "&" + location.hash.replace(/^#\/?/, ""));
let note = came.get("error_code") || came.get("error_description") ? "This link is too old or was used already. If you wanted a new password, ask for another email below."
  : came.get("code") ? "This link signs you in only in the browser where you asked for it. If you were confirming your email, that is done: sign in. For a new password, ask for another email here." : "";
let view = "in", typed = "", panel, shown;
const go = (to) => { view = to; panel = null; store.changed(); };
const link = (label, to) => button(label, () => { typed = panel.querySelector("[name=email]")?.value.trim() ?? typed; go(to); }, { kind: "quiet" });

const VIEWS = {
  in: () => {
    const from = note && h("p.notice", { role: "status" }, note);
    note = "";
    return h("div.block", from, step("Sign in", "Reminders for installments, orders and birthdays, from your own WhatsApp number.",
      [email(typed), field({ label: "Password", name: "password", type: "password", required: true, autocomplete: "current-password" })], "Sign in",
      async (v) => {
        typed = v.email;
        await auth((a) => a.signInWithPassword({ email: v.email, password: v.password }));
        panel = null; // so the password doesn't stay in the page
      }, link("Create an account", "up"), link("Forgotten password", "forgot")));
  },
  up: () => step("Create an account", "Try everything free first. You don't need a card.", [email(typed), newPassword()], "Create account", async (v) => {
    typed = v.email;
    await auth((a) => a.signUp({ email: v.email, password: checked(v.password), options: { emailRedirectTo: home() } }));
    if (!store.user) go("confirm");
  }, link("I have an account", "in")),
  forgot: () => step("Forgotten password", "We will email you a link to choose a new one.", [email(typed)], "Send the link", async (v) => {
    typed = v.email;
    await auth((a) => a.resetPasswordForEmail(v.email, { redirectTo: home() }));
    go("sent");
  }, link("Back to sign in", "in")),
  // Neither page says whether the address has an account, so nobody can use them to find out.
  confirm: () => posted("Check your email", `We sent a link to ${typed}. Open it to finish. If you already have an account with this address, sign in instead.`, (a) => a.resend({ type: "signup", email: typed, options: { emailRedirectTo: home() } })),
  sent: () => posted("Check your email", `If ${typed} has an account, a link is on its way. Open it on this device, in this browser.`, (a) => a.resetPasswordForEmail(typed, { redirectTo: home() })),
  code: () => step("Two-step code", "Open your authenticator app and type the 6 digits it shows for this account.", [digits("Code")], "Continue", async (v) => {
    const { totp } = await auth((a) => a.mfa.listFactors());
    await verify(totp.map((f) => f.id), v.code);
    panel = null;
  }, button("Sign out", () => store.signOut(), { kind: "quiet" })),
  renew: () => step("Choose a new password", "", [newPassword("New password")], "Save password", async (v) => {
    await auth((a) => a.updateUser({ password: checked(v.password) }));
    store.recovering = false;
    panel = null;
    await auth((a) => a.signOut({ scope: "others" })).catch(() => {}); // whoever knew the old password is out
    toast("Your new password is saved.");
    await store.load();
  }),
};
function posted(title, lead, again) {
  return h("section.block", h("h1", title), h("p.lead", lead), h("p.quiet-note", "Nothing after five minutes? Look in the spam folder."),
    h("div.actions", button("Send it again", async () => { await auth(again); toast("Sent again."); }), link("Back to sign in", "in")));
}
/** Someone can have two phones with codes, and only one of them made this code. */
async function verify(ids, typedCode) {
  const code = typedCode.replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) throw new Error("The code has 6 digits.");
  for (const [i, factorId] of ids.entries()) {
    try { return await auth((a) => a.mfa.challengeAndVerify({ factorId, code })); } catch (error) { if (error.code !== "mfa_verification_failed" || i === ids.length - 1) throw error; }
  }
  throw new Error(WORDS.session_not_found);
}

/** Everything before the app opens. The same page stays while someone is typing, even when the app draws again. */
export function signIn() {
  const want = store.needsCode ? "code" : store.recovering ? "renew" : view;
  if (!panel || shown !== want) { shown = want; panel = VIEWS[want](); }
  return panel;
}
store.on(() => { if (store.user) { note = ""; view = "in"; } });

/* ---------------------------------------------------------------- shared pieces */

/** What the screens show. The demo has no account, so it gets a made-up one. */
function now() {
  if (!store.demo) return store;
  const { data, today } = store, soon = new Date(Date.parse(today) + 9 * 864e5).toISOString().slice(0, 10);
  return {
    demo: true, today, active: true, data: { ...data, business: { ...data.business, send_mode: "auto" } },
    connection: { number: "+91 00000 00000", name: data.business.name, quality: "GREEN", shared: true, problem: null },
    templates: wordings(data).map((w, i) => ({ name: w.name, status: i === 1 ? "PENDING" : "APPROVED", category: w.category })),
    subscription: { status: "trial", paid_until: soon, price_plan: null, live: false },
    prices: [{ id: "monthly", name: "Monthly", price: 499, months: 1, razorpay_plan_id: "demo" }, { id: "yearly", name: "Yearly", price: 4990, months: 12, razorpay_plan_id: "demo" }],
    members: [{ user_id: "you", role: "owner", email: "you@example.com" }, { user_id: "staff", role: "staff", email: "frontdesk@example.com" }], invites: [{ email: "new.teacher@example.com" }],
  };
}
const example = () => store.demo && h("p.notice", "This is an example. The number, people and prices are made up, and the buttons don't change anything.");
const outside = (href, label) => h("a", { href, target: "_blank", rel: "noopener noreferrer" }, label);
/** One line of a checklist. state: done, todo or bad. */
const line = (state, title, ...more) => h("div.coming", { role: "listitem" }, h(state === "bad" ? "span.no" : "span", icon({ done: "check", bad: "warn", todo: "clock" }[state]), h("span.hidden", { done: "Done: ", bad: "Problem: ", todo: "To do: " }[state])), h("div.block", h("h3", title), more));

/* ---------------------------------------------------------------- WhatsApp */

let refused = { business: "", problems: [] }; // what WhatsApp said about single messages the last time we asked

/** Every message that has to be approved: each switched-on rule, in each language this business uses. */
function wordings({ business, rules, types, customers }) {
  const langs = [...new Set([business.lang, ...customers.map((c) => c.lang)])], out = new Map();
  for (const rule of rules.filter((r) => r.enabled)) for (const lang of langs) {
    const made = toTemplate(rule, lang, business, types.find((t) => t.id === rule.type_id)?.label);
    if (made.language !== lang && langs.includes(made.language)) continue;
    const about = rule.money ? "Payments" : types.find((t) => t.id === rule.type_id)?.label ?? "Date", timing = describe(rule);
    out.set(made.name, { ...made, rule, title: `${about}: ${timing[0].toLowerCase()}${timing.slice(1)}, ${LANGS.find(([l]) => l === made.language)?.[1] ?? made.language}` });
  }
  return [...out.values()];
}

/** Asks WhatsApp to approve what is new, and reads what it decided. */
async function approvals() {
  const { problems } = await store.call("connect", { action: "templates" });
  refused = { business: store.data.business.id, problems };
  await store.refresh();
  store.changed();
}
/** After connecting: ask for approval at once, so the owner has one thing less to do. */
async function connected({ number }) {
  await approvals().catch(async (error) => { await store.refresh(); store.changed(); toast(plain(error), { bad: true }); });
  toast(`${number || "Your number"} is connected.`);
}

let sdk;
/** Meta's own script. It is only loaded for someone who wants to connect. */
const meta = () => sdk ??= new Promise((done, fail) => {
  const script = h("script", { src: "https://connect.facebook.net/en_US/sdk.js", crossorigin: "anonymous" });
  script.onload = () => { window.FB.init({ appId: BUILD.META_APP_ID, version: "v27.0", xfbml: false, cookie: false, autoLogAppEvents: false }); done(window.FB); };
  script.onerror = () => { sdk = undefined; script.remove(); fail(new Error("Facebook's window could not be loaded. If you use an ad blocker, switch it off for this page and try again.")); };
  document.head.append(script);
});

/** Meta's sign-up window. It gives a one-time code, and says in a separate message which account was chosen. The server checks both. */
const popup = (FB, shared) => new Promise((done, fail) => {
  let code, chosen, timer;
  const end = (problem) => {
    clearTimeout(timer);
    removeEventListener("message", hear);
    if (problem) fail(new Error(problem)); else done({ code, waba_id: String(chosen.waba_id), phone_number_id: chosen.phone_number_id ? String(chosen.phone_number_id) : undefined, shared });
  };
  const hear = (event) => {
    if (!/^https:\/\/([a-z0-9-]+\.)*facebook\.com$/.test(event.origin)) return;
    let told;
    try { told = JSON.parse(event.data); } catch { return; } // Meta sends other messages too
    if (told?.type !== "WA_EMBEDDED_SIGNUP") return;
    if (told.data?.waba_id) { chosen = told.data; if (code) end(); }
    else if (told.data?.error_message) end(`WhatsApp stopped: ${String(told.data.error_message).slice(0, 200)}`);
  };
  addEventListener("message", hear);
  FB.login((answer) => {
    code = answer?.authResponse?.code;
    if (code && chosen) return end();
    // The code works for half a minute only, so there is no point in waiting long for the other half.
    timer = setTimeout(() => end(code ? "WhatsApp did not say which account you chose. Please try again." : "The window was closed before the end. Nothing was changed."), code ? 8000 : 500);
  }, {
    config_id: BUILD.META_CONFIG_ID, response_type: "code", override_default_response_type: true,
    extras: { setup: {}, sessionInfoVersion: "3", ...(shared ? { featureType: "whatsapp_business_app_onboarding" } : {}) },
  });
});

const COST = "WhatsApp charges your business directly for the messages it delivers. That is separate from your subscription here. ";
const cost = () => h("p.notice", h("span", COST, outside("https://business.whatsapp.com/products/platform-pricing", "See WhatsApp's prices")));

function connectForm() {
  const problem = h("div"), hints = h("div"), press = h("button.main", { type: "submit" }, "Connect WhatsApp");
  const choice = (value, title, text, on) => h("label.kind", h("input", { type: "radio", name: "which", value, checked: on, onchange: explain }), h("span", h("b", title), h("small", text)));
  const form = h("form", { onsubmit: (event) => {
    event.preventDefault();
    const shared = form.querySelector("[name=which]:checked").value === "app";
    act(press, async () => {
      if (store.demo) throw new Error(DEMO);
      const FB = await meta();
      if (navigator.userActivation && !navigator.userActivation.isActive) { // loading took so long that the browser would block the window
        press.textContent = "Open the WhatsApp window";
        return fillWith(problem, h("p.notice", { role: "status" }, "Ready. Press the button once more."));
      }
      await connected(await store.call("connect", { action: "link", ...(await popup(FB, shared)) }));
    }, problem);
  } },
  h("fieldset.kinds", h("legend", "Which number do you want to use?"),
    choice("app", "I use this number in the WhatsApp Business app", "You keep your chats and go on using the app as before.", true),
    choice("new", "A new number", "One that isn't on WhatsApp yet. It will only be used here.")), hints, problem, press);
  function explain() {
    const app = form.querySelector("[name=which]:checked").value === "app";
    fillWith(hints, h("ul", (app ? [
      "Have your phone with you: you will scan a code with the WhatsApp Business app.",
      "Afterwards, open the app at least once a week. Otherwise WhatsApp cuts the connection.",
      "Broadcast lists in the app stop working.",
      "Is your number on normal WhatsApp? Move it to the free WhatsApp Business app first.",
    ] : [
      "The number must be able to get a text message or a call, for the code WhatsApp sends.",
      "It can't be used in a WhatsApp app at the same time. Replies come to you here.",
    ]).map((text) => h("li", text))));
  }
  explain();
  return form;
}

function tokenForm() {
  const problem = h("div");
  const form = h("form", { onsubmit: (event) => {
    event.preventDefault();
    act(form.querySelector("button.main"), async () => {
      const v = read(form);
      const answer = await store.call("connect", { action: "token", token: v.token.trim(), waba_id: v.waba_id.replace(/\s/g, ""), phone_number_id: v.phone_number_id.replace(/\s/g, "") });
      form.reset(); // the token must not stay in the page
      await connected(answer);
    }, problem);
  } },
  h("p", "For businesses we set up together with you. You find all three in your Meta account, or we give them to you. Never send the token to anyone in a chat."),
  field({ label: "WhatsApp account ID", name: "waba_id", required: true, inputmode: "numeric", autocomplete: "off" }),
  field({ label: "Phone number ID", name: "phone_number_id", required: true, inputmode: "numeric", autocomplete: "off", hint: "A long number from Meta. Not the phone number itself." }),
  field({ label: "Token", name: "token", type: "password", required: true, autocomplete: "off", hint: "It is locked away on our server, and nobody can read it again here." }),
  problem, h("button.main", { type: "submit" }, "Connect"));
  return form;
}
/** Meta's button when this website has a Meta app, with the token form tucked away. Otherwise only the token form. */
const connecting = () => BUILD.META_APP_ID || store.demo ? [connectForm(), h("details.fold", h("summary", "I have a token"), tokenForm())] : tokenForm();

function approvalList({ data, templates, connection }) {
  const mine = refused.business === data.business.id ? refused.problems : [];
  const rows = wordings(data).map((w) => {
    const t = templates.find((x) => x.name === w.name), problem = w.problems[0] ?? (!t && mine.find((p) => p.rule_id === w.rule.id && p.lang === w.language)?.problem);
    return { ...w, status: t && t.status !== "MISSING" ? t.status : "", problem, reason: t?.reason ?? "" };
  });
  const words = (r) => r.problem ? r.problem : {
    APPROVED: r.reason ? `Approved. ${r.reason}` : "Approved",
    REJECTED: `Not approved. ${r.reason} Change the wording in Rules, then ask again.`,
    PAUSED: r.reason, DISABLED: r.reason, ARCHIVED: "WhatsApp put this away because it was not used. Change the wording a little, then ask again.",
    "": "Not sent to WhatsApp yet",
  }[r.status] ?? "WhatsApp is checking it. This often takes minutes, sometimes a day.";
  const good = rows.filter((r) => r.status === "APPROVED").length, bad = rows.filter((r) => r.problem || ["REJECTED", "PAUSED", "DISABLED", "ARCHIVED"].includes(r.status)).length;
  const fresh = rows.some((r) => !r.status && !r.problem);
  return { good, all: rows.length, el: line(bad ? "bad" : good && good === rows.length ? "done" : "todo", rows.length ? `Messages approved: ${good} of ${rows.length}` : "No messages to approve",
    h("p", "WhatsApp reads each wording before it may go out by itself. Until then the message waits for you under Today, and you send it by hand."),
    bad > 0 && h("p.why", icon("warn"), `${plural(bad, "message needs", "messages need")} your attention.`),
    rows.length > 0 && h("details", { open: bad > 0 }, h("summary", "Show each message"), h("ul", rows.map((r) => h("li", h("a", { href: "#/rules" }, r.title), h("small", words(r)))))),
    h("div.actions", button(fresh ? "Send for approval" : "Check again", approvals, { kind: fresh && !connection.problem ? "main" : "plain" }))) };
}

function sending({ data: { business }, active }, ready) {
  const on = business.send_mode === "auto", hour = (n) => `${n > 12 ? n - 12 : n} ${n < 12 ? "am" : "pm"}`, problem = h("div");
  const form = h("form", { onsubmit: (event) => {
    event.preventDefault();
    const v = read(form), cap = Number(v.daily_cap);
    act(form.querySelector("button.main"), async () => {
      if (!Number.isInteger(cap) || cap < 1 || cap > 10000) throw new Error("The most messages in a day: a number from 1 to 10000.");
      await store.saveBusiness({ send_mode: "auto", send_hour: Number(v.send_hour), daily_cap: cap });
      toast(on ? "Saved." : "Messages now go out by themselves.");
    }, problem);
  } },
  h("div.pair", field({ label: "Send at", name: "send_hour", type: "select", value: String(business.send_hour), options: Array.from({ length: 11 }, (_, i) => [String(i + 9), hour(i + 9)]) }),
    field({ label: "Most messages in a day", name: "daily_cap", type: "number", value: business.daily_cap, min: 1, max: 10000, required: true })),
  h("small", "The limit protects you if something is set up wrongly. WhatsApp has its own limit for new numbers too."), problem,
  h("div.actions", h("button.main", { type: "submit", disabled: !active || !(on || ready) }, on ? "Save" : "Switch on"),
    on && button("Switch off", async () => { await store.saveBusiness({ send_mode: "tap" }); toast("Off. You send each message by hand again."); })));
  return line(on ? "done" : "todo", on ? `Automatic sending is on, every day at ${hour(business.send_hour)}` : "Automatic sending is off",
    !on && h("p", ready ? "Once it is on, messages that are due go out by themselves." : "You can switch it on when WhatsApp has approved the first message."), form);
}

function whatsapp() {
  const see = now(), { connection: c, data } = see;
  if (!c) return h("div.screen", h("p.lead", "Connect your own number, and your reminders go out by themselves at the hour you choose. Without it you send each one by hand."), connecting(), cost());
  const list = approvalList(see), went = data.messages.some((m) => m.via === "auto" && ["delivered", "read"].includes(m.status));
  const days = expiry(), late = days < 7, end = c.expires_at && when(new Date(Date.parse(c.expires_at) + 5.5 * 36e5).toISOString().slice(0, 10), true);
  const again = h("details.fold", { open: Boolean(c.problem) || late }, h("summary", h("h2", "Connect again")), h("p", "Use this when the connection stopped, or to change to another number."), connecting());
  return h("div.screen", example(),
    c.problem && h("div.notice.bad", { role: "alert" }, h("b", "Messages are not going out by themselves"), h("p", c.problem), h("p", "Meanwhile you can send them by hand under Today. When you have put it right, press Try again."),
      h("div.actions", button("Try again", async () => { await store.call("connect", { action: "retry" }); await store.refresh(); toast("WhatsApp answers. Messages can go out again."); }, { kind: "main" }))),
    late && h("div.notice.bad", { role: "alert" }, h("b", days < 0 ? `WhatsApp's permission ended on ${end}` : `WhatsApp's permission ends on ${end}`),
      h("p", days < 0 ? "Messages don't go out by themselves any more. Connect again below. It takes a few minutes, and nothing else changes." : "It is normally renewed for you, but that has not worked. Connect again below before that day, so that no reminder is missed.")),
    ["YELLOW", "RED"].includes(c.quality) && h("div.notice", h("b", c.quality === "RED" ? "Many customers blocked or reported your messages" : "Some customers blocked or reported your messages"), h("p", "WhatsApp may let you send less. Write only to people who agreed, and send fewer reminders.")),
    h("div.list", { role: "list" },
      line(c.problem || late ? "bad" : "done", `${c.number || "Your number"} is connected`, h("p", [c.name, c.shared ? "also used in the WhatsApp Business app. Open the app at least once a week" : ""].filter(Boolean).join(", ") + "."), end && !late && h("p", `WhatsApp's permission runs until ${end}.`)),
      line(went ? "done" : "todo", went ? "WhatsApp delivers your messages" : "Add a way to pay WhatsApp", !went && h("p", COST, "Add a card there first, or nothing is delivered. We can't see from here whether you have done it."),
        h("p", outside("https://business.facebook.com/latest/whatsapp_manager/overview/", went ? "Open WhatsApp Manager" : "Open WhatsApp Manager to add it"))),
      list.el, sending(see, list.good > 0)),
    again,
    block("Disconnect", h("p", "Automatic sending stops, and we delete the keys to your WhatsApp. Your number, chats and customers stay."), h("div.actions", button("Disconnect WhatsApp", async () => {
      if (!await ask("Nothing goes out by itself after this. You can connect again later.", "Disconnect", { title: "Disconnect WhatsApp?" })) return;
      await store.call("connect", { action: "unlink" });
      store.data.business.send_mode = "tap";
      await store.refresh();
      store.changed();
      toast("WhatsApp is disconnected.");
    }, { kind: "danger" }))));
}

/* ---------------------------------------------------------------- subscription */

let paying = { business: "", url: "" }; // the payment page opened last

function subscription() {
  const { subscription: s, prices, today, active, data } = now(), plan = prices.find((p) => p.id === s.price_plan), until = when(s.paid_until, true);
  const running = s.status === "active" || (s.status === "trial" && plan), failed = s.status === "stopped" && plan && s.live;
  const per = (p) => p.months === 1 ? "a month" : p.months === 12 ? "a year" : `every ${p.months} months`;
  const left = Math.round((Date.parse(s.paid_until) - Date.parse(today)) / 864e5);
  const say = {
    trial: plan ? [`${plan.name} is set up`, `Your free days go on until ${until}. The first ${money(plan.price)} is taken after that.`]
      : active ? [left ? `${plural(left, "free day")} left` : "Today is your last free day", `Everything is open until ${until}. Choose a plan before then to keep going. You don't lose free days by choosing early.`] : ["Your free days have ended", "Choose a plan to go on. Everything you entered is still here."],
    active: [plan ? `${plan.name}, ${money(plan.price)} ${per(plan)}` : "Your subscription is running", `It renews by itself. Paid up to ${until}, with a few days in reserve in case a payment is late.`],
    ending: ["Your subscription is ending", `You can use everything until ${until}. Nothing more will be charged.`],
    stopped: failed ? ["The last payment did not go through", active ? `Everything works until ${until}. Pay before then to keep it going.` : "Pay to go on. Everything you entered is still here."] : ["Your subscription has ended", "Choose a plan to go on. Everything you entered is still here."],
  }[s.status];
  const yearly = prices.find((p) => p.months === 12), monthly = prices.find((p) => p.months === 1), saved = yearly && monthly ? monthly.price * 12 - yearly.price : 0;
  const open = prices.filter((p) => p.razorpay_plan_id && (!failed || p.id === plan.id));
  const pay = (p) => (event) => {
    if (store.demo) return toast(DEMO, { bad: true });
    const tab = window.open("", "_blank"); // must open during the tap itself, or browsers block it
    act(event.currentTarget, async () => {
      try {
        const { url } = await store.call("billing", { action: "start", plan: p.id });
        if (!/^https:\/\//.test(url)) throw new Error("Something went wrong. Please try again.");
        if (tab) { tab.opener = null; tab.location.replace(url); } else location.assign(url);
        paying = { business: store.data.business.id, url };
        await store.refresh();
        store.changed();
      } catch (error) { tab?.close(); throw error; }
    });
  };
  return h("div.screen", example(), h(failed ? "div.notice.bad" : "div.notice", h("h2", say[0]), h("p", say[1])),
    !running && block(failed ? "Pay again" : "Choose a plan",
      open.length ? h("div.list", open.map((p) => h("div.row", h("div", h("b", `${p.name}, ${money(p.price)} ${per(p)}`), h("span", p === yearly && saved > 0 ? `${money(saved)} less than paying each month` : "End it whenever you like")), button(failed ? "Pay" : "Choose", pay(p), { kind: "main", "aria-label": `${failed ? "Pay" : "Choose"} ${p.name}` }))))
        : h("p", "Paying online is not open yet. Please contact us."),
      s.live && paying.business === data.business.id && h("p.notice", { role: "status" }, h("span", "Finish the payment on the page that opened, or ", outside(paying.url, "open it again"), ". Then come back here: it shows within a minute or two.")),
      h("p.quiet-note", "You pay on Razorpay's page, by UPI or card. We never see your card.")),
    h("p.notice", COST),
    s.live && block("End the subscription", h("p", running ? `You keep everything until ${until}. After that you can still read and download your data.` : failed ? "Then Razorpay will not try your card again." : "You opened a payment page and did not finish. This closes it, so that nothing can be charged."), h("div.actions", button("End subscription", async () => {
      if (!await ask(`Nothing more will be charged. Everything works until ${until}.`, "End subscription", { title: "End your subscription?" })) return;
      await store.call("billing", { action: "cancel" });
      await store.refresh();
      toast("Your subscription will not renew.");
    }, { kind: "danger" }))));
}

/* ---------------------------------------------------------------- team */

function team() {
  const { members, invites, data, active } = now(), problem = h("div"), me = store.user?.id ?? "you";
  const form = h("form", { onsubmit: (event) => {
    event.preventDefault();
    act(form.querySelector("button.main"), async () => {
      const address = read(form).email.toLowerCase();
      if (members.some((m) => m.email === address)) throw new Error("This person is already in your team.");
      await store.put("invites", { email: address });
      toast(`${address} can join now.`);
    }, problem);
  } }, field({ label: "Their email", name: "email", type: "email", required: true, maxlength: 254, autocomplete: "off", autocapitalize: "none" }), problem, h("div.actions", h("button.main", { type: "submit", disabled: !active }, "Invite")));
  const row = (title, text, label, question, work) => h("div.row", h("div", h("b", title), h("span", text)), label && button(label, async () => { if (!question || await ask(...question)) await work(); }, { kind: "quiet", "aria-label": `${label} ${title}` }));
  return h("div.screen", example(), h("p.lead", "Staff can add customers, plans and payments, and send messages. Only you can change rules and settings, or delete payments and customers."),
    h("div.list", members.map((m) => row(m.email, m.user_id === me ? "You, owner" : m.role === "owner" ? "Owner" : "Staff", m.role !== "owner" && "Remove",
      [`${m.email} can no longer open ${data.business.name}. What they entered stays.`, "Remove", { title: "Remove from the team?" }], async () => { if (store.demo) throw new Error(DEMO); await store.remove("members", m.user_id); toast("Removed."); })),
    invites.map((i) => row(i.email, "Invited, not joined yet", "Withdraw", null, async () => { if (store.demo) throw new Error(DEMO); await store.remove("invites", i.email); toast("The invitation is withdrawn."); }))),
    block("Invite someone", h("p", "We don't send them an email. Tell them to open ", h("b", location.host || "this website"), " and create an account with exactly this address. The invitation is waiting there."), form));
}

/* ---------------------------------------------------------------- security */

function changePassword() {
  const code = h("div");
  openDialog({ title: "Change password", body: [newPassword("New password"), code], actions: [{ label: "Cancel" }, { label: "Save password", kind: "main", run: async (v, close) => {
    const password = checked(v.password);
    try { await auth((a) => a.updateUser({ password, ...(v.code ? { nonce: v.code.trim() } : {}) })); } catch (error) {
      if (error.code !== "reauthentication_needed" || v.code) throw error;
      await auth((a) => a.reauthenticate()); // signed in long ago, so an email proves that it is really them
      fillWith(code, digits("Code from the email", `We sent a code to ${store.user.email}, to be sure it is you.`));
      code.querySelector("input").focus();
      return false;
    }
    await auth((a) => a.signOut({ scope: "others" })).catch(() => {});
    close(); // first, because a note inside a closing window is never seen
    toast("Your new password is saved. Other devices are signed out.");
  } }] });
}

async function addPhone(names, done) {
  for (const f of (await auth((a) => a.mfa.listFactors())).all.filter((x) => x.status !== "verified")) await auth((a) => a.mfa.unenroll({ factorId: f.id })); // started earlier and never finished
  let n = names.length + 1;
  while (names.includes(`Phone ${n}`)) n++;
  const made = await auth((a) => a.mfa.enroll({ factorType: "totp", friendlyName: `Phone ${n}`, issuer: "WhatsApp reminders" }));
  openDialog({ title: "Two-step login", body: [
    h("p", "Install an authenticator app, such as Google Authenticator. Scan this picture with it."),
    h("img", { src: made.totp.qr_code, alt: "Code to scan with your authenticator app", width: 200, height: 200 }),
    h("details", h("summary", "I can't scan it"), h("p", "Type this key into the app: ", h("b", made.totp.secret))),
    digits("The 6 digits your app shows"),
  ], actions: [{ label: "Cancel" }, { label: "Switch on", kind: "main", run: async (v, close) => { await verify([made.id], v.code); close(); toast("Two-step login is on."); done(); } }] });
}

function security() {
  const place = h("div.block", h("p.lead", "Loading…"));
  const draw = async () => {
    try {
      const factors = store.demo ? [] : (await auth((a) => a.mfa.listFactors())).totp, names = factors.map((f) => f.friendly_name);
      fillWith(place, h("p", factors.length ? "On. After your password you type a code from your phone." : "Off. With it on, a stolen password alone is not enough to see your customers. Every owner should use it."),
        factors.length > 0 && h("div.list", factors.map((f) => h("div.row", h("div", h("b", f.friendly_name || "Phone"), h("span", `Added ${day(f.created_at.slice(0, 10))}`)), button("Remove", async () => {
          if (!await ask(factors.length > 1 ? "Codes from this phone will stop working." : "Your account will be protected by the password only.", "Remove", { title: `Remove ${f.friendly_name || "this phone"}?` })) return;
          await auth((a) => a.mfa.unenroll({ factorId: f.id }));
          await auth((a) => a.refreshSession()).catch(() => {});
          draw();
        }, { kind: "quiet" })))),
        factors.length === 1 && h("p.notice", "If you lose this phone, you can't sign in. Add a second phone now."),
        h("div.actions", button(factors.length ? "Add another phone" : "Switch on two-step login", () => addPhone(names, draw), { kind: factors.length > 1 ? "plain" : "main" })));
    } catch (error) { fillWith(place, h("p.problem", { role: "alert" }, plain(error))); }
  };
  draw();
  return h("div.screen", example(), h("p.lead", `You are signed in as ${store.user?.email ?? "you@example.com"}.`),
    h("section.block", h("h2", "Two-step login"), place),
    block("Password", h("div.actions", button("Change password", () => { if (store.demo) return toast(DEMO, { bad: true }); changePassword(); }))),
    block("Other devices", h("p", "Lost a phone, or signed in on someone else's computer?"), h("div.actions", button("Sign out everywhere else", async () => { await auth((a) => a.signOut({ scope: "others" })); toast("All other devices are signed out."); }))));
}

export const accountScreens = { whatsapp, subscription, team, security };
