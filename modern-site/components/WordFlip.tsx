"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface WordFlipProps {
  /** Words to rotate through, in display order. */
  words: string[];
  /** Time each word remains visible, in milliseconds. */
  interval?: number;
  /** Additional classes for inline typography. */
  className?: string;
  /** Flip duration in seconds. */
  transitionDuration?: number;
  /** Pause the sequence while the pointer is over the word. */
  pauseOnHover?: boolean;
  /** Called with the index of the word now showing. */
  onWord?: (index: number) => void;
}

/**
 * Inline, left-anchored 3D word rotator.
 * The outgoing word tips backward; the next word rises into place from below.
 */
export function WordFlip({
  words,
  interval = 3200,
  className = "",
  transitionDuration = 0.58,
  pauseOnHover = false,
  onWord,
}: WordFlipProps) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduceMotion || paused || words.length < 2) return;

    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % words.length);
    }, Math.max(900, interval));

    return () => window.clearTimeout(timer);
  }, [index, interval, paused, reduceMotion, words.length]);

  useEffect(() => { onWord?.(index % Math.max(1, words.length)); }, [index, onWord, words.length]);

  if (!words.length) return null;

  const word = words[index % words.length];
  const classes = ["word-flip", className].filter(Boolean).join(" ");

  return (
    <span
      className={classes}
      role="text"
      aria-label={word}
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => pauseOnHover && setPaused(false)}
      onFocus={() => pauseOnHover && setPaused(true)}
      onBlur={() => pauseOnHover && setPaused(false)}
    >
      <span className="word-flip__stage" aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={word}
            className="word-flip__word"
            initial={{ rotateX: 90, y: "0.34em", opacity: 0 }}
            animate={{ rotateX: 0, y: "0em", opacity: 1 }}
            exit={{ rotateX: -90, y: "-0.24em", opacity: 0 }}
            transition={{
              duration: transitionDuration,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              transformOrigin: "50% 50%",
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
            }}
          >
            {word}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

export default WordFlip;
