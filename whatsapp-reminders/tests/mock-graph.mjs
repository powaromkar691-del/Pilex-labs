// A small stand-in for WhatsApp's servers, for tests only. It runs once, on its own, on port 9911 and is shared by every test file,
// so everything is kept apart by access token: use a fresh random token per test. It closes itself after two quiet minutes.
//
//   const wa = await mockGraph();
//   await wa.account({ token, waba_id, phone_number_id, number, name });      // what this token may open
//   await wa.fail(token, { on: "messages", code: 131026, status: 400 });      // the next matching calls fail. See `fail` below
//   await wa.requests(token, "messages");                                     // what was asked, oldest first
//   await wa.templates(token, [{ name, language, status, category }]);        // change what WhatsApp says about templates
// Embedded Signup: the code "code-<token>" is exchanged for <token>. Any other code is refused.
// Renewal: <token> is exchanged for <token>-new, which lasts 60 days. The old one goes on working.
import http from "node:http";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PORT = 9911, FILE = fileURLToPath(import.meta.url), VERSION = createHash("sha256").update(readFileSync(FILE)).digest("hex").slice(0, 12);

/** Starts the shared server if it isn't running and returns the remote control for it. */
export async function mockGraph() {
  const ask = async (path, body) => {
    const response = await fetch(`http://127.0.0.1:${PORT}/_${path}`, body === undefined ? {} : { method: "POST", body: JSON.stringify(body) });
    if (!response.ok) throw new Error(`mock-graph ${path}: ${response.status} ${await response.text()}`);
    return response.json();
  };
  const version = () => ask("health").then((h) => h.version, () => "");
  let running = await version();
  if (running && running !== VERSION) { await ask("stop", {}).catch(() => {}); running = ""; }
  if (!running) {
    spawn(process.execPath, [FILE, "serve"], { detached: true, stdio: "ignore" }).unref();
    for (let i = 0; i < 100 && !(await version()); i++) await new Promise((r) => setTimeout(r, 50));
    if (!(await version())) throw new Error("mock-graph did not start");
  }
  return {
    url: `http://127.0.0.1:${PORT}`,
    account: (account) => ask("account", account),
    /** { on: "messages"|"templates"|"phone_numbers"|"subscribed_apps"|"register"|"phone"|"waba"|"oauth"|"*", method?, to?, times = 1 (0 = always),
     *    code, status = 400, message, details, subcode      an error answer
     *    delay                                              wait this many milliseconds first
     *    drop: "before" | "after"                           cut the line without answering; "after" means the work was done
     *    bare: true                                         a gateway error page with no WhatsApp error inside } */
    fail: (token, rule) => ask("fail", { token, rule }),
    calm: (token) => ask("fail", { token, rule: null }),
    requests: (token, on) => ask(`requests?token=${encodeURIComponent(token)}&on=${on ?? ""}`),
    templates: (token, list) => ask("templates", { token, list }),
  };
}

