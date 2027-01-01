// The building blocks every screen uses. Text always goes in as text, never as HTML, so a customer's name can't run anything.

/** Makes an element. h("div.card", { onclick }, "text", child). Empty children are skipped. */
export function h(tag, props, ...children) {
  if (props instanceof Node || typeof props !== "object" || Array.isArray(props)) { children.unshift(props); props = null; }
  const [name, ...classes] = tag.split(".");
  const el = document.createElement(name || "div");
  if (classes.length) el.className = classes.join(" ");
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
    else if (key === "class") el.className = [el.className, value].filter(Boolean).join(" ");
    else if (key in el && ["value", "checked", "disabled", "hidden", "selected", "htmlFor", "tabIndex", "open"].includes(key)) el[key] = value;
    else el.setAttribute(key, value === true ? "" : value);
  }
  put(el, children);
  return el;
}
const put = (el, children) => {
  for (const child of children.flat(Infinity)) if (child !== undefined && child !== null && child !== false && child !== "") el.append(child);
};
/** Swaps everything inside an element. */
export const fillWith = (el, ...children) => { el.replaceChildren(); put(el, children); return el; };

const SHAPES = {
  today: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.4-3.6 3-6 6.5-6s6.1 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.3M18 14.5c2 .8 3.3 2.8 3.5 5.5",
  rules: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5",
  send: "M4 12 20 4l-5 16-3.5-6.5zM11.5 13.5 20 4",
  check: "M4.5 12.5 10 18 20 6.5",
  plus: "M12 5v14M5 12h14",
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  edit: "M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5 17.5 10",
  trash: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13",
  close: "M6 6l12 12M18 6 6 18",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20",
  warn: "M12 4 2.5 20h19zM12 10v5M12 17.5v.5",
  reply: "M10 6 4 12l6 6M4 12h10c3.5 0 6 2 6 6",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2",
};
export function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", SHAPES[name] ?? "");
  svg.append(path);
  return svg;
}

let count = 0;
/**
 * A labelled input. Read it with read(form) or el.input.value.
 * type: text, tel, email, password, number, date, select (options: [[value, label]]), textarea, checkbox. Any other property goes on the input.
 */
export function field({ label, name, type = "text", value = "", hint, options, onchange, oninput, ...rest }) {
  const id = `f${++count}`, note = hint && h("small", { id: id + "h" }, hint);
  const props = { id, name, "aria-describedby": note ? id + "h" : undefined, onchange, oninput, ...rest };
  if (type === "checkbox") {
    const input = h("input", { ...props, type, checked: Boolean(value) });
    return Object.assign(h("label.check", { for: id }, input, h("span", label, note)), { input });
  }
  let input;
  if (type === "select") {
    input = h("select", props, options.map(([v, text]) => h("option", { value: v }, text)));
    input.value = value;
  } else if (type === "textarea") input = h("textarea", { rows: 4, ...props, value });
  else input = h("input", { ...props, type, value, inputmode: rest.inputmode ?? (type === "number" ? "numeric" : undefined) });
  return Object.assign(h("div.field", h("label", { for: id }, label), input, note), { input });
}
/** Every named value in a form or dialog. Checkboxes give true or false, text is trimmed. */
export const read = (root) => Object.fromEntries([...root.querySelectorAll("[name]")].map((i) => [i.name, i.type === "checkbox" ? i.checked : i.type === "password" ? i.value : i.value.trim()]));

/** What went wrong, in words a shop owner can use. */
export function plain(error) {
  const text = String(error?.message ?? error ?? "");
  if (/fetch|network|load failed|timeout/i.test(text) && !/^[A-Z][^{}]{0,120}\.$/.test(text)) return "No connection. Check your internet and try again.";
  return text || "Something went wrong. Please try again.";
}

/** Runs a slow action: the button waits, and a problem is shown instead of being lost. Returns what the action returned. */
export async function act(button, work, where) {
  if (button?.getAttribute("aria-busy") === "true") return;
  if (button) { button.setAttribute("aria-busy", "true"); button.disabled = true; }
  if (where) fillWith(where);
  try { return await work(); }
  catch (error) {
    if (!error?.message) console.error(error);
    if (where) fillWith(where, h("p.problem", { role: "alert" }, plain(error)));
    else toast(plain(error), { bad: true });
  } finally { if (button) { button.removeAttribute("aria-busy"); button.disabled = false; } }
}

