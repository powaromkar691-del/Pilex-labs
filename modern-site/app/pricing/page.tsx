import type {Metadata} from "next";
import Link from "next/link";

const sitePackages = [
  {
    number:"01",
    name:"Launch",
    price:"₹1,999",
    fit:"For a focused first presence",
    description:"A compact, mobile-ready page that explains what you do and gives visitors one clear way to contact you.",
    includes:[
      "One responsive landing page",
      "Business introduction, services and contact details",
      "WhatsApp click-to-chat and one primary enquiry action",
      "Mobile and desktop layout",
      "Page title, meta description and social sharing basics",
      "One revision round and deployment to an account you provide"
    ],
    note:"No custom database, CMS, payment flow or ongoing SEO."
  },
  {
    number:"02",
    name:"Business",
    price:"₹4,999",
    fit:"For businesses with more to explain",
    description:"A considered multi-page website for a business that needs to build trust, explain its services and generate enquiries.",
    includes:[
      "Up to five pages: Home, About, Services, Work and Contact",
      "Custom visual direction and reusable page sections",
      "Responsive navigation and mobile-first layouts",
      "Enquiry form or WhatsApp conversion path",
      "On-page SEO foundations and social metadata",
      "Analytics and Search Console setup assistance",
      "Two revision rounds, deployment and handover"
    ],
    note:"No e-commerce checkout, custom admin dashboard or ongoing SEO retainer."
  },
  {
    number:"03",
    name:"Commerce",
    price:"₹14,999",
    fit:"For a product catalogue and online orders",
    description:"A starter e-commerce experience with a manageable product catalogue and an agreed checkout flow.",
    includes:[
      "Up to 25 initial product entries supplied by you",
      "Category and product detail pages",
      "Cart and checkout integration",
      "Payment gateway integration setup",
      "Basic order notifications and inventory fields",
      "Admin handover, walkthrough and two review rounds"
    ],
    note:"Gateway transaction fees, shipping fees, large catalogue entry and advanced ERP sync are separate."
  }
];

const softwareBands = [
  {
    level:"01 / DISCOVER",
    name:"Workflow discovery & technical plan",
    price:"₹1,800 – ₹4,500",
    detail:"A structured starting point before code: process mapping, user roles, requirements, data fields, edge cases, integrations and a phased delivery plan.",
    outcome:"A written scope, prioritised feature list and implementation estimate."
  },
  {
    level:"02 / FOCUSED MVP",
    name:"Single-purpose business tool",
    price:"₹10,000 – ₹25,000",
    detail:"One core workflow with authentication, basic records, create/edit/search actions, a focused dashboard and a small set of agreed reports.",
    outcome:"A usable first version for one clearly defined operational problem."
  },
  {
    level:"03 / OPERATIONS APP",
    name:"CRM, inventory or service management",
    price:"₹22,000 – ₹55,000",
    detail:"Multiple connected modules, staff roles, status pipelines, filters, notifications, exports and management views built around the way your team works.",
    outcome:"A coordinated internal application rather than disconnected spreadsheets."
  },
  {
    level:"04 / MULTI-TEAM",
    name:"Multi-role business platform",
    price:"₹55,000+",
    detail:"Larger systems with granular permissions, audit history, data imports, integrations, multiple departments and more involved business rules.",
    outcome:"Scoped and delivered in milestones with explicit acceptance criteria."
  }
];

const automationBands = [
  {
    level:"01 / ONE WORKFLOW",
    name:"Simple task automation",
    price:"₹3,000 – ₹8,000",
    detail:"One trigger and a short sequence of actions, usually connecting one or two tools.",
    examples:"Website enquiry → lead record → team notification; low-stock item → alert; form submission → confirmation email.",
    includes:"Basic field mapping, test cases and a handover note."
  },
  {
    level:"02 / CONNECTED PROCESS",
    name:"Multi-step workflow",
    price:"₹8,000 – ₹20,000",
    detail:"Conditional branches, multiple actions, data formatting and two or three connected systems.",
    examples:"New lead → deduplicate → assign owner → update CRM → send the right follow-up; order → stock update → internal task.",
    includes:"Error handling, retry rules and a basic execution log where the chosen platform supports it."
  },
  {
    level:"03 / OPERATIONS FLOW",
    name:"Advanced business automation",
    price:"₹20,000 – ₹50,000+",
    detail:"Several workflows, approvals, scheduled jobs, role-based routing, API integrations or more involved business rules.",
    examples:"Leave or purchase approvals, multi-stage onboarding, recurring reports, cross-system order reconciliation.",
    includes:"Documented process logic, test scenarios and an agreed monitoring approach."
  }
];

