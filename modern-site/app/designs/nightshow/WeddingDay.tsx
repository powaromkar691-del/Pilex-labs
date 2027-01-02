"use client";

import { useRef } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { Clip, Pic } from "./Clip";
import { ease, span } from "./scene";
import { useIsoLayoutEffect, useShow } from "./Show";

export function WeddingDay() {
  const { live } = useShow();
  const strip = useRef<HTMLElement>(null);
  const hands = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: strip, offset: ["start end", "start start"] });
  // A letterbox slit that opens to the whole photograph as it arrives.
  const open = (p: number) => {
    const q = 1 - ease(span(p, 0.1, 0.86));
    hands.current!.style.clipPath = `inset(${29 * q}% ${16 * q}% ${29 * q}% ${16 * q}%)`;
  };
  useMotionValueEvent(scrollYProgress, "change", (p) => { if (live) open(p); });
  useIsoLayoutEffect(() => { if (live) open(scrollYProgress.get()); else hands.current?.removeAttribute("style"); }, [live]);

  return (
    <section className="day" aria-label="A wedding day">
      <figure className="day-hands" ref={strip}>
        <div className="day-hands-in" ref={hands}>
          <Pic name="hands" widths={[800, 1600]} width={1600} height={1063} sizes="100vw" alt="The bride's hennaed hand, in gold bangles and a hand ornament, resting in the groom's palm during the ceremony." />
        </div>
      </figure>
      <div className="day-grid">
        <div className="day-text">
          <h3>Three ways to book the day</h3>
          <ul className="packs">
            <li><b>One ceremony</b><span>5 hours, one photographer, 250 edited photos</span><strong>₹28,000</strong></li>
            <li><b>Full day</b><span>10 hours, two photographers, 450 edited photos</span><strong>₹52,000</strong></li>
            <li><b>Two days</b><span>18 hours, two photographers, 800 edited photos, haldi and mehendi included</span><strong>₹88,000</strong></li>
          </ul>
          <p>Every booking includes a one-hour meeting before the wedding. Bring the family list, so nobody is missed in the group photos.</p>
        </div>
        <Pic className="day-bride" name="bride" widths={[700, 1200]} width={1200} height={1798} sizes="(max-width: 800px) 100vw, 46vw" alt="A bride in profile, smiling, with a gold maang tikka, nose ring and layered necklace." />
        <Pic className="day-stage" name="stage" widths={[800, 1600]} width={1600} height={1067} sizes="(max-width: 800px) 100vw, 50vw" alt="A wedding hall seen from the aisle, with lines of candles leading to the couple under a flower mandap." />
      </div>
      <div className="film">
        <div className="film-clip"><Clip name="pool" webm={false} width={1280} height={536} /></div>
        <div className="film-text">
          <h3>Short wedding films</h3>
          <p>One more person comes, with a film camera and no lights in your face.</p>
          <dl>
            <div><dt>Reel</dt><dd>60 seconds, upright for your phone, ready in 7 days</dd><dd className="price">₹6,000</dd></div>
            <div><dt>Film</dt><dd>4 to 6 minutes, with the vows and speeches heard, ready in 8 weeks</dd><dd className="price">₹22,000</dd></div>
          </dl>
          <p className="small">Music is licensed in your name, so the film stays up when you share it.</p>
        </div>
      </div>
    </section>
  );
}
