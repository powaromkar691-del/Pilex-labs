import Link from "next/link";
import { FooterWordmark } from "@/components/FooterWordmark";
import { products } from "@/lib/products";
import { GITHUB, LINKEDIN, PHONE, WHATSAPP } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-top">
        <p className="footer-about">Websites, business software and automation, made and sold by an independent studio in Kolhapur, Maharashtra. We work across India in English, Hindi and Marathi.</p>
        <nav aria-label="Products">
          {products.map((p) => <Link key={p.slug} href={"/products/" + p.slug}>{p.name}</Link>)}
        </nav>
        <nav aria-label="More">
          <Link href="/solutions">By type of business</Link><Link href="/templates">Website designs</Link><Link href="/work">Demos</Link><Link href="/pricing">Pricing</Link><Link href="/about">The studio</Link><Link href="/contact">Place an order</Link>
          <a href={WHATSAPP} target="_blank" rel="noreferrer">WhatsApp {PHONE}</a><a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a><a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        </nav>
      </div>
      <div className="wrap"><FooterWordmark /></div>
      <div className="wrap footer-end"><span>© {new Date().getFullYear()} Knotframe Studio</span><span>Kolhapur, India</span></div>
    </footer>
  );
}
