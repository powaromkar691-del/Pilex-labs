import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/Closing";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { custom, groups, orderLink, productsIn } from "@/lib/products";

export const metadata: Metadata = {
  title: "Products: Business Software, Websites, Shopify Stores & Automation",
  description: "Every Knotframe product with its starting price: Operations Suite for stock, CRM and job cards, business websites, online stores, Shopify stores and workflow automation for businesses across India.",
  alternates: { canonical: "/products/" },
  openGraph: { title: "Products | Knotframe Studio", description: "Business software, websites, stores and automation, each with a starting price.", url: "/products/", type: "website" },
};

export default function Products() {
  return (
    <>
      <PageHero shape="braid" layout="band" title="Seven products. Pick the one you need.">
        <p>Each has a starting price, a list of what’s included and something you can try or look at first. We set it up around your business.</p>
        <nav className="jump" aria-label="Product groups">{groups.map((g) => <a key={g.id} href={"#" + g.id}>{g.name}</a>)}</nav>
      </PageHero>

      {groups.map((group) => {
        const items = productsIn(group.id);
        return (
          <section key={group.id} id={group.id} className="wrap range" aria-labelledby={group.id + "-title"}>
            <div className="section-head"><h2 id={group.id + "-title"}>{group.name}</h2><p>{group.text}</p></div>
            <div className="shelf">{items.map((item) => <ProductCard key={item.slug} item={item} wide={group.id === "automation"} />)}</div>
          </section>
        );
      })}

      <section className="sheet" aria-labelledby="custom-title">
        <div className="wrap split">
          <div><h2 id="custom-title">Need something that isn’t on the shelf?</h2><p className="lead">We also build to order. Tell us the problem and we’ll suggest a sensible first version.</p><Link className="button" href={orderLink("Something custom")}>Ask for something custom</Link></div>
          <dl className="custom">{custom.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        </div>
      </section>

      <Closing title="Not sure which one fits?" text="Tell us what is slowing you down and we’ll point you to the right product, or tell you if you don’t need one." action="Ask us" />
    </>
  );
}
