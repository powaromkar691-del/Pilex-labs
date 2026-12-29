"use client";
import {useEffect,useRef,useState} from "react";
import {useReducedMotion} from "framer-motion";
import Link from "next/link";
import {ArrowDown,ArrowRight,ArrowUpRight} from "lucide-react";
import {WordFlip} from "@/components/WordFlip";
import {ShinyText} from "@/components/ShinyText";

const LOOP_FADE_SECONDS = 1.45;

export function VideoHero(){
 const reduceMotion=useReducedMotion();
 const[mounted,setMounted]=useState(false);
 const[videoReady,setVideoReady]=useState(false);
 const[videoFailed,setVideoFailed]=useState(false);
 const[activeVideo,setActiveVideo]=useState(0);
 const[crossfading,setCrossfading]=useState(false);
 const videoRefs=useRef<Array<HTMLVideoElement|null>>([null,null]);
 const activeVideoRef=useRef(0);
 const crossfadingRef=useRef(false);
 const pendingIncomingRef=useRef<number|null>(null);
 const firstPlayRequestedRef=useRef(false);

 useEffect(()=>setMounted(true),[]);
 useEffect(()=>()=>videoRefs.current.forEach(video=>video?.pause()),[]);

 const startCrossfade=(outgoingIndex:number)=>{
  if(crossfadingRef.current||activeVideoRef.current!==outgoingIndex)return;
  const incomingIndex=1-outgoingIndex;
  const incoming=videoRefs.current[incomingIndex];
  if(!incoming||incoming.readyState<2){
   pendingIncomingRef.current=incomingIndex;
   return;
  }
  pendingIncomingRef.current=null;
  crossfadingRef.current=true;
  try{incoming.currentTime=0}catch{}
  setCrossfading(true);
  const playback=incoming.play();
  playback?.catch(()=>{
   crossfadingRef.current=false;
   pendingIncomingRef.current=null;
   setCrossfading(false);
   setVideoFailed(true);
  });
 };

 const handleCanPlay=(index:number)=>{
  if(index===0){
   setVideoReady(true);
   if(!firstPlayRequestedRef.current){
    firstPlayRequestedRef.current=true;
    const first=videoRefs.current[0];
    const playback=first?.play();
    playback?.catch(()=>setVideoFailed(true));
   }
  }
  if(pendingIncomingRef.current===index&&index!==activeVideoRef.current){
   startCrossfade(activeVideoRef.current);
  }
 };

 const finishCrossfade=(incomingIndex:number)=>{
  const outgoing=videoRefs.current[activeVideoRef.current];
  outgoing?.pause();
  if(outgoing){
   try{outgoing.currentTime=0}catch{}
  }
  activeVideoRef.current=incomingIndex;
  crossfadingRef.current=false;
  setActiveVideo(incomingIndex);
  setCrossfading(false);
 };

 const handleTimeUpdate=(index:number)=>{
  const video=videoRefs.current[index];
  if(!video)return;
  if(crossfadingRef.current&&index!==activeVideoRef.current){
   if(video.currentTime>=LOOP_FADE_SECONDS)finishCrossfade(index);
   return;
  }
  if(index!==activeVideoRef.current||!Number.isFinite(video.duration))return;
  if(video.duration>LOOP_FADE_SECONDS*2&&video.duration-video.currentTime<=LOOP_FADE_SECONDS){
   startCrossfade(index);
  }
 };

 const handleEnded=(index:number)=>{
  if(index===activeVideoRef.current&&!crossfadingRef.current)startCrossfade(index);
 };

 return <section className="cinematic-hero">
  <div className="cinematic-architecture" aria-hidden="true"><span/><span/><span/><i/></div>
  {mounted&&reduceMotion!==true&&!videoFailed&&<div className={videoReady?"cinematic-video ready":"cinematic-video"} aria-hidden="true">
   {[0,1].map(index=><video
    key={index}
    ref={node=>{videoRefs.current[index]=node}}
    muted
    playsInline
    preload="auto"
    aria-hidden="true"
    onCanPlay={()=>handleCanPlay(index)}
    onTimeUpdate={()=>handleTimeUpdate(index)}
    onEnded={()=>handleEnded(index)}
    onError={()=>setVideoFailed(true)}
    style={{
     opacity:(crossfading?index!==activeVideo:index===activeVideo)?1:0,
     transition:`opacity ${LOOP_FADE_SECONDS}s cubic-bezier(.22,.61,.36,1)`,
     pointerEvents:"none"
    }}
   ><source src="https://designerstephen.github.io/public-assets/videos/serene-art-hero.mp4" type="video/mp4"/></video>)}
  </div>}
  <div className="cinematic-overlay"/>
  <div className="cinematic-topline"><span>DESIGN-LED DIGITAL STUDIO</span><span>WESTERN INDIA · AVAILABLE WORLDWIDE</span></div>
  <div className="cinematic-content"><span className="cinematic-eyebrow"><i/> DIGITAL EXPERIENCES / ENGINEERED FOR REAL WORK</span><h1><ShinyText text="We make digital" speed={4.2} delay={0.4} color="#dce7f1" shineColor="#ffffff" spread={105} className="cinematic-shiny-lead"/><br/>feel <em className="cinematic-word-rotor"><WordFlip words={["effortless.","intuitive.","useful."]} interval={3200} transitionDuration={0.62}/></em></h1><p>Websites that earn trust. Business software that brings everyday work into focus. Connected systems that help your team move with clarity.</p><div className="cinematic-actions"><Link href="/contact" className="pill-action">Find your next step <ArrowUpRight size={16}/></Link><Link href="/services" className="cinematic-secondary">Explore what we do <ArrowRight size={15}/></Link></div><div className="cinematic-caption"><span>01 / 08 — KNOTFRAME STUDIO</span><span>DESIGN / ENGINEERING / SYSTEMS</span></div></div>
  <a className="cinematic-scroll" href="#approach">SCROLL TO DISCOVER <ArrowDown size={14}/></a><span className="cinematic-coordinate">16°42′ N / 74°14′ E</span>
 </section>;
}
