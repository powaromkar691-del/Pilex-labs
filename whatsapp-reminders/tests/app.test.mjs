// The web app in a real browser: first the one-file demo, then the website against the local Supabase stack, from sign-up to paid in full.
// The second part is skipped when the stack is not running. It makes its own people and businesses, and removes only those.
import { local } from "./local.mjs";
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { todayIn, add } from "../supabase/functions/_shared/engine.js";
import { toTemplate } from "../supabase/functions/_shared/template.js";

const { chromium } = createRequire(import.meta.url)("playwright");
const API = process.env.API_URL ?? "http://127.0.0.1:54321", MAIL = process.env.MAIL_URL ?? "http://127.0.0.1:54324";
const PUBLIC = local.PUBLISHABLE_KEY, SECRET = local.SECRET_KEY;
const SITE = "http://127.0.0.1:4173"; // the address the local sign-in emails point to
const root = join(import.meta.dirname, ".."), out = mkdtempSync(join(tmpdir(), "app-test-")), demo = `file://${out}/demo/demo.html`;
const PHONE = { width: 390, height: 844 }, NASTY = `<img src=x onerror="window.hacked=1"><b>Asha</b>`;
const up = await fetch(API + "/auth/v1/health", { headers: { apikey: PUBLIC }, signal: AbortSignal.timeout(3000) }).then((r) => r.ok, () => false);
const online = { skip: !up && "the local Supabase stack is not running" };
let browser, server;

before(async () => {
  const build = (folder, env) => promisify(execFile)("node", ["build.mjs"], { cwd: root, env: { ...process.env, SUPABASE_URL: "", META_APP_ID: "", OUT_DIR: join(out, folder), ...env } });
  [browser] = await Promise.all([chromium.launch(), build("demo")]);
  if (!up) return;
  server = spawn("node", ["build.mjs", "--serve"], { cwd: root, stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, PORT: "4173", META_APP_ID: "", OUT_DIR: join(out, "site"), SUPABASE_URL: API, SUPABASE_PUBLISHABLE_KEY: PUBLIC } });
  await new Promise((ready, fail) => { server.stdout.on("data", (d) => String(d).includes(SITE) && ready()); server.on("exit", () => fail(new Error("The website did not start. Is port 4173 in use?"))); });
});
after(async () => {
  await browser?.close();
  server?.removeAllListeners("exit").kill();
  rmSync(out, { recursive: true, force: true });
  if (up) await tidy();
});

/** A page of its own, with every WhatsApp link caught. Anything that goes wrong on the page fails the test. */
async function visit(address, { viewport = PHONE, allow = [] } = {}) {
  const context = await browser.newContext({ viewport }), wrong = [], outside = [], chats = [];
  context.setDefaultTimeout(8000);
  await context.route((url) => url.host === "wa.me", (route) => { const u = new URL(route.request().url()); chats.push({ phone: u.pathname.slice(1), text: u.searchParams.get("text") }); route.fulfill({ body: "WhatsApp" }); });
  const page = await context.newPage();
  page.on("pageerror", (e) => wrong.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !allow.some((a) => m.text().includes(a))) wrong.push(m.text()); });
  page.on("request", (r) => { if (/^https?:/.test(r.url()) && ![SITE, API].some((ok) => r.url().startsWith(ok))) outside.push(r.url()); });
  await page.goto(address);
  return { page, context, chats, check: async () => { assert.deepEqual(wrong, []); assert.deepEqual(outside, []); await context.close(); } };
}
const go = (page, name) => page.getByRole("navigation").getByRole("link", { name, exact: true }).click();
const card = (page, name) => page.getByRole("article", { name: `Message to ${name}`, exact: true });
const dialog = (page) => page.getByRole("dialog");
const shows = async (locator, count = 1) => { for (let i = 0; i < 80 && await locator.count() !== count; i++) await locator.page().waitForTimeout(50); assert.equal(await locator.count(), count, String(locator)); };
/** Taps "Send on WhatsApp" and returns the chat that opened. */
const send = async ({ page, context, chats }, place) => {
  const before = chats.length, popup = context.waitForEvent("page");
  await place.getByRole("button", { name: "Send on WhatsApp" }).click();
  await (await popup).waitForURL(/wa\.me/);
  await (await popup).close();
  assert.equal(chats.length, before + 1);
  await place.page().bringToFront();
  return chats.at(-1);
};

