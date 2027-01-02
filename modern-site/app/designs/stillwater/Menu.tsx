"use client";

import { useEffect, useRef, useState } from "react";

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

  const close = () => setOpen(false);
  return (
    <>
      <a className="sw-name" href="#top">Stillwater</a>
      <button ref={button} type="button" className="sw-menu-button" aria-expanded={open} aria-controls="sw-nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="sw-nav" aria-label="Main" className={open ? "is-open" : undefined}>
        <a href="#rooms" onClick={close}>Rooms</a>
        <a href="#day" onClick={close}>The day</a>
        <a href="#food" onClick={close}>Food</a>
        <a href="#reach" onClick={close}>Getting here</a>
      </nav>
    </>
  );
}
