"use client";
import { useEffect, useRef, useState } from "react";
import { Pic, type PicName } from "./Pic";

/* Drawn at 10 units to the foot. The plot is 60 x 40 ft, so the drawing is 600 x 400.
   Every room below is its clear inside size, wall face to wall face. */
type Box = [x: number, y: number, w: number, h: number];
type Room = { id: string; name: string; label: string[]; at: [number, number]; box: Box; size: string; area: string; photo: PicName; alt: string; floor: string; walls: string; opens: string; note: string };

const rooms: Room[] = [
  { id: "dining", name: "Kitchen and dining", label: ["Kitchen", "and dining"], at: [287, 94], box: [252.5, 57.5, 160, 115], size: "16 ft 0 in × 11 ft 6 in", area: "184 sq ft", photo: "dining", alt: "Long teak dining table on a polished white floor, with sliding doors open to a black basalt garden wall", floor: "White cement, machine polished", walls: "White lime wash over sand-faced plaster", opens: "11 ft of teak sliding doors to the court", note: "The table seats eight and looks straight at the basalt boundary wall, so lunch is lit from the court and not from the road." },
  { id: "sitting", name: "Sitting room", label: ["Sitting room"], at: [177, 300], box: [107.5, 177.5, 140, 165], size: "14 ft 0 in × 16 ft 6 in", area: "231 sq ft", photo: "sitting", alt: "Cane chair and turned wood table on a grey cement floor beside a small pool and banana plants", floor: "Grey cement (IPS), wax polished", walls: "Dark stained teak panels on the south side", opens: "14 ft of the court, with no sill to step over", note: "The floor runs straight out to the edge of the pool. A covered drain along the door line takes the monsoon rain." },
  { id: "court", name: "Water court", label: ["Water court"], at: [333, 198], box: [252.5, 177.5, 160, 172.5], size: "16 ft 0 in × 17 ft 3 in", area: "276 sq ft, open to the sky", photo: "court", alt: "Narrow pool and timber deck between two white wings of the house at dusk, with an open stair on the far wall", floor: "Hardwood deck around a 6 × 10 ft pool", walls: "White lime plaster, steel stair rail", opens: "The sky. The open stair goes up to two bedrooms", note: "Every main room on the ground floor borrows its light and air from here, which is why the side walls need so few windows." },
  { id: "bedroom", name: "Bedroom", label: ["Bedroom"], at: [480, 205], box: [417.5, 177.5, 125, 165], size: "12 ft 6 in × 16 ft 6 in", area: "206 sq ft", photo: "bedroom", alt: "Low teak bed against a teak wall, with a wide window on to plants and a dark stone wall", floor: "Honed cream stone, 2 × 2 ft", walls: "Teak boards behind the bed, lime wash elsewhere", opens: "9 ft window to a 5 ft planted strip", note: "On the ground floor for parents. No step from the front door to this room." },
  { id: "bath", name: "Bathroom", label: ["Bath"], at: [470, 99], box: [417.5, 57.5, 80, 70], size: "8 ft 0 in × 7 ft 0 in", area: "56 sq ft", photo: "bath", alt: "Grey stone bathroom with two black basins on a wood cabinet and a white bath", floor: "Grey stone, rough finish", walls: "The same stone up to the ceiling", opens: "High window to the north side", note: "Two basins on one teak cabinet. The plumbing wall is shared with the wash area." },
  { id: "study", name: "Study", label: ["Study"], at: [135, 104], box: [107.5, 57.5, 100, 65], size: "10 ft 0 in × 6 ft 6 in", area: "65 sq ft", photo: "study", alt: "Wooden desk and chair against a white wall with window light falling across it", floor: "Oiled wood boards", walls: "White lime wash", opens: "6 ft 6 in window to the north, for even light", note: "Next to the front door, so a client or a tutor can come and go without crossing the house." },
];

const quiet: { label: string; at: [number, number]; box: Box }[] = [
  { label: "Puja", at: [230, 84], box: [212.5, 57.5, 35, 65] },
  { label: "Entrance", at: [200, 153], box: [107.5, 127.5, 140, 45] },
  { label: "Wash", at: [522.5, 94], box: [502.5, 57.5, 40, 70] },
  { label: "Dressing", at: [492, 156], box: [417.5, 132.5, 125, 40] },
];

const rect = ([x, y, w, h]: Box) => `M${x} ${y}h${w}v${h}h${-w}z`;
const walls = rect([100, 50, 450, 300]) + [...rooms, ...quiet].map((r) => rect(r.box)).join("");

