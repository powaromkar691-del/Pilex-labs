import { addMonths, day, fill, LANGS, money, words } from "../supabase/functions/_shared/engine.js";
import { toTemplate } from "../supabase/functions/_shared/template.js";
import { ask, block, button, field, fillWith, h, icon, openDialog, screen, toast } from "./ui.js";
import { store } from "./store.js";
import { bubble, describe, plural, typeOf } from "./parts.js";

const LOCAL = { en: "English", hi: "हिंदी", mr: "मराठी" };

/** The words that can be filled in for a rule: [word, how it is shown, an example]. */
function examples(rule, lang) {
  const { business, customers } = store.data, { today } = store, type = typeOf(rule.type_id);
  const all = {
    name: ["Customer's name", customers.find((c) => c.lang === lang)?.name ?? { en: "Anita Rao", hi: "अनीता राव", mr: "अनिता राव" }[lang]],
    person: [business.person_label, { en: "Aarav", hi: "आरव", mr: "आरव" }[lang]],
    plan: [business.plan_label, business.preset === "coaching" ? "Class 10 Science" : business.preset === "cakes" ? "Birthday cake" : business.plan_label],
    amount: ["Amount due", money(6000)], due: ["Due date", day(today, lang)],
    received: ["Amount received", money(6000)], date: [type ? "The date" : "Payment date", day(today, lang, type?.repeat !== "yearly")],
    paid: ["Paid so far", money(6000)], remaining: ["Balance", money(12000)], total: ["Total", money(18000)],
    next: ["Next installment", `${money(6000)}, ${day(addMonths(today, 1), lang)}`],
    pay: ["How to pay", business.pay], business: ["Your business", business.name],
  };
  return words(rule).map((w) => [w, ...all[w]]);
}

export function rulesScreen() {
  const { data, owner, active } = store, edit = owner && active;
  const order = (a, b) => a.days - b.days;
  const row = (rule) => h(rule.enabled ? "div.row.rule" : "div.row.rule.off",
    h("label.switch", h("input", { type: "checkbox", role: "switch", id: "rule-" + rule.id, checked: rule.enabled, disabled: !edit, "aria-label": `${describe(rule)}: on or off`, onchange: async (e) => {
      const box = e.target;
      try { await store.put("rules", { id: rule.id, enabled: box.checked }); } catch (error) { box.checked = rule.enabled; toast(error.message, { bad: true }); }
    } }), h("span")),
    h("button.open", { type: "button", onclick: () => editRule(rule) }, h("span", h("b", describe(rule)), h("span", fill(rule.text[data.business.lang] || rule.text.en, Object.fromEntries(examples(rule, data.business.lang).map(([k, , v]) => [k, v]))).split("\n")[0])), icon("next")));
  const group = (title, rules, tools) => h("section.block", h("header.group", h("h2", title), tools), rules.length ? rules.map(row) : h("p.lead", "No messages yet."));

  return screen("Rules",
    h("p.lead", "Each rule sends one message around a date. Switch off what you don't need."),
    group("Installments", data.rules.filter((r) => r.money === "installment").sort(order), edit && button("Add", () => editRule({ money: "installment", type_id: null, days: -7, kind: "service" }), { icon: "plus", "aria-label": "Add an installment message" })),
    group("Receipts", data.rules.filter((r) => r.money && r.money !== "installment").sort((a, b) => (a.money < b.money ? 1 : -1))),
    data.types.map((t) => group(t.label, data.rules.filter((r) => r.type_id === t.id).sort(order), edit && h("div.actions", button("Edit", () => editType(t), { kind: "quiet", "aria-label": `Edit ${t.label}` }), button("Add", () => editRule({ money: null, type_id: t.id, days: 0, kind: t.repeat === "yearly" ? "offers" : "service" }), { icon: "plus", "aria-label": `Add a message for ${t.label}` })))),
    edit && data.types.length < 20 && button("Add another kind of date", () => editType(), { icon: "plus" }));
}

function editType(t) {
  const used = t ? store.data.dates.filter((d) => d.type_id === t.id).length : 0, close = h("div");
  const repeat = !t && field({ label: "Does it come back?", name: "repeat", type: "select", value: "yearly", options: [["yearly", "Every year, like a birthday"], ["once", "One time, like a renewal or a visit"]], onchange: () => draw() });
  const draw = () => fillWith(close, (t?.repeat ?? repeat.input.value) === "once" && field({ label: "Button that ends the follow-up", name: "close", value: t?.close ?? "Finished", required: true, maxlength: 40, hint: "For example “Renewed or left”. No more messages after you tap it." }));
  draw();
  openDialog({
    title: t ? `Edit ${t.label}` : "Add a kind of date",
    body: [field({ label: "Name", name: "label", value: t?.label, required: true, maxlength: 40, hint: t ? undefined : "For example Service due, Policy renewal or Anniversary." }), repeat, close],
    actions: [t && { label: "Delete", kind: "quiet", run: async (v, shut) => {
      shut();
      if (await ask(`This also deletes its messages${used ? ` and the ${plural(used, "date")} saved for customers` : ""}.`, "Delete", { title: `Delete ${t.label}?` })) await store.remove("types", t.id);
    } }, { label: "Cancel" }, { label: "Save", kind: "main", run: async (v) => { await store.put("types", t ? { id: t.id, label: v.label, close: v.close ?? t.close } : { id: crypto.randomUUID(), label: v.label, repeat: v.repeat, close: v.close ?? "Finished" }); } }].filter(Boolean),
  });
}

const EMPTY = { every: 0, times: 0, enabled: true, text: { en: "", hi: "", mr: "" } };

