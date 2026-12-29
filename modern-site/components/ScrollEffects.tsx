"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTORS = [
  ".page-hero > *",
  ".section-heading-row > *",
  ".grid-3 > *",
  ".problem-grid > *",
  ".capability-grid > *",
  ".home-template-grid > *",
  ".industry-grid > *",
  ".price-grid > *",
  ".template-gallery-grid > *",
  ".template-process-grid > *",
  ".faq-grid > *",
  ".stats-row > *",
  ".systems-layout > *",
  ".systems-detail",
  ".split-section > *",
  ".contact-layout > *",
  ".contact-details > *",
  ".wizard-card",
  ".pricing-teaser-inner > *",
  ".closing-inner > *",
  ".template-final-cta > *",
  ".demo-card",
  ".demo-hero-proof > *",
] as const;

/**
 * Adds a small one-time reveal to key blocks across routes.
 * Existing content remains visible when JS or IntersectionObserver is unavailable,
 * and operating-system reduced-motion preferences disable the effect.
 */
export function ScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    const targets = new Set<Element>();
    REVEAL_SELECTORS.forEach((selector) => {
      document.querySelectorAll(selector).forEach((element) => targets.add(element));
    });

    const observed: Element[] = [];
    Array.from(targets).forEach((element, index) => {
      // Leave elements controlled by the existing Framer Motion Reveal component alone.
      if (element.matches("[data-framer-reveal]") || element.querySelector("[data-framer-reveal]")) return;
      element.classList.add("scroll-reveal");
      element.classList.remove("is-visible");
      (element as HTMLElement).style.setProperty(
        "--reveal-delay",
        `${Math.min(index % 4, 3) * 65}ms`,
      );
      observed.push(element);
    });

    if (!observed.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.08,
      },
    );

    observed.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      observed.forEach((element) => {
        element.classList.remove("scroll-reveal", "is-visible");
        (element as HTMLElement).style.removeProperty("--reveal-delay");
      });
    };
  }, [pathname]);

  return null;
}