test("the demo is one file that needs nothing else, also inside a locked preview frame", async () => {
  const it = await visit(demo);
  await it.page.getByRole("heading", { level: 1, name: "9 messages to send" }).waitFor();
  assert.equal(await it.page.title(), "Sample Classes");
  assert.ok(await it.page.evaluate(() => document.fonts.ready.then(() => document.fonts.check("700 16px Anek"))), "the heading font is inside the file");
  await it.check();

  const frame = await visit("about:blank");
  await frame.page.setContent(`<iframe sandbox="allow-scripts" src="${demo}" width="380" height="700"></iframe>`).catch(() => {});
  const { readFileSync } = await import("node:fs");
  await frame.page.evaluate((html) => { const f = document.createElement("iframe"); f.setAttribute("sandbox", "allow-scripts"); f.srcdoc = html; document.body.replaceChildren(f); }, readFileSync(`${out}/demo/demo.html`, "utf8"));
  await frame.page.frameLocator("iframe").getByRole("heading", { level: 1, name: "9 messages to send" }).waitFor();
  await frame.context.close();
});

test("sending: the chat opens with the text, it asks if it went, and it is never offered twice", async () => {
  const it = await visit(demo), { page } = it, who = card(page, "Sunita Patil");
  const chat = await send(it, who);
  assert.equal(chat.phone, "910000000001");
  assert.match(chat.text, /Sunita Patil[\s\S]*Class 10 Science \(Aarav\)[\s\S]*₹6,000[\s\S]*UPI: sample@upi/);
  await who.getByRole("button", { name: "No", exact: true }).click(); // it did not go: back as it was
  await who.getByRole("button", { name: "Send on WhatsApp" }).waitFor();
  await send(it, who);
  await who.getByRole("button", { name: "Yes, sent" }).click();
  await shows(who, 0);
  await page.getByRole("heading", { level: 1, name: "8 messages to send" }).waitFor();
  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await shows(who);
  await who.getByRole("button", { name: "Skip" }).click();
  await shows(who, 0);
  await it.check();
});

test("a failed automatic message can be sent by hand, but not undone", async () => {
  const it = await visit(demo), { page } = it, who = card(page, "Sachin Pawar");
  await who.getByText("WhatsApp could not deliver it").waitFor();
  await send(it, who);
  await who.getByRole("button", { name: "No", exact: true }).click();
  await who.getByText("WhatsApp could not deliver it").waitFor();
  await send(it, who);
  await who.getByRole("button", { name: "Yes, sent" }).click();
  await shows(who, 0);
  await shows(page.getByRole("button", { name: "Undo" }), 0);
  await it.check();
});

test("a payment changes the balance, offers the receipt, and reminders stop when all is paid", async () => {
  const it = await visit(demo), { page } = it;
  await card(page, "Farida Shaikh").getByRole("link", { name: "Farida Shaikh" }).click();
  await page.getByText("₹16,000 left").waitFor();
  const pay = async (amount) => { await page.getByRole("button", { name: "Record a payment" }).click(); await dialog(page).getByLabel("Amount in rupees").fill(String(amount)); await dialog(page).getByRole("button", { name: "Save payment" }).click(); };
  await pay(20000);
  await dialog(page).getByRole("alert").waitFor(); // more than the balance
  await dialog(page).getByRole("button", { name: "Cancel" }).click();
  await pay(4000);
  const chat = await send(it, dialog(page));
  assert.match(chat.text, /Amount received: ₹4,000[\s\S]*Balance: ₹12,000/);
  await dialog(page).getByRole("button", { name: "Yes, sent" }).click();
  await shows(dialog(page), 0);
  await page.getByText("₹12,000 left").waitFor();
  await pay(12000);
  await dialog(page).getByText("fully paid").waitFor();
  await dialog(page).getByRole("button", { name: "Later" }).click();
  await page.getByText("Paid in full", { exact: true }).waitFor();
  await shows(page.getByRole("button", { name: "Record a payment" }), 0);
  await go(page, "Today");
  await shows(card(page, "Farida Shaikh")); // only the last receipt
  await card(page, "Farida Shaikh").getByText("fully paid").waitFor();
  await it.check();
});