export function editRule(from) {
  const { business } = store.data, rule = { ...structuredClone(EMPTY), ...structuredClone(from) }, edit = store.owner && store.active, type = typeOf(rule.type_id), text = { en: "", hi: "", mr: "", ...rule.text };
  const timed = !rule.money || rule.money === "installment", canRepeat = rule.money === "installment" || type?.repeat === "once";
  let lang = business.lang;

  const side = field({ label: "When", name: "side", type: "select", value: Math.sign(rule.days), options: [[-1, "days before"], [0, "On the day"], [1, "days after"]], disabled: !edit, onchange: () => shape() });
  const days = field({ label: "Days", name: "days", type: "number", value: Math.abs(rule.days) || 3, min: 1, max: 60, step: 1, required: true, disabled: !edit });
  const every = field({ label: "Repeat every (days)", name: "every", type: "number", value: rule.every || "", min: 2, max: 60, step: 1, disabled: !edit, hint: rule.money ? "Until it is paid. Empty means once." : "Until you close it. Empty means once." });
  const times = field({ label: "At most (times)", name: "times", type: "number", value: rule.times || "", min: 1, max: 50, step: 1, disabled: !edit, hint: "Empty means no limit." });
  const again = h("div.pair", every, times);
  const shape = () => { days.hidden = days.input.disabled = side.input.value === "0"; if (!edit) days.input.disabled = true; again.hidden = !(canRepeat && side.input.value === "1"); };

  const area = h("textarea", { id: "wording", rows: 8, maxlength: 1000, "aria-label": "Message", disabled: !edit, oninput: () => { text[lang] = area.value; preview(); } });
  const tabs = h("div.tabs-row", { role: "tablist", "aria-label": "Language" }, LANGS.map(([code, name]) => h("button", { type: "button", role: "tab", id: "tab-" + code, lang: code, "aria-label": code === "en" ? undefined : `${LOCAL[code]} (${name})`, onclick: () => { lang = code; draw(); }, onkeydown: (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
    lang = LANGS[(LANGS.findIndex(([c]) => c === lang) + step + 3) % 3][0]; draw(); tabs.querySelector("[aria-selected=true]").focus();
  } }, LOCAL[code])));
  const insert = h("div.chips"), shown = h("div.preview"), notes = h("div");
  const preview = () => {
    const known = examples(rule, lang), values = Object.fromEntries(known.map(([k, , v]) => [k, v])), draft = text[lang].trim() || text.en;
    const strange = [...draft.matchAll(/\{([^}]*)\}/g)].map((m) => m[1]).filter((w) => !known.some(([k]) => k === w));
    const label = rule.money ?? type?.label, checked = { ...rule, days: 0, text: { ...text, [lang]: draft } };
    const problems = draft && !strange.length ? toTemplate(checked, lang, business, label).problems : [];
    fillWith(shown, draft && bubble(fill(draft, values), lang), !text[lang].trim() && text.en.trim() && h("p.quiet-note", `Nothing written in ${LOCAL[lang]}, so these customers get the English text.`));
    fillWith(notes, strange.length > 0 && h("p.why", icon("warn"), `{${strange[0]}} is not one of the words above, so it would be sent as it is.`), problems.length > 0 && h("div.why", icon("warn"), h("div", h("b", "Before this can go by itself:"), h("ul", problems.map((p) => h("li", p))))));
  };
  const draw = () => {
    for (const b of tabs.children) { const on = b.id === "tab-" + lang; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; }
    area.value = text[lang]; area.lang = lang;
    fillWith(insert, edit && examples(rule, lang).map(([key, label]) => h("button.chip", { type: "button", onclick: () => {
      area.setRangeText(`{${key}}`, area.selectionStart, area.selectionEnd, "end"); text[lang] = area.value; area.focus(); preview();
    } }, icon("plus"), label)));
    preview();
  };
  draw(); shape();

  openDialog({
    title: type ? type.label : rule.money === "installment" ? "Installment message" : describe(rule),
    body: [
      timed && h("div.pair", days, side), timed && canRepeat && again,
      timed && field({ label: "Kind of message", name: "kind", type: "select", value: rule.kind, options: [["service", "Payments and service"], ["offers", "Wish or offer"]], disabled: !edit, hint: "Only people who agreed to this kind get it. A message that sells anything is an offer." }),
      h("div.field", tabs, area, edit && h("p.quiet-note", "Tap a word to add it where the cursor is."), insert), notes, h("h3", "What the customer sees"), shown,
    ],
    actions: edit ? [rule.id && timed && { label: "Delete", kind: "quiet", run: async (v, shut) => { shut(); if (await ask("Messages already sent stay in the history.", "Delete message", { title: "Delete this message?" })) await store.remove("rules", rule.id); } }, { label: "Cancel" }, {
      label: "Save", kind: "main", run: async (v) => {
        if (!text.en.trim()) { lang = "en"; draw(); throw new Error("Write the English text too. It is used when a language is empty."); }
        const at = timed ? Number(v.side) * (v.side === "0" ? 0 : Number(v.days)) : 0, repeats = canRepeat && at > 0;
        if (timed && store.data.rules.some((r) => r.id !== rule.id && r.money === rule.money && r.type_id === rule.type_id && r.days === at)) throw new Error("There is already a message for that day. Edit that one instead.");
        await store.put("rules", {
          id: rule.id ?? crypto.randomUUID(), money: rule.money, type_id: rule.type_id, enabled: rule.enabled, kind: v.kind ?? rule.kind, days: at,
          every: repeats ? Number(v.every) || 0 : 0, times: repeats && Number(v.every) ? Number(v.times) || 0 : 0, text: Object.fromEntries(LANGS.map(([code]) => [code, text[code].trim()])),
        });
      },
    }].filter(Boolean) : [{ label: "Close" }],
  });
}
