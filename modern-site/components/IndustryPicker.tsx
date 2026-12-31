"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/Photo";
import { industries } from "@/lib/industries";
import { product } from "@/lib/products";

/** Open a kind of business to see its photo and where it would start. */
export function IndustryPicker() {
  const still = useReducedMotion();
  const [open, setOpen] = useState(0);
  const [shown, setShown] = useState(0);
  const toggle = (i: number) => {
    setOpen(open === i ? -1 : i);
    setShown(i); // closing a row keeps its photo up
  };
  return (
    <div className="wrap industries-home">
      <div className="industries-copy">
        <h2 id="industries-title">Which one is for you?</h2>
        <p>Find your kind of business and we’ll show you where most would start.</p>
        <div className="industries-photo">
          <AnimatePresence initial={false}>
            <motion.div key={shown} initial={still ? false : { clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} exit={still ? undefined : { opacity: 0.99 }} transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}><Photo name={industries[shown].photo} sizes="40vw" /></motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="picker">
        {industries.map((item, i) => (
          <div key={item.id} className={"picker-item" + (open === i ? " is-open" : "")} data-cord={item.cord}>
            <h3><button type="button" aria-expanded={open === i} aria-controls={"picker-" + item.id} onClick={() => toggle(i)}><span>{item.name}</span><i aria-hidden="true" /></button></h3>
            <div className="picker-body" id={"picker-" + item.id} inert={open !== i}>
              <div><div className="picker-photo"><Photo name={item.photo} sizes="94vw" /></div><p>{item.need}</p><p className="picker-start">Start with {item.start.map((slug, n) => <span key={slug}>{n > 0 && " or the "}{n === 0 && "the "}<Link href={"/products/" + slug}>{product(slug).name}</Link></span>)}</p></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