test("a new customer: wrong and double numbers are refused, a name with HTML stays text, permission decides", async () => {
  const it = await visit(demo), { page } = it;
  await go(page, "Customers");
  await page.getByRole("button", { name: "Add a customer" }).click();
  const form = dialog(page), save = form.getByRole("button", { name: "Save", exact: true });
  await form.getByLabel("Name").fill(NASTY);
  await form.getByLabel("WhatsApp number").fill("12345");
  await save.click();
  await form.getByText("not a complete WhatsApp number").waitFor();
  await form.getByLabel("WhatsApp number").fill("098765 43210");
  await save.click();
  await page.getByRole("heading", { level: 1, name: NASTY }).waitFor();
  await page.getByRole("button", { name: "Add a date" }).click();
  await form.getByLabel("What is the date?").selectOption({ label: "Birthday" });
  await form.getByLabel("Student").fill(NASTY);
  await save.click();
  await go(page, "Today");
  await page.getByText("2 messages waiting for permission").waitFor();
  await page.getByRole("link", { name: NASTY }).click();
  await page.getByRole("button", { name: "Change permission" }).click();
  await form.getByLabel("Wishes and offers").check();
  await save.click();
  await go(page, "Today");
  await card(page, NASTY).waitFor();
  assert.equal(await page.evaluate(() => window.hacked), undefined);
  assert.equal(await page.locator("main img").count(), 0);
  await go(page, "Customers");
  await page.getByRole("searchbox").fill("43210");
  await shows(page.locator("a.row"), 1);
  await page.getByRole("button", { name: "Add a customer" }).click();
  await form.getByLabel("Name").fill("Someone else");
  await form.getByLabel("WhatsApp number").fill("+91 98765 43210");
  await save.click();
  await form.getByText("already in your list").waitFor();
  await it.check();
});

test("a payment plan is split to the rupee, can be changed row by row, waits for a promise and can be stopped", async () => {
  const it = await visit(demo), { page } = it, form = dialog(page);
  await go(page, "Customers");
  await page.getByRole("link", { name: /Neha Verma/ }).click();
  await page.getByRole("button", { name: "Add a payment plan" }).click();
  await form.getByLabel("Course or batch").fill("Maths");
  await form.getByLabel("Total amount in rupees").fill("10000");
  assert.deepEqual(await form.locator(".installment input[type=number]").evaluateAll((all) => all.map((i) => Number(i.value)).reduce((n, x) => n + x)), 10000);
  await form.getByLabel("Amount 1 in rupees").fill("4000");
  await form.getByRole("button", { name: "Save plan" }).click();
  await form.getByRole("alert").getByText("not ₹10,000").waitFor();
  await form.getByLabel("Number of monthly installments").fill("2");
  await form.getByLabel("First installment on").fill(todayIn());
  await form.getByRole("button", { name: "Save plan" }).click();
  await page.getByText("₹10,000 left").waitFor();
  await go(page, "Today");
  await card(page, "Neha Verma").getByText("Installment due today").waitFor();
  await page.goBack();
  await page.getByRole("button", { name: "They promised a date" }).click();
  await form.getByRole("button", { name: "Wait until then" }).click();
  await page.getByText("Reminders wait until then").waitFor();
  await go(page, "Today");
  await shows(card(page, "Neha Verma")); // only the birthday wish
  await page.goBack();
  await page.getByRole("button", { name: "Remind again now" }).click();
  await page.getByRole("button", { name: "Stop plan" }).click();
  await form.getByRole("button", { name: "Stop plan" }).click();
  await page.getByText("No reminders go out").waitFor();
  await page.getByRole("button", { name: "Stop all messages" }).click();
  await form.getByRole("button", { name: "Stop messages" }).click();
  await page.getByText("Asked for no more messages").waitFor();
  await go(page, "Today");
  await shows(card(page, "Neha Verma"), 0);
  await it.check();
});

