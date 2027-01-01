// A small stand-in for Razorpay's servers, for tests only. It remembers subscriptions, and `send` delivers a signed event to our webhook.
//
//   const pay = await mockRazorpay();                 // port 9912, inside this test file
//   pay.subscriptions.get(id).status = "active";      // what Razorpay would answer when asked
//   await pay.send(url, "subscription.charged", id, { current_end });
//   pay.requests                                      // every call our functions made
import http from "node:http";
import { createHmac, randomUUID } from "node:crypto";

const LOGIN = "Basic " + Buffer.from("rzp_test_x:test-razorpay-secret").toString("base64"), SECRET = "test-razorpay-webhook";
export const sign = (body, secret = SECRET) => createHmac("sha256", secret).update(body).digest("hex");

export async function mockRazorpay() {
  const subscriptions = new Map(), requests = [];
  let next = "";
  const server = http.createServer(async (request, response) => {
    let raw = "";
    for await (const chunk of request) raw += chunk;
    const reply = (status, data) => { response.writeHead(status, { "Content-Type": "application/json" }); response.end(JSON.stringify(data)); };
    const refuse = (description) => reply(400, { error: { code: "BAD_REQUEST_ERROR", description } });
    const body = raw ? JSON.parse(raw) : undefined, path = request.url;
    requests.push({ method: request.method, path, body });
    if (request.headers.authorization !== LOGIN) return reply(401, { error: { description: "Authentication failed" } });
    if (next) { const why = next; next = ""; return reply(500, { error: { description: why } }); }
    if (path === "/v1/subscriptions" && request.method === "POST") {
      if (!body.plan_id?.startsWith("plan_")) return refuse("The id provided does not exist");
      if (!Number.isInteger(body.total_count) || body.total_count < 1) return refuse("The total count must be at least 1.");
      if (body.start_at && body.start_at <= Date.now() / 1000) return refuse("start_at must be in the future");
      const id = "sub_" + randomUUID().replaceAll("-", "").slice(0, 14);
      const made = { id, entity: "subscription", plan_id: body.plan_id, status: "created", current_start: null, current_end: null, start_at: body.start_at ?? null, total_count: body.total_count, paid_count: 0, notes: body.notes, short_url: `https://rzp.io/i/${id.slice(4, 12)}` };
      subscriptions.set(id, made);
      return reply(200, made);
    }
    const [, id, action] = path.match(/^\/v1\/subscriptions\/(sub_\w+)(\/cancel)?$/) ?? [], known = subscriptions.get(id);
    if (!known) return refuse("The id provided does not exist");
    if (action) {
      if (["cancelled", "completed", "expired"].includes(known.status)) return refuse("Subscription is not cancellable in " + known.status + " status.");
      if (body.cancel_at_cycle_end) {
        if (known.status !== "active") return refuse("Subscription cannot be cancelled since no billing cycle is going on.");
        known.ending = true;
      } else known.status = "cancelled";
    }
    return reply(200, known);
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(9912, "0.0.0.0", resolve));
  return {
    subscriptions, requests,
    /** The next call gets an error answer. */
    breakOnce: (why = "Test error") => { next = why; },
    /** Sends an event the way Razorpay does. `changes` alter the subscription in the event only. */
    async send(url, event, id, changes = {}, { payment, signature, body } = {}) {
      const entity = { ...(subscriptions.get(id) ?? { id, plan_id: "plan_x", status: "active" }), ...changes };
      const text = body ?? JSON.stringify({ entity: "event", event, contains: ["subscription"], payload: { subscription: { entity }, ...(payment ? { payment: { entity: payment } } : {}) } });
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Razorpay-Signature": signature ?? sign(text), "x-razorpay-event-id": randomUUID() }, body: text });
      return { status: response.status, text: await response.text() };
    },
    close: () => new Promise((resolve) => { server.close(resolve); server.closeAllConnections(); }),
  };
}
