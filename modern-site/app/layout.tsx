import type {Metadata} from "next";
import "./globals.css";
import "./brand-refresh.css";
import "./design-system.css";
import {SiteHeader} from "@/components/SiteHeader";
import {SiteFooter} from "@/components/SiteFooter";
import {ScrollEffects} from "@/components/ScrollEffects";

const studioSchema={
 "@context":"https://schema.org",
 "@type":"ProfessionalService",
 "@id":"https://knotframe-studio.onrender.com/#studio",
 name:"Knotframe Studio",
 url:"https://knotframe-studio.onrender.com/",
 description:"An independent design and engineering studio creating thoughtful websites, custom business software and connected workflows.",
 telephone:"+919405685018",
 address:{"@type":"PostalAddress",addressLocality:"Kolhapur",addressRegion:"Maharashtra",addressCountry:"IN"},
 areaServed:[{"@type":"Country","name":"India"},{"@type":"AdministrativeArea","name":"International / remote projects"}],
 sameAs:["https://linkedin.com/in/omkarpowar1","https://github.com/powaromkar691-del"],
 knowsAbout:["Website design and development","E-commerce","Custom CRM","Inventory management","Service management software","Workflow automation","AI enablement"]
};

export const metadata:Metadata={
 metadataBase:new URL("https://knotframe-studio.onrender.com"),
 title:{default:"Knotframe Studio — Thoughtful digital experiences & useful software",template:"%s | Knotframe Studio"},
 description:"Knotframe Studio designs high-quality websites, custom business software and connected workflows for businesses in India and beyond.",
 openGraph:{title:"Knotframe Studio",description:"Websites that earn trust. Business software that makes everyday work clearer.",type:"website",siteName:"Knotframe Studio"},
 twitter:{card:"summary_large_image",title:"Knotframe Studio",description:"Thoughtful digital experiences. Useful business systems."},
 robots:{index:true,follow:true}
};

export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en" data-theme="dark" suppressHydrationWarning>
  <head><script dangerouslySetInnerHTML={{__html:`try{var t=localStorage.getItem("knotframe-theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}`}}/></head>
  <body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(studioSchema)}}/><SiteHeader/><main>{children}</main><SiteFooter/><ScrollEffects/></body>
 </html>;
}