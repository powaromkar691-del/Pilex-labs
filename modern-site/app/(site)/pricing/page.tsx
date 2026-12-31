import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/Closing";
import { Faq } from "@/components/Faq";
import { Estimator } from "@/components/Estimator";
import { PageHero } from "@/components/PageHero";
import { addOns } from "@/lib/pricing";
import { groups, productsIn } from "@/lib/products";

export const metadata: Metadata = {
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

const running = [
  ["Domain", "Registrar bills you, usually yearly", "Your domain is your web address. We can help register or connect it, but the account and renewal reminders should stay with your business."],
  ["Hosting and infrastructure", "Provider bills you", "A simple static site may fit a low-cost or free tier. Databases, server workloads, storage, traffic and uptime requirements can need a paid plan. We choose the provider and plan for the actual project."],
  ["SEO and visibility", "Optional monthly work", "Technical and on-page foundations help search engines understand the site. Ongoing SEO can involve keyword research, local search work, content, measurement and iteration. It is quoted to match the market and workload."],
  ["Care and support", "Optional", "Updates, backups, uptime checks, security reviews, content edits and feature changes are ongoing work. Add a care plan, or let your team manage the accounts and request changes when needed."],
];

export default function Pricing() {
  return (
    <>
      <PageHero shape="coil" title="Every price, on one page.">
        <p>One-time prices with a written scope. Domain, hosting and ongoing SEO are optional.</p>
        <div className="actions"><a className="button" href="#estimate">Work out your price</a><a className="link" href="#faq">Common questions</a></div>
      </PageHero>

      <section className="section wrap price-groups" aria-label="Price list">
        {groups.map((group) => (
          <div key={group.id} id={group.id} className="price-group">
            <h2>{group.name}</h2>
            <ul>{productsIn(group.id).flatMap((p) => p.sizes ? p.sizes.map((s) => ({ key: s.name, name: s.name, line: s.detail, price: s.price, p })) : [{ key: p.slug, name: p.name, line: p.line, price: p.upTo ? `${p.price} – ${p.upTo}` : p.price + "+", p }]).map((row) => (
              <li key={row.key}><Link href={"/products/" + row.p.slug + (row.p.sizes ? "#sizes" : "")} data-cord={row.p.cord}><span><b>{row.name}</b><small>{row.line}</small></span><strong>{row.price}</strong></Link></li>
            ))}</ul>
          </div>
        ))}
      </section>

      <section className="sheet" id="estimate" aria-labelledby="estimate-title"><div className="wrap"><Estimator /></div></section>

      <section className="section wrap" id="extras" aria-labelledby="extras-title">
        <div className="section-head"><h2 id="extras-title">Add only what helps the project.</h2><p>Choose these at launch or later. Already own a domain and hosting? We build, deploy to your account where compatible and hand over access, with nothing added to the price.</p></div>
        <table className="extras">
          <thead className="sr-only"><tr><th scope="col">Service</th><th scope="col">What it covers</th><th scope="col">Indicative price</th></tr></thead>
          <tbody>{addOns.map(([name, price, detail]) => <tr key={name}><th scope="row">{name}</th><td>{detail}</td><td>{price}</td></tr>)}</tbody>
        </table>
        <p className="fine">All figures are indicative starting prices in INR, not fixed quotations. Taxes, if applicable, and paid third-party services are additional. Final pricing depends on content, page count, integrations and approved scope.</p>
      </section>

      <section className="section wrap" aria-labelledby="running-title">
        <div className="section-head"><h2 id="running-title">What keeps running, and who pays for it.</h2><p>Third-party subscriptions and usage charges are billed by their providers, not hidden inside the development fee. We identify them before you approve the project.</p></div>
        <dl className="running">{running.map(([name, who, text]) => <div key={name}><dt>{name}<span>{who}</span></dt><dd>{text}</dd></div>)}</dl>
      </section>

      <section className="section wrap faq" id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Before you order.</h2>
        <Faq />
      </section>

      <Closing title="Want an exact figure?" text="Tell us which product and a little about your business. We’ll come back with a written scope and a final price." />
    </>
  );
}
