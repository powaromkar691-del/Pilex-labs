import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/Closing";
import { DemoLab } from "@/components/DemoLab";
import { LiveConcept } from "@/components/LiveConcept";
import { PageHero } from "@/components/PageHero";
import { ShinyText } from "@/components/ShinyText";
import { product } from "@/lib/products";

export const metadata: Metadata = {
  title:"Selected Website Concepts & Software Previews",
  description:"Explore motion-led website concepts, interactive business software studies and upcoming CRM, inventory and operations demos from Knotframe Studio.",
  alternates:{canonical:"/work/"},
  openGraph:{
    title:"Website Concepts & Software Previews | Knotframe Studio",
    description:"Two live animated concept websites, interactive software studies and more demos in development.",
    url:"/work/",
    type:"website"
  }
};

const concepts = [
  { name: "Orris", kind: "Natural perfumery", text: "A restrained fragrance identity with botanical storytelling, product-led editorial sections and a slow, tactile visual rhythm.", url: "https://shiny-gnome-ad79ca.netlify.app/", tone: "orris" },
  { name: "Ninth Meridian", kind: "Desert observatory stay", text: "A cinematic destination concept built around the desert landscape, night-sky experiences and immersive long-form storytelling.", url: "https://funny-druid-60d877.netlify.app/", tone: "meridian" },
] as const;

const upcoming = [
  { cord: "madder", name: "Customer and CRM workspace", text: "Lead capture, customer histories, follow-ups and a clear view of the next action." },
  { cord: "marigold", name: "Inventory and order control", text: "Stock movement, purchase records, order status and low-stock visibility in one place." },
  { cord: "peacock", name: "Service and team operations", text: "Job assignment, work status, staff access and a reliable hand-off from request to completion." },
];

export default function Work() {
  return (
    <>
      <PageHero shape="weave" title="Try before you order.">
        <p>Our ERP software as a working demo, and two complete websites you can open and explore. They are our own demos, not client projects.</p>
        <div className="actions"><a className="button" href="#demo">Try the software</a><a className="link" href="#concepts">See the websites</a></div>
      </PageHero>

      <section className="section" id="demo" aria-labelledby="demo-title">
        <div className="wrap section-head"><h2 id="demo-title">The ERP, working.</h2><p>Everything here is editable and saved only in your browser. No real orders, messages or business records are changed.</p></div>
        <div className="wrap demo-wrap"><DemoLab /><div className="actions"><Link className="button" href="/products/operations-suite">See the ERP software</Link><p>From {product("operations-suite").price}</p></div></div>
      </section>

      <section className="section wrap" id="concepts" aria-labelledby="concepts-title">
        <div className="section-head"><h2 id="concepts-title">Two live websites, two atmospheres.</h2><p>These are original concepts built to show visual direction and motion. Their products, rates and enquiry forms are illustrative.</p></div>
        <div className="concepts">{concepts.map((c) => <LiveConcept key={c.name} {...c} />)}</div>
      </section>

      <section className="section wrap" aria-labelledby="next-title">
        <div className="section-head"><h2 id="next-title">More demos on the way.</h2><p>We’re building a set of focused software demos. Each one will appear here once it has its own deployment, sample workspace and walkthrough.</p></div>
        <ul className="upcoming">{upcoming.map((u) => <li key={u.name} data-cord={u.cord}><h3>{u.name}</h3><p>{u.text}</p><ShinyText text="In development" className="upcoming-status" color="var(--ink-2)" shineColor="var(--ink)" speed={2.6} delay={1.2} /></li>)}</ul>
      </section>

      <Closing title="Ready to order?" text="Pick a product and send us the order, or show us how your business works today and we’ll suggest one." />
    </>
  );
}
