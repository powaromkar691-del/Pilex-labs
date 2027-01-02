"use client";
import { useEffect, useRef, useState } from "react";
import { clock, shopState, useNow } from "./time";

const links = [["#hours", "Opening hours"], ["#prescription", "Prescription"], ["#delivery", "Delivery"], ["#refill", "Monthly refill"], ["#shop", "In the shop"]];

export function Top() {
  const now = useNow();
  const state = now && shopState(now);
  const [menu, setMenu] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); button.current?.focus(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [menu]);
  return (
    <div className="top" data-lamp={state && !state.open ? "off" : "on"}>
      <header>
        <a className="name" href="#top">Green Lamp Pharmacy<span lang="mr">ग्रीन लॅम्प फार्मसी</span></a>
        <button ref={button} className="menu-button" aria-expanded={menu} aria-controls="gl-menu" onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"}</button>
        <nav id="gl-menu" aria-label="Main" data-open={menu}>
          {links.map(([href, text]) => <a key={href} href={href} onClick={() => setMenu(false)}>{text}</a>)}
        </nav>
      </header>
      <div className="stage">
      <div className="scene" aria-hidden="true">
        <picture>
          <source media="(max-width: 760px)" srcSet="/designs/greenlamp/hero-tall-off-720.webp 720w, /designs/greenlamp/hero-tall-off-1080.webp 1080w" sizes="100vw" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/designs/greenlamp/hero-off-1600.webp" srcSet="/designs/greenlamp/hero-off-800.webp 800w, /designs/greenlamp/hero-off-1600.webp 1600w" sizes="100vw" width={1600} height={1200} alt="" loading="eager" />
        </picture>
        <picture className="lit">
          <source media="(max-width: 760px)" srcSet="/designs/greenlamp/hero-tall-on-720.webp 720w, /designs/greenlamp/hero-tall-on-1080.webp 1080w" sizes="100vw" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/designs/greenlamp/hero-on-1600.webp" srcSet="/designs/greenlamp/hero-on-800.webp 800w, /designs/greenlamp/hero-on-1600.webp 1600w" sizes="100vw" width={1600} height={1200} alt="" loading="eager" fetchPriority="high" />
        </picture>
      </div>
      <div className="hero">
        <h1>When the lamp is on, we are open.</h1>
        <p className="state">{!state ? "Open every day from early till late" : state.open ? `Open now, until ${clock(state.until)}` : `Closed now. The lamp comes on at ${state.next}`}</p>
        <p className="lead">Medicines, home delivery and a pharmacist at the counter in Kolhapur.</p>
        <div className="actions">
          <a className="button lamp" href="#prescription">Get a prescription ready</a>
          <a className="button clear" href="tel:0000000000">Call 00000 00000</a>
        </div>
      </div>
      </div>
    </div>
  );
}
