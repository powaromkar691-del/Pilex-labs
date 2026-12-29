"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {AnimatePresence,motion,useReducedMotion} from "framer-motion";
import {ArrowUpRight,X,ShoppingBag,Wrench,Utensils,Scissors,Store} from "lucide-react";
type Template={id:string;name:string;category:string;kind:string;description:string;style:string;headline:string;sub:string;cta:string;pages:string[];features:string[];icon:typeof Store;accent:string};
const items:Template[]=[
{id:"serein",name:"Serein House",category:"Hospitality",kind:"Restaurant / café",description:"An editorial restaurant site built around atmosphere, menus and reservations.",style:"serein",headline:"A slower kind of dining.",sub:"SEASONAL KITCHEN · EST. 2018",cta:"Discover the menu",pages:["Home","Our story","Menu","Private dining","Contact"],features:["Seasonal menu presentation","Reservation enquiry path","Location and opening hours","Story-led editorial sections"],icon:Utensils,accent:"Warm editorial"},
{id:"torque",name:"Torque Works",category:"Automotive",kind:"Garage / service centre",description:"A confident, technical layout for workshops that need to explain services and earn trust.",style:"torque",headline:"Precision in every mile.",sub:"AUTOMOTIVE CARE · SERVICE / REPAIR",cta:"Book a service",pages:["Home","Services","Our workshop","Service plans","Contact"],features:["Service category navigation","Booking enquiry flow","Workshop capability sections","Trust and FAQ content"],icon:Wrench,accent:"Industrial / bold"},
{id:"formfield",name:"Form & Field",category:"Retail",kind:"Retail / e-commerce",description:"A product-first storefront concept with considered typography and clear shopping paths.",style:"formfield",headline:"Objects for everyday rituals.",sub:"THOUGHTFUL GOODS · THE EVERYDAY EDIT",cta:"Explore collection",pages:["Home","Shop","Collections","Our philosophy","Contact"],features:["Product category layouts","Featured product storytelling","Collection navigation","Commerce-ready structure"],icon:ShoppingBag,accent:"Minimal / commerce"},
{id:"morrow",name:"Morrow Studio",category:"Wellness",kind:"Salon / wellness",description:"A calm appointment-led experience for salons, studios and personal care businesses.",style:"morrow",headline:"Make space for yourself.",sub:"CARE, CRAFT & A LITTLE QUIET",cta:"Book your visit",pages:["Home","Treatments","The studio","Journal","Contact"],features:["Treatment and price sections","Appointment enquiry path","Team and studio story","Mobile-first contact"],icon:Scissors,accent:"Soft / considered"},
{id:"supply",name:"Northline Supply",category:"Business",kind:"Distributor / wholesaler",description:"A structured B2B catalogue for suppliers with a focus on product discovery and enquiries.",style:"northline",headline:"Supply that keeps you moving.",sub:"TRADE CATALOGUE · BUILT FOR BUSINESS",cta:"Browse catalogue",pages:["Home","Catalogue","Industries","About","Enquire"],features:["Product catalogue hierarchy","Trade enquiry forms","Specification-led product cards","Download and contact paths"],icon:Store,accent:"Structured / B2B"}
];
const filters=["All","Hospitality","Automotive","Retail","Wellness","Business"];
function MiniSite({item,large=false}:{item:Template;large?:boolean}){
 return <div className={`template-preview-site ${item.style} ${large?"large":""}`}>
  <div className="preview-browserbar"><span/><span/><span/><b>{item.name.toUpperCase()}</b><i>MENU +</i></div>
  <div className="preview-site-body">
   <div className="preview-site-top">{item.sub}<span>EN / IN</span></div>
   <div className="preview-site-hero"><small>{item.name.toUpperCase()} — {item.category.toUpperCase()}</small><h3>{item.headline}</h3><p>{item.description}</p><span className="preview-cta">{item.cta} ↗</span></div>
   <div className="preview-artwork" aria-hidden="true"><span className="preview-art-shape preview-art-one"/><span className="preview-art-shape preview-art-two"/><span className="preview-art-shape preview-art-three"/><i/></div>
   <div className="preview-feature-strip"><span>01 / MADE FOR THE WAY YOU WORK</span><span>DISCOVER THE DETAILS ↗</span></div>
   <div className="preview-site-foot"><span>01 — A DISTINCT DIGITAL PRESENCE</span><span>SCROLL TO EXPLORE ↓</span></div>
  </div>
 </div>;
}
export function TemplateGallery(){
 const reduceMotion=useReducedMotion();
 const[filter,setFilter]=useState("All"),[active,setActive]=useState<Template|null>(null);
 const visible=useMemo(()=>filter==="All"?items:items.filter(x=>x.category===filter),[filter]);
 useEffect(()=>{if(!active)return;const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")setActive(null)};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey)},[active]);
 return <>
  <div className="template-filter" role="group" aria-label="Filter templates">{filters.map(f=><button key={f} type="button" aria-pressed={filter===f} className={filter===f?"active":""} onClick={()=>setFilter(f)}>{f}</button>)}</div>
  <div className="template-gallery-grid">{visible.map((item,index)=>{const Icon=item.icon;return <motion.article key={item.id} className="template-gallery-card" layout initial={reduceMotion?false:{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={reduceMotion?{duration:0}:{duration:.32,delay:index*.04}}>
   <button type="button" className="template-preview-button" onClick={()=>setActive(item)} aria-label={`Open ${item.name} website concept preview`}><MiniSite item={item}/><span className="preview-overlay">OPEN PREVIEW <ArrowUpRight size={15}/></span></button>
   <div className="template-gallery-meta"><div className="template-kind"><Icon size={14}/>{item.kind}</div><span className="template-style">{item.accent}</span><h3>{item.name}</h3><p>{item.description}</p><button type="button" className="template-open-link" onClick={()=>setActive(item)}>Explore this direction <ArrowUpRight size={14}/></button></div>
  </motion.article>})}</div>
  <AnimatePresence>{active&&<motion.div className="template-modal-backdrop" role="presentation" initial={reduceMotion?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event=>{if(event.target===event.currentTarget)setActive(null)}}>
   <motion.section className="template-modal" role="dialog" aria-modal="true" aria-labelledby="template-modal-title" initial={{opacity:0,y:24,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:18,scale:.98}} transition={reduceMotion?{duration:0}:{duration:.24}}>
    <header className="template-modal-head"><div><span className="section-kicker">TEMPLATE DIRECTION / {active.category.toUpperCase()}</span><h2 id="template-modal-title">{active.name}</h2></div><button type="button" className="template-modal-close" onClick={()=>setActive(null)} aria-label="Close preview"><X/></button></header>
    <div className="template-modal-preview"><MiniSite item={active} large/></div>
    <div className="template-modal-details"><div><span className="mono-label">INCLUDED PAGE STRUCTURE</span><div className="template-pages">{active.pages.map((page,index)=><span key={page}>{String(index+1).padStart(2,"0")} / {page}</span>)}</div></div><div><span className="mono-label">DESIGN & FUNCTIONAL DIRECTION</span><ul>{active.features.map(feature=><li key={feature}>{feature}</li>)}</ul></div></div>
    <div className="template-modal-actions"><p>This is an original visual concept, not a completed client project. Final design, content, integrations and functionality are customised to the project scope.</p><Link className="button button-primary" href={`/contact?service=${encodeURIComponent("Website template: "+active.name)}`}>Make this direction yours <ArrowUpRight size={15}/></Link></div>
   </motion.section>
  </motion.div>}</AnimatePresence>
 </>;
}