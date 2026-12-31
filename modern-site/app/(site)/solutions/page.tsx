import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/Closing";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { industries } from "@/lib/industries";
import { product } from "@/lib/products";

export const metadata: Metadata = {
  title:"Business Software Solutions for Retail, Garages & Services",
  description:"Explore custom inventory, CRM, job-card, booking and operations software directions for retailers, garages, salons, restaurants, distributors and professional service teams.",
  alternates:{canonical:"/solutions/"},
  openGraph:{
    title:"Business Software Solutions | Knotframe Studio",
    description:"Practical digital systems shaped around the way different businesses operate.",
    url:"/solutions/",
    type:"website"
  }
};

export default function Solutions() {
  return (
    <>
      <PageHero shape="gather" layout="band" title="Find the right product for your business.">
        <p>Here is where each kind of business usually starts, and what we can include. We map your process first and set the product up to match it.</p>
      </PageHero>
      <div className="wrap solutions">
        {industries.map((item) => (
          <section key={item.id} id={item.id} className="solution" data-cord={item.cord}>
            <div className="solution-photo"><Photo name={item.photo} sizes="(min-width: 900px) 38vw, 94vw" /></div>
            <div className="solution-need"><h2>{item.name}</h2><p>{item.need}</p></div>
            <div><h3>Can include</h3><ul>{item.modules.map((m) => <li key={m}>{m}</li>)}</ul></div>
            <div className="solution-start"><h3>Start with</h3>{item.start.map((slug) => { const p = product(slug); return <Link key={slug} href={"/products/" + slug} data-cord={p.cord}><b>{p.name}</b><span>From {p.price}</span></Link>; })}</div>
          </section>
        ))}
      </div>
      <section className="sheet"><div className="wrap split"><h2>One source of truth, fewer gaps between people.</h2><p className="lead">The right system should make customer, stock, job and follow-up information easier to find. We define roles, data ownership and permissions before implementation.</p></div></section>
      <Closing title="Have a different business?" text="Describe how the work happens today. We’ll tell you what a useful first version could look like." action="Describe your workflow" photo="barbershop" />
    </>
  );
}
