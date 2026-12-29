import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";
const menu=document.querySelector(".menu"),nav=document.querySelector(".nav");
menu?.addEventListener("click",()=>{const open=nav?.classList.toggle("open")??false;menu.setAttribute("aria-expanded",String(open));menu.textContent=open?"×":"☰";});
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu?.setAttribute("aria-expanded","false");if(menu)menu.textContent="☰";}));
document.querySelectorAll("[data-year]").forEach(el=>el.textContent=new Date().getFullYear());
const requestedService=new URLSearchParams(location.search).get("service");
if(requestedService){const serviceSelect=document.querySelector('select[name="service"]');if(serviceSelect){const match=[...serviceSelect.options].find(o=>o.textContent.trim().toLowerCase()===requestedService.trim().toLowerCase());if(match)serviceSelect.value=match.value;}}
const configured=SUPABASE_URL.startsWith("https://")&&SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_");
const supabase=configured?createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY):null;
document.querySelectorAll(".lead-form").forEach(form=>form.addEventListener("submit",async e=>{
 e.preventDefault();const status=form.querySelector(".form-status"),button=form.querySelector('button[type="submit"]');
 const data=Object.fromEntries(new FormData(form).entries());data.source="powar-pixel-labs-website";
 if(!data.name?.trim()||!data.service){status.textContent="Please add your name and choose a service.";status.className="form-status error";return;}
 if(!supabase){status.textContent="The enquiry form is not configured. Please use WhatsApp or email.";status.className="form-status error";return;}
 button.disabled=true;button.textContent="Sending enquiry…";status.textContent="Sending…";status.className="form-status";
 try{const{error}=await supabase.from("leads").insert([data]);if(error)throw error;form.reset();status.textContent="Thank you. Your enquiry has been received.";status.className="form-status success";}
 catch(err){console.error(err);status.textContent="We couldn't submit this enquiry. Please try again or contact us on WhatsApp.";status.className="form-status error";}
 finally{button.disabled=false;button.textContent="Send enquiry ↗";}
}));
