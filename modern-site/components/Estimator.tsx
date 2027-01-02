"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { estimateBases, estimateExtras } from "@/lib/pricing";

const rupees = (value: number) => "₹" + Math.round(value).toLocaleString("en-IN");
const groups = ["Website", "Design", "Automation", "Software"] as const;

/** Adds up the published starting prices. It never invents a number. */
export function Estimator() {
  const [baseId, setBaseId] = useState<string>("business");
  const [extras, setExtras] = useState<string[]>([]);
  const still = useReducedMotion();
  const base = estimateBases.find((b) => b.id === baseId)!;
  const chosen = estimateExtras.filter((e) => extras.includes(e.id));
  const from = base.from + chosen.reduce((sum, e) => sum + e.from, 0);
  const to = base.to === null ? null : base.to + chosen.reduce((sum, e) => sum + e.to, 0);

  const [shown, setShown] = useState<number>(from);
  const last = useRef<number>(from);
  useEffect(() => {
    if (still) { setShown(from); last.current = from; return; }
    const run = animate(last.current, from, { duration: 0.5, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { last.current = v; setShown(v); } });
    return () => run.stop();
  }, [from, still]);

  const summary = [base.service, ...chosen.map((e) => e.label)].join(" + ");
  const service = summary.length <= 120 ? summary : base.service;

  return (
    <div className="estimator">
      <div className="estimator-form">
        <h2 id="estimate-title">Work out your price.</h2>
        <fieldset>
          <legend>Which product?</legend>
          {groups.map((group) => (
            <div key={group} className="choice-row"><span>{group}</span><div>
              {estimateBases.filter((b) => b.group === group).map((b) => <label key={b.id} className="choice"><input type="radio" name="base" value={b.id} checked={baseId === b.id} onChange={() => setBaseId(b.id)} /><span>{b.label}</span></label>)}
            </div></div>
          ))}
        </fieldset>
        <fieldset>
          <legend>Anything extra?</legend>
          <div className="choice-list">{estimateExtras.map((e) => (
            <label key={e.id} className="choice"><input type="checkbox" checked={extras.includes(e.id)} onChange={() => setExtras((list) => list.includes(e.id) ? list.filter((x) => x !== e.id) : [...list, e.id])} /><span>{e.label}</span></label>
          ))}</div>
        </fieldset>
      </div>
      <div className="estimator-total">
        <p>Starts from</p>
        <p className="estimator-number" aria-hidden="true">{rupees(shown)}</p>
        <p className="sr-only" role="status">Starts from {rupees(from)}</p>
        <p className="estimator-range">{to ? `Typical range up to ${rupees(to)}` : "Final price depends on the agreed scope"}</p>
        <ul><li><span>{base.label}</span><span>{rupees(base.from)}</span></li>{chosen.map((e) => <li key={e.id}><span>{e.label}</span><span>{rupees(e.from)}</span></li>)}</ul>
        <Link className="button" href={"/contact?service=" + encodeURIComponent(service)}>Order this</Link>
        <p className="fine">An indication from our published starting prices, not a quotation. Taxes and third-party charges are separate.</p>
      </div>
    </div>
  );
}
