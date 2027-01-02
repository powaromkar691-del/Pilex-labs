import type { Metadata } from "next";
import Link from "next/link";
import { BeamLink } from "@/components/Beam";
import { BeforeAfter } from "@/components/BeforeAfter";
import { DemoLab } from "@/components/DemoLab";
import { DesignPicker } from "@/components/DesignPicker";
import { Faq } from "@/components/Faq";
import { FlowDemo } from "@/components/FlowDemo";
import { LiveCard } from "@/components/LiveCard";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { ProductShot } from "@/components/ProductShot";
import { SystemsDeck } from "@/components/SystemsDeck";
import { industries } from "@/lib/industries";
import type { PhotoName } from "@/lib/photos";
import { addOns } from "@/lib/pricing";
import { orderLink, product, products } from "@/lib/products";
import type { Template } from "@/lib/templates";

/** A wide photo of the work each product helps with. */
const scenes: Record<string, PhotoName> = { "operations-suite": "pallet-racks", "one-module-tool": "wheel", "landing-page": "page-sketch", "business-website": "page-tablet", "online-store": "shopping-bags", "shopify-store": "yellow-chair", automation: "front-desk", "business-card": "client-meeting" };

/** The design each website product is compared in. */
const compared: Record<string, Template["id"]> = { "landing-page": "plinth", "business-website": "ironroot", "online-store": "stillwater" };

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = product((await params).slug);
  const url = `/products/${item.slug}/`;
  const title = `${item.name} from ${item.price}`;
  return { title, description: `${item.summary} From ${item.price}, one time.`, alternates: { canonical: url }, openGraph: { title: `${title} | Knotframe Studio`, description: item.line, url, type: "website" } };
}

export default async function ProductPage({ params }: Props) {
  const item = product((await params).slug);
  const site = item.group === "websites";
  const others = [...products.filter((p) => p.group === item.group && p !== item), ...products.filter((p) => p.group !== item.group)].slice(0, 3);
  const suits = industries.filter((i) => i.start.includes(item.slug));

  return (
    <div data-cord={item.cord}>
      <section className={"wrap buy" + (item.slug === "operations-suite" ? " buy-suite" : "")}>
        <div className="buy-copy">
          <p className="crumb"><Link href="/products">Products</Link></p>
          <h1>{item.name}</h1>
          <p className="buy-summary">{item.summary}</p>
          <p className="buy-price"><small>From</small> {item.price}{item.upTo && <small> to {item.upTo}</small>}</p>
          <p className="buy-note">One-time price. We confirm the scope and final price with you before work starts.</p>
          <div className="actions">
            <BeamLink href={orderLink(item.name)}>Order now</BeamLink>
            {item.design && <a className="link" href="#designs">Choose a design</a>}
            {item.group === "software" && <a className="link" href="#try">Try it live</a>}
            {item.slug === "automation" && <a className="link" href="#sizes">See the sizes</a>}
          </div>
        </div>
        <div className="buy-shot">{item.slug === "business-card" ? <LiveCard productName={item.name} /> : <div className="roped">{item.slug === "operations-suite" ? <SystemsDeck /> : item.slug === "automation" ? <FlowDemo /> : <div aria-hidden="true"><ProductShot item={item} /></div>}</div>}</div>
      </section>

      {compared[item.slug] && (
        <section className="section wrap" aria-labelledby="compare-title">
          <div className="section-head"><h2 id="compare-title">Same words, different first impression.</h2><p>Drag the handle. Both sides say the same things about the same business. It is an example we made, not a client’s website.</p></div>
          <BeforeAfter design={compared[item.slug]} />
        </section>
      )}

      {item.design && (
        <section className="section wrap" id="designs" aria-labelledby="designs-title">
          <div className="section-head"><h2 id="designs-title">Start from a finished design.</h2><p>Each is a full page you can open and use. Pick the closest one and we’ll make it yours.</p></div>
          <DesignPicker productName={item.name} first={item.design} />
        </section>
      )}

      {item.group === "software" && (
        <section className="section" id="try" aria-labelledby="try-title">
          <div className="wrap section-head"><h2 id="try-title">{item.slug === "operations-suite" ? "Use it before you order it." : "Try a module."}</h2><p>{item.slug === "operations-suite" ? "This is a working demo. Add stock, move a customer along, open a job card." : "Any one of these modules can be your tool. Open one and add a record."} Everything is saved only in your browser and the records are made up.</p></div>
          <div className="wrap demo-wrap"><DemoLab /></div>
        </section>
      )}

      <div className="photo-band"><Photo name={scenes[item.slug]} sizes="100vw" alt="" /></div>

      <section className="sheet" data-cord={item.cord} aria-labelledby="box-title">
        <div className="wrap split">
          <div><h2 id="box-title">What you get.</h2><p className="lead">{item.fit}.</p>{suits.length > 0 && <p className="suits">Popular starting point for {suits.map((s, i) => <span key={s.id}>{i > 0 && (i === suits.length - 1 ? " and " : ", ")}<Link href={"/solutions#" + s.id}>{s.name.toLowerCase()}</Link></span>)}.</p>}</div>
          <div><ul className="ticks">{item.includes.map((line) => <li key={line}>{line}</li>)}</ul><p className="separate"><b>Not included</b> {item.separate}</p></div>
        </div>
      </section>

      {item.sizes && (
        <section className="section wrap" id="sizes" aria-labelledby="sizes-title">
          <div className="section-head"><h2 id="sizes-title">Start at the size you need.</h2><p>{item.slug === "automation" ? "Automation is priced by the number of steps, connected tools, decision branches and reliability requirements." : "The price grows with the number of workflows, roles, integrations and rules. We keep the first phase lean and expand in milestones."}</p></div>
          <div className="bands">{item.sizes.map((b) => <article key={b.name}><h3>{b.name}</h3><div><p>{b.detail}</p>{b.example && <p>{b.example}</p>}<p className="band-outcome">{b.outcome}</p></div><strong>{b.price}</strong></article>)}</div>
        </section>
      )}

      {site && (
        <section className="section wrap" aria-labelledby="extras-title">
          <div className="section-head"><h2 id="extras-title">Add to it, now or later.</h2><p>Already own a domain and hosting? We deploy to your account where compatible, with nothing added to the price.</p></div>
          <table className="extras"><thead className="sr-only"><tr><th scope="col">Extra</th><th scope="col">What it covers</th><th scope="col">Price</th></tr></thead><tbody>{addOns.map(([name, price, detail]) => <tr key={name}><th scope="row">{name}</th><td>{detail}</td><td>{price}</td></tr>)}</tbody></table>
        </section>
      )}

      <section className="section wrap faq" aria-labelledby="faq-title"><h2 id="faq-title">Before you order.</h2><Faq only={item.faq} /></section>

      <section className="section wrap" aria-labelledby="others-title">
        <div className="section-head"><h2 id="others-title">More products.</h2><p><Link className="link" href="/products">See all products</Link></p></div>
        <div className="shelf">{others.map((o) => <ProductCard key={o.slug} item={o} />)}</div>
      </section>

      <div className="order-bar"><p><b>{item.name}</b>From {item.price}</p><Link className="button" href={orderLink(item.name)}>Order</Link></div>
    </div>
  );
}
