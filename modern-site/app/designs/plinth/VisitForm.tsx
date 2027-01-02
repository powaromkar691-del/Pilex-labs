"use client";
import { useState, type FormEvent } from "react";

const kinds = ["House on a plot", "Flat interior", "Shop or office"] as const;

export function VisitForm() {
  const [kind, setKind] = useState<(typeof kinds)[number]>(kinds[0]);
  const [front, setFront] = useState("");
  const [deep, setDeep] = useState("");
  const [sent, setSent] = useState(false);
  const area = Number(front) * Number(deep);
  const submit = (e: FormEvent) => { e.preventDefault(); setSent(true); };

  return (
    <form className="visit-form" onSubmit={submit} onChange={() => setSent(false)}>
      <fieldset className="kinds">
        <legend>What are you planning?</legend>
        {kinds.map((k) => <label key={k}><input type="radio" name="kind" value={k} checked={k === kind} onChange={() => setKind(k)} /><span>{k}</span></label>)}
      </fieldset>
      {kind === kinds[0] ? (
        <div className="field wide">
          <div className="pair">
            <label>Plot width, ft<input name="width" type="number" inputMode="numeric" min="10" max="999" required placeholder="40" value={front} onChange={(e) => setFront(e.target.value)} /></label>
            <label>Plot depth, ft<input name="depth" type="number" inputMode="numeric" min="10" max="999" required placeholder="60" value={deep} onChange={(e) => setDeep(e.target.value)} /></label>
            <p aria-live="polite" className={area > 0 ? "known" : undefined}>{area > 0 ? `${area.toLocaleString("en-IN")} sq ft plot` : "We work out the area"}</p>
          </div>
        </div>
      ) : (
        <label className="field wide">Carpet area, sq ft<input name="carpet" type="number" inputMode="numeric" min="50" max="99999" required placeholder="1,050" /></label>
      )}
      <label className="field">Budget for the work<select name="budget" required defaultValue=""><option value="" disabled>Choose a range</option><option>Under 15 lakh rupees</option><option>15 to 30 lakh rupees</option><option>30 to 60 lakh rupees</option><option>60 lakh to 1 crore rupees</option><option>Above 1 crore rupees</option><option>Not sure yet</option></select></label>
      <label className="field">Area or village<input name="place" required placeholder="Nagala Park" autoComplete="address-level2" /></label>
      <label className="field">Your name<input name="name" required autoComplete="name" /></label>
      <label className="field">Phone<input name="phone" type="tel" required placeholder="00000 00000" autoComplete="tel" /></label>
      <button className="btn" type="submit">Ask for a site visit</button>
      <p className="form-note" role="status">{sent ? "This is an example design, so nothing was sent. On a real site, this request would reach the studio with your plot size and budget." : "We call back the same working day to fix a time."}</p>
    </form>
  );
}
