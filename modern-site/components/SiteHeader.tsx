"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {Menu,X,ArrowUpRight,Linkedin,Github} from "lucide-react";
import {BrandMark} from "@/components/BrandMark";
import {ThemeToggle} from "@/components/ThemeToggle";
const links=[["Services","/services"],["Templates","/templates"],["Work","/work"],["Pricing","/pricing"]];
function WhatsAppIcon(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 3.8A11 11 0 0 0 2.9 17.1L1.5 22.5l5.5-1.4A11 11 0 0 0 20.2 3.8ZM12 20a8 8 0 0 1-4.1-1.1l-.3-.2-3.2.8.8-3.1-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.6 6.6 0 0 1-1.9-1.2 7.1 7.1 0 0 1-1.3-1.6c-.1-.2 0-.3.1-.4l.4-.5.2-.4c.1-.1 0-.3 0-.4s-.5-1.3-.7-1.8-.4-.4-.5-.4h-.4a.8.8 0 0 0-.6.3 2.5 2.5 0 0 0-.8 1.9 4.3 4.3 0 0 0 .9 2.3 9.8 9.8 0 0 0 3.8 3.4 12.5 12.5 0 0 0 1.3.5 3.2 3.2 0 0 0 1.5.1 2.5 2.5 0 0 0 1.7-1.2 2 2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z" fill="currentColor"/></svg>}
export function SiteHeader(){
 const[open,setOpen]=useState(false);
 const[isScrolled,setIsScrolled]=useState(false);
 const pathname=usePathname();
 useEffect(()=>setOpen(false),[pathname]);
 useEffect(()=>{
  const update=()=>setIsScrolled(window.scrollY>18);
  update();
  window.addEventListener("scroll",update,{passive:true});
  return()=>window.removeEventListener("scroll",update);
 },[]);
 useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[open]);
 return <header className={isScrolled?"site-header is-scrolled":"site-header"}><div className="nav-shell">
  <Link className="brand" href="/home" scroll={true} aria-label="Knotframe Studio home" onClick={(event)=>{if(pathname==="/home"||pathname==="/home/"){event.preventDefault();setOpen(false);window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}}}><BrandMark className="brand-mark"/><span className="brand-lockup"><b>KNOTFRAME</b><small>STUDIO / DIGITAL SYSTEMS</small></span></Link>
  <nav id="primary-navigation" className={open?"nav-links open":"nav-links"} aria-label="Main navigation">
   {links.map(([title,url])=><Link key={url} href={url} aria-current={pathname===url?"page":undefined}>{title}</Link>)}
  </nav>
  <div className="nav-actions"><div className="nav-socials"><a href="https://wa.me/919405685018" target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsAppIcon/></a><a href="https://linkedin.com/in/omkarpowar1" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={15}/></a><a href="https://github.com/powaromkar691-del" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={15}/></a></div><ThemeToggle/><Link className="nav-contact" href="/contact">Start a project <ArrowUpRight size={14}/></Link><button type="button" className="mobile-toggle" aria-label={open?"Close navigation":"Open navigation"} aria-controls="primary-navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X size={19}/>:<Menu size={19}/>}</button></div>
 </div></header>;
}