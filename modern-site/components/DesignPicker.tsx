"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { MiniSite } from "@/components/MiniSite";
import { orderLink } from "@/lib/products";
import { pages } from "@/lib/templates";

/** Try each design on a website product, then order that combination. */
export function DesignPicker({ productName, first }: { productName: string; first: string }) {
  const still = useReducedMotion();
  const [id, setId] = useState(first);
  const item = pages.find((t) => t.id === id)!;
  return (
    <div className="design-picker">
      <div className="design-view">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={id} initial={still ? false : { opacity: 0, clipPath: "inset(0 0 0 100%)" }} animate={{ opacity: 1, clipPath: "inset(0 0 0 0%)" }} exit={still ? undefined : { opacity: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}><MiniSite item={item} /></motion.div>
        </AnimatePresence>
      </div>
      <div className="design-side">
        <fieldset>
          <legend>Choose a design</legend>
          {pages.map((t) => <label key={t.id} className="design-choice" style={{ "--m-bg": t.swatch![0], "--m-accent": t.swatch![1] } as CSSProperties}><input type="radio" name="design" value={t.id} checked={id === t.id} onChange={() => setId(t.id)} /><i aria-hidden="true" /><span><b>{t.name}</b>{t.kind}</span></label>)}
        </fieldset>
        <Link className="button" href={orderLink(`${productName}, ${item.name} design`)}>Order with {item.name}</Link>
        <p className="design-open"><a className="link" href={item.page}>Open the full {item.name} page</a></p>
        <p className="fine">A starting point, not a locked theme. Colours, content and sections change to fit you.</p>
      </div>
    </div>
  );
}
