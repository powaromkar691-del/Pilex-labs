"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";

type ShowState = {
  /** Scroll scenes are on. Off without JavaScript and with reduced motion, where every scene is laid out still. */
  live: boolean;
  /** The page has started, so the buttons work. */
  ready: boolean;
  playing: boolean;
  setPlaying: (on: boolean) => void;
  plan: string;
  setPlan: (plan: string) => void;
};

const Ctx = createContext<ShowState>({ live: false, ready: false, playing: false, setPlaying: () => {}, plan: "", setPlan: () => {} });
export const useShow = () => useContext(Ctx);
export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Show({ className, children }: { className: string; children: ReactNode }) {
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [plan, setPlan] = useState("");

  useIsoLayoutEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saver = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    const apply = () => {
      // Short screens, such as a phone on its side, cannot fit a pinned scene. They get the still layout.
      setLive(!still.matches && window.innerHeight >= 520);
      setPlaying(!still.matches && !saver);
    };
    apply();
    setReady(true);
    // Only a change of width counts: phone toolbars change the height while you scroll.
    let width = window.innerWidth;
    const turned = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      setLive(!still.matches && window.innerHeight >= 520);
    };
    still.addEventListener("change", apply);
    window.addEventListener("resize", turned);
    return () => { still.removeEventListener("change", apply); window.removeEventListener("resize", turned); };
  }, []);

  // The scenes make the page taller, so a link straight to a section needs one more jump.
  useEffect(() => {
    if (live && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [live]);

  const value = useMemo(() => ({ live, ready, playing, setPlaying, plan, setPlan }), [live, ready, playing, plan]);
  return <Ctx.Provider value={value}><div id="top" className={`d-nightshow ${className}${live ? " live" : ""}`}>{children}</div></Ctx.Provider>;
}
