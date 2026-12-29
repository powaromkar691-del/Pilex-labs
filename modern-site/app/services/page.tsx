import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight, BarChart3, Bot, Database, Globe2, Layers3,
  LifeBuoy, ShoppingBag, UsersRound, Workflow, Boxes,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Website & Shopify Store Design, Software & Automation Services",
  description:
    "Website design and development, Shopify store builds, custom CRM and inventory software, booking systems, business automation, integrations and ongoing support from Knotframe Studio in Maharashtra, India.",
  alternates: { canonical: "/services/" },
  openGraph: {
    title: "Website, Shopify, Software & Automation Services | Knotframe Studio",
    description: "Websites, e-commerce, custom business systems and connected workflows.",
    url: "/services/",
    type: "website",
  },
};

const services = [
  {
    number: "01",
    group: "WEBSITES & DESIGN",
    icon: Globe2,
    title: "Website design & development",
    description:
      "Professional websites that explain what you do, show your work and make it easy for customers to contact you.",
    scope: "Business websites · Landing pages · Portfolio sites · UI/UX · Mobile-first design",
  },
  {
    number: "02",
    group: "WEBSITES & DESIGN",
    icon: ShoppingBag,
    title: "Shopify store design & development",
    description:
      "Branded Shopify storefronts with a clear product structure, considered theme customisation and a checkout journey your team can manage after handover.",
    scope: "Shopify theme setup · Theme customisation · Products & collections · Payment and shipping setup · Store launch QA",
  },
  {
    number: "03",
    group: "CUSTOM SOFTWARE",
    icon: Layers3,
    title: "Custom software & web applications",
    description:
      "Software built around your process, whether that means an internal tool, admin panel, booking system or customer portal.",
    scope: "Custom dashboards · Booking systems · Job cards · Admin panels · Role-based access",
  },
  {
    number: "04",
    group: "BUSINESS SYSTEMS",
    icon: UsersRound,
    title: "CRM & customer management",
    description:
      "Keep enquiries, customer details, conversations and follow-ups organised in one place.",
    scope: "Lead pipelines · Customer records · Follow-up reminders · Service history",
  },
  {
    number: "05",
    group: "BUSINESS SYSTEMS",
    icon: Boxes,
    title: "Inventory & operations management",
    description:
      "Track products, stock movement, suppliers, orders and the everyday work that keeps a business running.",
    scope: "Stock tracking · Purchase records · Supplier details · Orders · Low-stock alerts",
  },
  {
    number: "06",
    group: "ENGINEERING",
    icon: Database,
    title: "Database & backend development",
    description:
      "The structure behind your application: reliable data, secure access and the connections that make everything work.",
    scope: "Database design · Authentication · APIs · Permissions · Data migration",
  },
  {
    number: "07",
    group: "ENGINEERING",
    icon: Workflow,
    title: "Business automation & integrations",
    description:
      "Connect the tools you already use and reduce repetitive updates, missed reminders and manual handovers.",
    scope: "Workflow automation · Email · WhatsApp integrations · Webhooks · Third-party APIs",
  },
  {
    number: "08",
    group: "INSIGHTS & INTELLIGENCE",
    icon: BarChart3,
    title: "Dashboards, reports & analytics",
    description:
      "Bring important business information into clear reports so you can see what is happening and what needs attention.",
    scope: "KPI dashboards · Sales reports · Stock reports · Operational summaries",
  },
  {
    number: "09",
    group: "INSIGHTS & INTELLIGENCE",
    icon: Bot,
    title: "AI integrations & intelligent workflows",
    description:
      "Add practical AI features where they are useful, with clear limits and human review where decisions matter.",
    scope: "Document extraction · Knowledge search · AI-assisted workflows · Smart summaries",
  },
  {
    number: "10",
    group: "ONGOING SUPPORT",
    icon: LifeBuoy,
    title: "Maintenance, improvements & support",
    description:
      "Keep your website or software up to date, monitored and improving after the initial launch.",
    scope: "Updates · Backups · Performance · Security checks · Ongoing improvements",
  },
];

const steps = [
  ["01", "Tell us what you need", "We learn about your business, users and the problem you want to solve."],
  ["02", "Agree on the scope", "We outline the features, pages, integrations, budget and delivery plan."],
  ["03", "Build, review and launch", "You see the work as it develops, then we test and hand over the finished project."],
];

export default function Services() {
  return (
    <main className="kf-services">
      <section className="kf-services-hero">
        <div className="wrap kf-services-hero-inner">
          <span className="kf-services-kicker"><i /> KNOTFRAME STUDIO <b>/</b> WHAT WE DO</span>
          <h1>Good ideas deserve<br /><em>good digital work.</em></h1>
          <p>
            We design websites and build software for businesses that want to work smarter.
            From your first website or Shopify store to a custom business system, here’s how we can help.
          </p>
          <div className="kf-services-hero-actions">
            <Link className="kf-services-primary" href="/contact">Talk about your project <ArrowUpRight size={16} /></Link>
            <Link className="kf-services-secondary" href="/pricing">See pricing</Link>
          </div>
          <div className="kf-services-hero-note">WEBSITE DESIGN <span>·</span> SHOPIFY STORES <span>·</span> CUSTOM SOFTWARE <span>·</span> BUSINESS AUTOMATION</div>
        </div>
      </section>

      <section className="wrap kf-services-list" aria-labelledby="kf-services-heading">
        <div className="kf-services-list-head">
          <div>
            <span className="kf-services-kicker">OUR SERVICES</span>
            <h2 id="kf-services-heading">What we <em>can do for you.</em></h2>
          </div>
          <p>
            Every business is different. Choose the service you need, or talk to us
            about combining a few into one solution.
          </p>
        </div>

        <div className="kf-services-grid">
          {services.map(({ number, group, icon: Icon, title, description, scope }) => (
            <Reveal key={number}>
              <article className="kf-service-item">
                <div className="kf-service-top">
                  <span className="kf-service-number">{number}</span>
                  <span className="kf-service-group">{group}</span>
                  <span className="kf-service-icon"><Icon size={19} strokeWidth={1.65} /></span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <div className="kf-service-scope"><b>Can include</b><span>{scope}</span></div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="kf-services-process">
        <div className="wrap">
          <div className="kf-process-heading">
            <span className="kf-services-kicker">SIMPLE FROM THE START</span>
            <h2>A clear process.<br /><em>Work that fits.</em></h2>
          </div>
          <div className="kf-process-steps">
            {steps.map(([number, title, description]) => (
              <article key={number}>
                <span>{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap kf-services-contact">
        <div>
          <span className="kf-services-kicker">HAVE SOMETHING IN MIND?</span>
          <h2>Let’s talk about<br /><em>what you need.</em></h2>
          <p>Not sure which service is right? Tell us a little about your business. We’ll help you work out a practical place to start.</p>
        </div>
        <div className="kf-services-contact-actions">
          <Link className="kf-services-primary" href="/contact">Start a conversation <ArrowUpRight size={16} /></Link>
          <a href="https://wa.me/919405685018" target="_blank" rel="noreferrer">Message us on WhatsApp ↗</a>
        </div>
      </section>
    </main>
  );
}
