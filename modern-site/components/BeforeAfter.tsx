"use client";

import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { ChevronsLeftRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { MiniSite } from "@/components/MiniSite";
import { templates, type Template } from "@/lib/templates";

const clamp = (v: number) => Math.min(100, Math.max(0, v));

/** The same words and photos, first as a plain page and then in one of our designs. Drag to compare. */
export function BeforeAfter({ design }: { design: Template["id"] }) {
  const item = templates.find((t) => t.id === design)!;
  const ref = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const still = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const at = useMotionValue(50);
  const [value, setValue] = useState(50);
  useMotionValueEvent(at, "change", (v) => setValue(Math.round(v)));
  const clipPath = useTransform(at, (v) => `inset(0 0 0 ${v}%)`);
  const left = useTransform(at, (v) => v + "%");

  // One sweep when it comes into view shows that it moves.
  useEffect(() => {
    if (!seen || still || touched.current) return;
    const run = animate(at, [50, 82, 24, 50], { duration: 2.6, ease: "easeInOut" });
    const stop = () => run.stop();
    const box = ref.current!;
    box.addEventListener("pointerdown", stop);
    box.addEventListener("keydown", stop);
    return () => { stop(); box.removeEventListener("pointerdown", stop); box.removeEventListener("keydown", stop); };
  }, [seen, still, at]);

  const move = (e: PointerEvent) => {
    const box = ref.current!.getBoundingClientRect();
    at.set(clamp(((e.clientX - box.left) / box.width) * 100));
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    touched.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    handle.current!.focus({ preventScroll: true });
    move(e);
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -20, PageUp: 20, Home: -100, End: 100 }[e.key];
    if (!step) return;
    e.preventDefault();
    touched.current = true;
    at.set(clamp(at.get() + step));
  };

  return (
    <div className="compare">
      <div className="compare-frame" ref={ref} onPointerDown={down} onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}>
        <div className="compare-plain" aria-hidden="true">
          <p className="plain-name">{item.name}</p>
          <p className="plain-links">{item.pages.map((page) => <u key={page}>{page}</u>)}</p>
          <hr />
          <p className="plain-title">{item.headline}</p>
          <div><div className="plain-photo">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/designs/${item.id}-plain.webp`} width={800} height={600} alt="" loading="lazy" decoding="async" /></div><div><p>{item.sub}.</p><ul>{item.features.map((f) => <li key={f}>{f}</li>)}</ul><u>{item.cta}</u></div></div>
        </div>
        <motion.div className="compare-design" style={{ clipPath }} aria-hidden="true"><MiniSite item={item} sizes="(min-width: 900px) 84vw, 94vw" /></motion.div>
        <motion.div className="compare-line" style={{ left }}>
          <div ref={handle} className="compare-handle" role="slider" tabIndex={0} aria-label="Compare a plain page with our design" aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={`${value}% plain page, ${100 - value}% our design`} onKeyDown={key}><ChevronsLeftRight aria-hidden="true" /></div>
        </motion.div>
      </div>
      <p className="compare-labels"><span>A plain page</span><span>Our {item.name} design</span></p>
    </div>
  );
}