/* Openings cut through the walls, then the windows set back into them. */
const openings: Box[] = [
  [99, 134, 9.5, 34], [247, 190, 6, 140], [265, 172, 110, 6], [160, 172, 50, 6], [247, 133, 6, 34], [170, 122, 28, 6], [217, 122, 26, 6],
  [412, 137, 6, 31], [462, 127, 28, 6], [509, 127, 27, 6], [425, 172, 32, 6], [542, 72, 9, 36],
];
const windowsAcross: Box[] = [[125, 50, 65, 7.5], [290, 50, 85, 7.5], [440, 50, 32, 7.5], [435, 342.5, 90, 7.5]];
const windowsDown: Box[] = [[100, 215, 7.5, 90]];
const plants: [number, number, number][] = [[262, 374, 13], [286, 381, 10], [310, 372, 14], [338, 382, 11], [364, 372, 13], [390, 380, 10], [440, 378, 9], [466, 372, 11], [494, 380, 9], [522, 373, 12], [30, 32, 12], [62, 24, 9], [84, 40, 8]];

function Plant({ x, y, r }: { x: number; y: number; r: number }) {
  const d = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + x, b = a + 0.35, p = (n: number, k: number) => `${(x + Math.cos(n) * k).toFixed(1)} ${(y + Math.sin(n) * k).toFixed(1)}`;
    return `M${x} ${y}Q${p(b, r * 0.7)} ${p(a, r)}Q${p(a - 0.35, r * 0.7)} ${x} ${y}`;
  }).join("");
  return <path d={d} />;
}

