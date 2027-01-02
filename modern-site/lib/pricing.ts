// All prices live here so the home page, pricing page and estimator always agree.

export type Cord = "madder" | "cotton" | "indigo" | "marigold" | "peacock";

/** What the estimator adds up. `to` is null where the price is open-ended. */
export const estimateBases = [
  { id: "launch", label: "Landing page", group: "Website", from: 1499, to: null, service: "Landing page" },
  { id: "business", label: "Business website", group: "Website", from: 3999, to: null, service: "Business website" },
  { id: "commerce", label: "Online store", group: "Website", from: 10999, to: null, service: "Online store" },
  { id: "shopify", label: "Shopify store", group: "Website", from: 26999, to: null, service: "Shopify store" },
  { id: "card", label: "Business card", group: "Design", from: 299, to: null, service: "Business card" },
  { id: "tool", label: "One-module tool", group: "Software", from: 7999, to: 25000, service: "One-module tool" },
  {
    id: "operations",
    label: "ERP software",
    group: "Software",
    from: 16999,
    to: 55000,
    service: "ERP software",
  },
  { id: "automation", label: "Simple automation", group: "Automation", from: 2499, to: 8000, service: "Automation, simple task" },
  { id: "process", label: "Multi-step automation", group: "Automation", from: 8000, to: 20000, service: "Automation, multi-step workflow" },
] as const;

export const estimateExtras = [
  { id: "seo", label: "SEO foundation", from: 1500, to: 3500 },
  { id: "analytics", label: "Analytics and Search Console", from: 800, to: 1500 },
  { id: "domain", label: "Domain connection", from: 500, to: 1000 },
  { id: "hosting", label: "Custom hosting setup", from: 1000, to: 2500 },
  { id: "page", label: "One additional page", from: 800, to: 2000 },
  { id: "copy", label: "Copywriting", from: 1000, to: 4000 },
] as const;

export const addOns = [
  [
    "SEO foundation for a small site",
    "₹1,500 – ₹3,500 one-time",
    "Keyword and page mapping, metadata, heading structure, indexability checks and sitemap setup.",
  ],
  [
    "Analytics + Search Console setup",
    "₹800 – ₹1,500 one-time",
    "Connect measurement and search performance tools; account ownership stays with you.",
  ],
  [
    "Domain setup / connection",
    "₹500 – ₹1,000 one-time",
    "Registering or pointing a domain using an account owned by your business. Registrar fees are extra.",
  ],
  [
    "Custom hosting environment setup",
    "₹1,000 – ₹2,500 one-time",
    "Configure a new deployment environment, build settings and environment variables. Provider fees are extra.",
  ],
  ["Additional page / landing page", "₹800 – ₹2,000", "Depends on layout complexity and whether the content is supplied."],
  ["Copywriting / content structuring", "₹1,000 – ₹4,000", "Based on page count, research and the amount of source material."],
  [
    "Monthly website care",
    "₹999 – ₹2,499 / month",
    "Agreed updates, checks and small changes. Hosting and third-party subscriptions remain separate.",
  ],
];

export const faqs = [
  {
    q: "Can I buy the website without domain, hosting or ongoing SEO?",
    a: "Yes. The website prices are build prices. You can use a domain and hosting account you already own, and launch without a monthly SEO service. We can hand over the project and deploy it to an account you control. Domain registration, hosting plans and ongoing SEO are optional.",
  },
  {
    q: "Are domain registration and renewal included in the package?",
    a: "No. A domain is registered with a registrar and renewed on its own billing cycle. The account should be registered in your business name, using an email address and payment method you control. Domain setup assistance is a one-time service; registration and renewal charges are paid directly to the registrar.",
  },
  {
    q: "Is hosting included, and can I use my existing hosting?",
    a: "Hosting provider charges are not included in the build price. You can use your current host where it supports the project's stack. A standard deployment to an account you provide is part of the website handover; a new or more involved hosting environment may need a separate setup fee. Cloud usage, storage, bandwidth and database charges depend on the provider and workload.",
  },
  {
    q: "What SEO work is included?",
    a: "The Landing page includes basic page metadata. The Business website and Online store include a stronger on-page foundation for the agreed pages, such as page titles, descriptions, heading structure and social metadata. A separate SEO foundation add-on can cover keyword and page mapping, indexability checks and sitemap setup. Ongoing content production, link building, local SEO campaigns and monthly optimisation are separate services.",
  },
  {
    q: "Can you guarantee a first-page Google ranking?",
    a: "No. Rankings depend on competition, search intent, location, site history, content quality and search engine changes. We can implement sound technical and on-page practices, measure performance and improve the site over time, but no ethical provider can guarantee a specific position or date.",
  },
  {
    q: "How is custom software priced?",
    a: "Our current entry rates are designed for clearly bounded first releases and are kept accessible while the studio builds its software portfolio. The estimate is based on workflows, user roles, screens, data structure, permissions, integrations, reports, migration and testing, not just the number of pages. Larger systems are scoped and delivered in milestones, with exclusions and acceptance criteria written down before development starts.",
  },
  {
    q: "What is included in a Shopify store build?",
    a: "The introductory build covers theme setup and brand customisation, up to 25 products supplied by you, collections and navigation, core store pages, supported payment and shipping configuration, mobile checks, basic SEO fields and a handover. Shopify subscriptions, paid themes or apps, gateway and courier charges, photography and custom app integrations are separate.",
  },
  {
    q: "What can you automate?",
    a: "Typical work includes enquiry routing, CRM updates, stock alerts, order notifications, approval flows, scheduled reports, document handling and API-to-API data movement. The final design depends on whether the tools expose reliable APIs and what access the business can provide.",
  },
  {
    q: "Are automation platforms and API charges included?",
    a: "No. The build estimate covers designing and implementing the agreed workflow. Subscriptions for automation platforms, Shopify, paid themes or apps, WhatsApp or email providers, cloud services, AI models and other third-party tools are paid separately by the business. Payment gateway and courier charges also remain with their providers. We identify those dependencies before implementation.",
  },
  {
    q: "Who owns the domain, code, data and accounts?",
    a: "The preferred setup is for your business to own its domain, hosting, analytics and third-party accounts. Project code, data access, handover materials and any licensed components are defined in the proposal. We do not need to hold your domain hostage to provide support.",
  },
  {
    q: "What happens after launch?",
    a: "You receive the agreed handover and can run the project yourself. Ongoing maintenance, monitoring, content work, feature changes and automation support are optional unless specifically included in the proposal. Any recurring support is listed separately.",
  },
  {
    q: "Do you print the business cards?",
    a: "No. The price covers the design. You get a print-ready PDF, then choose the printing shop, the paper and how many to print, and pay them directly.",
  },
  {
    q: "How do payments and timelines work?",
    a: "Both are confirmed in the project proposal after the scope is understood. Larger software and automation work is normally divided into milestones. The proposal records the deliverables, review points, dependencies and payment schedule so both sides know what to expect.",
  },
];