test("rules: switch off, write, warn before WhatsApp would refuse, and add a kind of date", async () => {
  const it = await visit(demo), { page } = it, form = dialog(page);
  await go(page, "Rules");
  await page.getByRole("switch", { name: "3 days before: on or off" }).uncheck({ force: true });
  await go(page, "Today");
  await shows(card(page, "Sunita Patil"), 0);
  await go(page, "Rules");
  await page.getByRole("button", { name: /^On the day.*हप्ता/ }).click();
  await form.getByRole("tab", { name: "English" }).click();
  const text = form.getByRole("textbox", { name: "Message" });
  await text.fill("{name} pay ");
  await form.getByRole("button", { name: "Amount due" }).click();
  assert.equal(await text.inputValue(), "{name} pay {amount}");
  await form.locator(".preview").getByText("pay ₹6,000").waitFor();
  await form.getByText("cannot start with a word in brackets").waitFor();
  await text.fill("Hello {nmae}, please pay.");
  await form.getByText("{nmae} is not one of the words").waitFor();
  await text.fill("Hello {name}, please pay {amount} to us.");
  await form.getByRole("button", { name: "Save", exact: true }).click();
  await shows(form, 0);
  await page.getByRole("button", { name: "Add another kind of date" }).click();
  await form.getByLabel("Name").fill("Service due");
  await form.getByLabel("Does it come back?").selectOption("once");
  await form.getByLabel("Button that ends").fill("Serviced");
  await form.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Add a message for Service due" }).click();
  await form.getByRole("tab", { name: "English" }).click();
  await text.fill("Hello {name}, your service is due on {date}. {business} team");
  await form.getByRole("button", { name: "Save", exact: true }).click();
  await shows(form, 0);
  await page.getByRole("heading", { name: "Service due" }).waitFor();
  await it.check();
});

test("every screen fits a small phone, has big enough buttons with names, and works with the back button", async () => {
  const it = await visit(demo, { viewport: { width: 320, height: 640 } }), { page } = it;
  const measure = (where) => page.evaluate((where) => {
    const found = [];
    if (document.documentElement.scrollWidth > innerWidth) found.push(`${where} is ${document.documentElement.scrollWidth} wide`);
    for (const el of document.querySelectorAll("button, a.button, nav a, a.row, input:not([type=checkbox], [type=radio]), select, summary")) {
      const box = el.getBoundingClientRect(), name = (el.getAttribute("aria-label") || el.labels?.[0]?.textContent || el.textContent || "").trim();
      if (!box.width || el.closest(".toast")) continue;
      if (box.height < 40) found.push(`${where}: "${name}" is ${Math.round(box.height)} high`);
      if (!name) found.push(`${where}: a ${el.tagName} has no name`);
    }
    return found;
  }, where);
  const found = [];
  for (const kind of ["Coaching class", "Cake shop"]) {
    await go(page, "Today");
    await page.getByRole("button", { name: kind }).click();
    found.push(...await measure(`${kind} today`));
    for (const name of ["Customers", "Rules", "Settings"]) { await go(page, name); await page.getByRole("heading", { level: 1, name }).waitFor(); found.push(...await measure(name)); }
    for (const name of ["Business", "WhatsApp", "Subscription", "Team", "Security", "Activity", "Your data"]) {
      await page.getByRole("link", { name: new RegExp("^" + name) }).last().click();
      await page.getByRole("heading", { level: 1, name }).waitFor();
      found.push(...await measure(name));
      await page.goBack();
      await page.getByRole("heading", { level: 1, name: "Settings" }).waitFor();
    }
  }
  await go(page, "Customers");
  await page.locator("a.row").last().click();
  for (const name of ["Add a payment plan", "Add a date", "Edit", "Change permission"]) {
    await page.getByRole("button", { name, exact: true }).first().click();
    found.push(...await measure(name));
    await page.keyboard.press("Escape");
  }
  assert.deepEqual(found, []);
  await it.check();
});

