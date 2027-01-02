"use client";
import { useEffect, useRef, useState } from "react";

const links = [
  ["Timetable", "#timetable"],
  ["Classes", "#classes"],
  ["Clay pit", "#clay-pit"],
  ["Membership", "#membership"],
  ["Find us", "#find-us"],
];

export function Menu() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <nav aria-label="Main">
      <button ref={button} type="button" className="menu-button" aria-expanded={open} aria-controls="ironroot-menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <ul id="ironroot-menu" className={open ? "is-open" : undefined}>
        {links.map(([name, href]) => (
          <li key={href}><a href={href} onClick={() => setOpen(false)}>{name}</a></li>
        ))}
      </ul>
    </nav>
  );
}
