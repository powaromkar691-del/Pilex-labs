import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BarChart3, Check, Code2, Database, Globe2,
  Layers3, LifeBuoy, MessageCircle, PanelsTopLeft, ShieldCheck, ShoppingBag,
  Workflow, Wrench,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Web Design, Custom Software & Automation Services",
  description:
    "Knotframe Studio builds business websites, e-commerce platforms, custom software, databases, CRM and inventory systems, and business automations.",
};

const solutionPaths = [
  {
    id: "presence",
    number: "01",
    icon: Globe2,
    eyebrow: "FOR BUSINESSES THAT NEED TO BE SEEN",
    title: "Make a stronger first impression.",
    description:
      "Give customers a clear reason to trust your business, understand what you offer and take the next step.",
    includes: ["Business websites", "Landing pages", "Portfolio & service sites", "Responsive design"],
    outcome: "A professional online presence that works on every screen.",
    link: "/pricing",
    linkLabel: "Explore website packages",
    visual: "presence",
  },
  {
    id: "commerce",
    number: "02",
    icon: ShoppingBag,
    eyebrow: "FOR BUSINESSES READY TO SELL ONLINE",
    title: "Turn product interest into orders.",
    description:
      "Showcase products with useful details and create a smoother path from browsing to enquiry, cart or checkout.",
    includes: ["E-commerce stores", "Product catalogues", "Cart & checkout", "Order workflows"],
    outcome: "A more organised way for customers to browse and buy.",
    link: "/contact",
    linkLabel: "Plan an online store",
    visual: "commerce",
  },
  {
    id: "operations",
    number: "03",
    icon: Workflow,
    eyebrow: "FOR TEAMS TIRED OF MANUAL WORK",
    title: "Bring everyday operations into focus.",
    description:
      "Replace disconnected spreadsheets and repetitive tasks with software designed around your actual process.",
    includes: ["Custom dashboards", "CRM & inventory", "Databases & records", "Automation & integrations"],
    outcome: "A connected workspace built for the way your team works.",
    link: "/work",
    linkLabel: "Explore software demos",
    visual: "operations",
  },
];

const capabilities = [
  {
    icon: Database,
    title: "Databases & data foundations",
    text: "Structured data models, secure records, access rules, migrations and reporting foundations for your application.",
    tags: "Database design · Data migration · Permissions · Reporting",
  },
  {
    icon: Workflow,
    title: "Automation & integrations",
    text: "Connect forms, email, WhatsApp providers, payment tools, spreadsheets and APIs around a clear business workflow.",
    tags: "APIs · Webhooks · Notifications · Scheduled workflows",
  },
  {
    icon: BarChart3,
    title: "Analytics & AI enablement",
    text: "Turn operational activity into useful dashboards, summaries and carefully scoped AI-assisted workflows.",
    tags: "KPI dashboards · Document workflows · Knowledge search",
  },
  {
    icon: LifeBuoy,
    title: "Maintenance & technical care",
    text: "Keep the system dependable after launch with updates, backups, monitoring, performance improvements and support.",
    tags: "Updates · Backups · Monitoring · Ongoing support",
  },
];

const steps = [
  ["01", "Understand the real requirement", "We discuss the goal, the people who will use it, the current process and the constraints."],
  ["02", "Define the right scope", "We map features, pages, roles, data, integrations, milestones and what is outside the scope."],
  ["03", "Design, build and review", "Work is developed in clear stages, with review points so the solution stays aligned with the brief."],
  ["04", "Test, launch and hand over", "We check key flows, deploy the agreed solution and provide the access and handover details."],
];

const faqs = [
  ["I only need a simple website. Can you help?", "Yes. A focused business website or landing page is a valid starting point. We can keep the scope lean and add more pages or functionality later."],
  ["Can you build software around our existing process?", "Yes. We start by understanding how your team handles customers, stock, jobs or approvals today. The proposed features and database are then scoped around that workflow."],
  ["Can you connect my website to a database or other tools?", "Yes, where the required service provides a suitable API or integration method. Access, provider fees, permissions and data migration are reviewed during discovery."],
  ["How much will my project cost?", "It depends on the pages, features, roles, integrations and data involved. The pricing page shows indicative website starting points and software project ranges; a written scope is prepared before work begins."],
  ["Do you provide support after launch?", "Ongoing maintenance and support can be discussed as part of the proposal. The agreed coverage, response expectations and charges are documented separately."],
];

