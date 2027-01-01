// Where the app keeps what it knows. Screens read store.* and change things only through these functions.
// Two sources sit behind it: the online database, and a demo that lives in memory and forgets everything when the page closes.
import { account, add, due as findDue, todayIn } from "../supabase/functions/_shared/engine.js";
import { sample } from "./sample.js";

/* global BUILD */
const URL_ = BUILD.SUPABASE_URL, KEY = BUILD.SUPABASE_PUBLISHABLE_KEY;

const listeners = new Set();
let source;

export const store = {
  /** True while showing sample data. */
  demo: !URL_,
  /** False when this copy of the app is only the demo. */
  online: Boolean(URL_),
  /** The supabase-js client, for signing in and for two-step login. */
  client: null,
  user: null,
  /** Signed in with a password, but the two-step code is still missing. */
  needsCode: false,
  /** Arrived from a "new password" email. Set to false once the new password is saved. */
  recovering: false,
  ready: false,
  problem: "",
  role: null,
  businesses: [],
  /** Invitations to someone else's business: { business_id, name }. */
  invitations: [],
  data: null,
  subscription: null,
  connection: null,
  templates: [],
  replies: [],
  members: [],
  invites: [],
  prices: [],

  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  changed() { for (const fn of listeners) fn(); },
  get today() { return todayIn(); },
  get owner() { return this.role === "owner"; },
  /** The subscription still covers today. Without it everything can be read, but not changed or sent. */
  get active() { return Boolean(this.subscription && this.subscription.paid_until >= this.today); },

  /** Starts the app: finds the signed-in person and their businesses. */
  async load() {
    if (this.demo) source ??= demo("coaching");
    else { source = cloud; await cloud.start(); }
    if (this.demo || (this.user && !this.needsCode && !this.recovering)) {
      [this.businesses, this.invitations] = await Promise.all([source.businesses(), source.invitations()]);
      const wanted = remembered(), current = this.businesses.find((b) => b.id === (this.data?.business.id ?? wanted)) ?? this.businesses[0];
      if (current) await this.open(current); else this.clear();
    } else this.clear();
    this.ready = true;
    this.changed();
  },
  clear() { Object.assign(this, { data: null, role: null, subscription: null, connection: null, templates: [], replies: [], members: [], invites: [], prices: [], businesses: this.user || this.demo ? this.businesses : [], invitations: this.user ? this.invitations : [] }); },
  async open(business) {
    const all = await source.fetch(business.id);
    this.role = business.role;
    Object.assign(this, all);
  },
  /** Reads everything again. Quiet: only tells the screens when something is different. */
  async refresh() {
    if (!this.data || this.demo) return;
    const mine = this.businesses.find((b) => b.id === this.data.business.id);
    const picture = () => JSON.stringify([this.data, this.subscription, this.connection, this.templates, this.replies, this.members, this.invites]);
    const before = picture();
    await this.open(mine);
    if (picture() !== before) this.changed();
  },

  /** Accepts or turns down an invitation. */
  async answer(invitation, join) {
    await source.answer(invitation.business_id, join);
    this.invitations = this.invitations.filter((i) => i !== invitation);
    if (join) { this.businesses = await source.businesses(); await this.switchBusiness(invitation.business_id); } else this.changed();
  },
  async addBusiness(input) {
    const id = await source.addBusiness(input);
    this.businesses = await source.businesses();
    await this.switchBusiness(id);
  },
  async switchBusiness(id) {
    await this.open(this.businesses.find((b) => b.id === id));
    remember(id);
    this.changed();
  },
  async saveBusiness(patch) {
    await source.saveBusiness(this.data.business.id, patch);
    Object.assign(this.data.business, patch);
    const listed = this.businesses.find((b) => b.id === this.data.business.id);
    if (patch.name) listed.name = patch.name;
    this.changed();
  },
  async deleteBusiness() {
    const { id } = this.data.business;
    await source.deleteBusiness(id);
    this.businesses = this.businesses.filter((b) => b.id !== id);
    if (this.businesses.length) await this.switchBusiness(this.businesses[0].id);
    else { this.clear(); this.changed(); }
  },

  /** Adds or changes one row. kinds: customers, dates, types, rules, plans (only pause and stopped), replies (only seen), invites. */
  async put(kind, row) {
    const list = this.list(kind), known = list.find((r) => same(kind, r, row));
    const full = { ...known, ...row, business_id: this.data.business.id };
    const saved = await source.put(kind, full, Boolean(known));
    if (known) Object.assign(known, saved); else list.push(saved);
    this.changed();
    return known ?? saved;
  },
  async remove(kind, id) {
    await source.remove(kind, id, this.data.business.id);
    const list = this.list(kind);
    list.splice(0, list.length, ...list.filter((r) => r[KEYS[kind] ?? "id"] !== id));
    const { data } = this, without = (name, key) => { data[name] = data[name].filter((r) => r[key] !== id); };
    if (kind === "customers") { for (const name of ["plans", "dates", "messages"]) without(name, "customer_id"); this.replies = this.replies.filter((r) => r.customer_id !== id); }
    if (kind === "types") { without("dates", "type_id"); without("rules", "type_id"); }
    this.changed();
  },
  list(kind) { return kind in this.data ? this.data[kind] : this[kind]; },

  /** Saves a plan with its rows. New rows and plans need an id already. */
  async savePlan(plan) {
    await source.savePlan({ ...plan, business_id: this.data.business.id });
    const known = this.data.plans.find((p) => p.id === plan.id), rows = plan.rows.map((r) => ({ ...r }));
    if (known) Object.assign(known, { title: plan.title, person: plan.person, rows });
    else this.data.plans.push({ pause: null, stopped: false, payments: [], ...plan, rows });
    this.changed();
  },
  /** payment: { id, plan_id, amount, date, mode } */
  async addPayment(payment) {
    const saved = await source.addPayment({ ...payment, business_id: this.data.business.id });
    this.data.plans.find((p) => p.id === payment.plan_id).payments.push(saved);
    this.changed();
  },
  async removePayment(id) {
    await source.removePayment(id);
    for (const plan of this.data.plans) plan.payments = plan.payments.filter((p) => p.id !== id);
    this.changed();
  },

  /**
   * Records a message as "opened", "sent" or "skipped". `message` comes from due(), or is a stored one.
   * The database keeps one row for each message key, so two people can't both send it.
   */
  async mark(message, status) {
    const { data } = this, known = data.messages.find((m) => m.key === message.key);
    const row = { status, via: "tap", body: (message.text ?? message.body).slice(0, 2000), day: this.today };
    const { key, rule_id, customer_id, group_id } = message;
    try {
      if (known) Object.assign(known, await source.changeMessage(known, row));
      else data.messages.push(await source.addMessage({ id: crypto.randomUUID(), business_id: data.business.id, key, rule_id, customer_id, group_id, ...row }));
    } catch (error) {
      if (!error.taken) throw error;
      await this.refresh();
      this.changed();
      throw new Error("This message has just been opened or sent, by someone in your team or by itself.");
    }
    this.changed();
  },
  /** "It did not go": a message opened by hand is due again. One the server tried first goes back to the ones that failed. */
  async unmark(message) {
    const known = this.data.messages.find((m) => m.key === message.key);
    if (!known) return;
    if (known.attempts > 0) { Object.assign(known, await source.changeMessage(known, { status: "failed", via: "tap" })); return this.changed(); }
    await source.removeMessage(known.id);
    this.data.messages = this.data.messages.filter((m) => m !== known);
    this.changed();
  },

  /** Calls a server function: connect or billing. */
  call(fn, body) { return source.call(fn, { ...body, business_id: this.data.business.id }); },
  /** The latest changes, newest first. Owners only. */
  activity() { return source.activity(this.data.business.id); },
  /** Everything about this business, for the "download my data" button. */
  export() { return source.export(this.data.business.id); },

  async startDemo(preset = "coaching") { this.demo = true; source = demo(preset); this.data = null; await this.load(); },
  async leaveDemo() { this.demo = false; this.data = null; this.businesses = []; await this.load(); },
  async signOut() {
    await this.client?.auth.signOut({ scope: "local" });
    this.user = null; this.needsCode = false; this.data = null; this.businesses = [];
    this.clear();
    this.changed();
  },
};

