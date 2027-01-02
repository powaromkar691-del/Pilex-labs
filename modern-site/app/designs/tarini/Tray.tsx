"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, Plus, X } from "lucide-react";
import { occasions, pieces, src, worn, type Piece } from "./pieces";

type Tray = { picked: Piece[]; toggle: (id: string) => void; occasion: string; setOccasion: (o: string) => void };
const TrayContext = createContext<Tray | null>(null);
const useTray = () => useContext(TrayContext)!;

export function TrayProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [occasion, setOccasion] = useState("");
  const value = useMemo<Tray>(() => ({
    picked: ids.map((id) => pieces.find((p) => p.id === id)!),
    toggle: (id) => setIds((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id])),
    occasion, setOccasion,
  }), [ids, occasion]);
  return <TrayContext.Provider value={value}>{children}<TrayBar /></TrayContext.Provider>;
}

/** "48.6 g of gold and 24 g of silver": what the picked pieces weigh together. */
function weight(picked: Piece[]) {
  const sum = (metal: string) => picked.filter((p) => p.metal === metal).reduce((t, p) => t + p.grams, 0);
  return (["gold", "silver"] as const).filter((m) => sum(m) > 0).map((m) => `${Number(sum(m).toFixed(1))} g of ${m}`).join(" and ");
}
const count = (n: number) => (n === 1 ? "1 piece" : `${n} pieces`);

function Thumb({ piece }: { piece: Piece }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src(piece.photo, piece.sizes[0])} width={piece.w} height={piece.h} alt="" loading="lazy" decoding="async" />
  );
}

// How many of the six columns each piece takes, so every filter result fills the tray to its edges.
const plans: Record<number, number[]> = { 1: [6], 2: [3, 3], 3: [2, 2, 2], 4: [4, 2, 2, 4], 5: [4, 2, 2, 2, 2], 6: [2, 2, 2, 2, 2, 2], 7: [4, 2, 2, 2, 2, 3, 3] };

