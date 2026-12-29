import type {Metadata} from "next";
import {TemplateGallery} from "@/components/TemplateGallery";
import {Reveal} from "@/components/Reveal";

export const metadata:Metadata={
  title:"Custom Website Design Concepts for Businesses",
  description:"Explore original responsive website design concepts for restaurants, garages, retail, salons and B2B businesses. More templates and visual studies are on the way.",
  alternates:{canonical:"/templates/"},
  openGraph:{
    title:"Website Design Concepts | Knotframe Studio",
    description:"Explore original website directions for different kinds of businesses, with more visual studies in development.",
    url:"/templates/",
    type:"website"
  }
};

export default function Templates(){
 return <>
  <section className="page-hero wrap templates-hero">
   <span className="eyebrow">THE COLLECTION / 001—005</span>
   <h1>Start with a direction.<br/><em>Finish with your own.</em></h1>
   <p>Explore original website concepts designed for different kinds of businesses. Each one is a starting point—not a locked theme. We adapt the structure, content, identity and functionality to your requirements.</p>
   <div className="template-hero-note"><span>05 DESIGN DIRECTIONS</span><span>RESPONSIVE-FIRST THINKING</span><span>BUILT TO BE CUSTOMISED</span></div>
  </section>
  <section className="section wrap template-library">
   <div className="section-heading-row">
    <div><span className="section-kicker">01 / BROWSE THE COLLECTION</span><h2 className="display-heading">Different businesses.<br/><em>Different visual languages.</em></h2></div>
    <p>Choose a category, open a preview and inspect the page structure. We can adapt a direction or create a completely new one.</p>
   </div>
   <TemplateGallery/>
  </section>
  <section className="kf-template-coming">
   <div className="wrap">
    <Reveal>
     <div className="kf-template-coming-inner">
      <div className="kf-template-coming-copy">
       <span className="kf-template-coming-kicker"><i/> THE COLLECTION IS GROWING / 006+</span>
       <h2>More templates.<br/><em>More visual worlds.</em></h2>
       <p>New layouts, industry-specific directions and fresh visual studies are being prepared. We’ll add each one when its responsive preview is ready to explore—not as an unfinished thumbnail.</p>
       <span className="kf-template-coming-foot">NEXT RELEASES / IN PROGRESS</span>
      </div>
      <div className="kf-template-coming-art" aria-hidden="true">
       <div className="kf-template-art-sheet kf-template-art-sheet--back"><span>006</span><i/><b>FORM / FUNCTION</b></div>
       <div className="kf-template-art-sheet kf-template-art-sheet--front"><span>007</span><div className="kf-template-art-orbit"><i/><i/><i/></div><b>NEW DIRECTIONS</b></div>
       <span className="kf-template-art-caption">A FEW MORE IDEAS<br/>ARE TAKING SHAPE</span>
      </div>
     </div>
    </Reveal>
   </div>
  </section>
  <section className="template-process-band">
   <div className="wrap">
    <span className="section-kicker">02 / FROM TEMPLATE TO YOUR WEBSITE</span>
    <div className="template-process-grid">
     <div><b>01</b><h3>Choose a direction</h3><p>Pick the layout and visual language that feels right for your business.</p></div>
     <div><b>02</b><h3>Make it yours</h3><p>Replace the sample brand, content, imagery and sections with your real identity.</p></div>
     <div><b>03</b><h3>Connect the function</h3><p>Add forms, booking, catalogue, payments or custom workflows where needed.</p></div>
    </div>
   </div>
  </section>
  <section className="section wrap">
   <div className="template-final-cta">
    <span className="section-kicker">NOT SEEING YOUR INDUSTRY?</span>
    <h2 className="display-heading">Your business doesn't need to fit a template. <em>We can design around it.</em></h2>
    <a className="button button-primary" href="/contact">Discuss a custom website ↗</a>
   </div>
  </section>
 </>
}