const KEYS = { invites: "email", members: "user_id" };
const same = (kind, a, b) => { const key = KEYS[kind] ?? "id"; return a[key] === b[key]; };
const remember = (id) => { try { if (!store.demo) localStorage.setItem("business", id); } catch { /* private window */ } };
const remembered = () => { try { return localStorage.getItem("business"); } catch { return null; } };

/** Messages that could not go out by themselves and still make sense to send, with today's wording. */
export function unsent() {
  const { data, today } = store, since = add(today, -14);
  return data.messages.filter((m) => (m.status === "failed" || m.status === "unsure") && m.day >= since)
    .map((m) => { const fresh = findDue({ ...data, messages: data.messages.filter((x) => x !== m) }, today).find((d) => d.key === m.key && !d.blocked); return fresh && { ...fresh, stored: m }; })
    .filter(Boolean);
}

/* ---------------------------------------------------------------- the online database */

const TABLES = {
  customers: { table: "customers", add: ["id", "business_id", "name", "phone", "lang", "ok_service", "ok_offers"], change: ["name", "phone", "lang", "ok_service", "ok_offers", "stopped", "stop_note"] },
  dates: { table: "dates", add: ["id", "business_id", "customer_id", "type_id", "person", "date"], change: ["person", "date", "type_id", "closed"] },
  types: { table: "date_types", add: ["id", "business_id", "label", "repeat", "close"], change: ["label", "close"] },
  rules: { table: "rules", add: ["id", "business_id", "money", "type_id", "days", "every", "times", "kind", "enabled", "text"], change: ["days", "every", "times", "kind", "enabled", "text"] },
  plans: { table: "plans", change: ["pause", "stopped"] },
  replies: { table: "replies", change: ["seen"] },
  invites: { table: "invites", add: ["business_id", "email"] },
  members: { table: "members" },
};
const pick = (row, keys) => Object.fromEntries(keys.filter((k) => row[k] !== undefined).map((k) => [k, row[k]]));

