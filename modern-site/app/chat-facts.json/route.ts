import { industries } from "@/lib/industries";
import { faqs } from "@/lib/pricing";
import { custom, products } from "@/lib/products";
import { PHONE } from "@/lib/site";
import { templates } from "@/lib/templates";

// Everything the AI chat is allowed to know, written out at build time from the same
// files as the pages. The Supabase function reads it, so a new price here is a new price there.
export const dynamic = "force-static";

export function GET() {
  const facts = [
    "# Products (one-time starting prices)",
    ...products.map((p) => [
      `## ${p.name} [id: ${p.slug}]`,
      `Starts at ${p.price}${p.upTo ? `, can go up to ${p.upTo}` : ""}. ${p.fit}.`,
      p.summary,
      `Includes: ${p.includes.join("; ")}.`,
      `Not included: ${p.separate}`,
      ...(p.sizes ?? []).map((s) => `Size "${s.name}": ${s.price}. ${s.detail}${s.example ? ` Example: ${s.example}` : ""}${s.outcome ? ` ${s.outcome}` : ""}`),
    ].join("\n")),
    "# Made to order",
    ...custom.map(([name, text]) => `${name}: ${text}`),
    "# Types of business and where most would start",
    ...industries.map((i) => `${i.name}: ${i.need} Start with: ${i.start.join(", ")}.`),
    `# Website designs to start from\n${templates.map((t) => t.name).join(", ")}. Colours, content and sections are changed to fit the business.`,
    "# Demos\nThe Operations Suite can be tried as a working demo, and two complete demo websites can be opened, on the Demos page. They are the studio's own demos, not client projects.",
    "# Questions and answers",
    ...faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`),
    `# Ordering and contact\nThe order form asks three short questions and turns them into a WhatsApp message that the customer checks and sends. The studio replies with the scope and final price, and the customer decides after that. Nothing is charged on the website. WhatsApp: ${PHONE}. The studio is independent and works with businesses across India in English, Hindi and Marathi.`,
  ].join("\n\n");
  return Response.json({ facts, products: products.map((p) => p.slug) });
}
