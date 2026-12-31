"use client";

import Link from "next/link";
import { useState } from "react";
import { industries } from "@/lib/industries";
import { product } from "@/lib/products";

export function IndustryPicker() {
  const [open, setOpen] = useState(0);
  return (
    <div className="picker">
      {industries.map((item, i) => (
        <div key={item.id} className={"picker-item" + (open === i ? " is-open" : "")} data-cord={item.cord}>
          <h3><button type="button" aria-expanded={open === i} aria-controls={"picker-" + item.id} onClick={() => setOpen(open === i ? -1 : i)}><span>{item.name}</span><i aria-hidden="true" /></button></h3>
          <div className="picker-body" id={"picker-" + item.id} inert={open !== i}>
            <div><p>{item.need}</p><p className="picker-start">Start with {item.start.map((slug, n) => <span key={slug}>{n > 0 && " or the "}{n === 0 && "the "}<Link href={"/products/" + slug}>{product(slug).name}</Link></span>)}</p></div>
          </div>
        </div>
      ))}
    </div>
  );
}
