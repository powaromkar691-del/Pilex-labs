"use client";

import { motion, useReducedMotion } from "framer-motion";

export function HandUnderline() {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      className="hand-drawn-underline"
      viewBox="0 0 260 18"
      aria-hidden="true"
      focusable="false"
    >
      <motion.path
        d="M3 12.5 C 27 8.4, 49 8.1, 76 10.1 S 121 14.7, 151 10.5 S 207 6.9, 257 8.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduceMotion ? 1 : 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.95, delay: 0.12, ease: [0.65, 0, 0.35, 1] }
        }
      />
    </svg>
  );
}
