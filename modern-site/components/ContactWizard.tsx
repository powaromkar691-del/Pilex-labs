"use client";
import {useEffect,useState} from "react";
import {AnimatePresence,motion} from "framer-motion";
import {ArrowLeft,ArrowRight,Check,LoaderCircle,ShieldCheck} from "lucide-react";
import {createClient} from "@supabase/supabase-js";

const options=["Business website","E-commerce website","Custom business software","CRM & lead management","Inventory management","Garage / service management","Bookings & appointments","Automation & AI","Not sure yet"];
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const db=(()=>{if(!url||!key)return null;try{return createClient(url,key)}catch{return null}})();
type Enquiry={name:string;business_name:string;email:string;phone:string;service:string;message:string};
export function ContactWizard(){
 const [step,setStep]=useState(0);
 const [status,setStatus]=useState<"idle"|"sending"|"success"|"error">("idle");
 const [data,setData]=useState<Enquiry>({name:"",business_name:"",email:"",phone:"",service:"",message:""});
 const [validation,setValidation]=useState("");
 const update=(field:keyof Enquiry,value:string)=>setData(previous=>({...previous,[field]:value}));
 useEffect(()=>{const requested=new URLSearchParams(window.location.search).get("service");if(requested?.startsWith("Website template:")&&requested.length<=120)setData(previous=>({...previous,service:requested}))},[]);
 const serviceChoices=data.service&&!options.includes(data.service)?[data.service,...options]:options;
 const whatsappFallback="https://wa.me/919405685018?text="+encodeURIComponent(["Hello Knotframe Studio, I tried submitting my project enquiry through the website.","Name: "+data.name,"Business: "+(data.business_name||"Not provided"),"Email: "+(data.email||"Not provided"),"Phone: "+data.phone,"Service: "+(data.service||"Not selected"),"Project context: "+(data.message||"Not provided")].join("\n"));
 const titles=["A quick introduction","What do you need?","The project context"];
 const next=()=>{
  setValidation("");
  if(step===0&&(!data.name.trim()||!data.phone.trim())){setValidation("Add your name and a phone or WhatsApp number to continue.");return;}
  const phoneDigits=data.phone.replace(/\D/g,"");
  if(step===0&&(phoneDigits.length<7||phoneDigits.length>15)){setValidation("Enter a valid phone or WhatsApp number with 7–15 digits.");return;}
  if(step===0&&data.email.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){setValidation("Enter a valid email address, or leave it blank.");return;}
  if(step===1&&!data.service){setValidation("Choose the service that is closest to your requirement.");return;}
  setStep(value=>value+1);
 };
 const submit=async()=>{
  setStatus("sending");setValidation("");
  if(!db){setStatus("error");return;}
  try{
   const {error}=await db.from("leads").insert([{...data,source:"knotframe-studio"}]);
   if(error)throw error;
   setStatus("success");
  }catch(error){console.error("Enquiry submission failed",error);setStatus("error");}
 };
 return <section className="wizard-card">
  <aside className="wizard-side"><span className="eyebrow">PROJECT ENQUIRY / 01—03</span><h2>Let's make the next step <em>clear.</em></h2><p>Three short steps. No lengthy brief required. Give us enough context to understand the project and respond usefully.</p><div className="wizard-steps">{titles.map((title,index)=><div key={title} className={step===index?"wizard-step active":index<step?"wizard-step done":"wizard-step"}><span>{index<step?<Check size={14}/>:("0"+(index+1))}</span>{title}</div>)}</div><small><ShieldCheck size={12}/> YOUR DETAILS ARE USED TO RESPOND TO THIS ENQUIRY</small></aside>
  <div className="wizard-form"><div className="wizard-progress"><span style={{width:((step+1)/3*100)+"%"}}/></div>
   {status==="success"?<div className="wizard-success" role="status"><span><Check size={28}/></span><h3>Enquiry received.</h3><p>Thanks for sharing the details. We will review the requirement and follow up.</p><a className="button-black" href="https://wa.me/919405685018">Continue on WhatsApp ↗</a></div>:<>
    <div className="wizard-heading"><span>STEP 0{step+1} / 03</span><h3>{titles[step]}</h3><p>{["How should we reach you?","Choose the closest match. We can refine the scope together.","What should the finished solution help you do?"][step]}</p></div>
    <AnimatePresence mode="wait"><motion.div key={step} initial={{opacity:0,x:18}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-18}} transition={{duration:.25}} className="wizard-fields">
     {step===0?<><label>Your name *<input value={data.name} onChange={event=>update("name",event.target.value)} placeholder="Full name" maxLength={100} autoComplete="name" required/></label><label>Business / organisation<input value={data.business_name} onChange={event=>update("business_name",event.target.value)} placeholder="Business name" maxLength={120} autoComplete="organization"/></label><label>Email address<input type="email" value={data.email} onChange={event=>update("email",event.target.value)} placeholder="you@business.com" maxLength={160} autoComplete="email"/></label><label>Phone or WhatsApp number *<input value={data.phone} onChange={event=>update("phone",event.target.value)} placeholder="+91 ..." inputMode="tel" autoComplete="tel" maxLength={20} required/></label></>:step===1?<div className="service-options">{serviceChoices.map(option=><button type="button" key={option} className={data.service===option?"service-option selected":"service-option"} onClick={()=>update("service",option)}>{option}<span>{data.service===option?"✓":"＋"}</span></button>)}</div>:<label>What would you like to improve? *<textarea rows={6} value={data.message} onChange={event=>update("message",event.target.value)} placeholder="Example: We track stock in spreadsheets and customer orders in WhatsApp. We need one place to manage products, orders and follow-ups." maxLength={1000} required/></label>}
    </motion.div></AnimatePresence>
    {validation?<p className="form-error" role="alert">{validation}</p>:status==="error"?<p className="form-error" role="alert">We couldn’t submit this enquiry. You can retry, or <a href={whatsappFallback} target="_blank" rel="noreferrer">send these details on WhatsApp ↗</a>.</p>:null}
    <div className="wizard-actions">{step>0&&<button type="button" className="button-quiet" onClick={()=>{setValidation("");setStep(value=>value-1)}}><ArrowLeft size={15}/> Back</button>}{step<2?<button type="button" className="button-black" onClick={next}>Continue <ArrowRight size={15}/></button>:<button type="button" className="button-black" disabled={status==="sending"||!data.message.trim()} onClick={submit}>{status==="sending"?<LoaderCircle className="spin" size={16}/>:null}Send enquiry <ArrowRight size={15}/></button>}</div>
    <p className="wizard-privacy">By submitting, you agree to be contacted about this enquiry. We do not sell enquiry details.</p>
   </>}
  </div>
 </section>;
}