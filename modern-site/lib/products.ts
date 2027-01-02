import type { Cord } from "@/lib/pricing";
import type { Template } from "@/lib/templates";

// The range. Every page that names, prices or links a product reads it from here.

export type Group = "websites" | "cards" | "automation" | "software";
export type Size = { name: string; price: string; detail: string; outcome?: string; example?: string };

export type Product = {
  slug: string;
  name: string;
  group: Group;
  cord: Cord;
  /** Starting price, one time, in rupees. */
  price: string;
  upTo?: string;
  line: string;
  summary: string;
  fit: string;
  includes: string[];
  separate: string;
  sizes?: Size[];
  /** Website products: which design concept opens first. */
  design?: Template["id"];
  /** Questions from the FAQ that matter for this product. */
  faq: string[];
};

export const groups: { id: Group; name: string; text: string }[] = [
  { id: "websites", name: "Websites and stores", text: "Mobile-first and handed over to an account you own. Start from one of our designs or bring your own references." },
  { id: "cards", name: "Business cards", text: "We design the card and send you a print-ready file. You get it printed at the shop you choose." },
  { id: "automation", name: "Automation", text: "The follow-ups, alerts and updates that nobody should have to remember." },
  { id: "software", name: "ERP and business software", text: "Records, stock, customers and jobs in one workspace, set up around how your team already works." },
];

