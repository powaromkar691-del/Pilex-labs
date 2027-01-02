"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AREAS } from "./areas";
import { timeSlots, useNow } from "./time";

export function Request() {
  const now = useNow();
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null);
  const [paper, setPaper] = useState(false);
  const [way, setWay] = useState<"pickup" | "delivery">("pickup");
  const [area, setArea] = useState(AREAS[0].name);
  const [slot, setSlot] = useState("");
  const [name, setName] = useState("");
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState(false);
  const note = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const url = photo?.url;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => { if (problem || done) note.current?.focus(); }, [problem, done]);

  const slots = now ? timeSlots(now, way) : [];
  const time = slots.includes(slot) ? slot : "";
  const place = AREAS.find((a) => a.name === area)!;

  function pick(f?: File) {
    setDone(false);
    if (!f) return;
    if (!f.type.startsWith("image/")) { setProblem("That file is not a photo. Choose a picture of the prescription."); return; }
    setProblem(""); setPaper(false); setPhoto({ url: URL.createObjectURL(f), name: f.name });
  }
  function send(e: FormEvent) {
    e.preventDefault();
    const missing = !photo && !paper ? "Step 1: choose a photo, or say you will bring the paper." : !time ? "Step 3: choose a time." : !name.trim() ? "Step 3: type the name for the packet." : "";
    setProblem(missing); setDone(!missing);
  }
  const change = () => { setDone(false); setProblem(""); };

  return (
    <form className="request" onSubmit={send} noValidate>
      <div className="steps">
        <fieldset>
          <legend><span>Step 1</span> Show us the prescription</legend>
          <div className="drop">
            {photo
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={photo.url} alt="The prescription photo you chose" onError={() => { setPhoto(null); setProblem("This browser cannot show that photo. Try another one."); }} />
              : <p>Lay the paper flat in good light, so the doctor’s name, the date and every line can be read.</p>}
            <div>
              <input ref={file} id="gl-file" className="hide" type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} />
              <label className="button green" htmlFor="gl-file">{photo ? "Choose another photo" : "Choose a photo"}</label>
              {photo && <button type="button" className="button line" onClick={() => { setPhoto(null); change(); if (file.current) file.current.value = ""; }}>Remove it</button>}
            </div>
          </div>
          <label className="tick"><input type="checkbox" checked={paper} onChange={(e) => { setPaper(e.target.checked); if (e.target.checked) setPhoto(null); change(); }} /><span>I will bring the paper instead</span></label>
          <p className="private">Your photo stays on this phone or computer. It is only shown to you here and is never uploaded or saved.</p>
        </fieldset>

        <fieldset>
          <legend><span>Step 2</span> Pickup or delivery</legend>
          <div className="pair">
            {(["pickup", "delivery"] as const).map((w) => (
              <label key={w} className="choice"><input type="radio" name="way" checked={way === w} onChange={() => { setWay(w); setSlot(""); change(); }} /><span><b>{w === "pickup" ? "I will pick it up" : "Bring it to my home"}</b>{w === "pickup" ? "At the counter, no charge" : `${place.name}, ₹${place.charge} (sample)`}</span></label>
            ))}
          </div>
          {way === "delivery" && (
            <div className="field"><label htmlFor="gl-area">Your area</label>
              <select id="gl-area" value={area} onChange={(e) => { setArea(e.target.value); change(); }}>{AREAS.map((a) => <option key={a.name}>{a.name}</option>)}</select>
              <p>We ask for the full address when we call you back.</p></div>
          )}
        </fieldset>

        <fieldset>
          <legend><span>Step 3</span> Time and name</legend>
          <div className="times">
            {slots.map((s) => <label key={s} className="choice"><input type="radio" name="slot" checked={time === s} onChange={() => { setSlot(s); change(); }} /><span><b>{s.split(", ")[1]}</b>{s.split(", ")[0]}</span></label>)}
          </div>
          <div className="field"><label htmlFor="gl-name">Name for the packet</label><input id="gl-name" type="text" autoComplete="name" maxLength={40} value={name} onChange={(e) => { setName(e.target.value); change(); }} /></div>
        </fieldset>
      </div>

      <div className="packet" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/designs/greenlamp/bag-700.webp" srcSet="/designs/greenlamp/bag-700.webp 700w, /designs/greenlamp/bag-1200.webp 1200w" sizes="(max-width: 900px) 90vw, 46vw" width={1200} height={1607} alt="" loading="lazy" />
        <div className="label">
          <p className="l-shop">Green Lamp Pharmacy</p>
          <p className="l-name" data-empty={!name.trim()}>{name.trim() || "Name for the packet"}</p>
          <dl>
            <div><dt>{way === "pickup" ? "Pick up" : "Deliver to"}</dt><dd>{way === "pickup" ? "At the counter" : area}</dd></div>
            <div><dt>Time</dt><dd>{time || "Not chosen yet"}</dd></div>
            <div><dt>Prescription</dt><dd>{photo ? "Photo chosen" : paper ? "Bringing the paper" : "Not shown yet"}</dd></div>
            <div className="sign"><dt>Checked by pharmacist</dt><dd /></div>
          </dl>
        </div>
      </div>

      <div className="send">
        <button className="button green big" type="submit">Get it ready</button>
        <div ref={note} tabIndex={-1} role="status" className={problem ? "note bad" : done ? "note good" : "note"}>
          {problem || (done && "This is an example design, so nothing was sent and nothing was saved. On a real site the pharmacist would read the prescription and call you before packing.")}
        </div>
        <p>Nothing you type here is sent or stored. Prescription medicines are given only against a valid prescription, and a pharmacist checks it first.</p>
      </div>
    </form>
  );
}
