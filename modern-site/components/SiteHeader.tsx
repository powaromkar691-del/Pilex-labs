"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { WHATSAPP } from "@/lib/site";

const main = [["Products", "/products"], ["Designs", "/templates"], ["Demos", "/work"], ["Pricing", "/pricing"]] as const;
const more = [["By type of business", "/solutions"], ["The studio", "/about"]] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname().replace(/\/$/, "");
  const current = (url: string) => (pathname === url ? ("page" as const) : pathname.startsWith(url + "/") ? ("true" as const) : undefined);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 900px)");
    const onWide = () => wide.matches && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    wide.addEventListener("change", onWide);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", close);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className={"header" + (scrolled ? " is-scrolled" : "") + (open ? " is-open" : "")}>
      <div className="header-bar">
        <Link className="brand" href="/home" aria-label="Knotframe Studio, home" onClick={(event) => {
          setOpen(false);
          if (pathname !== "/home") return;
          event.preventDefault();
          window.scrollTo({ top: 0 });
        }}>
          <BrandMark className="brand-mark" /><span>Knotframe</span>
        </Link>
        <nav className="header-nav" aria-label="Main">
          {main.map(([label, url]) => <Link key={url} href={url} aria-current={current(url)}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <a className="icon-button" href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Message us on WhatsApp"><WhatsAppIcon /></a>
          <Link className="header-cta" href="/contact">Order now</Link>
          <button ref={toggleRef} type="button" className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-controls="mobile-menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
        </div>
      </div>
      <div id="mobile-menu" className="mobile-menu" inert={!open}>
        <nav aria-label="Mobile">
          {main.map(([label, url], i) => <Link key={url} href={url} aria-current={current(url)} style={{ "--i": i } as React.CSSProperties} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        <div className="mobile-menu-more">
          {more.map(([label, url]) => <Link key={url} href={url} aria-current={current(url)} onClick={() => setOpen(false)}>{label}</Link>)}
          <Link className="button" href="/contact" onClick={() => setOpen(false)}>Order now</Link>
        </div>
      </div>
    </header>
  );
}