const addOns = [
  ["SEO foundation for a small site","₹1,500 – ₹3,500 one-time","Keyword and page mapping, metadata, heading structure, indexability checks and sitemap setup."],
  ["Analytics + Search Console setup","₹800 – ₹1,500 one-time","Connect measurement and search performance tools; account ownership stays with you."],
  ["Domain setup / connection","₹500 – ₹1,000 one-time","Registering or pointing a domain using an account owned by your business. Registrar fees are extra."],
  ["Custom hosting environment setup","₹1,000 – ₹2,500 one-time","Configure a new deployment environment, build settings and environment variables. Provider fees are extra."],
  ["Additional page / landing page","₹800 – ₹2,000","Depends on layout complexity and whether the content is supplied."],
  ["Copywriting / content structuring","₹1,000 – ₹4,000","Based on page count, research and the amount of source material."],
  ["Monthly website care","₹999 – ₹2,499 / month","Agreed updates, checks and small changes. Hosting and third-party subscriptions remain separate."]
];

const faqs = [
  {
    q:"Can I buy the website without domain, hosting or ongoing SEO?",
    a:"Yes. The website packages are build prices. You can use a domain and hosting account you already own, and launch without a monthly SEO service. We can hand over the project and deploy it to an account you control. Domain registration, hosting plans and ongoing SEO are optional."
  },
  {
    q:"Are domain registration and renewal included in the package?",
    a:"No. A domain is registered with a registrar and renewed on its own billing cycle. The account should be registered in your business name, using an email address and payment method you control. Domain setup assistance is a one-time service; registration and renewal charges are paid directly to the registrar."
  },
  {
    q:"Is hosting included, and can I use my existing hosting?",
    a:"Hosting provider charges are not included in the build price. You can use your current host where it supports the project's stack. A standard deployment to an account you provide is part of the website handover; a new or more involved hosting environment may need a separate setup fee. Cloud usage, storage, bandwidth and database charges depend on the provider and workload."
  },
  {
    q:"What SEO work is included?",
    a:"The Launch package includes basic page metadata. Business and Commerce include a stronger on-page foundation for the agreed pages, such as page titles, descriptions, heading structure and social metadata. A separate SEO foundation add-on can cover keyword and page mapping, indexability checks and sitemap setup. Ongoing content production, link building, local SEO campaigns and monthly optimisation are separate services."
  },
  {
    q:"Can you guarantee a first-page Google ranking?",
    a:"No. Rankings depend on competition, search intent, location, site history, content quality and search engine changes. We can implement sound technical and on-page practices, measure performance and improve the site over time, but no ethical provider can guarantee a specific position or date."
  },
  {
    q:"How is custom software priced?",
    a:"Our current entry rates are designed for clearly bounded first releases and are kept accessible while the studio builds its software portfolio. The estimate is based on workflows, user roles, screens, data structure, permissions, integrations, reports, migration and testing—not just the number of pages. Larger systems are scoped and delivered in milestones, with exclusions and acceptance criteria written down before development starts."
  },
  {
    q:"What is included in a Shopify store build?",
    a:"The introductory build covers theme setup and brand customisation, up to 25 products supplied by you, collections and navigation, core store pages, supported payment and shipping configuration, mobile checks, basic SEO fields and a handover. Shopify subscriptions, paid themes or apps, gateway and courier charges, photography and custom app integrations are separate."
  },
  {
    q:"What can you automate?",
    a:"Typical work includes enquiry routing, CRM updates, stock alerts, order notifications, approval flows, scheduled reports, document handling and API-to-API data movement. The final design depends on whether the tools expose reliable APIs and what access the business can provide."
  },
  {
    q:"Are automation platforms and API charges included?",
    a:"No. The build estimate covers designing and implementing the agreed workflow. Subscriptions for automation platforms, Shopify, paid themes or apps, WhatsApp or email providers, cloud services, AI models and other third-party tools are paid separately by the business. Payment gateway and courier charges also remain with their providers. We identify those dependencies before implementation."
  },
  {
    q:"Who owns the domain, code, data and accounts?",
    a:"The preferred setup is for your business to own its domain, hosting, analytics and third-party accounts. Project code, data access, handover materials and any licensed components are defined in the proposal. We do not need to hold your domain hostage to provide support."
  },
  {
    q:"What happens after launch?",
    a:"You receive the agreed handover and can run the project yourself. Ongoing maintenance, monitoring, content work, feature changes and automation support are optional unless specifically included in the proposal. Any recurring support is listed separately."
  },
  {
    q:"How do payments and timelines work?",
    a:"Both are confirmed in the project proposal after the scope is understood. Larger software and automation work is normally divided into milestones. The proposal records the deliverables, review points, dependencies and payment schedule so both sides know what to expect."
  }
];