export function Pieces() {
  const { picked, toggle } = useTray();
  const [occasion, setOccasion] = useState("All");
  const [part, setPart] = useState("All");
  const shown = pieces.filter((p) => (occasion === "All" || p.occasions.includes(occasion)) && (part === "All" || p.worn === part));
  const plan = plans[shown.length] ?? [];

  return (
    <>
      <div className="filters">
        <Filter label="What is it for?" name="occasion" options={["All", ...occasions]} value={occasion} onChange={setOccasion} />
        <Filter label="Where is it worn?" name="worn" options={["All", ...worn]} value={part} onChange={setPart} />
        <p className="count" role="status">Showing {count(shown.length)}</p>
      </div>
      {shown.length === 0 ? (
        <div className="none">
          <p>Nothing in this photo tray matches both. The shop has more in the safe, so ask for it in the visit form.</p>
          <button type="button" className="btn btn-line" onClick={() => { setOccasion("All"); setPart("All"); }}>Show all pieces</button>
        </div>
      ) : (
        <ul className="tray">
          {shown.map((p, i) => {
            const on = picked.includes(p);
            return (
              <li key={p.id} className={`cell ${p.lining}${on ? " on" : ""}`} data-span={plan[i]}>
                <div className="cell-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src(p.photo, p.sizes[0])} srcSet={p.sizes.map((w) => `${src(p.photo, w)} ${w}w`).join(", ")} sizes={`(max-width: 640px) 94vw, (max-width: 1000px) 48vw, ${Math.round((plan[i] ?? 2) * 16)}vw`} width={p.w} height={p.h} alt={p.alt} loading="lazy" decoding="async" />
                </div>
                <div className="cell-text">
                  <h3>{p.name} <span lang="mr">{p.marathi}</span></h3>
                  <dl>
                    <div><dt>Metal</dt><dd>{p.purity}</dd></div>
                    <div><dt>Weight</dt><dd>{p.grams} g</dd></div>
                    <div><dt>Ready in</dt><dd>{p.ready === "In the shop" ? "Today" : p.ready}</dd></div>
                    <div><dt>Sample price</dt><dd>{p.price}</dd></div>
                  </dl>
                  <p>{p.note}</p>
                  <button type="button" className="add" aria-label={`${on ? "On your tray" : "Add to tray"}: ${p.name}`} onClick={() => toggle(p.id)}>
                    {on ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}{on ? "On your tray" : "Add to tray"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Filter({ label, name, options, value, onChange }: { label: string; name: string; options: readonly string[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o}><input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} /><span>{o}</span></label>
      ))}
    </fieldset>
  );
}

/** Follows the shopper down the page until the visit form, where the same tray is shown in full. */
function TrayBar() {
  const { picked } = useTray();
  const [atForm, setAtForm] = useState(false);
  useEffect(() => {
    const form = document.getElementById("visit");
    if (!form) return;
    const watch = new IntersectionObserver(([e]) => setAtForm(e.isIntersecting), { rootMargin: "0px 0px -25% 0px" });
    watch.observe(form);
    return () => watch.disconnect();
  }, []);
  if (!picked.length || atForm) return null;
  return (
    <div className="bar" role="region" aria-label="Your tray">
      <ul aria-hidden="true">{picked.slice(-4).map((p) => <li key={p.id}><Thumb piece={p} /></li>)}</ul>
      <p><strong>{count(picked.length)} on your tray</strong><span>{weight(picked)}</span></p>
      <a className="btn btn-rani" href="#visit">Book a visit</a>
    </div>
  );
}

export function BridalButton() {
  const { setOccasion } = useTray();
  return <a className="btn btn-rani" href="#visit" onClick={() => setOccasion("Wedding")}>Plan a bridal visit</a>;
}

const slots = ["11 am", "12.30 pm", "3 pm", "4.30 pm", "6 pm"];

export function VisitForm() {
  const { picked, toggle, occasion, setOccasion } = useTray();
  const [today, setToday] = useState("");
  const [done, setDone] = useState(false);
  const message = useRef<HTMLParagraphElement>(null);
  useEffect(() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); setToday(d.toISOString().slice(0, 10)); }, []);
  useEffect(() => { if (done) message.current?.focus(); }, [done]);

  const checkDay = (el: HTMLInputElement) => {
    const monday = el.value && new Date(`${el.value}T12:00:00`).getDay() === 1;
    el.setCustomValidity(monday ? "The shop is closed on Mondays. Please choose another day." : "");
  };
  const submit = (e: FormEvent) => { e.preventDefault(); setDone(true); };

  return (
    <form className="form" onSubmit={submit} onChange={() => setDone(false)}>
      <div className="form-tray">
        <h3>{picked.length ? `Your tray: ${count(picked.length)}, ${weight(picked)}` : "Your tray is empty"}</h3>
        {picked.length ? (
          <ul>
            {picked.map((p) => (
              <li key={p.id}>
                <Thumb piece={p} />
                <span>{p.name}</span>
                <button type="button" aria-label={`Take ${p.name} off the tray`} onClick={() => toggle(p.id)}><X size={18} aria-hidden /></button>
              </li>
            ))}
          </ul>
        ) : (
          <p><a href="#pieces">Choose a few pieces</a>, or leave it empty and tell us what you are looking for.</p>
        )}
      </div>
      <div className="fields">
        <label>Your name<input name="name" autoComplete="name" required maxLength={80} /></label>
        <label>Mobile number<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required minLength={10} maxLength={16} placeholder="00000 00000" /></label>
        <label>Day<input name="day" type="date" required min={today || undefined} onInput={(e) => checkDay(e.currentTarget)} /></label>
        <label>Time<select name="time" required defaultValue=""><option value="" disabled>Choose a time</option>{slots.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>What is it for?<select name="occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)}><option value="">Just looking</option>{occasions.map((o) => <option key={o}>{o}</option>)}<option>Repair</option></select></label>
        <label>How many are coming?<select name="people" defaultValue="2"><option>1</option><option>2</option><option>3</option><option>4</option><option>5 or more</option></select></label>
        <label className="wide">Anything we should keep ready?<textarea name="note" rows={3} maxLength={500} placeholder="Saree colour, budget, wedding date, or the repair you need" /></label>
      </div>
      <button type="submit" className="btn btn-rani">Ask for this visit</button>
      {done && <p className="sent" role="status" tabIndex={-1} ref={message}>This is an example design, so nothing was sent. On a live website the shop would now have your name, your time and {picked.length ? `the ${count(picked.length)} on your tray` : "your note"}.</p>}
    </form>
  );
}
