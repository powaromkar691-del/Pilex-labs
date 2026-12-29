import type {Metadata} from "next";
import {ContactWizard} from "@/components/ContactWizard";
import {ArrowUpRight,MessageCircle,Linkedin} from "lucide-react";

export const metadata:Metadata={
  title:"Contact Knotframe Studio | Website, Software & Automation",
  description:"Discuss a website, custom business software, CRM, inventory system or workflow automation project with Knotframe Studio. Start an enquiry on WhatsApp.",
  alternates:{canonical:"/contact/"},
  openGraph:{
    title:"Contact Knotframe Studio",
    description:"Tell us what you want to build or improve. Start a project conversation with Knotframe Studio.",
    url:"/contact/",
    type:"website"
  },
  twitter:{
    card:"summary",
    title:"Contact Knotframe Studio",
    description:"Start a conversation about your website, software or automation project."
  }
};

export default function Contact(){
  return <>
    <section className="page-hero wrap">
      <span className="eyebrow">CONTACT / START A CONVERSATION</span>
      <h1>Tell us what needs to <em>work better.</em></h1>
      <p>Share what you want to launch or what is slowing your business down. The short enquiry flow prepares your details in WhatsApp so you can review and send them directly.</p>
    </section>
    <section className="contact-layout wrap">
      <aside className="contact-details contact-connect">
        <a href="https://wa.me/919405685018" target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp <b>+91 94056 85018</b><ArrowUpRight size={14}/></a>
        <a href="https://linkedin.com/in/omkarpowar1" target="_blank" rel="noreferrer"><Linkedin size={17}/> Connect on LinkedIn <ArrowUpRight size={14}/></a>
        <span className="eyebrow">KOLHAPUR, MAHARASHTRA · WORKING ACROSS INDIA</span>
        <p>Prefer a direct message? Open WhatsApp and send a short description. You can also use the guided enquiry on this page to prepare a more detailed message.</p>
      </aside>
      <ContactWizard/>
    </section>
  </>;
}