export const metadata:Metadata = {
  title:"Website, Software & Automation Pricing",
  description:"Transparent starting prices for website design and development, Shopify store builds, custom business software, CRM and inventory systems, and workflow automation in India. Domain, hosting and ongoing SEO are optional.",
  alternates:{canonical:"/pricing/"},
  openGraph:{
    title:"Website, Software & Automation Pricing | Knotframe Studio",
    description:"Compare website packages, Shopify store builds, custom software and automation project bands. Understand SEO, domain and hosting costs before starting.",
    url:"/pricing/",
    type:"website"
  },
  twitter:{
    card:"summary",
    title:"Website, Software & Automation Pricing | Knotframe Studio",
    description:"Clear website and Shopify build prices, accessible software rates, optional SEO, domain and hosting, and detailed automation scopes."
  }
};

export default function Pricing(){
  return <div className="kf-pricing-page">
    <section className="kf-pricing-hero wrap">
      <span className="kf-pricing-eyebrow"><i/> PRICING / CLEAR SCOPE BEFORE COMMITMENT</span>
      <h1>Build what you need.<br/><em>Pay for what you choose.</em></h1>
      <p className="kf-pricing-lead">Websites, business software and connected workflows—priced as projects with a defined scope. Domain registration, hosting plans and ongoing SEO are optional, so you can start with the build alone.</p>
      <div className="kf-pricing-hero-foot">
        <span><b>01</b> ONE-TIME BUILD PRICES</span>
        <span><b>02</b> OPTIONAL RUNNING COSTS</span>
        <span><b>03</b> WRITTEN SCOPE BEFORE WORK</span>
      </div>
    </section>

    <section className="kf-pricing-section wrap" id="websites">
      <div className="kf-pricing-heading">
        <div><span className="kf-pricing-eyebrow">01 / WEBSITE PROJECTS</span><h2>A useful website, <em>at the right scale.</em></h2></div>
        <p>Starting prices for the design and development work. Every project is responsive and handed over with the agreed pages and functionality.</p>
      </div>
      <div className="kf-site-price-grid">
        {sitePackages.map((item,index)=><article className={index===1?"kf-site-price kf-site-price-featured":"kf-site-price"} key={item.name}>
          <div className="kf-site-price-top"><span>{item.number} / {item.name.toUpperCase()}</span><span>{item.fit}</span></div>
          <h3>{item.name}</h3>
          <p className="kf-site-price-description">{item.description}</p>
          <div className="kf-site-price-value">{item.price}<small> onwards</small></div>
          <div className="kf-site-price-rule"/>
          <span className="kf-pricing-label">INCLUDED IN THE BUILD</span>
          <ul>{item.includes.map(line=><li key={line}><i/> {line}</li>)}</ul>
          <p className="kf-site-price-note">{item.note}</p>
          <Link className="kf-pricing-link" href={"/contact?service="+encodeURIComponent(item.name)}>Discuss {item.name} <span>↗</span></Link>
        </article>)}
      </div>
      <div className="kf-shopify-pricing">
        <div className="kf-shopify-pricing-copy">
          <span className="kf-pricing-eyebrow">SHOPIFY STORE BUILD / DIRECT-TO-CONSUMER</span>
          <h3>A storefront your team can <em>run with confidence.</em></h3>
          <p>We set up and customise a Shopify theme around your brand, organise the catalogue and configure the core buying journey so your team can manage products and orders after handover.</p>
          <ul>
            <li>Theme setup and brand-led customisation</li>
            <li>Up to 25 products supplied by your team, with collections and navigation</li>
            <li>Core store pages, contact details and policy-page structure</li>
            <li>Payment provider, shipping zones and tax settings configured where supported</li>
            <li>Mobile QA, basic on-page SEO and store-owner handover</li>
          </ul>
          <p className="kf-shopify-exclusions">Shopify plan charges, paid themes and apps, gateway and courier fees, product photography, bulk catalogue entry and custom app integrations are separate.</p>
        </div>
        <div className="kf-shopify-pricing-quote">
          <span>INTRODUCTORY BUILD PRICE</span>
          <strong>₹34,999</strong>
          <small>starting project price · one time</small>
          <Link className="kf-pricing-link" href="/contact?service=Shopify%20store%20build">Discuss a Shopify store <span>↗</span></Link>
        </div>
      </div>
      <p className="kf-pricing-disclaimer">All figures are indicative starting prices in INR, not fixed quotations. Taxes, if applicable, and paid third-party services are additional. Final pricing depends on content, page count, integrations and approved scope.</p>
    </section>

    <section className="kf-pricing-build-choice">
      <div className="wrap kf-pricing-build-choice-inner">
        <div><span className="kf-pricing-eyebrow">A SIMPLE CHOICE</span><h2>Build only. <em>Or add the extras.</em></h2></div>
        <div className="kf-pricing-choice-columns">
          <article><span>01 / BUILD ONLY</span><h3>Use what you already have.</h3><p>Already own a domain and hosting? We build the agreed website, deploy to your account where compatible, and hand over access. No domain or hosting plan is added to the project price.</p></article>
          <article><span>02 / SUPPORTED LAUNCH</span><h3>We help set it up.</h3><p>Need a domain connected or a hosting environment configured? Add the relevant one-time setup service below. The registrar and hosting provider still bill your business directly.</p></article>
        </div>
      </div>
    </section>

    <section className="kf-pricing-section wrap" id="software">
      <div className="kf-pricing-heading">
        <div><span className="kf-pricing-eyebrow">02 / CUSTOM SOFTWARE</span><h2>Software built around <em>the way work happens.</em></h2></div>
        <p>For internal tools, CRM, inventory, service operations and business platforms. The range grows with the number of workflows, roles, integrations and rules.</p>
      </div>
      <div className="kf-pricing-band-list">
        {softwareBands.map(item=><article className="kf-pricing-band" key={item.name}>
          <div className="kf-pricing-band-level">{item.level}</div>
          <div className="kf-pricing-band-main"><h3>{item.name}</h3><p>{item.detail}</p><small>{item.outcome}</small></div>
          <div className="kf-pricing-band-price">{item.price}<span> indicative project range</span></div>
        </article>)}
      </div>
      <div className="kf-software-intro-note">
        <span>EARLY-STAGE SOFTWARE RATES</span>
        <p>These are accessible starting bands for focused, clearly defined first releases. We keep the first phase lean, agree what is included and expand in milestones when the business is ready. Advanced integrations, complex permissions, migration and production infrastructure are scoped separately.</p>
      </div>
      <div className="kf-pricing-scope-note">
        <span>HOW A SOFTWARE SCOPE IS BUILT</span>
        <p>We define the users and permissions, workflows, data fields, screens, reports, integrations, migration needs, security expectations, testing and handover. Hosting, database usage, email/SMS providers, backups and ongoing support are itemised separately unless the proposal says otherwise.</p>
      </div>
      <Link className="kf-pricing-text-link" href="/work">Explore the software previews <span>↗</span></Link>
    </section>

    <section className="kf-pricing-automation">
      <div className="wrap">
        <div className="kf-pricing-heading kf-pricing-heading-invert">
          <div><span className="kf-pricing-eyebrow">03 / WORKFLOW AUTOMATION</span><h2>Less repetitive work. <em>More dependable hand-offs.</em></h2></div>
          <p>Automation is priced by the number of steps, connected tools, decision branches and the reliability requirements—not by how impressive the diagram looks.</p>
        </div>
        <div className="kf-automation-list">
          {automationBands.map(item=><article className="kf-automation-row" key={item.name}>
            <span className="kf-automation-level">{item.level}</span>
            <div className="kf-automation-main"><h3>{item.name}</h3><p>{item.detail}</p><small><b>EXAMPLES</b> {item.examples}</small><small><b>DELIVERY</b> {item.includes}</small></div>
            <div className="kf-automation-price">{item.price}<span> indicative project range</span></div>
          </article>)}
        </div>
        <div className="kf-automation-foot">
          <div><b>Common tools</b><span>API integrations, webhooks, n8n, Make, Zapier and existing business platforms—selected to fit the workflow and data requirements.</span></div>
          <div><b>Not bundled</b><span>Automation subscriptions, WhatsApp or email provider fees, cloud usage and AI model usage. These remain in accounts owned by your business.</span></div>
          <div><b>Reliability matters</b><span>Retries, duplicate prevention, failure alerts, logging and human approval steps are scoped where the process needs them.</span></div>
        </div>
      </div>
    </section>

    <section className="kf-pricing-section wrap" id="extras">
      <div className="kf-pricing-heading">
        <div><span className="kf-pricing-eyebrow">04 / OPTIONAL SERVICES</span><h2>Add only what <em>helps the project.</em></h2></div>
        <p>You can choose these at launch or later. Setup work is separate from recurring provider bills.</p>
      </div>
      <div className="kf-addon-table-wrap">
        <table className="kf-addon-table">
          <thead><tr><th>OPTIONAL SERVICE</th><th>INDICATIVE PRICE</th><th>WHAT IT COVERS</th></tr></thead>
          <tbody>{addOns.map(([name,price,detail])=><tr key={name}><td>{name}</td><td>{price}</td><td>{detail}</td></tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="kf-pricing-running">
      <div className="wrap">
        <span className="kf-pricing-eyebrow">05 / AFTER THE BUILD</span>
        <h2>Know what keeps running <em>and who pays for it.</em></h2>
        <div className="kf-running-list">
          <article><span>01</span><div><h3>Domain</h3><p>Your domain is your web address. Registration and renewal are paid to a registrar, usually on an annual cycle. We can help register or connect it, but the account and renewal reminders should stay with your business.</p></div><b>Registrar bill: separate</b></article>
          <article><span>02</span><div><h3>Hosting & infrastructure</h3><p>Hosting serves the website or application. A simple static site may fit a low-cost or free tier; databases, server workloads, storage, traffic and uptime requirements can need a paid plan. The right provider and plan are chosen for the actual project.</p></div><b>Provider bill: separate</b></article>
          <article><span>03</span><div><h3>SEO & visibility</h3><p>Technical and on-page foundations help search engines understand the site. Ongoing SEO is different: it can involve keyword research, local search work, content, measurement and iteration. It is optional and quoted to match the market and workload.</p></div><b>Monthly work: optional</b></article>
          <article><span>04</span><div><h3>Care & support</h3><p>Updates, backups, uptime checks, security reviews, content edits and feature changes are ongoing work. A care plan can be added, or your team can manage the accounts and request changes when needed.</p></div><b>Support: optional</b></article>
        </div>
        <p className="kf-running-footnote">Third-party subscriptions and usage charges are billed by their providers, not hidden inside the development fee. We will identify expected dependencies before you approve the project.</p>
      </div>
    </section>

    <section className="kf-pricing-faq wrap" id="faq">
      <div className="kf-pricing-faq-heading"><span className="kf-pricing-eyebrow">06 / FREQUENTLY ASKED QUESTIONS</span><h2>Before we <em>get started.</em></h2><p>Practical answers about build scope, add-ons, running costs and ownership.</p></div>
      <div className="kf-faq-list">
        {faqs.map((item,index)=><details className="kf-faq-item" key={item.q}>
          <summary><span>{String(index+1).padStart(2,"0")}</span><b>{item.q}</b><i aria-hidden="true"/></summary>
          <div className="kf-faq-answer"><p>{item.a}</p></div>
        </details>)}
      </div>
    </section>

    <section className="kf-pricing-cta wrap">
      <div><span className="kf-pricing-eyebrow">HAVE A REQUIREMENT IN MIND?</span><h2>Let's price the <em>actual problem.</em></h2><p>Share the outcome you need, the tools you use today and any constraints. We'll come back with a clear scope, options and next steps.</p></div>
      <Link className="kf-pricing-cta-button" href="/contact">Discuss a project <span>↗</span></Link>
    </section>
  </div>;
}
