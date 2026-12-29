import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Boxes, ChartNoAxesCombined, Code2, Database, Globe2, Layers3, LifeBuoy, Workflow, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "Services",
  description: "Websites, e-commerce, custom software, databases, business automation and ongoing technical support.",
};

const services = [
  { n: "01", icon: Globe2, title: "Websites & digital experiences", text: "A clear, credible online presence designed around your customers, your brand and the action you want visitors to take.", tags: ["Business websites", "Landing pages", "Portfolios", "Responsive design"] },
  { n: "02", icon: Layers3, title: "E-commerce & online catalogues", text: "Make it easier for people to discover your products, understand your offer and place an order or enquiry.", tags: ["Online stores", "Product catalogues", "Checkout flows", "Order management"] },
  { n: "03", icon: Code2, title: "Custom software development", text: "Purpose-built applications shaped around the way your team actually works—not a generic tool with workarounds.", tags: ["Admin dashboards", "Booking systems", "Internal tools", "Role-based access"] },
  { n: "04", icon: Database, title: "Databases & data systems", text: "Give business information a reliable structure, with the right access, relationships and workflows behind it.", tags: ["Database design", "Data migration", "Secure records", "Reporting"] },
  { n: "05", icon: Workflow, title: "Automation & integrations", text: "Connect the tools you already use and reduce repetitive work with dependable, well-defined automations.", tags: ["CRM workflows", "Email & WhatsApp", "APIs & webhooks", "Scheduled tasks"] },
  { n: "06", icon: ChartNoAxesCombined, title: "CRM, inventory & operations", text: "Bring customer records, stock, jobs and day-to-day operations into one system your team can actually use.", tags: ["CRM", "Inventory", "Job tracking", "Management reports"] },
  { n: "07", icon: Zap, title: "Analytics & AI enablement", text: "Turn operational data into useful visibility and introduce AI carefully where it solves a real business problem.", tags: ["KPI dashboards", "Document workflows", "Knowledge search", "AI assistance"] },
  { n: "08", icon: LifeBuoy, title: "Maintenance & technical care", text: "Keep your digital systems dependable after launch with planned updates, monitoring and practical support.", tags: ["Performance", "Security updates", "Backups", "Ongoing support"] },
];

const steps = [
  ["01", "Understand the work", "We map the goal, users, existing process and constraints before recommending a solution."],
  ["02", "Shape the solution", "You get a clear scope, proposed features, delivery stages and an agreed direction."],
  ["03", "Build & review", "We develop in focused stages, share progress and incorporate feedback at agreed checkpoints."],
  ["04", "Launch & support", "We test, deploy, hand over the essentials and discuss ongoing support where needed."],
];

export default function Services() {
  return (
    <main className="services-page">
      <section className="services-hero wrap">
        <div className="services-hero-copy">
          <span className="services-eyebrow"><i /> WHAT WE DO / CAPABILITIES</span>
          <h1>Technology that<br /><em>moves work forward.</em></h1>
          <p>From a sharper website to software built around your operations, we design and develop digital tools that solve practical business needs.</p>
          <div className="services-hero-actions">
            <Link className="services-primary-cta" href="/contact">Tell us what you need <ArrowUpRight size={16} /></Link>
            <a className="services-text-link" href="#services">Explore capabilities <ArrowDownRight size={15} /></a>
          </div>
        </div>
        <div className="services-visual" aria-label="Abstract layered digital systems illustration">
          <div className="services-visual-glow" />
          <div className="services-orbit services-orbit-one" />
          <div className="services-orbit services-orbit-two" />
          <div className="services-visual-core"><span>K / S</span><b>BUILT AROUND<br />YOUR BUSINESS</b><small>DESIGN · ENGINEERING · SYSTEMS</small></div>
          <div className="services-float services-float-web"><Globe2 size={17} /><span>Web experiences</span><b>01</b></div>
          <div className="services-float services-float-data"><Database size={17} /><span>Connected data</span><b>02</b></div>
          <div className="services-float services-float-flow"><Workflow size={17} /><span>Smarter workflows</span><b>03</b></div>
          <span className="services-visual-caption">ONE PARTNER. CONNECTED DIGITAL SOLUTIONS.</span>
        </div>
        <div className="services-hero-foot"><span>STRATEGY TO SHIP</span><span>WEB / SOFTWARE / SYSTEMS</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="services-intro wrap">
        <div><span className="services-eyebrow">THE RIGHT TOOL FOR THE JOB</span><h2>Not just more tech.<br /><em>The right tech.</em></h2></div>
        <div className="services-intro-copy"><p>Every business has different bottlenecks. Sometimes the answer is a well-designed website. Sometimes it is a database, a custom dashboard or a workflow that removes hours of manual work.</p><p>We start with the problem, then shape the simplest useful solution around it.</p></div>
      </section>

      <section className="services-list-section" id="services">
        <div className="wrap">
          <div className="services-section-heading"><div><span className="services-eyebrow">OUR CAPABILITIES / 01—08</span><h2>What we can <em>build together.</em></h2></div><p>Choose a starting point. We can combine capabilities when your project needs a complete solution.</p></div>
          <div className="services-grid">
            {services.map(({ n, icon: Icon, title, text, tags }) => (
              <article className="service-tile" key={n}>
                <div className="service-tile-top"><span>{n} / SERVICE</span><span className="service-icon"><Icon size={20} strokeWidth={1.6} /></span></div>
                <h3>{title}</h3><p>{text}</p>
                <div className="service-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                <Link href="/contact" aria-label={`Discuss ${title}`}>Discuss this service <ArrowUpRight size={15} /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="services-process">
        <div className="wrap">
          <div className="services-section-heading"><div><span className="services-eyebrow">A CLEAR, COLLABORATIVE PROCESS</span><h2>From first brief<br /><em>to real-world use.</em></h2></div><p>No mystery handoffs. You know what is being built, why it matters and what comes next.</p></div>
          <div className="services-steps">{steps.map(([n, title, text]) => <article key={n}><span>{n}</span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={17} /></article>)}</div>
        </div>
      </section>

      <section className="services-cta wrap">
        <div className="services-cta-mark"><Boxes size={25} strokeWidth={1.3} /></div>
        <div><span className="services-eyebrow">HAVE A REQUIREMENT?</span><h2>Tell us what’s slowing<br /><em>your business down.</em></h2><p>Share the idea, challenge or process you want to improve. We’ll help you work out a sensible next step.</p></div>
        <div className="services-cta-actions"><Link className="services-primary-cta" href="/contact">Start a conversation <ArrowUpRight size={16} /></Link><a href="https://wa.me/919405685018" target="_blank" rel="noreferrer">Or message us on WhatsApp ↗</a></div>
      </section>
    </main>
  );
}
