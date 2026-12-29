import type {Metadata} from "next";
import Link from "next/link";
import {ArrowUpRight} from "lucide-react";
import {DemoLab} from "@/components/DemoLab";

export const metadata:Metadata={
  title:"Business Software & Automation Previews",
  description:"Explore interactive previews of CRM, inventory management, service operations and workflow automation concepts designed by Knotframe Studio.",
  alternates:{canonical:"/work/"},
  openGraph:{
    title:"Business Software & Automation Previews | Knotframe Studio",
    description:"Try sample CRM, inventory and service workflows in the Knotframe workbench.",
    url:"/work/",
    type:"website"
  }
};

export default function Work(){
 return <div className="kf-work-page">
  <section className="kf-work-intro wrap">
   <div className="kf-work-intro-copy">
    <span className="kf-work-eyebrow"><i/> A LOOK INSIDE KNOTFRAME</span>
    <h1>Good software should feel<br/><em>natural to work in.</em></h1>
    <p>These are small working studies of the systems we make for real businesses. Add a record, move a job along, check what is running low. The details are made up; the way the software behaves is the point.</p>
    <div className="kf-work-legend"><span>Try the workflows</span><i/><span>Make a few changes</span><i/><span>Pick up where you left off</span></div>
   </div>
   <div className="kf-work-side-note" aria-hidden="true">
    <span>INDEPENDENT DESIGN & ENGINEERING</span>
    <b>Useful by<br/>design.</b>
    <small>WEB / SYSTEMS / AUTOMATION</small>
   </div>
  </section>

  <section className="kf-workbench-section wrap">
   <div className="kf-workbench-heading">
    <div><span className="kf-work-eyebrow"><i/> THE WORKBENCH</span><h2>Have a look around.</h2></div>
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
