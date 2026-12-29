import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";
const menuButton=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav-links");
menuButton?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));});
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menuButton?.setAttribute("aria-expanded","false");}));
document.querySelectorAll("[data-plan]").forEach(a=>a.addEventListener("click",()=>{const s=document.querySelector('[name="service"]');if(s)s.value=a.dataset.plan;}));
const form=document.querySelector("#lead-form"),status=document.querySelector("#form-status");
const ready=SUPABASE_URL.startsWith("https://")&&SUPABASE_ANON_KEY.length>20;
const supabase=ready?createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
form?.addEventListener("submit",async e=>{e.preventDefault();const button=form.querySelector('button[type="submit"]'),data=Object.fromEntries(new FormData(form).entries());data.source="powar-pixel-labs-website";
if(!data.name.trim()||!data.service){status.textContent="Please add your name and choose what you need.";status.className="form-status error";return;}
if(!supabase){status.textContent="The enquiry form is ready for Supabase, but the project URL and anon key have not been configured yet.";status.className="form-status error";return;}
button.disabled=true;button.innerHTML='Sending… <span>↗</span>';status.textContent="Sending your enquiry…";status.className="form-status";
try{const {error}=await supabase.from("leads").insert([data]);if(error)throw error;form.reset();status.textContent="Enquiry received. We’ll get back to you soon.";status.className="form-status success";}
catch(err){console.error("Enquiry submission failed:",err);status.textContent="We couldn't submit this right now. Please try again later.";status.className="form-status error";}
finally{button.disabled=false;button.innerHTML='Send enquiry <span>↗</span>';}});
document.querySelectorAll(".faq-list details").forEach(item=>item.addEventListener("toggle",()=>{if(item.open)document.querySelectorAll(".faq-list details").forEach(other=>{if(other!==item)other.open=false;});}));