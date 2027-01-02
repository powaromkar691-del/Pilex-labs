"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BeamLink } from "@/components/Beam";
import { SystemsDeck } from "@/components/SystemsDeck";
import { WordFlip } from "@/components/WordFlip";
import { useCords } from "@/components/useCords";
import { CORDS, endsPose, framePose, loosePose, shapePose, type CordState, type Placement } from "@/lib/cords";
import { product } from "@/lib/products";

// One word per cord, in cord order. The cord lights up while its word is showing.
const WORDS = ["website", "web store", "ERP", "stock app", "automation"];
const LOOSE_ENDS = ["Website", "Spreadsheets", "Calls", "Chats", "Paper records"];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

type Path = ReturnType<typeof loosePose>;
type Poses = { key: string; start: Path[]; knot: Path[]; loose: Path[]; at: Placement; looseAt: Placement; gap: number; radius: number };

/**
 * The home page's opening: five cords tied in a knot, then loose, then squared
 * into a frame around the workspace. The canvas stays put while the page scrolls.
 */
export function HomeStory({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const scatteredRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const poses = useRef<Poses | null>(null);
  const [word, setWord] = useState(0);
  const wordRef = useRef(0);
  const onWord = useCallback((i: number) => { wordRef.current = i; setWord(i); }, []);

  useCords(canvasRef, ({ stage, time, pointer, still }) => {
    const { width: W, height: H } = stage;
    const wide = W >= 900;
    const key = `${W}x${H}`;
    if (poses.current?.key !== key) {
      const gap = wide ? Math.min(19, Math.max(13, W * 0.0118)) : Math.max(8.5, W * 0.0245);
      const at = wide
        ? { x: W * 0.258, y: H * -0.02, size: Math.min(H * 0.39, W * 0.218) }
        : { x: W * 0.1, y: H * 0.235, size: Math.min(W * 0.36, H * 0.21) };
      const looseAt = wide ? { x: W * 0.075, y: 0, size: H * 0.4 } : { x: W * -0.24, y: H * 0.235, size: H * 0.18 };
      poses.current = {
        key, at, looseAt, gap, radius: gap * 0.47,
        start: CORDS.map((_, i) => loosePose(i, stage, { ...at, size: at.size * 1.1 })),
        knot: CORDS.map((_, i) => shapePose("knot", i, stage, at, gap)),
        loose: CORDS.map((_, i) => endsPose(i, stage, looseAt)),
      };
    }
    const p = poses.current;
    const stageBox = stageRef.current!.getBoundingClientRect();
    const cover = coverRef.current!.getBoundingClientRect();
    const scattered = scatteredRef.current!.getBoundingClientRect();
    const target = frameRef.current!.getBoundingClientRect();

    // Fully behind the price sheet: nothing to draw.
    if (cover.top <= stageBox.top && cover.bottom >= stageBox.bottom) return null;

    let state: Pick<CordState, "from" | "to" | "blend" | "tilt">;
    let active = -1;
    let looseness = 0;
    let calm = 1;
    const flat = { x: 0, y: 0, cx: 0, cy: 0 };

    if (cover.top > 0) {
      const t = still ? 1 : clamp(time / 2.6);
      active = t >= 1 ? wordRef.current : -1;
      state = { from: p.start, to: p.knot, blend: 1 - Math.pow(1 - t, 3), tilt: { x: pointer.y * 0.16 - 0.08, y: pointer.x * 0.22, cx: p.at.x, cy: p.at.y } };
      if (!wide) {
        // On phones the knot leaves with the text instead of sitting behind it.
        const up = Math.max(0, window.scrollY);
        const lift = (path: Path): Path => (u) => { const q = path(u); return [q[0], q[1] + up, q[2]]; };
        if (up) state = { ...state, from: state.from.map(lift), to: state.to.map(lift), tilt: { ...state.tilt, cy: p.at.y + up } };
      }
    } else {
      const k = clamp((H * 1.12 - target.top) / (H * 0.72));
      const tie = still ? (k > 0.5 ? 1 : 0) : ease(k);
      const untie = still ? 1 : ease(clamp((H - scattered.top) / (H * 0.85)));
      looseness = untie * (1 - clamp(tie * 3));
      calm = 1 - tie; // the finished frame holds still
      const cx = target.left + target.width / 2 - stageBox.left - W / 2;
      const cy = H / 2 - (target.top + target.height / 2 - stageBox.top);
      const pad = p.radius * 1.4;
      const frame = CORDS.map((_, i): Path => {
        const path = framePose(i, target.width + pad * 2, target.height + pad * 2, wide ? 26 : 20, p.gap);
        return (u) => { const q = path(u); return [q[0] + cx, q[1] + cy, q[2]]; };
      });
      state = tie > 0
        ? { from: p.loose, to: frame, blend: tie, tilt: flat }
        : { from: p.knot, to: p.loose, blend: untie, tilt: flat };
    }

    const full: CordState = { ...state, radius: p.radius, active, sway: still ? 0 : 3 * calm, time };

    // Tie a tag to the end of each cord.
    tagRefs.current.forEach((tag, i) => {
      if (!tag) return;
      tag.style.opacity = String(clamp((looseness - 0.6) * 2.5));
      if (looseness < 0.6) return;
      const q = p.loose[i](0);
      tag.style.transform = `translate(${W / 2 + q[0]}px, ${H / 2 - q[1]}px) translate(-50%, -50%)`;
    });
    return full;
  });

  return (
    <div className="story">
      <div className="story-stage" ref={stageRef} aria-hidden="true">
        <canvas ref={canvasRef} />
        <div className="loose-tags">{LOOSE_ENDS.map((name, i) => <span key={name} ref={(node) => { tagRefs.current[i] = node; }} data-cord={CORDS[i].id}>{name}</span>)}</div>
      </div>

      <section className="hero">
        <div className="wrap hero-inner">
          <h1>
            <span className="sr-only">Pick your website, web store, ERP, stock app or automation, and order it. Knotframe Studio, Kolhapur.</span>
            <span aria-hidden="true">Pick your<br />
              <span className="hero-word" style={{ "--word": `var(--${CORDS[word].id})` } as CSSProperties}><WordFlip words={WORDS} interval={2600} transitionDuration={0.62} onWord={onWord} /></span><br />
              Order it.
            </span>
          </h1>
          <p><b>Websites from {product("landing-page").price}.</b> Business cards, automation and ERP too. See the price, then order on WhatsApp. We set it up around how you work.</p>
          <div className="actions"><BeamLink href="/products">See the products</BeamLink><a className="link" href="#suite">Try the software</a></div>
        </div>
      </section>

      <div className="story-cover" ref={coverRef}>{children}</div>

      <section className="scattered" ref={scatteredRef} aria-labelledby="scattered-title">
        <div className="wrap">
          <div className="scattered-copy">
            <h2 id="scattered-title">When work is scattered, good work gets harder.</h2>
            <p>Stock is in a spreadsheet, customer history is in a phone and job updates are on paper. Enquiries go cold because nobody can see what is due.</p>
          </div>
        </div>
      </section>

      <section className="workspace" id="suite" aria-labelledby="workspace-title">
        <div className="wrap">
          <div className="workspace-copy">
            <h2 id="workspace-title">One ERP puts a frame around it.</h2>
            <p>One workspace for stock, customers, job cards and what needs doing next. Click through the modules here. The records are made up.</p>
          </div>
          <div className="workspace-frame" ref={frameRef}><SystemsDeck /></div>
          <div className="workspace-more"><p><small>From</small> {product("operations-suite").price}<span>or one module from {product("one-module-tool").price}</span></p><div className="actions"><Link className="button" href="/products/operations-suite">See the ERP software</Link><Link className="link" href="/products/operations-suite#try">Use the full demo</Link></div></div>
        </div>
      </section>
    </div>
  );
}
