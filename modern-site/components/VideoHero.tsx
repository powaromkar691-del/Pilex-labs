"use client";
import {useEffect,useState} from "react";
import {useReducedMotion} from "framer-motion";
import Link from "next/link";
import {ArrowDown,ArrowRight,ArrowUpRight} from "lucide-react";
import {WordFlip} from "@/components/WordFlip";
import {ShinyText} from "@/components/ShinyText";

export function VideoHero(){
 const reduceMotion=useReducedMotion();
 const[mounted,setMounted]=useState(false);
 useEffect(()=>setMounted(true),[]);
 const[videoReady,setVideoReady]=useState(false);
 const[videoFailed,setVideoFailed]=useState(false);
 return <section className="cinematic-hero">
  <div className="cinematic-architecture" aria-hidden="true"><span/><span/><span/><i/></div>
  {mounted&&reduceMotion!==true&&!videoFailed&&<div className={videoReady?"cinematic-video ready":"cinematic-video"}><video autoPlay muted loop playsInline preload="metadata" aria-hidden="true" onCanPlay={()=>setVideoReady(true)} onError={()=>setVideoFailed(true)}><source src="https://designerstephen.github.io/public-assets/videos/serene-art-hero.mp4" type="video/mp4"/></video></div>}
  <div className="cinematic-overlay"/>
  <div className="cinematic-topline"><span>DESIGN-LED DIGITAL STUDIO</span><span>WESTERN INDIA · AVAILABLE WORLDWIDE</span></div>
  <div className="cinematic-content"><span className="cinematic-eyebrow"><i/> DIGITAL EXPERIENCES / ENGINEERED FOR REAL WORK</span><h1><ShinyText text="We make digital" speed={4.2} delay={0.4} color="#dce7f1" shineColor="#ffffff" spread={105} className="cinematic-shiny-lead"/><br/>feel <em className="cinematic-word-rotor"><WordFlip words={["effortless.","intuitive.","useful."]} interval={3200} transitionDuration={0.62}/></em></h1><p>Websites that earn trust. Business software that brings everyday work into focus. Connected systems that help your team move with clarity.</p><div className="cinematic-actions"><Link href="/contact" className="pill-action">Find your next step <ArrowUpRight size={16}/></Link><Link href="/services" className="cinematic-secondary">Explore what we do <ArrowRight size={15}/></Link></div><div className="cinematic-caption"><span>01 / 08 — KNOTFRAME STUDIO</span><span>DESIGN / ENGINEERING / SYSTEMS</span></div></div>
  <a className="cinematic-scroll" href="#approach">SCROLL TO DISCOVER <ArrowDown size={14}/></a><span className="cinematic-coordinate">16°42′ N / 74°14′ E</span>
 </section>;
}