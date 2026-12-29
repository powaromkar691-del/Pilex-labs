
import React from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import * as THREE from "https://esm.sh/three@0.170.0";
function RoiCalculator(){
 const [jobs,setJobs]=React.useState(120),[minutes,setMinutes]=React.useState(8),[hourValue,setHourValue]=React.useState(250);
 const monthlyHours=jobs*minutes/60,monthlyValue=monthlyHours*hourValue;
 const money=value=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
 return React.createElement("div",{className:"roi-grid"},
  React.createElement("div",{className:"roi-controls"},
   ...[["Jobs / enquiries handled each month",jobs,setJobs,10,1000,10],["Minutes of manual admin per job",minutes,setMinutes,1,60,1],["Estimated value of one work hour (₹)",hourValue,setHourValue,50,2000,50]].map(([label,value,setter,min,max,step])=>React.createElement("div",{className:"roi-control",key:label},React.createElement("label",null,React.createElement("span",null,label),React.createElement("b",null,value.toLocaleString("en-IN"))),React.createElement("input",{type:"range",min,max,step,value,onChange:e=>setter(Number(e.target.value))})))
  ),
  React.createElement("div",{className:"roi-results"},React.createElement("small",null,"ESTIMATED MONTHLY ADMIN TIME"),React.createElement("strong",null,monthlyHours.toFixed(1)+" hrs"),React.createElement("p",null,"Illustrative labour value at your inputs: "+money(monthlyValue)+" per month."),React.createElement("p",{className:"roi-disclaimer"},"This estimates time currently spent, not guaranteed recoverable savings. Actual results depend on process redesign, adoption and implementation."))
 );
}
const roiMount=document.getElementById("roi-calculator");if(roiMount)createRoot(roiMount).render(React.createElement(RoiCalculator));
const canvas=document.getElementById("hero-visual");
if(canvas&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
 try{const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,0,8);const group=new THREE.Group();scene.add(group);const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15,1),new THREE.MeshStandardMaterial({color:0x8da8ff,metalness:.72,roughness:.24,wireframe:true,transparent:true,opacity:.78}));group.add(core);for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.75+i*.38,.006,8,180),new THREE.MeshBasicMaterial({color:0x9db5ff,transparent:true,opacity:.5}));ring.rotation.set(.6+i*.55,.3+i*.3,.2);group.add(ring);}const points=[];for(let i=0;i<44;i++)points.push(new THREE.Vector3((Math.random()-.5)*5,(Math.random()-.5)*3.4,(Math.random()-.5)*1.5));group.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(points),new THREE.PointsMaterial({color:0xc5d2ff,size:.035,transparent:true,opacity:.8})));scene.add(new THREE.HemisphereLight(0xc9d8ff,0x24365f,2));const light=new THREE.PointLight(0x7897ff,35,20);light.position.set(2,3,5);scene.add(light);let frame=0,raf=0;const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};const animate=()=>{raf=requestAnimationFrame(animate);frame+=.003;group.rotation.y=frame*.35;group.rotation.x=Math.sin(frame*.45)*.12;core.rotation.z=frame*.18;renderer.render(scene,camera);};const observer=new ResizeObserver(resize);observer.observe(canvas);resize();animate();document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(raf);else animate();});}catch(error){console.info("3D visual fallback active",error);}
}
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
