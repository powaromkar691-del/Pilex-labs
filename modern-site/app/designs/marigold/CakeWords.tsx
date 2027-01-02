"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

/**
 * Writes a message on the glaze in the cake photo.
 * Units: the full photo is 1000 wide. The top of the cake is a circle of radius 317 seen from the side,
 * so the words are set on an arc of that circle and then flattened by the same amount as the cake.
 */
const TOP = { x: 608, y: 265, flatten: 0.465, tilt: 2 };
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** One line if short, otherwise two lines with the longer one on the outside of the cake. */
export function splitMessage(message: string): string[] {
  const text = message.trim().replace(/\s+/g, " ");
  if (Array.from(text).length <= 11 || !text.includes(" ")) return [text];
  const words = text.split(" ");
  let best = 1;
  let bestScore = Infinity;
  for (let i = 1; i < words.length; i++) {
    const inner = words.slice(0, i).join(" ").length;
    const outer = words.slice(i).join(" ").length;
    const score = Math.abs(outer - inner * 1.5);
    if (score < bestScore) { best = i; bestScore = score; }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

function Line({ text, radius, max, span, id }: { text: string; radius: number; max: number; span: number; id: string }) {
  const ref = useRef<SVGTextElement>(null);
  const [size, setSize] = useState(max);
  useIsoLayout(() => {
    const fit = () => {
      const node = ref.current;
      if (!node || !text) return;
      const em = node.getComputedTextLength() / parseFloat(getComputedStyle(node).fontSize);
      if (em > 0) setSize(Math.min(max, (radius * Math.PI * span) / em));
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => { if (live) fit(); });
    return () => { live = false; };
  }, [text, radius, max, span]);
  return (
    <text ref={ref} className={/[\u0900-\u097f]/.test(text) ? "deva" : undefined} style={{ fontSize: size }} textAnchor="middle">
      <textPath href={`#${id}`} startOffset="50%">{text}</textPath>
    </text>
  );
}

export function CakeWords({ message, icing, view, piped = false }: { message: string; icing: "dark" | "white"; view: string; piped?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lines = splitMessage(message);
  const two = lines.length === 2;
  const radii = two ? [188, 284] : [244];
  const arc = (r: number) => `M${-r},0A${r},${r} 0 0 0 ${r},0`;
  const plane = `translate(${TOP.x} ${TOP.y}) rotate(${TOP.tilt}) scale(1 ${TOP.flatten})`;
  return (
    <svg className={`words words-${icing}${piped ? " words-piped" : ""}`} viewBox={view} aria-hidden="true" focusable="false">
      <defs>
        {radii.map((r, i) => <path key={i} id={`${uid}a${i}`} d={arc(r)} />)}
        <filter id={`${uid}f`} x="-10%" y="-40%" width="120%" height="190%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.9" result="round" />
          <feSpecularLighting in="round" surfaceScale="3.6" specularConstant={icing === "dark" ? 0.5 : 0.3} specularExponent="22" lightingColor={icing === "dark" ? "#ffd2a6" : "#fff"} result="shine">
            <feDistantLight azimuth="235" elevation="48" />
          </feSpecularLighting>
          <feComposite in="shine" in2="SourceAlpha" operator="in" result="shine" />
          <feDropShadow in="SourceGraphic" dx="1.4" dy="3" stdDeviation="1.7" floodColor={icing === "dark" ? "#6b2a00" : "#1a0500"} floodOpacity="0.55" result="body" />
          <feMerge><feMergeNode in="body" /><feMergeNode in="shine" /></feMerge>
        </filter>
        {piped && radii.map((r, i) => (
          <mask key={i} id={`${uid}m${i}`} maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="900">
            <path className={`sweep sweep-${i}`} d={arc(r - 32)} pathLength={1} fill="none" stroke="#fff" strokeWidth="140" />
          </mask>
        ))}
      </defs>
      <g filter={`url(#${uid}f)`}>
        <g transform={plane}>
          {lines.map((line, i) => (
            <g key={i} mask={piped ? `url(#${uid}m${i})` : undefined}>
              <Line text={line} radius={radii[i]} max={two ? (i ? 98 : 80) : 120} span={two && !i ? 0.66 : 0.8} id={`${uid}a${i}`} />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