export const products: Product[] = [
  {
    slug: "landing-page", name: "Landing page", group: "websites", cord: "madder", price: "₹1,499", design: "ironroot",
    line: "One focused page with one clear way to contact you.",
    summary: "A compact, mobile-ready page that explains what you do and gives visitors one clear way to contact you.",
    fit: "For a focused first presence",
    includes: ["One responsive landing page", "Business introduction, services and contact details", "WhatsApp click-to-chat and one primary enquiry action", "Mobile and desktop layout", "Page title, meta description and social sharing basics", "One revision round and deployment to an account you provide"],
    separate: "No custom database, CMS, payment flow or ongoing SEO.",
    faq: ["Can I buy the website without domain, hosting or ongoing SEO?", "Are domain registration and renewal included in the package?", "Is hosting included, and can I use my existing hosting?", "What SEO work is included?"],
  },
  {
    slug: "business-website", name: "Business website", group: "websites", cord: "madder", price: "₹3,999", design: "stillwater",
    line: "Up to five pages that explain your services and bring in enquiries.",
    summary: "A considered multi-page website for a business that needs to build trust, explain its services and generate enquiries.",
    fit: "For businesses with more to explain",
    includes: ["Up to five pages: Home, About, Services, Work and Contact", "Custom visual direction and reusable page sections", "Responsive navigation and mobile-first layouts", "Enquiry form or WhatsApp conversion path", "On-page SEO foundations and social metadata", "Analytics and Search Console setup assistance", "Two revision rounds, deployment and handover"],
    separate: "No e-commerce checkout, custom admin dashboard or ongoing SEO retainer.",
    faq: ["Can I buy the website without domain, hosting or ongoing SEO?", "Is hosting included, and can I use my existing hosting?", "What SEO work is included?", "Can you guarantee a first-page Google ranking?"],
  },
  {
    slug: "online-store", name: "Online store", group: "websites", cord: "cotton", price: "₹10,999", design: "tarini",
    line: "A catalogue, a cart and a checkout for up to 25 products to start.",
    summary: "A starter e-commerce website with a manageable product catalogue and an agreed checkout flow.",
    fit: "For a product catalogue and online orders",
    includes: ["Up to 25 initial product entries supplied by you", "Category and product detail pages", "Cart and checkout integration", "Payment gateway integration setup", "Basic order notifications and inventory fields", "Admin handover, walkthrough and two review rounds"],
    separate: "Gateway transaction fees, shipping fees, large catalogue entry and advanced ERP sync are separate.",
    faq: ["Is hosting included, and can I use my existing hosting?", "Who owns the domain, code, data and accounts?", "What SEO work is included?", "What happens after launch?"],
  },
  {
    slug: "shopify-store", name: "Shopify store", group: "websites", cord: "peacock", price: "₹26,999",
    line: "A branded Shopify store your own team can run after handover.",
    summary: "We set up and customise a theme around your brand, organise the catalogue and configure the buying journey, so your team can manage products and orders after handover.",
    fit: "For brands that want to run their store themselves",
    includes: ["Theme setup and brand-led customisation", "Up to 25 products supplied by your team, with collections and navigation", "Core store pages, contact details and policy-page structure", "Payment provider, shipping zones and tax settings configured where supported", "Mobile QA, basic on-page SEO and store-owner handover"],
    separate: "Shopify plan charges, paid themes and apps, gateway and courier fees, product photography, bulk catalogue entry and custom app integrations are separate.",
    faq: ["What is included in a Shopify store build?", "Are automation platforms and API charges included?", "Who owns the domain, code, data and accounts?", "What happens after launch?"],
  },
  {
    slug: "business-card", name: "Business card", group: "cards", cord: "marigold", price: "₹299",
    line: "Your card, designed and ready to print.",
    summary: "We design a card with your name, number and logo, and send you a print-ready file. You get it printed at the shop you choose.",
    fit: "For anyone who meets customers in person",
    includes: ["One business card design", "Your name, role, phone number and address, and your logo if you have one", "A print-ready PDF to take to a printing shop"],
    separate: "Printing, paper and delivery are separate, and you pay the printing shop directly. Logo design is separate too.",
    faq: ["Do you print the business cards?", "How do payments and timelines work?"],
  },
  {
    slug: "automation", name: "Automation", group: "automation", cord: "peacock", price: "₹2,499", upTo: "₹50,000+",
    line: "When something happens, the next step happens too.",
    summary: "Connect forms, spreadsheets, email, WhatsApp Business providers and internal tools, so updates and follow-ups go out without anyone remembering them.",
    fit: "For teams that copy the same details between tools",
    includes: ["Triggers and actions mapped to your process", "Field mapping between your tools", "Test cases before it goes live", "A handover note for your team", "Error handling and retry rules on multi-step workflows"],
    separate: "Automation subscriptions, WhatsApp or email provider fees, cloud usage and AI model usage are not bundled. They stay in accounts owned by your business.",
    sizes: [
      { name: "Simple task automation", price: "₹2,499 – ₹8,000", detail: "One trigger and a short sequence of actions, usually connecting one or two tools.", example: "A website enquiry becomes a lead record and notifies the team. A low-stock item raises an alert. A form submission sends a confirmation email.", outcome: "Basic field mapping, test cases and a handover note." },
      { name: "Multi-step workflow", price: "₹8,000 – ₹20,000", detail: "Conditional branches, multiple actions, data formatting and two or three connected systems.", example: "A new lead is checked for duplicates, assigned an owner, added to the CRM and sent the right follow-up. An order updates stock and creates an internal task.", outcome: "Error handling, retry rules and a basic execution log where the chosen platform supports it." },
      { name: "Advanced business automation", price: "₹20,000 – ₹50,000+", detail: "Several workflows, approvals, scheduled jobs, role-based routing, API integrations or more involved business rules.", example: "Leave or purchase approvals, multi-stage onboarding, recurring reports, cross-system order reconciliation.", outcome: "Documented process logic, test scenarios and an agreed monitoring approach." },
    ],
    faq: ["What can you automate?", "Are automation platforms and API charges included?", "How do payments and timelines work?"],
  },
  {
    slug: "operations-suite", name: "ERP software", group: "software", cord: "indigo", price: "₹8,000", upTo: "₹55,000",
    line: "Stock, customers, job cards and automations in one connected workspace.",
    summary: "One workspace for stock, customers, job cards and the rules that connect them. We set up the modules you need around the way your team works.",
    fit: "For shops, garages, distributors and service teams running on spreadsheets, calls and paper",
    includes: [
      "Inventory with stock movements, reorder levels and draft purchase orders",
      "Customer pipeline with stages, values and next actions",
      "Job cards with status, parts and due times",
      "Automation rules, such as low-stock alerts and follow-up reminders",
      "Staff roles, search, filters and notifications",
      "Exports and management views",
    ],
    separate: "Accounting and payroll are not included. Hosting, database usage, email or SMS providers, backups and ongoing support are listed separately unless the proposal says otherwise.",
    sizes: [
      { name: "Workflow discovery and technical plan", price: "₹1,800 – ₹4,500", detail: "A structured starting point before code: process mapping, user roles, requirements, data fields, edge cases, integrations and a phased delivery plan.", outcome: "A written scope, prioritised feature list and implementation estimate." },
      { name: "ERP software", price: "₹8,000 – ₹55,000", detail: "Multiple connected modules, staff roles, status pipelines, filters, notifications, exports and management views built around the way your team works.", outcome: "A coordinated internal application rather than disconnected spreadsheets." },
      { name: "Multi-role business platform", price: "₹55,000+", detail: "Larger systems with granular permissions, audit history, data imports, integrations, multiple departments and more involved business rules.", outcome: "Scoped and delivered in milestones with explicit acceptance criteria." },
    ],
    faq: ["How is custom software priced?", "Who owns the domain, code, data and accounts?", "What happens after launch?", "How do payments and timelines work?"],
  },
  {
    slug: "one-module-tool", name: "One-module tool", group: "software", cord: "marigold", price: "₹4,999", upTo: "₹25,000",
    line: "One job done properly: a stock list, a booking sheet or a customer register.",
    summary: "The part of the ERP you need most, on its own. One core workflow with sign-in, records, search and a small dashboard.",
    fit: "For one clearly defined operational problem",
    includes: [
      "One core workflow, such as stock, bookings, job cards or enquiries",
      "Secure sign-in",
      "Basic records with create, edit and search",
      "A focused dashboard",
      "A small set of agreed reports",
    ],
    separate: "Extra modules, integrations, data migration and production infrastructure are scoped separately. You can grow into the full ERP in milestones.",
    faq: ["How is custom software priced?", "Who owns the domain, code, data and accounts?", "How do payments and timelines work?"],
  },
];

export const product = (slug: string) => products.find((p) => p.slug === slug)!;
export const productsIn = (group: Group) => products.filter((p) => p.group === group);
export const orderLink = (what: string) => "/contact?service=" + encodeURIComponent(what);

/** Work we take on that does not have a fixed shape. */
export const custom = [
  ["Custom web applications", "Internal tools, admin panels, booking systems and customer portals built around your process."],
  ["Dashboards and reports", "KPI dashboards, sales and stock reports, and operational summaries."],
  ["Database and backend work", "Database design, authentication, APIs, permissions and data migration."],
  ["AI in existing workflows", "Document extraction, knowledge search and summaries, with human review where decisions matter."],
  ["Monthly website care", "Agreed updates, checks and small changes, ₹999 – ₹2,499 a month."],
] as const;