/* ---------------------------------------------------------------- the website, with the local database */

const people = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (path, { method = "GET", body, headers } = {}) => {
  const r = await fetch(API + path, { method, headers: { apikey: SECRET, "Content-Type": "application/json", Prefer: "return=representation", ...headers }, body: body && JSON.stringify(body) }), text = await r.text();
  assert.ok(r.ok, `${method} ${path}: ${r.status} ${text}`);
  return text ? JSON.parse(text) : undefined;
};
const table = (path, body, method = body ? "PATCH" : "GET") => api("/rest/v1/" + path, { method, body });
const address = (name) => { const who = { email: `${name}.${randomUUID().slice(0, 12)}@example.com`, password: randomUUID() }; people.push(who); return who; };
/** A person whose email is already confirmed. */
const person = async (name) => { const who = address(name); who.id = (await api("/auth/v1/admin/users", { method: "POST", body: { ...who, email_confirm: true } })).id; return who; };
const shopOf = async (who) => (await table(`members?select=business_id&role=eq.owner&email=eq.${who.email}`))[0].business_id;
async function tidy() {
  const all = people.length ? await table(`members?select=business_id&role=eq.owner&email=in.(${people.map((p) => p.email).join(",")})`) : [], shops = `in.(${all.map((m) => m.business_id).join(",")})`;
  if (all.length) { await table(`subscriptions?business_id=${shops}`, { live: false }); await table(`businesses?id=${shops}`, undefined, "DELETE"); }
  await Promise.all(people.filter((p) => p.id).map((p) => api(`/auth/v1/admin/users/${p.id}`, { method: "DELETE" })));
}
const enter = async (page, who) => { await page.getByLabel("Email").fill(who.email); await page.getByLabel("Password").fill(who.password); await page.getByRole("button", { name: "Sign in", exact: true }).click(); };
const start = async (page, kind = "Coaching class") => {
  await page.getByLabel("Name of your business").fill("Test Classes");
  await page.getByRole("radio", { name: kind }).check();
  await page.getByLabel("Language most customers read").selectOption("en");
  await page.getByLabel("How customers pay you").fill("UPI: test@upi");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await page.getByRole("heading", { level: 1, name: "Add your first customer" }).waitFor();
};
const addCustomer = async (page, name, number = "98765 43210") => {
  await go(page, "Customers");
  await page.getByRole("button", { name: "Add a customer" }).click();
  await dialog(page).getByLabel("Name").fill(name);
  await dialog(page).getByLabel("WhatsApp number").fill(number);
  await dialog(page).getByLabel("Payments and service messages").check();
  await dialog(page).getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("heading", { level: 1, name }).waitFor();
};
const addPlan = async (page, total, now) => {
  await page.getByRole("button", { name: "Add a payment plan" }).click();
  await dialog(page).getByLabel("Course or batch").fill("Maths");
  await dialog(page).getByLabel("Total amount in rupees").fill(String(total));
  await dialog(page).getByLabel("Number of monthly installments").fill("1");
  await dialog(page).getByLabel("First installment on").fill(todayIn());
  if (now) await dialog(page).getByLabel("Paid today").fill(String(now));
  await dialog(page).getByRole("button", { name: "Save plan" }).click();
};

