"use client";

import { motion, useReducedMotion, useSpring, useTransform, type MotionStyle } from "framer-motion";
import localFont from "next/font/local";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Photo } from "@/components/Photo";
import { orderLink } from "@/lib/products";

const bodoni = localFont({ src: "../app/fonts/cards/bodoni-moda.woff2", weight: "400 900", variable: "--bodoni", preload: false, adjustFontFallback: "Times New Roman" });
const hanken = localFont({ src: "../app/fonts/cards/hanken-grotesk.woff2", weight: "100 900", variable: "--hanken", preload: false });
const gothic = localFont({ src: "../app/fonts/cards/league-gothic.woff2", weight: "400", variable: "--gothic", preload: false });
const pinyon = localFont({ src: "../app/fonts/cards/pinyon-script.woff2", weight: "400", variable: "--pinyon", preload: false, adjustFontFallback: "Times New Roman" });
const fonts = [bodoni, hanken, gothic, pinyon].map((font) => font.variable).join(" ");

type Details = { business: string; name: string; work: string; phone: string; email: string; place: string };
const keys = ["business", "name", "work", "phone", "email", "place"] as const;

/** Six ways of printing a card, each shown with the made-up business it was drawn for. */
const designs = [
  { id: "press", name: "Letterpress", look: "Black ink pressed into thick cotton paper, with red edges", sample: { business: "Marigold Bakehouse", name: "Asha Patil", work: "Head baker", phone: "00000 00000", email: "asha@example.com", place: "Shop 4, Market Yard, Kolhapur" } },
  { id: "foil", name: "Copper foil", look: "Copper foil on deep green paper", sample: { business: "Tarini Jewels", name: "Meera Joshi", work: "Goldsmith", phone: "00000 00000", email: "meera@example.com", place: "Gold Market, Kolhapur" } },
  { id: "engraved", name: "Engraved", look: "Navy script inside a pressed frame, on smooth white board", sample: { business: "Advocate", name: "Nandini Kulkarni", work: "Civil and property matters", phone: "00000 00000", email: "nandini@example.com", place: "Court Road, Kolhapur" } },
  { id: "gloss", name: "Spot gloss", look: "A clear gloss letter on matt black, seen when it catches the light", sample: { business: "Plinth & Court", name: "Kabir Shinde", work: "Principal architect", phone: "00000 00000", email: "kabir@example.com", place: "Lake View Road, Kolhapur" } },
  { id: "photo", name: "Photograph", look: "Your own work, printed edge to edge beside clean type", sample: { business: "Form & Field", name: "Rohan Desai", work: "Founder", phone: "00000 00000", email: "rohan@example.com", place: "Station Road, Kolhapur" } },
  { id: "board", name: "Grey board", look: "One big name in black on raw grey board, with orange edges", sample: { business: "Torque Works", name: "Sunil More", work: "Workshop manager", phone: "00000 00000", email: "sunil@example.com", place: "MIDC Road, Kolhapur" } },
] as const;
type Design = (typeof designs)[number];

const count = (text: string) => [...text].length;
/** Largest size, in hundredths of the card's width, at which `text` still fits `width`. `glyph` is the typeface's average letter width. */
const fit = (text: string, width: number, glyph: number, largest: number) => Math.min(largest, width / (Math.max(1, count(text)) * glyph)) + "cqw";

/** A marigold drawn in rings of petals, in one line weight, the way a block is cut for letterpress. */
const marigold = [[9, 6, 0], [12, 11, 0.5], [15, 16.5, 0], [18, 22.5, 0.5]].map(([petals, radius, turn]) => Array.from({ length: petals }, (_, n) => {
  const at = ((n + turn) / petals) * Math.PI * 2;
  const half = Math.PI / petals;
  const point = (angle: number, r: number) => `${(Math.cos(angle) * r).toFixed(2)} ${(Math.sin(angle) * r).toFixed(2)}`;
  return `M${point(at - half, radius - 5)}C${point(at - half * 1.1, radius)} ${point(at - half * 0.7, radius + 2.4)} ${point(at, radius + 1)}C${point(at + half * 0.7, radius + 2.4)} ${point(at + half * 1.1, radius)} ${point(at + half, radius - 5)}`;
}).join("")).join("");

function Face({ id, business, name, work, phone, email, place }: Details & { id: Design["id"] }) {
  const person = <p><b>{name}</b>{work}</p>;
  const reach = <p>{phone}<br />{email}<br />{place}</p>;
  if (id === "press") return <div className="face face-press"><svg viewBox="-26 -26 52 52" aria-hidden="true"><path d={marigold} /></svg><h3 style={{ fontSize: fit(business, 74, 0.53, 6.9) }}>{business}</h3><div>{person}{reach}</div></div>;
  if (id === "foil") return <div className="face face-foil"><span aria-hidden="true">{[...business][0]}</span><h3 style={{ fontSize: fit(business, 46, 0.53, 5.4) }}>{business}</h3><div>{person}{reach}</div></div>;
  if (id === "photo") return <div className="face face-photo"><div className="face-picture"><Photo name="stoneware-cups" sizes="(min-width: 900px) 20vw, 40vw" alt="" /></div><h3 style={{ fontSize: fit(business, 44, 0.54, 5) }}>{business}</h3><div>{person}{reach}</div></div>;
  if (id === "board") {
    const words = business.split(/\s+/);
    const middle = Math.ceil(words.length / 2);
    const lines = words.length > 1 ? [words.slice(0, words.length === 3 ? 1 : middle).join(" "), words.slice(words.length === 3 ? 1 : middle).join(" ")] : words;
    const longest = Math.max(...lines.map(count));
    return <div className="face face-board"><div>{person}{reach}</div><h3 style={{ fontSize: fit("x".repeat(longest), 88, 0.39, lines.length > 1 ? 18 : 30) }}>{lines.map((line, i) => <span key={i}>{line} </span>)}</h3></div>;
  }
  if (id === "engraved") return <div className="face face-engraved"><h3 style={{ fontSize: fit(name, 66, 0.4, 10.4) }}>{name}</h3><p><b>{business}</b>{work}</p><div><p>{place}</p><p>{phone}<br />{email}</p></div></div>;
  return <div className="face face-gloss"><span aria-hidden="true">{[...business][0]}</span><h3 style={{ fontSize: fit(business, 54, 0.54, 4.6) }}>{business}</h3><div>{person}{reach}</div></div>;
}