function Preview({ type }: { type: string }) {
  if (type === "presence") {
    return (
      <div className="sv-preview sv-preview-site">
        <div className="sv-window-bar"><span /><span /><span /><small>yourbusiness.in</small><i /></div>
        <div className="sv-site-nav"><b>YOUR BRAND</b><span>ABOUT　 SERVICES　 CONTACT</span><em>LET'S TALK ↗</em></div>
        <div className="sv-site-main"><small>MADE FOR YOUR NEXT CHAPTER</small><strong>Good work.<br /><i>Clear presence.</i></strong><p>A focused message that helps the right customers find you.</p><span>EXPLORE SERVICES　↗</span></div>
        <div className="sv-site-side"><div /><div /><div /></div>
        <div className="sv-preview-caption">RESPONSIVE WEBSITE CONCEPT</div>
      </div>
    );
  }
  if (type === "commerce") {
    return (
      <div className="sv-preview sv-preview-shop">
        <div className="sv-shop-head"><b>OBJECTS / GOODS</b><span>COLLECTION　 ABOUT　 BAG (02)</span></div>
        <div className="sv-shop-title"><small>CURATED FOR EVERYDAY</small><strong>Find your<br /><i>next favourite.</i></strong></div>
        <div className="sv-products">
          <div><span className="sv-product-art sv-product-one" /><small>01 / HOME OBJECTS</small><b>Studio essentials</b><em>View collection ↗</em></div>
          <div><span className="sv-product-art sv-product-two" /><small>02 / DAILY GOODS</small><b>Everyday forms</b><em>View collection ↗</em></div>
        </div>
        <div className="sv-preview-caption">PRODUCT CATALOGUE CONCEPT</div>
      </div>
    );
  }
  return (
    <div className="sv-preview sv-preview-ops">
      <div className="sv-ops-sidebar"><b>K / S</b><span>OVERVIEW</span><span>ORDERS</span><span>INVENTORY</span><span>CUSTOMERS</span><span>REPORTS</span><i>WORKSPACE</i></div>
      <div className="sv-ops-main"><div className="sv-ops-top"><b>Operations overview</b><small>MONDAY / 09:42 AM</small></div><div className="sv-ops-metrics"><div><small>OPEN ORDERS</small><b>24</b><i>Needs attention</i></div><div><small>STOCK ITEMS</small><b>186</b><i>Tracked records</i></div></div><div className="sv-ops-table"><b>RECENT ACTIVITY</b>{["New order received","Stock level updated","Customer record added"].map((item, i) => <span key={item}><i>{["01","02","03"][i]}</i>{item}<em>{["NOW","12M","34M"][i]}</em></span>)}</div></div>
      <div className="sv-preview-caption">CUSTOM BUSINESS SOFTWARE CONCEPT</div>
    </div>
  );
}

