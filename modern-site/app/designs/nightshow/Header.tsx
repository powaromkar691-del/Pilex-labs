"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useShow } from "./Show";

const links = [["Weddings", "#weddings"], ["Portraits", "#portraits"], ["Products", "#products"], ["Prices", "#prices"]];

export function Header() {
  const { playing, setPlaying, ready } = useShow();
  const [solid, setSolid] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const check = () => setSolid(window.scrollY > window.innerHeight * 0.5);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  useEffect(() => {
    const close = (e: Event) => {
      const el = menu.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent) {
        if (e.key === "Escape") { el.open = false; el.querySelector("summary")?.focus(); }
      } else if (!el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener("keydown", close);
    document.addEventListener("click", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("click", close); };
  }, []);

  return (
    <header className={`head${solid ? " solid" : ""}`}>
      <a className="head-name" href="#top">Night Show</a>
      <nav className="head-links" aria-label="Main">
        {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      {ready && (
        <button type="button" className="head-play needs-js" onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          <span>{playing ? "Pause" : "Play"} video</span>
        </button>
      )}
      <details className="head-menu" ref={menu}>
        <summary>Menu</summary>
        <nav aria-label="Main menu" onClick={() => { if (menu.current) menu.current.open = false; }}>
          {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          <a href="#date">Ask for a date</a>
        </nav>
      </details>
    </header>
  );
}
