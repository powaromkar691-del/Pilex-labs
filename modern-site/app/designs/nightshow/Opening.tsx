"use client";

import { useRef, useState } from "react";
import { Clip, Pic } from "./Clip";
import { bandAt, ease, mix, span, useScene } from "./scene";

// Where the couple stands inside each picture, in that picture's own pixels.
const WIDE = { w: 1600, h: 1000, x: 708, y: 62, cw: 640, ch: 800 };
const TALL = { w: 720, h: 1280, x: 62, y: 352, cw: 620, ch: 775 };
const MAT = 14;

// Wide screens keep these beside the print. Upright screens have no room, so they come after the scene.
const facts = (
  <dl className="facts">
    <div><dt>Hours</dt><dd>5 to 18, over one day or two</dd></div>
    <div><dt>Edited photos</dt><dd>250 to 800, each one corrected by hand</dd></div>
    <div><dt>Ready in</dt><dd>20 photos in 3 days, all of them in 5 weeks</dd></div>
    <div><dt>Notice</dt><dd>30 days, more for November to February</dd></div>
  </dl>
);

export function Opening() {
  const section = useRef<HTMLElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const mat = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const still = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const geo = useRef({ vw: 1, vh: 1, band: 1, x: 0, y: 0, w: 1, h: 1, tx: 0, ty: 0, k: 1 });
  const [covered, setCovered] = useState(false);

  const measure = () => {
    const box = hero.current!.getBoundingClientRect();
    const to = slot.current!.getBoundingClientRect();
    const vw = box.width, vh = box.height;
    const pic = vw / vh <= 0.8 ? TALL : WIDE;
    const s = Math.max(vw / pic.w, vh / pic.h);
    const [px, py] = getComputedStyle(still.current!.querySelector("img")!).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const x = Math.max(0, pic.x * s - (pic.w * s - vw) * px), y = pic.y * s - (pic.h * s - vh) * py;
    const w = Math.min(pic.cw * s, vw - x), h = Math.min(pic.ch * s, vh - y);
    // The print keeps the slot's proportions, so nothing is stretched.
    const k = (to.height - MAT * 2) / h, k2 = (to.width - MAT * 2) / w, scale = Math.max(k, k2);
    const nw = (to.width - MAT * 2) / scale, nh = (to.height - MAT * 2) / scale;
    const nx = x + (w - nw) / 2, ny = y + (h - nh) * 0.06;
    geo.current = { vw, vh, band: vh * 0.22, x: nx, y: ny, w: nw, h: nh, k: scale, tx: to.left - box.left + MAT - nx * scale, ty: to.top - box.top + MAT - ny * scale };
  };

  const draw = (p: number) => {
    const g = geo.current;
    const top = bandAt(span(p, 0.03, 0.42), g.vh, g.band);
    const done = top >= g.vh, upper = Math.max(0, top + g.band / 2);
    band.current!.style.transform = `translate3d(0,${top}px,0)`;
    band.current!.style.visibility = top <= -g.band || done ? "hidden" : "visible";
    still.current!.style.clipPath = done ? "none" : `inset(0 0 ${Math.max(0, g.vh - upper)}px 0)`;
    still.current!.style.visibility = upper <= 0 ? "hidden" : "visible";
    words.current!.style.clipPath = `inset(${Math.min(g.vh, upper)}px 0 0 0)`;
    words.current!.style.visibility = done ? "hidden" : "visible";
    setCovered(done);

    const q = ease(span(p, 0.5, 0.94));
    const k = mix(1, g.k, q);
    frame.current!.style.transform = `translate3d(${g.tx * q}px,${g.ty * q}px,0) scale(${k})`;
    const inset = (m: number) => `inset(${g.y * q - m}px ${(g.vw - g.x - g.w) * q - m}px ${(g.vh - g.y - g.h) * q - m}px ${g.x * q - m}px)`;
    media.current!.style.clipPath = q > 0 ? inset(0) : "none";
    mat.current!.style.clipPath = inset((MAT / k) * span(q, 0, 0.25) - 80); // the mat is 80px larger on every side
    mat.current!.style.visibility = q > 0 ? "visible" : "hidden";
  };

  const clear = () => {
    for (const r of [band, still, words, frame, media, mat]) r.current?.removeAttribute("style");
    setCovered(false);
  };
  useScene(section, draw, measure, clear);

  return (<>
    <section className="scene opening" ref={section}>
      <span className="anchor" id="weddings" />
      <div className="stage">
        <div className="hero" ref={hero}>
          <div className="frame" ref={frame}>
            <div className="mat" ref={mat} />
            <div className="media" ref={media}>
              <Clip name="opening" tall width={1600} height={1000} covered={covered} eager />
              <div className="still live-only" ref={still} aria-hidden="true">
                <picture>
                  <source media="(max-aspect-ratio: 4/5)" srcSet="/designs/nightshow/opening-still-tall-720.webp" width={720} height={1280} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/designs/nightshow/opening-still-1600.webp" width={1600} height={1000} alt="" decoding="async" />
                </picture>
              </div>
            </div>
          </div>
          <div className="words" ref={words}>
            <p className="title"><span>Night</span> <span>Show</span><span className="title-mr" lang="mr">नाइट शो</span></p>
            <div className="intro">
              <h1>Photographs worth holding still for</h1>
              <p>Weddings, portraits, families and products in Kolhapur. Short wedding films too.</p>
              <a className="btn" href="#date">Ask for a date</a>
            </div>
          </div>
          <div className="band live-only" ref={band} />
        </div>
        <div className="wall">
          <div className="print" ref={slot}>
            <Pic name="opening-still" widths={[1600]} width={1600} height={1000} sizes="160vw" alt="A bride and groom at night. The groom, in a red and white turban, kisses the bride on the forehead." />
          </div>
          <div className="wall-text">
            <h2>Weddings</h2>
            <p className="lead">It can rain, the power can go, the baraat can be two hours late. We keep photographing, and this is what you keep.</p>
            {facts}
          </div>
        </div>
      </div>
    </section>
    <div className="below moon">{facts}</div>
  </>);
}
