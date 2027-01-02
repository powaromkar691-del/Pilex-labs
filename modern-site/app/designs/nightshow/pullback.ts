"use client";

import { useRef, useState } from "react";
import { bandAt, ease, span, useScene } from "./scene";

/** One photograph fills the screen, the shutter falls, then the camera pulls back to show what hangs around it. */
export function usePullback(focus: { wide: [number, number]; tall: [number, number] }, timing = { shut: [0.04, 0.4], pull: [0.46, 0.94] }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const still = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const geo = useRef({ vh: 1, band: 1, K: 1, cx: 0, cy: 0, top: 0, h: 1 });
  const [covered, setCovered] = useState(false);

  const measure = () => {
    const g = group.current!, was = g.style.transform;
    g.style.transform = "none";
    const S = stage.current!.getBoundingClientRect(), G = g.getBoundingClientRect(), s = slot.current!.getBoundingClientRect();
    g.style.transform = was;
    const head = parseFloat(getComputedStyle(g).marginTop) || 0; // the header covers this much of the screen
    const K = Math.max(S.width / s.width, (S.height - head) / s.height, 1.0001);
    const [fx, fy] = S.width / S.height <= 0.8 ? focus.tall : focus.wide;
    const x0 = -(s.width * K - S.width) * fx, y0 = head - (s.height * K - S.height + head) * fy;
    // The point that does not move while zooming, from the group's corner.
    const cx = (x0 - (G.left - S.left) - K * (s.left - G.left)) / (1 - K), cy = (y0 - (G.top - S.top) - K * (s.top - G.top)) / (1 - K);
    geo.current = { vh: S.height, band: S.height * 0.22, K, cx, cy, top: y0, h: s.height };
    g.style.transformOrigin = `${cx}px ${cy}px`;
  };

  const draw = (p: number) => {
    const g = geo.current;
    const top = bandAt(span(p, timing.shut[0], timing.shut[1]), g.vh, g.band);
    const done = top >= g.vh, edge = top + g.band / 2;
    band.current!.style.transform = `translate3d(0,${top}px,0)`;
    band.current!.style.visibility = top <= -g.band || done ? "hidden" : "visible";
    const local = (edge - g.top) / g.K;
    still.current!.style.visibility = edge <= 0 ? "hidden" : "visible";
    still.current!.style.clipPath = done ? "none" : `inset(0 0 ${Math.max(0, g.h - local)}px 0)`;
    setCovered(done);
    group.current!.style.transform = `scale(${Math.pow(g.K, 1 - ease(span(p, timing.pull[0], timing.pull[1])))})`;
  };

  const clear = () => {
    for (const r of [group, still, band]) r.current?.removeAttribute("style");
    setCovered(false);
  };
  useScene(section, draw, measure, clear);
  return { section, stage, group, slot, still, band, covered };
}
