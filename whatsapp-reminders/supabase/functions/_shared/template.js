/* Turns one of our rules into a message template that WhatsApp can approve.
   Automatic messages may only use approved templates, so the fixed words go to WhatsApp first and the values follow with each message. */
import { spoken, wording, words } from "./engine.js";

const LIMIT = 1024;
const SAMPLES = {
  en: { name: "Sunita Patil", person: "Aarav", plan: "Class 10 batch", amount: "₹5,000", due: "5 Jan 2027", date: "5 Jan 2027", paid: "₹10,000", remaining: "₹15,000", total: "₹25,000", received: "₹5,000", next: "₹5,000, 5 Feb 2027" },
  hi: { name: "सुनीता पाटिल", person: "आरव", plan: "कक्षा 10 बैच", amount: "₹5,000", due: "5 जनवरी 2027", date: "5 जनवरी 2027", paid: "₹10,000", remaining: "₹15,000", total: "₹25,000", received: "₹5,000", next: "₹5,000, 5 फ़रवरी 2027" },
  mr: { name: "सुनीता पाटील", person: "आरव", plan: "इयत्ता 10 वी बॅच", amount: "₹5,000", due: "5 जानेवारी 2027", date: "5 जानेवारी 2027", paid: "₹10,000", remaining: "₹15,000", total: "₹25,000", received: "₹5,000", next: "₹5,000, 5 फेब्रुवारी 2027" },
};

/** One line of plain text. Curly brackets would look like a variable to WhatsApp. */
const plain = (text) => String(text ?? "").replace(/\{/g, "(").replace(/\}/g, ")").replace(/\s+/g, " ").trim();
/** A short fingerprint of the wording (cyrb53). Not for security, only to notice a change. */
const print = (text) => {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const c of text) {
    a = Math.imul(a ^ c.codePointAt(0), 2654435761);
    b = Math.imul(b ^ c.codePointAt(0), 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, "0");
};

/** The template for a rule in one language. `label` is the name of the rule's date, such as Birthday. `problems` lists what WhatsApp would refuse. */
export const toTemplate = (rule, lang, business, label = "") => {
  const language = spoken(rule, lang), allowed = words(rule), problems = [];
  const text = wording(rule, language), pay = plain(business.pay);
  const body = text
    .split("\n").filter((line) => pay || !/^\s*\{pay\}\s*$/.test(line)).join("\n")
    .replace(/\{business\}/g, () => plain(business.name)).replace(/\{pay\}/g, () => pay)
    .replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n").trim()
    .replace(/\{([^{}]*)\}/g, "{{$1}}");
  const used = [...body.matchAll(/\{\{([^{}]*)\}\}/g)].map((m) => m[1]), params = [...new Set(used)];

  if (!body) problems.push("The message is empty.");
  const unknown = params.filter((p) => !allowed.includes(p));
  if (unknown.length) problems.push(`${unknown.map((p) => `{${p}}`).join(", ")} cannot be used here. Use ${allowed.map((p) => `{${p}}`).join(", ")}.`);
  if (/[{}]/.test(body.replace(/\{\{[^{}]*\}\}/g, ""))) problems.push("A curly bracket is missing its partner. Write words like {name}, with one bracket on each side.");
  const twice = params.filter((p) => used.indexOf(p) !== used.lastIndexOf(p));
  if (twice.length) problems.push(`Use ${twice.map((p) => `{${p}}`).join(", ")} only once.`);
  if (/^\{\{/.test(body)) problems.push("The message cannot start with a word in brackets. Begin with a greeting, such as Hello.");
  if (/\}\}$/.test(body)) problems.push("The message cannot end with a word in brackets. Add your business name or a full stop after it.");
  if (/\}\}\s*\{\{/.test(body)) problems.push("Two words in brackets are side by side. Put some text between them.");
  if (body.length > LIMIT) problems.push(`The message is ${body.length} characters. WhatsApp allows ${LIMIT}.`);

  const category = rule.kind === "offers" ? "MARKETING" : "UTILITY";
  const about = rule.money || label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30) || "date";
  const when = rule.days < 0 ? `before${-rule.days}` : rule.days > 0 ? `after${rule.days}` : "on";
  const samples = SAMPLES[language] || SAMPLES.en;
  return {
    name: `${about}_${when}_${print(`${language}|${category}|${body}`)}`, language, category, body, params,
    components: [{ type: "BODY", text: body, ...(params.length ? { example: { body_text_named_params: params.map((p) => ({ param_name: p, example: samples[p] ?? "-" })) } } : {}) }],
    problems,
  };
};

/** The values for one message. WhatsApp refuses empty values, new lines, tabs and runs of spaces. */
export const values = (template, vars) => template.params.map((p) => ({ type: "text", parameter_name: p, text: plain(p === "person" ? vars.person || vars.name : vars[p]) || "-" }));

/** The message exactly as the customer will see it, for our own record. */
export const render = (template, vars) => {
  const given = Object.fromEntries(values(template, vars).map((v) => [v.parameter_name, v.text]));
  return template.body.replace(/\{\{([^{}]*)\}\}/g, (hit, p) => given[p] ?? hit);
};
