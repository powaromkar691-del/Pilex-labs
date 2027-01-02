"use client";

import { useEffect, type RefObject } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { useIsoLayoutEffect, useShow } from "./Show";

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Progress between two points of a scene. */
export const span = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Calls draw() with the scene's scroll progress, and again when sizes change. */
export function useScene(section: RefObject<HTMLElement | null>, draw: (p: number) => void, measure: () => void, clear: () => void) {
  const { live } = useShow();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => { if (live) draw(p); });
  useIsoLayoutEffect(() => {
    if (!live) { clear(); return; }
    const now = () => {
      const box = section.current!.getBoundingClientRect();
      const room = box.height - window.innerHeight;
      measure();
      draw(clamp(-box.top / Math.max(1, room)));
    };
    now();
    window.addEventListener("resize", now);
    return () => window.removeEventListener("resize", now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);
  useEffect(() => {
    if (!live) return;
    document.fonts?.ready.then(() => { measure(); draw(scrollYProgress.get()); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);
}

/** The shutter: a black curtain falls down the frame. Below it the clip still moves, above it is the photograph. */
export const bandAt = (t: number, height: number, band: number) => mix(-band - 2, height + 2, t);
