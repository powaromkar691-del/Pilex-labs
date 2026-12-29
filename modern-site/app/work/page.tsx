import type {Metadata} from "next";
import Link from "next/link";
import {ArrowUpRight, CheckCircle2} from "lucide-react";
import {DemoLab} from "@/components/DemoLab";

export const metadata:Metadata={title:"Interactive software demos",description:"Explore interactive business software prototypes for inventory, CRM, service operations and workflow automation. Fictional sample data, saved locally in your browser."};

export default function Work(){
 return <>
  <section className="page-hero wrap">
   <span className="eyebrow">KNOTFRAME / INTERACTIVE SOFTWARE</span>
   <h1>Not just a screen.<br/><em>Try the system.</em></h1>
   <p>Explore working previews of the business software we build. Add products, create customer leads, manage service jobs, draft purchase orders and test workflow rules. These prototypes run in your browser with fictional sample records—your changes stay on this device and never touch a live business.</p>
   <div className="demo-hero-proof"><span><CheckCircle2 size={14}/> CREATE & EDIT RECORDS</span><span><CheckCircle2 size={14}/> CHANGES SAVE LOCALLY</span><span><CheckCircle2 size={14}/> NO SIGN-IN REQUIRED</span></div>
  </section>
  <section className="section wrap demo-lab-section">
   <div className="section-heading-row"><div><span className="section-kicker">01 / EXPLORE THE WORKSPACE</span><h2 className="display-heading">A working feel for<br/><em>the software itself.</em></h2></div><p>Switch between the business modules and try the workflows. This is a front-end prototype of the experience; a production build can connect to your team's database, user roles, notifications and existing tools.</p></div>
   <DemoLab/>
  </section>
  <section className="dark-section"><div className="wrap"><span className="section-kicker">02 / FROM PROTOTYPE TO YOUR PROCESS</span><h2 className="section-title">Useful software starts with <em>the way you work.</em></h2><p className="section-intro">A real implementation begins with discovery: who uses it, which records matter, what triggers the next action, and what needs to be reported. We then build the database, permissions, integrations, edge cases and handover around that process.</p><Link className="button button-primary" href="/contact">Plan a system for your business <ArrowUpRight size={15}/></Link></div></section>
  <section className="section wrap"><h2 className="section-title">Need a different workflow?</h2><p className="section-intro">Tell us about the process you want to improve. We can shape a software prototype around your actual use case.</p><Link className="button button-dark" href="/contact">Describe your workflow <ArrowUpRight size={15}/></Link></section>
 </>
}