/** Turns a database answer into its data, or an error in plain words. */
function got({ data, error }) {
  if (!error) return data;
  const { code, message = "" } = error;
  if (code === "23505") throw Object.assign(new Error(/phone/.test(message + error.details) ? "This phone number is already in your list." : "This is already saved."), { taken: true });
  if (code === "42501") throw new Error(store.active ? "Only the owner can do this." : "Your subscription has ended. Renew it to make changes.");
  if (code === "P0001") throw new Error(message.endsWith(".") ? message : message + ".");
  if (code === "23514" || code === "22P02" || code === "22001" || code === "22008") throw new Error("Something here is not filled in correctly. Check it and try again.");
  if (/jwt/i.test(message) || code === "PGRST301" || code === "PGRST303") throw new Error("You have been signed out. Open the page again and sign in.");
  throw new Error(!code || /fetch|network/i.test(message) ? "No connection. Check your internet and try again." : "Something went wrong. Please try again.");
}
const one = (list) => { if (!list?.length) got({ error: { code: "42501" } }); return list[0]; };

const cloud = {
  async start() {
    if (BUILD.SUPABASE_URL && !store.client) { // written out, so the one-file demo leaves supabase-js behind
      const { createClient } = await import("@supabase/supabase-js");
      store.client = createClient(URL_, KEY, { auth: { flowType: "pkce" } });
      store.client.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") store.recovering = true;
        const id = session?.user.id ?? null;
        if (event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED" || store.demo) return;
        if (event === "SIGNED_IN" && id === store.user?.id && !store.needsCode && !store.recovering) return; // the same person came back to the tab
        setTimeout(() => store.load().catch((error) => { store.problem = error.message; store.changed(); })); // not inside the callback: supabase-js holds a lock there
      });
    }
    const { data: { session } } = await store.client.auth.getSession();
    store.user = session?.user ?? null;
    store.needsCode = false;
    if (store.user) {
      const { data } = await store.client.auth.mfa.getAuthenticatorAssuranceLevel();
      store.needsCode = data?.nextLevel === "aal2" && data.currentLevel !== "aal2";
    }
  },
  from: (table) => store.client.from(table),
  /** Every row of a table for one business, a thousand at a time. */
  async all(table, business, { columns = "*", order = "id", where = (q) => q } = {}) {
    const out = [];
    for (let from = 0; ; from += 1000) {
      const page = got(await where(this.from(table).select(columns).eq("business_id", business)).order(order).range(from, from + 999));
      out.push(...page);
      if (page.length < 1000) return out;
    }
  },
  async businesses() {
    const list = got(await this.from("members").select("role, business:businesses(id, name)").eq("user_id", store.user.id).order("created_at"));
    return list.filter((m) => m.business).map((m) => ({ id: m.business.id, name: m.business.name, role: m.role }));
  },
  invitations: async () => got(await store.client.rpc("my_invites")) ?? [],
  answer: async (id, join) => got(await store.client.rpc("answer_invite", { p_business: id, p_join: join })),
  async fetch(id) {
    const single = async (table, key = "business_id") => got(await this.from(table).select("*").eq(key, id).maybeSingle());
    const [business, types, rules, customers, plans, dates, messages, subscription, connection, templates, replies, members, invites, prices] = await Promise.all([
      single("businesses", "id"),
      this.all("date_types", id), this.all("rules", id), this.all("customers", id),
      this.all("plans", id, { columns: "*, rows:installments(*), payments(*)" }), this.all("dates", id),
      this.all("messages", id, { where: (q) => q.gte("day", add(store.today, -400)) }),
      single("subscriptions"), single("connections"),
      this.all("templates", id, { order: "name" }), this.all("replies", id, { where: (q) => q.gte("at", add(store.today, -90)) }),
      this.all("members", id, { order: "created_at" }), this.all("invites", id, { order: "email" }),
      this.from("price_plans").select("*").order("position").then(got),
    ]);
    if (!business) throw new Error("You no longer have access to this business.");
    for (const plan of plans) plan.payments.sort((a, b) => (a.date + a.created_at < b.date + b.created_at ? -1 : 1));
    return { data: { business, types, rules, customers, plans, dates, messages }, subscription, connection, templates, replies, members, invites, prices };
  },
  addBusiness: async (input) => got(await store.client.rpc("create_business", { p: input })),
  saveBusiness: async (id, patch) => one(got(await store.client.from("businesses").update(patch).eq("id", id).select("id"))),
  deleteBusiness: async (id) => one(got(await store.client.from("businesses").delete().eq("id", id).select("id"))),
  async put(kind, row, known) {
    const { table, add: added, change } = TABLES[kind];
    if (known) return one(got(await this.from(table).update(pick(row, change)).eq("id", row.id).select()));
    const saved = one(got(await this.from(table).insert(pick(row, added)).select()));
    return kind === "customers" && row.stopped ? this.put(kind, row, true) : saved;
  },
  async remove(kind, id, business) {
    const key = KEYS[kind] ?? "id";
    one(got(await this.from(TABLES[kind].table).delete().eq("business_id", business).eq(key, id).select(key)));
  },
  savePlan: async ({ id, business_id, customer_id, title, person, rows }) => got(await store.client.rpc("save_plan", { p: { id, business_id, customer_id, title, person, rows: rows.map(({ id, due, amount }) => ({ id, due, amount })) } })),
  addPayment: async (row) => one(got(await store.client.from("payments").insert(pick(row, ["id", "business_id", "plan_id", "amount", "date", "mode"])).select())),
  removePayment: async (id) => one(got(await store.client.from("payments").delete().eq("id", id).select("id"))),
  addMessage: async (row) => one(got(await store.client.from("messages").insert(pick(row, ["id", "business_id", "key", "rule_id", "customer_id", "group_id", "day", "status", "body"])).select())),
  /** Only if nobody changed it since it was read. */
  async changeMessage(known, row) {
    const [saved] = got(await this.from("messages").update(row).eq("id", known.id).eq("status", known.status).select());
    if (!saved) throw Object.assign(new Error("This message has changed."), { taken: true });
    return saved;
  },
  removeMessage: async (id) => { got(await store.client.from("messages").delete().eq("id", id)); },
  async call(fn, body) {
    const { data, error } = await store.client.functions.invoke(fn, { body });
    if (!error) return data;
    const answer = await error.context?.json?.().catch(() => null);
    throw new Error(answer?.error ?? "No connection. Check your internet and try again.");
  },
  activity: async (id) => got(await store.client.from("audit_log").select("*").eq("business_id", id).order("at", { ascending: false }).limit(100)),
  async export(id) {
    const { data, replies, members } = await this.fetch(id);
    return { downloaded: new Date().toISOString(), ...data, messages: await this.all("messages", id), replies: await this.all("replies", id), members };
  },
};

