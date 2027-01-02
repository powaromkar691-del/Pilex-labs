import type { Metadata } from "next";
import { Closing } from "@/components/Closing";
import { PageHero } from "@/components/PageHero";
import { TemplateGallery } from "@/components/TemplateGallery";

export const metadata: Metadata = {
  title:"Custom Website Design Concepts for Businesses",
  description:"Open full example websites for a hotel, jeweller, architect, gym, bakery and pharmacy, and see designs for restaurants, garages, shops, salons and wholesalers.",
  alternates:{canonical:"/templates/"},
  openGraph:{
    title:"Website Design Concepts | Knotframe Studio",
    description:"Open full example websites for different kinds of business, then order the one you like.",
    url:"/templates/",
    type:"website"
  }
};

const steps = [
  ["Choose a direction", "Pick the layout and visual language that feels right for your business."],
  ["Make it yours", "Replace the sample brand, content, imagery and sections with your real identity."],
  ["Connect the function", "Add forms, booking, catalogue, payments or custom workflows where needed."],
];

export default function Templates() {
  return (
    <>
      <PageHero shape="loops" layout="band" title="Choose a design. We’ll make it yours.">
        <p>Designs for different kinds of business. Open the full pages and use them like a visitor would. Order any of them as a landing page, a business website or an online store, with your name, content and colours.</p>
      </PageHero>
      <section className="wrap library" aria-label="Website concepts"><TemplateGallery /></section>
      <section className="sheet" aria-labelledby="template-steps">
        <div className="wrap">
          <h2 id="template-steps">From this design to your website.</h2>
          <ol className="steps">{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </div>
      </section>
      <Closing title="None of these quite right?" text="We can design around your business from the start." action="Order a custom design" photo="colour-swatches" />
    </>
  );
}