export default function Services() {
  return (
    <main className="sv-page">
      <section className="sv-hero wrap">
        <div className="sv-hero-copy">
          <span className="sv-eyebrow"><i /> KNOTFRAME STUDIO / SERVICES</span>
          <h1>Build a better<br /><em>way to do business.</em></h1>
          <p>Websites that earn attention. Online stores that make buying easier. Custom software that fits the way your team works.</p>
          <div className="sv-actions">
            <Link className="sv-button-primary" href="/contact">Discuss your project <ArrowUpRight size={16} /></Link>
            <Link className="sv-button-quiet" href="/work">See interactive demos <ArrowRight size={15} /></Link>
          </div>
          <div className="sv-hero-note"><span><Check size={13} /> Built around your requirements</span><span><Check size={13} /> Scope agreed before development</span></div>
        </div>
        <div className="sv-hero-art" aria-label="Illustration of a business website and connected operations dashboard">
          <div className="sv-art-glow" />
          <div className="sv-art-orbit sv-art-orbit-a" /><div className="sv-art-orbit sv-art-orbit-b" />
          <div className="sv-art-back-panel"><div className="sv-art-back-top"><i /> <i /> <i /><span>CONNECTED WORKSPACE</span></div><div className="sv-art-back-lines"><b /><b /><b /><b /></div><div className="sv-art-back-chart"><i /><i /><i /><i /><i /><i /><i /></div></div>
          <div className="sv-art-front-panel"><div className="sv-art-front-top"><b>K / S</b><span>BUSINESS OVERVIEW</span><i>● LIVE PREVIEW</i></div><div className="sv-art-front-copy"><small>ONE CLEAR PLACE TO START</small><strong>Make your<br /><em>next move.</em></strong><span>Website · Software · Systems</span></div><div className="sv-art-front-bottom"><span>DESIGN / BUILD / IMPROVE</span><b>↗</b></div></div>
          <div className="sv-art-chip sv-art-chip-one"><Globe2 size={15} /> Web presence</div><div className="sv-art-chip sv-art-chip-two"><Database size={15} /> Connected data</div>
          <span className="sv-art-caption">DIGITAL EXPERIENCES / BUSINESS SYSTEMS</span>
        </div>
        <div className="sv-hero-foot"><span>WEBSITE DESIGN & DEVELOPMENT</span><span>CUSTOM SOFTWARE & DATABASES</span><span>AUTOMATION & INTEGRATIONS</span></div>
      </section>

      <section className="sv-paths wrap" id="solutions">
        <div className="sv-section-head">
          <div><span className="sv-eyebrow">START WITH THE OUTCOME</span><h2>What are you trying<br />to <em>make easier?</em></h2></div>
          <p>You don’t need to know the technical answer yet. Start with the business goal. We’ll help define what should be built.</p>
        </div>
        <div className="sv-path-grid">
          {solutionPaths.map(({ id, number, icon: Icon, eyebrow, title, description, includes, outcome, link, linkLabel, visual }) => (
            <Reveal key={id}>
              <article className={`sv-path-card sv-path-${id}`}>
                <div className="sv-path-visual"><Preview type={visual} /></div>
                <div className="sv-path-body">
                  <div className="sv-path-overline"><span>{number} / SOLUTION</span><Icon size={18} strokeWidth={1.6} /></div>
                  <small>{eyebrow}</small><h3>{title}</h3><p>{description}</p>
                  <div className="sv-path-includes">{includes.map((item) => <span key={item}>{item}</span>)}</div>
                  <div className="sv-path-outcome"><Check size={14} /> {outcome}</div>
                  <Link href={link}>{linkLabel} <ArrowUpRight size={15} /></Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="sv-capabilities">
        <div className="wrap">
          <div className="sv-section-head sv-cap-head">
            <div><span className="sv-eyebrow">THE ENGINEERING BEHIND IT</span><h2>Everything working<br /><em>together.</em></h2></div>
            <p>Some projects need more than a front end. We can bring together the data, integrations and ongoing care that make a solution useful day to day.</p>
          </div>
          <div className="sv-cap-list">
            {capabilities.map(({ icon: Icon, title, text, tags }, index) => (
              <Reveal key={title}>
                <article className="sv-cap-row"><div className="sv-cap-index">0{index + 1}</div><div className="sv-cap-icon"><Icon size={21} strokeWidth={1.5} /></div><div className="sv-cap-copy"><h3>{title}</h3><p>{text}</p><small>{tags}</small></div><Link href="/contact" aria-label={`Discuss ${title}`}><ArrowUpRight size={19} /></Link></article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sv-demo">
        <div className="wrap sv-demo-layout">
          <div className="sv-demo-copy"><span className="sv-eyebrow">DON'T JUST TAKE OUR WORD FOR IT</span><h2>Explore the<br /><em>workflows.</em></h2><p>See interactive concept demos for CRM, inventory, service management and automation. Try the controls and get a feel for how a custom workspace could work.</p><div className="sv-demo-disclaimer"><ShieldCheck size={15} /> These are sample concepts using fictional data—not live client systems or performance claims.</div><Link className="sv-button-light" href="/work">Explore interactive demos <ArrowUpRight size={16} /></Link></div>
          <div className="sv-demo-window">
            <div className="sv-demo-window-top"><span><i /><i /><i /></span><b>WORKSPACE / OPERATIONS</b><small>CONCEPT PREVIEW</small></div>
            <div className="sv-demo-window-inner"><aside><b>K / S</b><span className="active">Overview</span><span>Customers</span><span>Inventory</span><span>Service jobs</span><span>Automation</span></aside><div className="sv-demo-dashboard"><div className="sv-demo-welcome"><small>MONDAY / WORKSPACE</small><b>Good morning.</b><span>Your activity, organised in one place.</span></div><div className="sv-demo-kpis"><div><small>ACTIVE LEADS</small><b>18</b><i>CRM</i></div><div><small>STOCK ITEMS</small><b>126</b><i>Inventory</i></div><div><small>OPEN JOBS</small><b>09</b><i>Operations</i></div></div><div className="sv-demo-activity"><b>RECENT ACTIVITY</b>{["Enquiry added to pipeline","Product quantity adjusted","Service task assigned"].map((line, i) => <span key={line}><i>0{i + 1}</i>{line}<em>{["JUST NOW","8 MIN","21 MIN"][i]}</em></span>)}</div></div></div>
          </div>
        </div>
      </section>

      <section className="sv-process wrap">
        <div className="sv-section-head"><div><span className="sv-eyebrow">HOW A PROJECT MOVES</span><h2>Clear steps.<br /><em>No guesswork.</em></h2></div><p>Good delivery starts with alignment. You’ll know the scope, review points and next step before the build gets moving.</p></div>
        <div className="sv-process-list">{steps.map(([number, title, description]) => <Reveal key={number}><article><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div><ArrowUpRight size={18} /></article></Reveal>)}</div>
      </section>

      <section className="sv-pricing">
        <div className="wrap sv-pricing-inner"><div><span className="sv-eyebrow">SCOPE & INVESTMENT</span><h2>Know what goes<br /><em>into the build.</em></h2><p>Website packages and indicative software project ranges are available upfront. The final proposal is based on the actual pages, workflows, integrations and data involved.</p></div><div className="sv-pricing-card"><div><small>WEBSITE PACKAGES</small><b>Clear starting points</b><span>What’s included, what’s not and where add-ons fit.</span><Link href="/pricing">View website pricing <ArrowUpRight size={15} /></Link></div><div><small>CUSTOM SOFTWARE</small><b>Scoped to your workflow</b><span>Features, roles, database, integrations and milestones.</span><Link href="/pricing#software">View software estimates <ArrowUpRight size={15} /></Link></div></div></div>
      </section>

      <section className="sv-faq wrap">
        <div className="sv-section-head"><div><span className="sv-eyebrow">A FEW USEFUL ANSWERS</span><h2>Before we<br /><em>get started.</em></h2></div><p>Still unsure what to ask for? That’s fine. Tell us what you want to improve and we can work through the options together.</p></div>
        <div className="sv-faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="sv-final">
        <div className="wrap sv-final-inner"><div><span className="sv-eyebrow"><i /> HAVE A PROJECT IN MIND?</span><h2>Let’s make the<br /><em>next step clearer.</em></h2><p>Tell us about your business, the problem you’re facing or the idea you want to build. We’ll take it from there.</p></div><div className="sv-final-actions"><Link className="sv-button-primary" href="/contact">Start a conversation <ArrowUpRight size={16} /></Link><a href="https://wa.me/919405685018" target="_blank" rel="noreferrer"><MessageCircle size={16} /> Chat on WhatsApp</a><Link href="/pricing">Review pricing first <ArrowRight size={14} /></Link></div></div>
      </section>
    </main>
  );
}