test("from sign-up to paid in full, with two people at work", online, async () => {
  const it = await visit(SITE), { page } = it, owner = address("owner");
  // Sign up, and open the link from the email.
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.getByLabel("Email").fill(owner.email);
  await page.getByLabel("Password").fill(owner.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByRole("heading", { name: "Check your email" }).waitFor();
  let mail;
  for (let i = 0; i < 40 && !mail; i++) { mail = (await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${owner.email}"`)}`)).json()).messages[0]; if (!mail) await wait(250); }
  const { HTML } = await (await fetch(`${MAIL}/api/v1/message/${mail.ID}`)).json();
  await page.goto(HTML.match(/href="([^"]+verify[^"]+)"/)[1].replaceAll("&amp;", "&"));
  await start(page);
  owner.id = (await table(`members?select=user_id&email=eq.${owner.email}`))[0].user_id;

  // A customer whose name is HTML, and 3,000 to pay today.
  await addCustomer(page, NASTY);
  await addPlan(page, 3000);
  await page.getByText("₹3,000 left").waitFor();
  assert.equal(await page.evaluate(() => window.hacked), undefined);
  assert.equal(await page.locator("main img").count(), 0);

  // A second browser has the same message on the screen when the first one sends it.
  const two = await visit(SITE, { allow: ["409"] });
  await enter(two.page, owner);
  await card(two.page, NASTY).waitFor();
  await go(page, "Today");
  const chat = await send(it, card(page, NASTY));
  assert.equal(chat.phone, "919876543210");
  assert.match(chat.text, /due today[\s\S]*Amount: ₹3,000[\s\S]*UPI: test@upi/);
  await card(two.page, NASTY).getByRole("button", { name: "Send on WhatsApp" }).click();
  await two.page.getByRole("alert").getByText("just been opened or sent").waitFor();
  await card(two.page, NASTY).getByText("Did it go?").waitFor();
  assert.equal(two.chats.length, 0, "the second person gets no chat");
  await card(page, NASTY).getByRole("button", { name: "Yes, sent" }).click();
  await shows(card(page, NASTY), 0);

  // Not offered again: after a reload, and in the other browser.
  for (const p of [page, two.page]) { await p.reload(); await p.getByRole("heading", { level: 1, name: "Nothing left to send today" }).waitFor(); await shows(card(p, NASTY), 0); }
  const shop = await shopOf(owner), rows = await table(`messages?select=key,status&business_id=eq.${shop}`);
  assert.deepEqual(rows.map((r) => r.status), ["sent"]);

  // A part, then the rest: a receipt each time, and then nothing more, today or in the coming week.
  await page.goto(`${SITE}/#/customers/${(await table(`customers?select=id&business_id=eq.${shop}`))[0].id}`);
  for (const [amount, words] of [[1000, "Balance: ₹2,000"], [2000, "fully paid"]]) {
    await page.getByRole("button", { name: "Record a payment" }).click();
    await dialog(page).getByLabel("Amount in rupees").fill(String(amount));
    await dialog(page).getByRole("button", { name: "Save payment" }).click();
    await dialog(page).getByText(words).waitFor();
    await send(it, dialog(page));
    await dialog(page).getByRole("button", { name: "Yes, sent" }).click();
    await shows(dialog(page), 0);
  }
  await page.reload();
  await page.getByText("Paid in full", { exact: true }).waitFor();
  await go(page, "Today");
  await page.getByRole("heading", { level: 1, name: "Nothing left to send today" }).waitFor();
  await shows(page.getByRole("heading", { name: "Next 7 days" }), 0);
  await two.check();
  await it.check();
});

test("staff join by invitation, and see no buttons that belong to the owner", online, async () => {
  const [owner, staff] = await Promise.all([person("owner"), person("staff")]), it = await visit(SITE), { page } = it;
  await enter(page, owner);
  await start(page);
  await addCustomer(page, "Asha Test");
  await addPlan(page, 3000, 500);
  await dialog(page).getByRole("button", { name: "Later" }).click();
  await page.getByRole("button", { name: "Delete this customer" }).waitFor();
  await page.goto(`${SITE}/#/settings/team`);
  await page.getByLabel("Their email").fill(staff.email);
  await page.getByRole("button", { name: "Invite" }).click();
  await page.getByText("Invited, not joined yet").waitFor();

  const two = await visit(SITE);
  await enter(two.page, staff);
  await two.page.getByText("invited you to their team").waitFor();
  await two.page.getByRole("button", { name: "Join" }).click();
  await card(two.page, "Asha Test").first().waitFor();
  await go(two.page, "Settings");
  await two.page.getByRole("heading", { level: 1, name: "Settings" }).waitFor();
  assert.deepEqual(await two.page.locator("main a.row b").allTextContents(), ["Security"]);
  await go(two.page, "Rules");
  await shows(two.page.getByRole("button", { name: /^Add/ }), 0);
  assert.ok(await two.page.getByRole("switch").first().isDisabled());
  await go(two.page, "Customers");
  await two.page.getByRole("link", { name: /Asha Test/ }).click();
  await two.page.getByText("1 payment").click();
  await shows(two.page.getByRole("button", { name: /^Remove the payment/ }), 0);
  await shows(two.page.getByRole("button", { name: "Delete this customer" }), 0);
  await two.page.getByRole("button", { name: "Record a payment" }).click();
  await dialog(two.page).getByLabel("Amount in rupees").fill("700");
  await dialog(two.page).getByRole("button", { name: "Save payment" }).click();
  await dialog(two.page).getByText("Amount received: ₹700").waitFor();
  await two.check();
  await page.goto(`${SITE}/#/settings/activity`); // the owner sees who did it
  await page.getByText(`${staff.email} added a payment`).waitFor().catch(async () => { await page.reload(); await page.getByText(`${staff.email} added a payment`).waitFor(); });
  await it.check();
});

test("an ended subscription, a connection that runs out, and deleting the business", online, async () => {
  const owner = await person("owner"), it = await visit(SITE), { page } = it;
  await enter(page, owner);
  await start(page);
  await addCustomer(page, "Asha Test");
  await addPlan(page, 3000);
  await page.getByText("₹3,000 left").waitFor();
  const shop = await shopOf(owner);

  // Lapsed: everything can be read, details and permission corrected, and "stop" recorded. Nothing else.
  await table(`subscriptions?business_id=eq.${shop}`, { paid_until: add(todayIn(), -1) });
  await page.reload();
  await page.getByText("Your subscription has ended.").waitFor();
  for (const name of [/^Add/, "Record a payment"]) await shows(page.getByRole("button", { name }), 0);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await dialog(page).getByLabel("Name").fill("Asha Corrected");
  await dialog(page).getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("heading", { level: 1, name: "Asha Corrected" }).waitFor();
  await page.getByRole("button", { name: "Change permission" }).click();
  await dialog(page).getByLabel("Payments and service messages").uncheck();
  await dialog(page).getByRole("button", { name: "Save", exact: true }).click();
  await shows(dialog(page), 0);
  await page.getByRole("button", { name: "Stop all messages" }).click();
  await dialog(page).getByRole("button", { name: "Stop messages" }).click();
  await page.getByText("Asked for no more messages").waitFor();
  const [saved] = await table(`customers?select=name,ok_service,stopped&business_id=eq.${shop}`);
  assert.deepEqual(saved, { name: "Asha Corrected", ok_service: null, stopped: todayIn() });
  await page.getByRole("button", { name: "They asked to start again" }).click();
  await dialog(page).getByRole("button", { name: "Start messages again" }).click();
  await shows(page.getByText("Asked for no more messages"), 0);
  await table(`customers?business_id=eq.${shop}`, { ok_service: todayIn() });
  await go(page, "Today");
  await page.reload();
  await card(page, "Asha Corrected").getByText("Renew your subscription to send this").waitFor();
  await shows(page.getByRole("button", { name: "Send on WhatsApp" }), 0);

  // Paid again, automatic, and WhatsApp's permission is about to end.
  await table(`subscriptions?business_id=eq.${shop}`, { paid_until: add(todayIn(), 30), live: true });
  await table(`businesses?id=eq.${shop}`, { send_mode: "auto" });
  await table("connections", { business_id: shop, phone_number_id: randomUUID(), waba_id: "1", number: "+91 00000 00000", name: "Test", expires_at: new Date(Date.now() + 5.5 * 864e5).toISOString() }, "POST");
  await page.reload();
  await page.getByText("The connection to WhatsApp ends in 5 days.").waitFor();
  await table(`connections?business_id=eq.${shop}`, { expires_at: new Date(Date.now() - 1000).toISOString() });
  await page.reload();
  await page.getByText("The connection to WhatsApp has run out").waitFor();
  await page.getByRole("link", { name: "Connect again" }).click();
  await page.getByRole("heading", { level: 1, name: "WhatsApp" }).waitFor();

  // Razorpay may still take money: the owner is sent to the subscription first.
  await page.goto(`${SITE}/#/settings/data`);
  await page.getByRole("button", { name: "Delete this business" }).click();
  await dialog(page).getByRole("button", { name: "Go to Subscription" }).click();
  await page.getByRole("heading", { level: 1, name: "Subscription" }).waitFor();
  await table(`subscriptions?business_id=eq.${shop}`, { live: false });
  await page.goto(`${SITE}/#/settings/data`);
  await page.reload();
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my data" }).click();
  assert.match((await file).suggestedFilename(), /^Test-Classes-.*\.json$/);
  await page.getByRole("button", { name: "Delete this business" }).click();
  await dialog(page).getByRole("button", { name: "Delete everything" }).click();
  await page.getByRole("heading", { level: 1, name: "Set up your business" }).waitFor();
  assert.deepEqual(await table(`customers?select=id&business_id=eq.${shop}`), []);
  await it.check();
});

test("automatic sending: Today says what goes by itself and when, and one can still be sent by hand", online, async () => {
  const owner = await person("owner"), it = await visit(SITE), { page } = it;
  // Before the hour of sending. The clock only ever goes back, so the sign-in stays good.
  const morning = Date.parse(`${todayIn()}T08:00:00+05:30`);
  if (Date.now() > morning) await page.clock.setFixedTime(morning);
  await enter(page, owner);
  await start(page);
  await addCustomer(page, "Asha Test");
  await addPlan(page, 3000);
  await page.getByText("₹3,000 left").waitFor();
  const shop = await shopOf(owner), [business] = await table(`businesses?id=eq.${shop}`, { send_mode: "auto" }), rules = await table(`rules?business_id=eq.${shop}&money=not.is.null`);
  await table("connections", { business_id: shop, phone_number_id: randomUUID(), waba_id: "1", number: "+91 00000 00000", name: "Test" }, "POST");
  const approve = (status) => table("templates", rules.map((r) => { const t = toTemplate(r, "en", business); return { business_id: shop, name: t.name, rule_id: r.id, lang: "en", status, category: t.category }; }), "POST");
  await approve("PENDING");
  await go(page, "Today");
  await page.reload();
  await card(page, "Asha Test").getByRole("button", { name: "Send on WhatsApp" }).waitFor(); // not approved yet: by hand
  await table(`templates?business_id=eq.${shop}`, { status: "APPROVED" });
  await page.reload();
  await page.getByRole("heading", { level: 1, name: "Nothing for you to send" }).waitFor();
  await page.getByRole("heading", { name: "Going by themselves at 10:00" }).waitFor();
  await shows(card(page, "Asha Test"), 0);
  await page.locator("summary").getByText("Asha Test").click();
  const popup = it.context.waitForEvent("page");
  await page.getByRole("button", { name: "Send it by hand instead" }).click();
  await (await popup).waitForURL(/wa\.me/);
  await card(page, "Asha Test").getByText("Did it go?").waitFor();
  const [message] = await table(`messages?select=status,via&business_id=eq.${shop}`);
  assert.deepEqual(message, { status: "opened", via: "tap" }); // the server leaves this one alone
  await it.check();
});

test("the public pages open without signing in, and are linked from the sign-in page", online, async () => {
  const it = await visit(SITE), { page, context } = it;
  for (const [label, title] of [["Privacy", "Privacy policy"], ["Terms", /Terms/], ["Cancelling and refunds", "Cancellation and refund policy"], ["Deleting your data", "How to delete your data"]]) {
    const opened = context.waitForEvent("page");
    await page.getByRole("link", { name: label, exact: true }).click();
    const tab = await opened;
    await tab.getByRole("heading", { level: 1, name: title }).waitFor();
    assert.doesNotMatch(await tab.locator("main").innerText(), /\*\*|\]\(|^\||^#/m, "no Markdown is left");
    assert.ok(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label} fits a phone`);
    assert.equal(await tab.evaluate(() => getComputedStyle(document.querySelector("h1")).fontFamily.split(",")[0]), "Anek");
    await tab.close();
  }
  await it.check();
});