/* ---------------------------------------------------------------- the demo */

function demo(preset) {
  const { activity, ...world } = sample(preset, todayIn());
  const copy = (row) => structuredClone(row);
  const refuse = () => { throw new Error("This is the demo. Create an account to use this."); };
  return {
    businesses: async () => [{ id: world.data.business.id, name: world.data.business.name, role: "owner" }],
    fetch: async () => world,
    invitations: async () => [],
    addBusiness: refuse, deleteBusiness: refuse, call: async () => refuse(),
    saveBusiness: async (id, patch) => { if (patch.send_mode === "auto") throw new Error("Automatic sending needs an account and your own WhatsApp number. The demo can only show sending by hand."); },
    async put(kind, row, known) {
      if (kind === "invites") refuse();
      if (kind === "customers" && world.data.customers.some((c) => c.phone === row.phone && c.id !== row.id)) throw new Error("This phone number is already in your list.");
      return { stopped: null, stop_note: null, closed: false, ...copy(row) };
    },
    remove: async () => {}, savePlan: async (plan) => {
      if (account({ ...plan, payments: world.data.plans.find((p) => p.id === plan.id)?.payments ?? [] }).total < (world.data.plans.find((p) => p.id === plan.id)?.payments ?? []).reduce((n, p) => n + p.amount, 0)) throw new Error("The installments add up to less than what is already paid.");
    },
    async addPayment(row) {
      if (row.amount > account(world.data.plans.find((p) => p.id === row.plan_id)).remaining) throw new Error("This is more than the balance.");
      return { ...copy(row), created_at: new Date().toISOString() };
    },
    removePayment: async () => {},
    addMessage: async (row) => ({ ...copy(row), error: null, wa_id: null, attempts: 0, created_at: new Date().toISOString() }),
    changeMessage: async (known, row) => copy(row),
    removeMessage: async () => {},
    activity: async () => activity,
    export: async () => ({ downloaded: new Date().toISOString(), ...world.data }),
  };
}
