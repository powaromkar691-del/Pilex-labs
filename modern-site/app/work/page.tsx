import type {Metadata} from "next";
import Link from "next/link";
import {ArrowUpRight} from "lucide-react";
import {DemoLab} from "@/components/DemoLab";
import {Reveal} from "@/components/Reveal";

export const metadata:Metadata={
  title:"Selected Website Concepts & Software Previews",
  description:"Explore motion-led website concepts, interactive business software studies and upcoming CRM, inventory and operations demos from Knotframe Studio.",
  alternates:{canonical:"/work/"},
  openGraph:{
    title:"Website Concepts & Software Previews | Knotframe Studio",
    description:"Two live animated concept websites, interactive software studies and more demos in development.",
    url:"/work/",
    type:"website"
  }
};

const upcomingSoftware=[
  {
    number:"01",
    name:"Customer & CRM workspace",
    detail:"Lead capture, customer histories, follow-ups and a clear view of the next action.",
    focus:"CUSTOMER OPERATIONS"
  },
  {
    number:"02",
    name:"Inventory & order control",
    detail:"Stock movement, purchase records, order status and low-stock visibility in one place.",
    focus:"STOCK / COMMERCE"
  },
  {
    number:"03",
    name:"Service & team operations",
    detail:"Job assignment, work status, staff access and a reliable hand-off from request to completion.",
    focus:"SERVICE MANAGEMENT"
  }
];

export default function Work(){
 return <div className="kf-work-page">
  <section className="kf-work-intro wrap">
   <div className="kf-work-intro-copy">
    <span className="kf-work-eyebrow"><i/> A LOOK INSIDE KNOTFRAME</span>
    <h1>Good digital work should feel<br/><em>considered and alive.</em></h1>
    <p>A selection of motion-led website concepts and practical software studies. The website concepts are live to explore; the workbench below is a browser-based prototype using sample records—not a client account or production system.</p>
    <div className="kf-work-legend"><span>Live concept websites</span><i/><span>Interactive software study</span><i/><span>More demos in development</span></div>
   </div>
   <div className="kf-work-side-note" aria-hidden="true">
    <span>INDEPENDENT DESIGN & ENGINEERING</span>
    <b>Useful by<br/>design.</b>
    <small>WEB / SYSTEMS / AUTOMATION</small>
   </div>
  </section>

  <section className="kf-web-demos wrap" aria-labelledby="kf-web-demos-title">
   <div className="kf-web-demos-heading">
    <div><span className="kf-work-eyebrow"><i/> 01 / MOTION-LED WEB CONCEPTS</span><h2 id="kf-web-demos-title">Two live studies.<br/><em>Two different atmospheres.</em></h2></div>
    <p>Explore the full pages or interact with the previews. These are original concept demonstrations built to show visual direction, motion and presentation—not live businesses taking orders or reservations.</p>
   </div>
   <div className="kf-web-demos-grid">
    <Reveal>
     <article className="kf-web-demo">
      <div className="kf-web-demo-preview">
       <div className="kf-web-demo-bar"><span className="kf-web-demo-lights"><i/><i/><i/></span><span>ORRIS / NATURAL PERFUMERY</span><a href="https://shiny-gnome-ad79ca.netlify.app/" target="_blank" rel="noreferrer">OPEN LIVE ↗</a></div>
       <iframe title="Orris natural perfumery animated website concept" src="https://shiny-gnome-ad79ca.netlify.app/" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"/>
      </div>
      <div className="kf-web-demo-copy">
       <span>01 / EDITORIAL COMMERCE CONCEPT</span>
       <h3>Orris <em>—</em> Natural Perfumery</h3>
       <p>A restrained fragrance identity with botanical storytelling, product-led editorial sections and a slow, tactile visual rhythm.</p>
       <a href="https://shiny-gnome-ad79ca.netlify.app/" target="_blank" rel="noreferrer">Explore the full experience <ArrowUpRight size={15}/></a>
      </div>
     </article>
    </Reveal>
    <Reveal>
     <article className="kf-web-demo">
      <div className="kf-web-demo-preview">
       <div className="kf-web-demo-bar"><span className="kf-web-demo-lights"><i/><i/><i/></span><span>NINTH MERIDIAN / DESERT STAY</span><a href="https://funny-druid-60d877.netlify.app/" target="_blank" rel="noreferrer">OPEN LIVE ↗</a></div>
       <iframe title="Ninth Meridian desert observatory animated website concept" src="https://funny-druid-60d877.netlify.app/" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"/>
      </div>
      <div className="kf-web-demo-copy">
       <span>02 / HOSPITALITY & DESTINATION CONCEPT</span>
       <h3>Ninth Meridian <em>—</em> Beyond the ordinary</h3>
       <p>A cinematic destination concept built around the desert landscape, night-sky experiences and immersive long-form storytelling.</p>
       <a href="https://funny-druid-60d877.netlify.app/" target="_blank" rel="noreferrer">Explore the full experience <ArrowUpRight size={15}/></a>
      </div>
     </article>
    </Reveal>
   </div>
   <p className="kf-web-demos-note">Both pages are concept demonstrations. Their sample products, rates and enquiry flows are illustrative and are not connected to live fulfilment or reservations.</p>
  </section>

  <section className="kf-software-roadmap" aria-labelledby="kf-software-roadmap-title">
   <div className="wrap">
    <div className="kf-software-roadmap-heading">
     <div><span className="kf-work-eyebrow"><i/> 02 / SOFTWARE SHOWCASE</span><h2 id="kf-software-roadmap-title">Useful tools are<br/><em>taking shape.</em></h2></div>
     <div className="kf-software-roadmap-intro"><span className="kf-coming-soon"><i/> COMING SOON</span><p>We’re building a set of focused business software demos. Each will get its own proper deployment, sample workspace and clear walkthrough before it appears as a live demo here.</p></div>
    </div>
    <div className="kf-software-roadmap-list">
     {upcomingSoftware.map(item=><Reveal key={item.number}>
      <article className="kf-software-roadmap-item">
       <span className="kf-software-roadmap-number">{item.number}</span>
       <div><small>{item.focus}</small><h3>{item.name}</h3><p>{item.detail}</p></div>
       <span className="kf-roadmap-status">IN DEVELOPMENT</span>
      </article>
     </Reveal>)}
    </div>
    <div className="kf-software-roadmap-foot"><span>MORE SOFTWARE BUILDS & INTERACTIVE DEMOS ARE ON THE WAY</span><span>01—03 / FIRST SHOWCASE SET</span></div>
   </div>
  </section>

  <section className="kf-workbench-section wrap">
   <div className="kf-workbench-heading">
    <div><span className="kf-work-eyebrow"><i/> 03 / THE WORKBENCH</span><h2>Have a look around.</h2></div>
    <p>Everything below is editable in this browser. It is a prototype, not a live client account; no real orders, messages or business records are changed.</p>
   </div>
   <DemoLab/>
   <p className="kf-workbench-caption">A practical preview, with sample records. Your team’s real system would be built around its own process, data and access roles.</p>
  </section>

  <section className="kf-work-contact wrap">
   <div><span className="kf-work-eyebrow"><i/> HAVE A PROCESS IN MIND?</span><h2>Let’s make the work<br/><em>easier to get through.</em></h2></div>
   <div className="kf-work-contact-copy"><p>Show us the way your business works today. We’ll help map out a useful system—not add software for the sake of it.</p><Link className="button button-primary" href="/contact">Talk through an idea <ArrowUpRight size={15}/></Link></div>
  </section>
 </div>
}
