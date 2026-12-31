"use client";

import {useEffect,useState} from "react";
import {AnimatePresence,motion,useReducedMotion} from "framer-motion";
import {Check} from "lucide-react";
import {products} from "@/lib/products";

const options=[...products.map(p=>p.name),"Something custom","Not sure yet"];
const priceOf=(name:string)=>products.find(p=>p.name===name)?.price;

type Enquiry={name:string;business_name:string;email:string;phone:string;service:string;message:string};

export function ContactWizard(){
  const reduceMotion=useReducedMotion();
  const [step,setStep]=useState(0);
  const [handoff,setHandoff]=useState(false);
  const [data,setData]=useState<Enquiry>({name:"",business_name:"",email:"",phone:"",service:"",message:""});
  const [validation,setValidation]=useState("");
  const [copied,setCopied]=useState(false);

  const update=(field:keyof Enquiry,value:string)=>setData(previous=>({...previous,[field]:value}));

  useEffect(()=>{
    // Anyone can write this link, so keep it to one plain line.
    const requested=new URLSearchParams(window.location.search).get("service")?.replace(/[\s\p{C}]+/gu," ").trim();
    if(requested&&requested.length<=120){
      setData(previous=>({...previous,service:requested}));
    }
  },[]);

  const serviceChoices=data.service&&!options.includes(data.service)?[data.service,...options]:options;
  const messageText=[
    "Hello Knotframe Studio, I'd like to place an order.",
    "",
    "Name: "+data.name.trim(),
    "Business: "+(data.business_name.trim()||"Not provided"),
    "Email: "+(data.email.trim()||"Not provided"),
    "Phone / WhatsApp: "+data.phone.trim(),
    "Product: "+(data.service||"Not selected"),
    "",
    "About my business:",
    data.message.trim()
  ].join("\n");
  const whatsappUrl="https://wa.me/919405685018?text="+encodeURIComponent(messageText);
  const titles=["Your details","Which product?","About your business"];

  const next=()=>{
    setValidation("");
    if(step===0&&(!data.name.trim()||!data.phone.trim())){
      setValidation("Add your name and a phone or WhatsApp number to continue.");
      return;
    }
    const phoneDigits=data.phone.replace(/\D/g,"");
    if(step===0&&(phoneDigits.length<7||phoneDigits.length>15||/[^\d\s()+.-]/.test(data.phone.trim()))){
      setValidation("Enter a valid phone or WhatsApp number with 7–15 digits.");
      return;
    }
    if(step===0&&data.email.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){
      setValidation("Enter a valid email address, or leave it blank.");
      return;
    }
    if(step===1&&!data.service){
      setValidation("Choose a product, or “Not sure yet”.");
      return;
    }
    setStep(value=>value+1);
  };

  const submit=()=>{
    setValidation("");
    if(!data.message.trim()){
      setValidation("Add a short description so we know what you need.");
      return;
    }
    setHandoff(true);
    // Open WhatsApp directly from the user's click. If the browser blocks a new tab,
    // the visible fallback link below remains available.
    window.open(whatsappUrl,"_blank","noopener,noreferrer");
  };

  const copyEnquiry=async()=>{
    try{
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(()=>setCopied(false),1800);
    }catch{
      setValidation("Clipboard access was blocked. Use the WhatsApp link to continue.");
    }
  };

  return <section className="wizard paper" aria-label="Order form">
    <div className="wizard-side">
      <h2>Three short steps.</h2>
      <p>No lengthy brief required. We reply with the scope and the final price. You decide after that.</p>
      <ol>{titles.map((title,index)=><li key={title} className={step===index?"is-now":index<step?"is-done":undefined} aria-current={step===index?"step":undefined}><span>{index<step?<Check size={17} aria-label="Done"/>:index+1}</span>{title}</li>)}</ol>
    </div>
    <div className="wizard-form">
      {handoff?<div className="wizard-done" role="status" aria-live="polite">
        <h3>Finish sending in WhatsApp.</h3>
        <p>Your details have been placed into a message. Review it in WhatsApp and tap <strong>Send</strong> to place your order. It is not sent until you take that final step.</p>
        <a className="button" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp message</a>
        <button type="button" className="button-quiet" onClick={()=>setHandoff(false)}>Review or edit details</button>
        <button type="button" className="button-quiet" onClick={copyEnquiry}>{copied?"Order copied":"Copy order details"}</button>
        {validation?<p className="form-error" role="alert">{validation}</p>:null}
      </div>:<form noValidate onSubmit={event=>{event.preventDefault();if(step<2)next();else submit()}}>
        <h3>{titles[step]}</h3><p className="wizard-hint">{["How should we reach you?","Pick the closest one. You can change it later.","What should it help you do?"][step]}</p>
        <AnimatePresence mode="wait" initial={false}><motion.div key={step} initial={{opacity:0,x:reduceMotion?0:24}} animate={{opacity:1,x:0}} exit={{opacity:0,x:reduceMotion?0:-24}} transition={{duration:reduceMotion?0:.22}} className="wizard-fields">
          {step===0?<><label>Your name<input value={data.name} onChange={event=>update("name",event.target.value)} maxLength={100} autoComplete="name" required/></label><label>Phone or WhatsApp number<input value={data.phone} onChange={event=>update("phone",event.target.value)} placeholder="+91" type="tel" autoComplete="tel" maxLength={20} required/></label><label><span>Business or organisation <i>optional</i></span><input value={data.business_name} onChange={event=>update("business_name",event.target.value)} maxLength={120} autoComplete="organization"/></label><label><span>Email address <i>optional</i></span><input type="email" value={data.email} onChange={event=>update("email",event.target.value)} placeholder="you@business.com" maxLength={160} autoComplete="email"/></label></>:step===1?<div className="wizard-options" role="group" aria-label="Product">{serviceChoices.map(option=><button type="button" key={option} aria-pressed={data.service===option} onClick={()=>update("service",option)}><b>{option}</b>{priceOf(option)&&<span>From {priceOf(option)}</span>}</button>)}</div>:<label className="wizard-message">What would you like to improve?<textarea rows={7} value={data.message} onChange={event=>update("message",event.target.value)} placeholder="Example: We track stock in spreadsheets and customer orders in WhatsApp. We need one place to manage products, orders and follow-ups." maxLength={1000} required/></label>}
        </motion.div></AnimatePresence>
        {validation?<p className="form-error" role="alert">{validation}</p>:null}
        <div className="wizard-actions">
          {step>0&&<button type="button" className="button-quiet" onClick={()=>{setValidation("");setStep(value=>value-1)}}>Back</button>}
          <button type="submit" className="button">{step<2?"Continue":"Prepare WhatsApp message"}</button>
        </div>
        <p className="fine">WhatsApp opens with a draft of your details for you to check. Nothing is sent automatically.</p>
      </form>}
    </div>
  </section>;
}
