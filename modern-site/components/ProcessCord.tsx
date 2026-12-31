"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";

const steps = [
  ["Order", "Pick a product and tell us about your business on WhatsApp."],
  ["Agree", "We write down the pages, screens and features, what is not included and the final price."],
  ["Build", "You review it as it takes shape, and we test it with real tasks."],
  ["Hand over", "It goes live on accounts you own, with a walkthrough for your team."],
];

// One cord with a loop tied at each step.
const LOOP = (x: number) => `C ${x - 90} 70, ${x + 78} 96, ${x + 58} 42 C ${x + 44} 4, ${x - 44} 4, ${x - 58} 42 C ${x - 78} 96, ${x + 90} 70, ${x + 170} 70`;
const PATH = "M -20 70 " + [80, 430, 780, 1130].map(LOOP).join(" ") + " L 1460 70";

/** The cord is drawn as the reader scrolls through the four steps. */
export function ProcessCord() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.62"] });
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const drawn = useTransform(eased, [0, 1], [still ? 1 : 0.02, 1]);
  return (
    <div className="process" ref={ref}>
      <svg className="process-cord" viewBox="0 0 1400 110" preserveAspectRatio="none" aria-hidden="true">
        <path d={PATH} className="process-ghost" vectorEffect="non-scaling-stroke" />
        <motion.path d={PATH} className="process-line" style={{ pathLength: drawn }} />
      </svg>
      <ol>{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
    </div>
  );
}