/** A business card that fills in as you type. Nothing typed here leaves the page. */
export function LiveCard({ productName }: { productName: string }) {
  const [typed, setTyped] = useState<Details>({ business: "", name: "", work: "", phone: "", email: "", place: "" });
  const [id, setId] = useState<Design["id"]>("press");
  const design = designs.find((d) => d.id === id)!;
  const filled = (d: Design) => Object.fromEntries(keys.map((key) => [key, typed[key].trim() || d.sample[key]])) as Details;
  const shown = filled(design);
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  // At rest the pile is seen from the side, like a photograph. It turns to face you when you point at it or type.
  const [facing, setFacing] = useState(false);
  const spring = { stiffness: 90, damping: 20 };
  const turn = useSpring(0, spring);
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const rotateX = useTransform(() => 40 * (1 - turn.get()) - y.get() * 20);
  const rotateZ = useTransform(() => -17 * (1 - turn.get()));
  const rotateY = useTransform(() => x.get() * 24);
  const scale = useTransform(() => 0.97 + 0.03 * turn.get());
  const light = useTransform(() => `${34 + turn.get() * 16 + (x.get() - y.get()) * 70}%`);
  const face = (on: boolean) => {
    setFacing(on);
    if (still) return;
    turn.set(on ? 1 : 0);
    if (!on) { x.set(0); y.set(0); }
  };
  const tilt = (e: PointerEvent) => {
    if (still || e.pointerType === "touch") return;
    const box = ref.current!.getBoundingClientRect();
    x.set((e.clientX - box.left) / box.width - 0.5);
    y.set((e.clientY - box.top) / box.height - 0.5);
  };
  const field = (key: keyof Details, label: string, max: number, type = "text") => (
    <label><span>{label}</span><input value={typed[key]} type={type} maxLength={max} placeholder={design.sample[key]} autoComplete="off" onChange={(e) => setTyped((old) => ({ ...old, [key]: e.target.value }))} /></label>
  );

  return (
    <div className={"live-card " + fonts}>
      <div className="roped"><div className={"live-stage on-" + id} ref={ref} onPointerEnter={(e) => { if (e.pointerType !== "touch") face(true); }} onPointerMove={tilt} onPointerLeave={(e) => { if (e.pointerType !== "touch") face(false); }} onClick={() => { if (!window.matchMedia("(hover: hover)").matches) face(!facing); }}>
        <motion.div className={"card-pile stock-" + id} style={still ? undefined : ({ rotateX, rotateZ, rotateY, scale, "--light": light } as MotionStyle)} role="img" aria-label={`${design.name} example. ${design.look}. Printed with: ${keys.map((key) => shown[key]).join(", ")}`}>
          <i className="pile-shadow" />
          {[2, 1, 0].map((n) => <div key={n} className={"pile-card pile-" + n}>{Array.from({ length: 6 }, (_, k) => <i key={k} style={{ transform: `translateZ(${k - 6}px)` }} />)}{n === 0 && <div className="card-box"><Face id={id} {...shown} /></div>}</div>)}
        </motion.div>
      </div></div>
      <fieldset className="card-choices">
        <legend>Choose a design</legend>
        {designs.map((d) => (
          <label key={d.id}>
            <input type="radio" name="card-design" value={d.id} checked={id === d.id} onChange={() => setId(d.id)} aria-label={`${d.name}. ${d.look}`} />
            <span className={"card-box stock-" + d.id} style={{ "--light": "42%" } as CSSProperties} aria-hidden="true"><Face id={d.id} {...filled(d)} /></span>
            <span className="card-choice-name" aria-hidden="true">{d.name}</span>
          </label>
        ))}
      </fieldset>
      <p className="card-look" role="status">{design.look}.</p>
      <div className="live-fields" onFocus={() => face(true)} onBlur={() => face(false)}>{field("business", "Business name", 32)}{field("name", "Your name", 32)}{field("work", "What you do", 32)}{field("phone", "Phone number", 18, "tel")}{field("email", "Email", 36, "email")}{field("place", "Address", 42)}</div>
      <p className="live-note">Examples we drew, for made-up businesses. Your logo goes on yours. We send the print-ready file; pressing, foil and gloss are done by your printing shop, if it offers them. What you type stays on this page. <Link className="link" href={orderLink(`${productName}, ${design.name} design`)}>Order the {design.name} design</Link></p>
    </div>
  );
}
