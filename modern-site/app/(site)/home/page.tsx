import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/Closing";
import { Faq } from "@/components/Faq";
import { HomeStory } from "@/components/HomeStory";
import { IndustryPicker } from "@/components/IndustryPicker";
import { MiniSite } from "@/components/MiniSite";
import { ProcessCord } from "@/components/ProcessCord";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/products";
import { templates } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Business Websites, Operations Software & Automation",
  description: "Websites from ₹1,999, stock, CRM and job-card software from ₹10,000 and workflow automation from ₹3,000. See each Knotframe product working, then order it on WhatsApp. Kolhapur, serving all of India.",
  alternates: { canonical: "/home/" },
  openGraph: { title: "Websites, Software & Automation You Can Order | Knotframe Studio", description: "Seven products for growing businesses, each with a starting price and something to try first.", url: "/home/", type: "website" },
  twitter: { card: "summary", title: "Websites, Software & Automation | Knotframe Studio", description: "Seven products for growing businesses, each with a starting price." },
};

export default function Home() {
  return (
    <>
      <HomeStory>
        <section className="sheet shop" id="products" aria-labelledby="shop-title">
          <div className="wrap">
            <div className="section-head"><h2 id="shop-title">What we sell.</h2><p>Seven products, each with a one-time starting price. Hosting, domains and other companies’ charges are separate, and we list them before you order.</p></div>
            <div className="shelf">{products.map((item, i) => <ProductCard key={item.slug} item={item} wide={i === 0 || i === products.length - 1} />)}</div>
          </div>
        </section>
      </HomeStory>

      <section className="section templates-home" aria-labelledby="templates-title">
        <div className="wrap section-head"><h2 id="templates-title">Every website starts from a design.</h2><p>Five to choose from, each drawn for a different kind of business. Pick one and we’ll make it yours.</p></div>
        <div className="template-strip" tabIndex={0} role="region" aria-label="Website designs, scrolls sideways">
          {templates.map((item) => <Link key={item.id} href={"/templates#" + item.id} className="template-tile"><MiniSite item={item} /><span><b>{item.name}</b> {item.kind}</span></Link>)}
        </div>
      </section>

      <section className="section" aria-labelledby="industries-title">
        <div className="wrap industries-home">
          <div className="industries-copy"><h2 id="industries-title">Which one is for you?</h2><p>Find your kind of business and we’ll show you where most would start.</p></div>
          <IndustryPicker />
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className="wrap section-head"><h2 id="process-title">From order to handover.</h2><p>You know what is being built and what it costs before any work begins.</p></div>
        <div className="wrap"><ProcessCord /></div>
      </section>

      <section className="section wrap faq" aria-labelledby="faq-title">
        <div><h2 id="faq-title">Before you order.</h2><Link className="link" href="/pricing#faq">All questions</Link></div>
        <Faq only={["Can I buy the website without domain, hosting or ongoing SEO?", "How is custom software priced?", "Who owns the domain, code, data and accounts?", "How do payments and timelines work?", "What happens after launch?"]} />
      </section>

      <Closing title="Ready when you are." text="Choose a product, answer three short questions and send us the order on WhatsApp. We’ll reply with the scope and final price." action="Place an order" />
    </>
  );
}
