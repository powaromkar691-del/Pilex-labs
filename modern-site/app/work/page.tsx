import type {Metadata} from "next";
import Link from "next/link";
import {ArrowUpRight, CheckCircle2} from "lucide-react";
import {DemoLab} from "@/components/DemoLab";

export const metadata:Metadata={title:"Interactive product demos",description:"Explore interactive sample workspaces for inventory, CRM, service management and business automation. All sample data is fictional."};

export default function Work(){
 return <>
  <section className="page-hero wrap">
   <span className="eyebrow">PRODUCT THINKING / INTERACTIVE CONCEPTS</span>
   <h1>See the system.<br/><em>Try the workflow.</em></h1>
   <p>Explore working interface concepts for the everyday operations businesses ask us to improve. Change stock, move a lead through its pipeline, update a service job and switch automations on or off. These demos run locally in your browser and use fictional sample data—not live client systems.</p>
   <div className="demo-hero-proof"><span><CheckCircle2 size={14}/> INTERACTIVE SAMPLE DATA</span><span><CheckCircle2 size={14}/> FOUR BUSINESS WORKFLOWS</span><span><CheckCircle2 size={14}/> NO SIGN-IN REQUIRED</span></div>
  </section>
  <section className="section wrap demo-lab-section">
   <div className="section-heading-row"><div><span className="section-kicker">01 / EXPLORE THE WORKSPACE</span><h2 className="display-heading">A clearer view of<br/><em>what needs attention.</em></h2></div><p>Switch between modules and interact with the controls. The interface is a concept demonstration of how a custom system can be shaped around your team's real process.</p></div>
   <DemoLab/>
  </section>
  <section className="dark-section"><div className="wrap"><span className="section-kicker">02 / FROM DEMO TO YOUR PROCESS</span><h2 className="section-title">Useful software starts with <em>the way you work.</em></h2><p className="section-intro">A real implementation begins with discovery: who uses it, which records matter, what triggers the next action, and what needs to be reported. We define permissions, integrations, edge cases and handover before building.</p><Link className="button button-primary" href="/contact">Plan a system for your business <ArrowUpRight size={15}/></Link></div></section>
  <section className="section wrap"><h2 className="section-title">Want to see a different workflow?</h2><p className="section-intro">Tell us about your business and the process you want to simplify. We can shape a demo around your actual use case.</p><Link className="button button-dark" href="/contact">Describe your workflow <ArrowUpRight size={15}/></Link></section>
 </>
}