/** A button. kind: main, send, plain, quiet or danger. A slow onclick shows as busy. */
export const button = (label, onclick, { kind = "plain", icon: sign, ...rest } = {}) =>
  h(`button.${kind}`, { type: "button", onclick: (event) => { const b = event.currentTarget; const r = onclick(event); if (r instanceof Promise) act(b, () => r); }, ...rest }, sign && icon(sign), label);

/**
 * Opens a form in a window. actions: [{ label, kind, run }]. The first "main", "send" or "danger" action also answers the Enter key.
 * run(values, close) may be slow. The window closes when it finishes, unless it returns false or fails.
 */
export function openDialog({ title, body, actions = [], onclose }) {
  const problem = h("div.dialog-problem"), id = `d${++count}`;
  const lead = actions.find((a) => a.kind && a.kind !== "plain" && a.kind !== "quiet");
  const close = () => dialog.close();
  const run = async (action, button) => {
    const keep = await act(button, async () => (await action.run?.(read(form), close)) === false, problem);
    if (keep === false) close();
  };
  const buttons = actions.map((a) => h(`button.${a.kind ?? "plain"}`, { type: a === lead ? "submit" : "button", onclick: a === lead ? undefined : (e) => run(a, e.currentTarget) }, a.icon && icon(a.icon), a.label));
  const form = h("form", {
    novalidate: true,
    onsubmit: (event) => {
      event.preventDefault();
      const wrong = [...form.elements].find((i) => i.willValidate && !i.checkValidity());
      if (wrong) { fillWith(problem, h("p.problem", { role: "alert" }, `${wrong.labels?.[0]?.firstChild?.textContent || "This field"}: ${wrong.validationMessage}`)); wrong.focus(); return; }
      if (lead) run(lead, buttons[actions.indexOf(lead)]);
    },
  },
  h("header", h("h2", { id }, title), h("button.quiet.square", { type: "button", "aria-label": "Close", onclick: close }, icon("close"))),
  h("div.dialog-body", body), problem, buttons.length > 0 && h("footer", buttons));
  const dialog = h("dialog", { "aria-labelledby": id, onclose: () => {
    dialog.remove(); onclose?.();
    if (document.activeElement === document.body) document.querySelector("h1")?.focus({ preventScroll: true }); // the button that opened it may be gone
  }, onclick: (e) => { if (e.target === dialog && !form.querySelector("input,textarea,select")) close(); } }, form);
  document.body.append(dialog);
  dialog.showModal();
  return { close, el: dialog, problem };
}
/** A yes-or-no question. */
export const ask = (question, confirmLabel, { kind = "danger", title = "Are you sure?" } = {}) => new Promise((done) => {
  let yes = false;
  openDialog({ title, body: h("p", question), onclose: () => done(yes), actions: [{ label: "Cancel" }, { label: confirmLabel, kind, run: () => { yes = true; } }] });
});

/** A short note at the bottom. action: [label, fn]. */
export function toast(text, { bad = false, action } = {}) {
  let place = document.querySelector("#toasts");
  if (!place) document.body.append(place = h("div", { id: "toasts" }));
  const open = document.querySelector("dialog[open]"); // a note must be readable above an open window
  (open ?? document.body).append(place);
  const note = h(bad ? "div.toast.bad" : "div.toast", { role: bad ? "alert" : "status" }, h("span", text), action && h("button", { type: "button", onclick: () => { note.remove(); action[1](); } }, action[0]));
  place.replaceChildren(note);
  setTimeout(() => note.remove(), action ? 9000 : bad ? 7000 : 4000);
}

/** A screen with its heading. options before the children: { back: "#/customers", action: element }. */
export function screen(title, ...children) {
  const options = children[0] && Object.getPrototypeOf(children[0]) === Object.prototype ? children.shift() : {};
  return h("section.screen",
    h("header.screen-head", options.back && h("a.square", { href: options.back, "aria-label": "Back" }, icon("back")), h("h1", { tabIndex: -1 }, title), options.action),
    children);
}
/** A titled block inside a screen. */
export const block = (title, ...children) => h("section.block", title && h("h2", title), children);
