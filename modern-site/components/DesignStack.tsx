"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState, type CSSProperties } from "react";
import { MiniSite } from "@/components/MiniSite";
import { pages, type Template } from "@/lib/templates";

const last = pages.length - 1;
/** Share of the scroll each design rests at the front before the next one comes forward. */
const REST = 0.42;
const settle = (v: number) => {
  const at = Math.min(last, Math.max(0, v * last));
  const whole = Math.floor(at);
  const t = Math.min(1, Math.max(0, (at - whole - REST / 2) / (1 - REST)));
  return Math.min(last, whole + t * t * (3 - 2 * t));
};

/** The website designs filed one behind another. Scrolling drops the front one away and brings the next forward. */
export function DesignStack() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const [front, setFront] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const target = useTransform(scrollYProgress, settle);
  const eased = useSpring(target, { stiffness: 210, damping: 32, mass: 0.6 });
  const place = still ? target : eased;
  useMotionValueEvent(place, "change", (v) => setFront(Math.round(v)));

  const show = (i: number) => {
    const box = ref.current!.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + box.top + (i / last) * (box.height - window.innerHeight), behavior: still ? "instant" : "smooth" });
  };
  const item = pages[front];

  return (
    <div className="stack" ref={ref} style={{ "--jumps": last } as CSSProperties}>
      <div className="stack-pin">
        <div className="wrap stack-inner">
          <div className="stack-copy">
            <h2 id="templates-title">Every website starts from a design.</h2>
            <p className="stack-lead">These are full, working pages. Open one and use it, then we’ll make it yours.</p>
            <div className="stack-names" role="group" aria-label="Website designs">
              {pages.map((t, i) => <button key={t.id} type="button" aria-pressed={front === i} onClick={() => show(i)}><b>{t.name}</b><span>{t.kind}</span></button>)}
            </div>
            <a className="button" href={item.page}>Open {item.name}</a>
          </div>
          <div className="stack-stage">
            {pages.map((t, i) => <Sheet key={t.id} item={t} i={i} place={place} active={front === i} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function Sheet({ item, i, place, active }: { item: Template; i: number; place: MotionValue<number>; active: boolean }) {
  const deep = (v: number) => Math.min(3.4, d(v));
  // Above 0 the sheet waits behind the front one; below 0 it has dropped into the slot at the bottom of the stage.
  const d = (v: number) => i - v;
  const y = useTransform(place, (v) => (d(v) >= 0 ? `${deep(v) * -9}%` : `${d(v) * -112}%`));
  const z = useTransform(place, (v) => (d(v) >= 0 ? deep(v) * -95 : 0));
  const rotateX = useTransform(place, (v) => (d(v) >= 0 ? 0 : Math.max(-1, d(v)) * 24));
  const shade = useTransform(place, (v) => Math.min(0.6, Math.max(0, d(v)) * 0.17));
  // Only the next three show, so the pile stays the same height however many designs there are.
  const opacity = useTransform(place, (v) => Math.min(1, Math.max(0, 4 - d(v))));
  const visibility = useTransform(place, (v) => (d(v) < -0.97 || d(v) >= 4 ? "hidden" : "visible"));
  return (
    <motion.div className={active ? "stack-sheet is-front" : "stack-sheet"} style={{ y, z, rotateX, opacity, visibility, zIndex: pages.length - i }} aria-hidden={!active}>
      <a href={item.page} tabIndex={-1} aria-label={"Open " + item.name}><MiniSite item={item} sizes="(min-width: 900px) 54vw, 90vw" /></a>
      <motion.i style={{ opacity: shade }} />
    </motion.div>
  );
}
