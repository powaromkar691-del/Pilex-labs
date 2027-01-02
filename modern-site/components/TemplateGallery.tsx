"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { MiniSite } from "@/components/MiniSite";
import { orderLink, product } from "@/lib/products";
import { templates, type Template } from "@/lib/templates";

const filters = ["All", ...new Set(templates.map((t) => t.category))];

export function TemplateGallery() {
  const still = useReducedMotion();
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState<Template | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const visible = useMemo(() => (filter === "All" ? templates : templates.filter((t) => t.category === filter)), [filter]);

  // A native modal dialog handles focus, Escape and the inert page behind it.
  useEffect(() => {
    if (!active) return;
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [active]);

  return (
    <>
      <div className="filters" role="group" aria-label="Filter by kind of business">
        {filters.map((f) => <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? "concept" : "concepts"} shown</p>
      <div className={"gallery" + (filter === "All" ? "" : " gallery-one")}>
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((item) => (
            <motion.article key={item.id} id={item.id} layout={!still} className="gallery-item" initial={still ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={still ? undefined : { opacity: 0, scale: 0.97 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
              {item.page ? <a className="gallery-open" href={item.page} aria-label={`Open ${item.name}`}><MiniSite item={item} /></a> : <button type="button" className="gallery-open" onClick={() => setActive(item)} aria-label={`Preview ${item.name}`}><MiniSite item={item} /></button>}
              <div className="gallery-copy"><h2>{item.name}</h2><p className="gallery-kind">{item.kind}</p><p>{item.description}{item.by && <> Open-source template by <a href={item.by.url} rel="noopener">{item.by.name}</a>.</>}</p><div className="gallery-links">{item.page ? <><a className="link" href={item.page}>Open the full page</a><Link className="link" href={orderLink("Website, " + item.name + " design")}>Order this design</Link></> : <button type="button" className="link" onClick={() => setActive(item)}>Look closer</button>}</div></div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      {filter === "All" && <p className="gallery-next">Every business shown here is made up. Tell us your trade and we’ll suggest the closest start.</p>}

      {active && (
        <dialog ref={dialogRef} className="preview" aria-labelledby="preview-title" onClose={() => setActive(null)} onMouseDown={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
          <div className="preview-inner">
            <header><h2 id="preview-title">{active.name}</h2><p>{active.kind}</p><button type="button" className="icon-button" onClick={() => dialogRef.current?.close()} aria-label="Close preview"><X size={24} /></button></header>
            <div className="preview-window" tabIndex={0} role="region" aria-label={`${active.name} page preview, scrolls`}><MiniSite item={active} /></div>
            <div className="preview-details">
              <div><h3>Pages</h3><ul>{active.pages.map((page) => <li key={page}>{page}</li>)}</ul></div>
              <div><h3>What it’s built around</h3><ul>{active.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
              <div><p>An original design, not a client project. Use it for a landing page from {product("landing-page").price}, a business website from {product("business-website").price} or an online store from {product("online-store").price}.</p><Link className="button" href={orderLink("Website, " + active.name + " design")}>Order {active.name}</Link></div>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
