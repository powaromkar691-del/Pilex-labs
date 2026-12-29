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
 * Adds restrained content reveals and a continuous visual handoff between
 * the home-page sections. Effects are removed cleanly on route changes.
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
        `${Math.min(index % 4, 3) * 38}ms`,
      );
      observed.push(element);
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -9% 0px",
        threshold: 0.08,
      },
    );

    observed.forEach((element) => revealObserver.observe(element));

    // The main landing page gets a soft, continuous section-to-section flow.
    // Tracking only direct sections keeps unrelated inner panels untouched.
    const main = document.querySelector("main");
    const hasCinematicHero = Boolean(main?.querySelector(":scope > .cinematic-hero"));
    const flowSections = hasCinematicHero
      ? Array.from(main!.querySelectorAll(":scope > section"))
      : [];
    let currentSection: Element | null = null;

    const updateCurrentSection = () => {
      if (!flowSections.length) return;
      const viewportAnchor = window.innerHeight * 0.48;
      const nextSection = flowSections.reduce((closest, section) => {
        const rect = section.getBoundingClientRect();
        const distance = rect.top <= viewportAnchor && rect.bottom >= viewportAnchor
          ? 0
          : Math.min(Math.abs(rect.top - viewportAnchor), Math.abs(rect.bottom - viewportAnchor));
        const closestRect = closest.getBoundingClientRect();
        const closestDistance = closestRect.top <= viewportAnchor && closestRect.bottom >= viewportAnchor
          ? 0
          : Math.min(Math.abs(closestRect.top - viewportAnchor), Math.abs(closestRect.bottom - viewportAnchor));
        return distance < closestDistance ? section : closest;
      });
      if (nextSection === currentSection) return;
      currentSection?.classList.remove("kf-flow-current");
      currentSection = nextSection;
      currentSection.classList.add("kf-flow-current");
    };

    let flowObserver: IntersectionObserver | null = null;
    if (flowSections.length) {
      flowSections.forEach((section) => section.classList.add("kf-flow-section"));
      flowObserver = new IntersectionObserver(updateCurrentSection, {
        root: null,
        rootMargin: "-28% 0px -28% 0px",
        threshold: [0, 0.08, 0.22],
      });
      flowSections.forEach((section) => flowObserver!.observe(section));
      updateCurrentSection();
    }

    return () => {
      revealObserver.disconnect();
      flowObserver?.disconnect();
      observed.forEach((element) => {
        element.classList.remove("scroll-reveal", "is-visible");
        (element as HTMLElement).style.removeProperty("--reveal-delay");
      });
      flowSections.forEach((section) => section.classList.remove("kf-flow-section", "kf-flow-current"));
    };
  }, [pathname]);

  return null;
}
