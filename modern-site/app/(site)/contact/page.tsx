import type { Metadata } from "next";
import { ContactWizard } from "@/components/ContactWizard";
import { PageHero } from "@/components/PageHero";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { LINKEDIN, PHONE, WHATSAPP } from "@/lib/site";

export const metadata: Metadata = {
  title:"Order a Website, Software or Automation",
  description:"Discuss a website, custom business software, CRM, inventory system or workflow automation project with Knotframe Studio. Place your order on WhatsApp.",
  alternates:{canonical:"/contact/"},
  openGraph:{
    title:"Contact Knotframe Studio",
    description:"Tell us what you want to build or improve. Place your order with Knotframe Studio.",
    url:"/contact/",
    type:"website"
  },
  twitter:{
    card:"summary",
    title:"Contact Knotframe Studio",
    description:"Start a conversation about your website, software or automation project."
  }
};

export default function Contact() {
  return (
    <>
      <PageHero shape="reef" title="Place your order.">
        <p>Answer three short questions and we’ll turn them into a WhatsApp message for you to check and send. Nothing is charged here: we confirm the scope and final price first.</p>
        <div className="actions"><a className="button" href={WHATSAPP} target="_blank" rel="noreferrer"><WhatsAppIcon /> {PHONE}</a><a className="link" href={LINKEDIN} target="_blank" rel="noreferrer">Connect on LinkedIn</a></div>
      </PageHero>
      <div className="wrap contact-form"><ContactWizard /></div>
    </>
  );
}
