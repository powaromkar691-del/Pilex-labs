"use client";

import { useEffect, useState } from "react";
import { Pic } from "./Pic";
import { isMonday, kolhapurNow } from "./menu";

const OPEN = 6;
const SHUT = 21;
const at = (h: number) => `${((h - OPEN) / (SHUT - OPEN)) * 100}%`;
const clock = (h: number) => {
  const m = Math.round((h % 1) * 60);
  const hour = Math.floor(h);
  return `${hour % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
};

/** `cold` marks things that are cut and set out, not baked at that hour. */
type Bake = { out: number; gone: number; note: string; cold?: boolean };
const rows: { name: string; about: string; bakes: Bake[] }[] = [
  { name: "Ladi pav", about: "Slab of 12", bakes: [{ out: 6.5, gone: 10.5, note: "Gone by 10:30" }, { out: 16.5, gone: 20, note: "Gone by 8" }] },
  { name: "Milk bread", about: "400 g loaf", bakes: [{ out: 7.5, gone: 21, note: "Sliced while you wait from 9 am, when it has cooled" }] },
  { name: "Croissants", about: "Butter, plain", bakes: [{ out: 9.5, gone: 13, note: "36 a day" }] },
  { name: "Khari", about: "Salted puff", bakes: [{ out: 10, gone: 21, note: "Stays crisp all day" }] },
  { name: "Cream slices", about: "Cut from the cakes", bakes: [{ out: 13, gone: 20, note: "Cut at 1, kept cold", cold: true }] },
  { name: "Biscuits", about: "Chocolate, nankhatai", bakes: [{ out: 15.5, gone: 21, note: "In time for chai" }] },
];
const band = [
  { name: "pav", w: 1000, h: 802, widths: [1000, 500] as [number, number], from: 6.5, to: 9.5, title: "Ladi pav", alt: "Glossy brown pav on a white plate beside a bowl of bhaji" },
  { name: "croissants", w: 1200, h: 800, widths: [1200, 600] as [number, number], from: 9.5, to: 13, title: "Croissants", alt: "Rows of deep brown croissants on baking paper" },
  { name: "slice", w: 1000, h: 1000, widths: [1000, 500] as [number, number], from: 13, to: 15.5, title: "Cream slices", alt: "A slice of red velvet cake with cream between the layers" },
  { name: "biscuits", w: 1200, h: 1143, widths: [1200, 600] as [number, number], from: 15.5, to: 21, title: "Biscuits", alt: "Chocolate chip biscuits on a wire rack beside an orange cup of milky chai" },
];

function sentence(now: Date) {
  const h = now.getUTCHours() + now.getUTCMinutes() / 60;
  const time = clock(h);
  if (isMonday(now)) return `It is ${time} on Monday in Kolhapur. The ovens are off today. Pav is back at 6:30 tomorrow morning.`;
  const all = rows.flatMap((r) => r.bakes.map((b) => ({ ...b, name: r.name }))).sort((a, b) => a.out - b.out);
  const warm = all.filter((b) => h >= b.out && h < b.out + 1 && !b.cold).pop();
  const next = all.find((b) => b.out > h);
  if (warm) return `It is ${time} in Kolhapur. ${warm.name}: out of the oven at ${clock(warm.out)}, so still warm.`;
  if (next) return `It is ${time} in Kolhapur. Next out: ${next.name.toLowerCase()}, at ${clock(next.out)}.`;
  return h < SHUT ? `It is ${time} in Kolhapur. Baking is done for today. Bread, khari and biscuits are on the shelf until 9 pm.` : `It is ${time} in Kolhapur and we are shut. Pav is out at 6:30 in the morning, except on Mondays.`;
}

export function OvenDay() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(kolhapurNow());
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  const h = now ? now.getUTCHours() + now.getUTCMinutes() / 60 : 0;
  const mark = now && !isMonday(now) && h >= OPEN && h <= SHUT;
  const hours = Array.from({ length: SHUT - OPEN + 1 }, (_, i) => OPEN + i);

  return (
    <>
      <div className="day-head">
        <h2>What comes out of the oven, and when</h2>
        <p className="day-now">{now ? sentence(now) : "The ovens run from 6:30 in the morning, Tuesday to Sunday."}</p>
      </div>

      <div className="day-chart">
        <p className="key"><span><i className="k-warm" />Still warm</span><span><i />On the shelf</span></p>
        <div className="band">
          {band.map((b) => (
            <figure key={b.name} style={{ left: at(b.from), width: `${((b.to - b.from) / (SHUT - OPEN)) * 100}%` }}>
              <Pic name={b.name} w={b.w} h={b.h} widths={b.widths} sizes="(max-width: 900px) 1px, 36vw" alt={b.alt} className={`band-${b.name}`} />
              <figcaption>{clock(b.from)}</figcaption>
            </figure>
          ))}
        </div>
        <div className="axis" aria-hidden="true">{hours.map((x) => <span key={x} style={{ left: at(x) }}>{x === OPEN ? "6 am" : x === 12 ? "noon" : x === SHUT ? "9 pm" : x % 12}</span>)}</div>
        <div className="rows">
          {rows.map((r) => (
            <div className="row" key={r.name}>
              <h3>{r.name}<small>{r.about}</small></h3>
              <div className="track">
                {r.bakes.map((b) => (
                  <p key={b.out} className="bar" style={{ left: at(b.out), width: `${((b.gone - b.out) / (SHUT - OPEN)) * 100}%`, ["--warm" as string]: b.cold ? "0%" : `${100 / (b.gone - b.out)}%` }}>
                    <span className="sr">Out at {clock(b.out)}, on the shelf until {clock(b.gone)}. </span><span className="bar-note">{b.note}</span>
                  </p>
                ))}
              </div>
            </div>
          ))}
          {mark && <div className="now-line" aria-hidden="true"><i style={{ left: at(h) }} /></div>}
        </div>
      </div>

      <ol className="day-list">
        {rows.flatMap((r) => r.bakes.map((b) => ({ r, b }))).sort((x, y) => x.b.out - y.b.out).map(({ r, b }) => {
          const photo = band.find((x) => x.from === b.out && x.title === r.name);
          return (
            <li key={`${r.name}${b.out}`} className={photo ? "has-photo" : undefined}>
              {photo && <Pic name={photo.name} w={photo.w} h={photo.h} widths={photo.widths} sizes="(max-width: 900px) 92vw, 1px" alt={photo.alt} className={`band-${photo.name}`} />}
              <b>{clock(b.out)}</b><div><h3>{r.name}</h3><p>{r.about}. {b.note}.</p></div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
