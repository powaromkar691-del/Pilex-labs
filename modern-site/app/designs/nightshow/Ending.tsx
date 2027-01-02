"use client";

import { useState } from "react";
import { Clip } from "./Clip";
import { useShow } from "./Show";

const credits: [string, string][] = [
  ["Photographs", "One lead photographer, and a second for anything over 6 hours"],
  ["Film", "One person with a gimbal and a small microphone for the couple"],
  ["Light", "One assistant with two battery lights, so no wires cross your mandap"],
  ["Editing", "Colour, light and crop, done by the person who was there. We do not reshape faces or bodies"],
  ["Travel", "Free within 30 km of Kolhapur, then ₹14 a km. Past 120 km we also need two rooms for the night"],
  ["Payment", "A quarter to hold the date, half on the day, the rest before delivery"],
  ["Changing the date", "Once, free, up to 21 days before"],
  ["Delivery", "A private web gallery for 90 days, and every photo on a pen drive"],
  ["Safe keeping", "Your files stay on two drives at the studio for 12 months"],
  ["Showing your photos", "Only if you say yes in writing. No is a fine answer"],
];

export function Ending() {
  const { plan, setPlan } = useShow();
  const [sent, setSent] = useState(false);
  return (
    <section className="ending">
      <div className="ending-bg"><Clip name="diya" width={1280} height={800} /></div>
      <div className="ending-in">
        <div className="credits">
          <h2>Who comes, and how it works</h2>
          <dl>{credits.map(([role, text]) => <div key={role}><dt>{role}</dt><dd>{text}</dd></div>)}</dl>
        </div>
        <div className="ask" id="date">
          <h2>Ask for a date</h2>
          <p className="lead">Tell us the day and the town. We answer within a day, and no payment is taken here.</p>
          {plan && <p className="ask-plan"><span>{plan}</span><button type="button" onClick={() => setPlan("")}>Remove</button></p>}
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <label>Your name<input name="name" autoComplete="name" required /></label>
            <label>Phone<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="00000 00000" /></label>
            <label className="wide">Date, town and place<input name="where" required placeholder="14 February, Panhala, family home" /></label>
            <label className="wide">Anything we should know<textarea name="note" rows={3} /></label>
            <button className="btn" type="submit">Ask for a date</button>
            <p className="ask-sent" role="status">{sent ? "This is an example design, so nothing was sent. On a real site, your request would reach the studio now." : ""}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
