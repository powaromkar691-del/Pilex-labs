"use client";

import { useEffect, useRef, useState } from "react";
import { FuzzyText } from "@/components/FuzzyText";

/** The entry screen's wordmark again, closing the page. It only runs while it can be seen. */
export function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="footer-wordmark" aria-hidden="true">
      {live
        ? <FuzzyText fontSize="clamp(44px, 13.6vw, 236px)" fontWeight="750 expanded" color="#f4f0ff" baseIntensity={0.05} hoverIntensity={0.3} fuzzRange={18} fps={30} direction="both">Knotframe</FuzzyText>
        : <span>Knotframe</span>}
    </div>
  );
}