export function Plan() {
  const [id, setId] = useState("dining");
  const [drawing, setDrawing] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const room = rooms.find((r) => r.id === id)!;

  // The walls are chalked in once, the first time the drawing comes into view.
  useEffect(() => {
    const el = svg.current;
    if (!el || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setDrawing(true); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="plan">
      <div className="plan-sheet">
        <svg ref={svg} viewBox="0 0 600 400" className={drawing ? "plan-svg drawing" : "plan-svg"} role="img" aria-label="Ground floor plan of the Water Court House on a 60 by 40 foot plot. Sitting room, kitchen and dining, and bedroom stand on three sides of an open water court. The study, puja and entrance face the road on the west. Use the room buttons below the drawing to read about each room.">
          <g className="p-site">
            <path className="p-plot" d="M0 200V172M0 130V0H600V400H0V305" />
            {plants.map(([x, y, r]) => <Plant key={`${x}-${y}`} x={x} y={y} r={r} />)}
            <path d="M0 134H78M0 168H78M78 126h22v50h-22zM85 126v50M92 126v50" />
            <path d="M38 78h18v18h-18zM42 82h10v10h-10z" />
            <rect x="20" y="210" width="58" height="150" rx="14" /><path d="M26 250q23 -9 46 0M26 325q23 8 46 0M26 250v75M72 250v75" />
          </g>
          {rooms.map((r) => <path key={r.id} d={rect(r.box)} className={r.id === id ? "p-room on" : "p-room"} onClick={() => setId(r.id)} />)}
          <path className="p-walls" d={walls} fillRule="evenodd" />
          <path className="p-line" d={walls} pathLength={1} aria-hidden="true" />
          {openings.map((b) => <path key={b.join()} className="p-cut" d={rect(b)} />)}
          {[...windowsAcross, ...windowsDown].map((b) => <path key={b.join()} className="p-cut" d={rect(b)} />)}
          <g className="p-fit">
            {windowsAcross.map(([x, y, w, h]) => <path key={x} d={`M${x} ${y + 1}h${w}M${x} ${y + h / 2}h${w}M${x} ${y + h - 1}h${w}`} />)}
            {windowsDown.map(([x, y, w, h]) => <path key={y} d={`M${x + 1} ${y}v${h}M${x + w / 2} ${y}v${h}M${x + w - 1} ${y}v${h}`} />)}
            {/* sliding doors */}
            <path d="M248.5 190v50M251.5 236v50M248.5 282v48M265 173.5h40M301 176.5h40M337 173.5h38" />
            {/* hinged doors */}
            <path d="M107.5 134h33a33 33 0 0 1 -33 34M170 127.5v-28a28 28 0 0 1 28 28M217 127.5v-26a26 26 0 0 1 26 26M462 132.5v-28a28 28 0 0 1 28 28M509 132.5v-27a27 27 0 0 1 27 27M425 172.5v32a32 32 0 0 0 32 -32M417.5 137h31a31 31 0 0 1 -31 31" />
          </g>
          <g className={`p-fit${id === "court" ? " on" : ""}`}>
            <path className="p-deck" d={Array.from({ length: 19 }, (_, i) => { const y = 186 + i * 8.6; return y > 232 && y < 338 ? `M252.5 ${y}H268M332 ${y}H376` : `M252.5 ${y}H${y > 196 && y < 320 ? 376 : 412.5}`; }).join("")} />
            <rect className="p-pool" x="270" y="235" width="60" height="100" /><path d="M280 262q8 -5 16 0t16 0M288 285q8 -5 16 0t16 0M280 308q8 -5 16 0t16 0" />
            <path d={`M377.5 200h35v116h-35z${Array.from({ length: 13 }, (_, i) => `M377.5 ${(208.3 + i * 8.3).toFixed(1)}h35`).join("")}`} /><path d="M395 310V210M390 217l5 -8l5 8" />
          </g>
          <g className={`p-fit${id === "sitting" ? " on" : ""}`}><path d="M112 205h26v86h-26zM120 205v86M112 248h26M156 226h32v44h-32zM158 184h50v20h-50zM206 236a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M204 256h24v24h-24z" /></g>
          <g className={`p-fit p-kitchen${id === "dining" ? " on" : ""}`}><path d="M399 57.5v76M399 133.5h13.5M378 74h13v60h-13zM381 82h7v12h-7zM402 72h8v20h-8zM333 76h26v72h-26zM322 82h9v12h-9zM322 99h9v12h-9zM322 116h9v12h-9zM361 82h9v12h-9zM361 99h9v12h-9zM361 116h9v12h-9zM340 64h12v10h-12zM340 150h12v10h-12z" /></g>
          <g className={`p-fit${id === "bedroom" ? " on" : ""}`}><path d="M417.5 226h68v62h-68zM421 231h15v24h-15zM421 259h15v24h-15zM444 226v62M417.5 208h16v16h-16zM417.5 290h16v16h-16zM498 322h40v20h-40zM510 306h14v13h-14z" /></g>
          <g className={`p-fit${id === "bath" ? " on" : ""}`}><path d="M417.5 72h18v50h-18zM421 79h11v14h-11zM421 101h11v14h-11zM442 60h52v22h-52zM446 63h44a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-44z" /></g>
          <g className={`p-fit${id === "study" ? " on" : ""}`}><path d="M150 60h52v20h-52zM168 84h16v12h-16z" /></g>
          <g className="p-fit"><path d="M218 60h24v9h-24zM506 60h15v15h-15zM523 60h15v15h-15zM460 167h78v-8" /></g>
          {quiet.map((q) => <text key={q.label} x={q.at[0]} y={q.at[1]} className="p-quiet">{q.label}</text>)}
          {rooms.map((r) => <text key={r.id} x={r.at[0]} y={r.at[1]} className={`p-name p-name-${r.id}${r.id === id ? " on" : ""}`}>{r.label.map((l, i) => <tspan key={l} x={r.at[0]} dy={i ? "1.15em" : 0}>{l}</tspan>)}</text>)}
          <g className="p-dims">
            <path d="M0 -20H600M0 -26v12M100 -26v12M550 -26v12M600 -26v12M620 0V400M614 0h12M614 50h12M614 350h12M614 400h12" />
            <text x="50" y="-28">10 ft</text><text x="325" y="-28">45 ft</text><text x="575" y="-28">5 ft</text>
            <text transform="translate(634 25) rotate(90)">5 ft</text><text transform="translate(634 200) rotate(90)">30 ft</text><text transform="translate(634 375) rotate(90)">5 ft</text>
            <text transform="translate(-14 200) rotate(-90)">Road, 30 ft wide</text>
            <path d="M0 424H100M0 419v10M50 419v10M100 419v10" /><text x="122" y="428">10 ft</text>
            <path d="M590 436V414M584 421l6 -8l6 8" /><text x="570" y="430">North</text>
          </g>
        </svg>
        <p className="plan-sum">Ground floor: 1,074 sq ft built, 276 sq ft of court, and 1,050 sq ft of the plot left open for parking, planting and rain.</p>
        <div className="plan-rooms" role="group" aria-label="Choose a room">
          {rooms.map((r) => <button key={r.id} type="button" aria-pressed={r.id === id} onClick={() => setId(r.id)}>{r.name}</button>)}
        </div>
      </div>
      <div className="plan-room">
        <div className="plan-photo">
          {rooms.map((r) => <div key={r.id} className={r.id === id ? `on is-${r.id}` : `is-${r.id}`} aria-hidden={r.id !== id}><Pic name={r.photo} alt={r.alt} sizes="(max-width: 900px) 100vw, 40vw" /></div>)}
        </div>
        <div aria-live="polite">
          <h3>{room.name}</h3>
          <p className="plan-size">{room.size}<span>{room.area}</span></p>
          <dl><div><dt>Floor</dt><dd>{room.floor}</dd></div><div><dt>Walls</dt><dd>{room.walls}</dd></div><div><dt>Opens to</dt><dd>{room.opens}</dd></div></dl>
          <p className="plan-note">{room.note}</p>
        </div>
      </div>
    </div>
  );
}
