"use client";

import { useState } from "react";

const links = [["#pieces", "Pieces"], ["#bridal", "Bridal"], ["#made", "Made to order"], ["#repairs", "Repairs"]];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className={open ? "head open" : "head"} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <a className="mark" href="#top">Tarini &amp; Daughters</a>
      <nav id="tarini-menu" aria-label="Main">
        {links.map(([href, text]) => <a key={href} href={href} onClick={() => setOpen(false)}>{text}</a>)}
      </nav>
      <a className="head-visit" href="#visit" onClick={() => setOpen(false)}>Book a visit</a>
      <button type="button" className="menu" aria-expanded={open} aria-controls="tarini-menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
    </header>
  );
}