if (process.argv[1] === FILE && process.argv[2] === "serve") {
  const accounts = new Map(); // token -> { token, waba_id, phones, templates, requests, fails }
  let sent = 0, timer;
  const quiet = () => { clearTimeout(timer); timer = setTimeout(() => process.exit(0), 120_000); };
  const id = () => String(1e14 + Math.floor(Math.random() * 9e14));

  const control = (url, body) => {
    const own = (token) => { const a = accounts.get(token); if (!a) throw new Error(`unknown token ${token}`); return a; };
    switch (url.pathname) {
      case "/_health": return { version: VERSION };
      case "/_stop": setTimeout(() => process.exit(0), 20); return {};
      case "/_account": {
        const { token, waba_id, phone_number_id, number = "+91 90000 00000", name = "Test shop", quality = "GREEN", phones, about, renewed, exchange } = body; // about: changes to what debug_token says. renewed: the same for the token after a renewal. exchange: more in the answer to the code
        accounts.set(token, { token, waba_id, phones: phones ?? [{ id: phone_number_id, display_phone_number: number, verified_name: name, quality_rating: quality }], templates: [], requests: [], fails: [], subscribed: false, about, renewed, exchange });
        return {};
      }
      case "/_fail": { const a = own(body.token); if (body.rule) a.fails.push({ times: 1, status: 400, ...body.rule }); else a.fails = []; return {}; }
      case "/_requests": { const on = url.searchParams.get("on"), a = accounts.get(url.searchParams.get("token")); return (a?.requests ?? []).filter((r) => !on || r.on === on); }
      case "/_templates": {
        const a = own(body.token);
        for (const t of body.list) { const old = a.templates.find((x) => x.name === t.name && x.language === t.language); if (old) Object.assign(old, t); else a.templates.push({ id: id(), status: "APPROVED", category: "UTILITY", ...t }); }
        return {};
      }
    }
    throw new Error("unknown control");
  };

  const error = (status, code, message, extra = {}) => [status, { error: { message: `(#${code}) ${message}`, type: "OAuthException", code, ...extra, fbtrace_id: "test" } }];

  http.createServer(async (request, response) => {
    quiet();
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString(), url = new URL(request.url, "http://x");
    const reply = ([status, data]) => { response.writeHead(status, { "Content-Type": "application/json" }); response.end(JSON.stringify(data)); };
    if (url.pathname.startsWith("/_")) {
      try { return reply([200, control(url, raw ? JSON.parse(raw) : {})]); } catch (e) { return reply([400, { error: String(e.message) }]); }
    }

    let body = {};
    try { body = raw ? (raw.startsWith("{") ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw))) : {}; } catch { return reply(error(400, 100, "Invalid JSON")); }
    const parts = url.pathname.replace(/^\/v\d+\.\d+/, "").split("/").filter(Boolean), query = Object.fromEntries(url.searchParams);

    if (parts.join("/") === "oauth/access_token" && query.grant_type === "fb_exchange_token") {
      const account = accounts.get(query.fb_exchange_token), token = `${query.fb_exchange_token}-new`;
      if (!account || query.client_id !== "1000" || query.client_secret !== "test-app-secret") return reply(error(400, 190, "Error validating access token"));
      account.requests.push({ on: "renew", method: request.method, query, body });
      return finish(account, "renew", () => {
        accounts.set(token, { ...account, token, about: { ...account.about, expires_at: Math.floor(Date.now() / 1000) + 60 * 86400, ...account.renewed } });
        return [200, { access_token: token, token_type: "bearer", expires_in: 60 * 86400 }];
      });
    }
    if (parts.join("/") === "oauth/access_token") {
      const code = String(body.code ?? query.code ?? ""), token = code.slice(5), account = code.startsWith("code-") && accounts.get(token);
      if (!account) return reply(error(400, 100, "Invalid verification code format.", { error_subcode: 36008 }));
      account.requests.push({ on: "oauth", method: request.method, query, body });
      return finish(account, "oauth", () => [200, { access_token: token, token_type: "bearer", ...account.exchange }]);
    }

    if (parts.join("/") === "debug_token") { // asked by our app about a token
      if (request.headers.authorization !== "Bearer 1000|test-app-secret") return reply(error(400, 100, "Invalid app token"));
      const account = accounts.get(query.input_token);
      if (!account) return reply([200, { data: { is_valid: false, error: { code: 190, message: "Invalid OAuth access token." }, scopes: [] } }]);
      account.requests.push({ on: "debug_token", method: request.method, query, body });
      return finish(account, "debug_token", () => [200, { data: { app_id: "1000", type: "SYSTEM_USER", is_valid: true, expires_at: 0, scopes: ["whatsapp_business_management", "whatsapp_business_messaging"], ...account.about } }]);
    }

    const token = (request.headers.authorization ?? "").replace(/^Bearer /, "") || query.access_token || "", account = accounts.get(token);
    if (!account) return reply(error(401, 190, "Invalid OAuth access token - Cannot parse access token"));
    const [node, edge] = parts, phone = account.phones.find((p) => p.id === node);
    const on = { message_templates: "templates" }[edge] ?? edge ?? (phone ? "phone" : "waba");
    account.requests.push({ on, node, method: request.method, query, body, at: Date.now() });
    if (!phone && node !== account.waba_id) return reply(error(400, 100, `Unsupported request. Object with ID '${node}' does not exist, cannot be loaded due to missing permissions`, { error_subcode: 33 }));

    return finish(account, on, () => {
      if (phone && !edge) return [200, phone];
      if (phone && edge === "register") return /^\d{6}$/.test(body.pin ?? "") && body.messaging_product === "whatsapp" ? [200, { success: true }] : error(400, 100, "Invalid parameter");
      if (phone && edge === "deregister") return [200, { success: true }];
      if (phone && edge === "messages") {
        const t = body.template, known = account.templates.find((x) => x.name === t?.name && x.language === t?.language?.code);
        if (body.messaging_product !== "whatsapp" || body.type !== "template" || !(body.to || body.recipient)) return error(400, 100, "Invalid parameter");
        if (!known) return error(404, 132001, "Template name does not exist in the translation");
        const wanted = [...new Set([...String(known.components?.find((c) => c.type?.toUpperCase() === "BODY")?.text ?? "").matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))].sort().join();
        const given = (t.components ?? []).find((c) => c.type === "body")?.parameters ?? [];
        if (known.components && wanted !== given.map((p) => p.parameter_name).sort().join()) return error(400, 132000, "Number of parameters does not match the expected number of params");
        if (given.some((p) => p.type !== "text" || !p.text || /[\n\t]| {5,}/.test(p.text))) return error(400, 132018, "There is an issue with the parameters in your template");
        return [200, { messaging_product: "whatsapp", contacts: [{ input: body.to, wa_id: body.to, user_id: `IN.${body.to}x` }], messages: [{ id: `wamid.test${token.slice(-8)}${++sent}`, message_status: "accepted" }] }];
      }
      if (edge === "phone_numbers") return [200, { data: account.phones }];
      if (edge === "subscribed_apps") { account.subscribed = request.method !== "DELETE"; return [200, { success: true }]; }
      if (edge === "message_templates") {
        if (request.method === "GET") {
          const list = account.templates.filter((t) => (!query.name || t.name.includes(query.name)) && (!query.status || t.status === query.status));
          const size = Number(query.limit) || 25, start = Number(query.after) || 0, next = start + size < list.length;
          return [200, { data: list.slice(start, start + size), paging: { cursors: { before: String(start), after: String(start + size) }, ...(next ? { next: `http://${request.headers.host}${url.pathname}?limit=${size}&after=${start + size}` } : {}) } }];
        }
        if (request.method === "DELETE") { account.templates = account.templates.filter((t) => t.name !== query.name); return [200, { success: true }]; }
        if (!/^[a-z0-9_]{1,512}$/.test(body.name ?? "") || !body.language || !["UTILITY", "MARKETING"].includes(String(body.category).toUpperCase())) return error(400, 100, "Invalid parameter");
        if (account.templates.some((t) => t.name === body.name && t.language === body.language)) return error(400, 100, "Invalid parameter", { error_subcode: 2388024, error_user_msg: "There is already English content for this template." });
        const made = { id: id(), name: body.name, language: body.language, category: String(body.category).toUpperCase(), status: "PENDING", components: body.components, parameter_format: body.parameter_format };
        account.templates.push(made);
        return [200, { id: made.id, status: made.status, category: made.category }];
      }
      if (node === account.waba_id && !edge) return [200, { id: node, name: "Test account", currency: "INR" }];
      return error(400, 100, "Unsupported request");
    });

    async function finish(account, on, work) {
      const i = account.fails.findIndex((f) => (f.on === "*" || f.on === on) && (!f.method || f.method === request.method) && (!f.to || f.to === body.to));
      if (i < 0) return reply(work());
      const rule = account.fails[i];
      if (rule.times && --rule.times === 0) account.fails.splice(i, 1);
      if (rule.delay) await new Promise((r) => setTimeout(r, rule.delay));
      if (rule.drop) { if (rule.drop === "after") work(); return request.socket.destroy(); }
      if (rule.bare) { response.writeHead(rule.status === 400 ? 502 : rule.status, { "Content-Type": "text/html" }); return response.end("<html>Bad gateway</html>"); }
      if (!rule.code) return reply(work());
      return reply(error(rule.status, rule.code, rule.message ?? "Test error", { error_subcode: rule.subcode, error_data: { messaging_product: "whatsapp", details: rule.details ?? "" } }));
    }
  }).on("error", () => process.exit(1)).listen(PORT, "0.0.0.0", quiet);
}
