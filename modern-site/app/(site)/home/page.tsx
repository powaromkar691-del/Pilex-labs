import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/Closing";
import { Faq } from "@/components/Faq";
import { HomeStory } from "@/components/HomeStory";
import { IndustryPicker } from "@/components/IndustryPicker";
import { DesignStack } from "@/components/DesignStack";
import { PhotoWall } from "@/components/PhotoWall";
import { ProcessCord } from "@/components/ProcessCord";
import { ProductCard } from "@/components/ProductCard";
import { product, products } from "@/lib/products";

const webFrom = product("landing-page").price;
const websites = products.filter((p) => p.group === "websites");
const rest = products.filter((p) => p.group !== "websites");

export const metadata: Metadata = {
  title: `Websites from ${webFrom}, Business Cards, Automation & ERP`,
  description: `Websites from ${webFrom}, business card design from ${product("business-card").price}, automation from ${product("automation").price} and ERP software from ${product("operations-suite").price}. Order on WhatsApp. Kolhapur, serving all of India.`,
  alternates: { canonical: "/home/" },
  openGraph: { title: "Websites, Software & Automation You Can Order | Knotframe Studio", description: "Eight products for growing businesses, each with a starting price.", url: "/home/", type: "website" },
  twitter: { card: "summary", title: "Websites, Software & Automation | Knotframe Studio", description: "Eight products for growing businesses, each with a starting price." },
};

export default function Home() {
  return (
    <>
      <HomeStory>
        <section className="sheet shop" id="products" aria-labelledby="shop-title">
          <div className="wrap">
            <div className="section-head"><h2 id="shop-title">Websites from {webFrom}.</h2><p>Four kinds, each with a one-time starting price. Hosting, domains and other companies’ charges are separate, and we list them before you order.</p></div>
            <div className="shelf">{websites.map((item) => <ProductCard key={item.slug} item={item} />)}</div>
            <div className="section-head shop-more"><h2>And what keeps the business running.</h2><p>Business cards, automation and ERP. Order one on its own or add it to your website.</p></div>
            <div className="shelf">{rest.map((item) => <ProductCard key={item.slug} item={item} />)}</div>
          </div>
        </section>
      </HomeStory>

      <section className="templates-home" aria-labelledby="templates-title">
        <DesignStack />
      </section>

      <PhotoWall />

      <section className="section" aria-labelledby="industries-title">
        <IndustryPicker />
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
