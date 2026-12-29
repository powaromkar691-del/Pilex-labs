import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
menuButton?.addEventListener("click", () => {
  const open = nav?.classList.toggle("open") ?? false;
  menuButton.setAttribute("aria-expanded", String(open));
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));

document.getElementById("year").textContent = new Date().getFullYear();
document.querySelectorAll("[data-plan]").forEach(link => link.addEventListener("click", () => {
  const service = document.querySelector('[name="service"]');
  if (service) service.value = link.dataset.plan;
}));
document.querySelectorAll(".faq-list details").forEach(item => item.addEventListener("toggle", () => {
  if (item.open) document.querySelectorAll(".faq-list details").forEach(other => {
    if (other !== item) other.open = false;
  });
}));

const form = document.querySelector("#lead-form");
const status = document.querySelector("#form-status");
const configured = SUPABASE_URL.startsWith("https://") && SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;

form?.addEventListener("submit", async event => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(form).entries());
  data.source = "powar-pixel-labs-website";
  if (!data.name?.trim() || !data.service) {
    status.textContent = "Please add your name and choose a service.";
    status.className = "form-status error";
    return;
  }
  if (!supabase) {
    status.textContent = "The enquiry form is not configured yet. Please contact us another way.";
    status.className = "form-status error";
    return;
  }
  button.disabled = true;
  button.innerHTML = "Sending… <span>↗</span>";
  status.textContent = "Sending your enquiry…";
  status.className = "form-status";
  try {
    const { error } = await supabase.from("leads").insert([data]);
    if (error) throw error;
    form.reset();
    status.textContent = "Thanks — your enquiry has been received. We'll be in touch.";
    status.className = "form-status success";
  } catch (error) {
    console.error("Lead submission failed:", error);
    status.textContent = "We couldn't submit your enquiry. Please try again in a moment.";
    status.className = "form-status error";
  } finally {
    button.disabled = false;
    button.innerHTML = "Send enquiry <span>↗</span>";
  }
});
