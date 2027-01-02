"use client";

import { useEffect, useState } from "react";
import { useShow } from "./Show";

type Kind = "wedding" | "portrait" | "product";
const kinds: { id: Kind; name: string; notice: number }[] = [
  { id: "wedding", name: "Wedding", notice: 30 },
  { id: "portrait", name: "Portrait or family", notice: 3 },
  { id: "product", name: "Products", notice: 5 },
];
type Option = { name: string; note: string; price: number; photos?: number; hours?: string };
const days: Option[] = [
  { name: "One ceremony", note: "5 hours", price: 28000, photos: 250, hours: "5 hours, one photographer" },
  { name: "Full day", note: "10 hours", price: 52000, photos: 450, hours: "10 hours, two photographers" },
  { name: "Two days", note: "18 hours", price: 88000, photos: 800, hours: "18 hours, two photographers" },
];
const albums: Option[] = [
  { name: "No album", note: "Files only", price: 0 },
  { name: "12 × 12 inch", note: "30 pages", price: 12000 },
  { name: "12 × 18 inch", note: "40 pages", price: 18000 },
];
const films: Option[] = [
  { name: "No film", note: "Photos only", price: 0 },
  { name: "Reel", note: "60 seconds", price: 6000 },
  { name: "Film", note: "4 to 6 minutes", price: 22000 },
];
const sittings: Option[] = [
  { name: "One or two people", note: "60 minutes", price: 4500, photos: 15, hours: "60 minutes, two outfits" },
  { name: "Family, up to eight", note: "90 minutes", price: 7500, photos: 25, hours: "90 minutes" },
];
const places: Option[] = [
  { name: "At the studio", note: "In Kolhapur", price: 0 },
  { name: "Outdoors or at home", note: "Within 30 km", price: 1500 },
];
const counts: Option[] = [10, 20, 40, 80].map((n) => ({ name: `${n} photos`, note: n > 20 ? "Half a day or more" : "About 2 hours", price: n * 350, photos: n }));

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const plus = (date: string, add: number) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() + add); return d; };
const say = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

function Choice({ legend, name, options, value, onChange }: { legend: string; name: string; options: { name: string; note?: string }[]; value: number; onChange: (i: number) => void }) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div>
        {options.map((o, i) => (
          <label key={o.name}>
            <input type="radio" name={name} checked={value === i} onChange={() => onChange(i)} />
            <span><b>{o.name}</b>{o.note && <i>{o.note}</i>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Planner() {
  const { setPlan } = useShow();
  const [kind, setKind] = useState(0);
  const [day, setDay] = useState(1);
  const [album, setAlbum] = useState(1);
  const [film, setFilm] = useState(0);
  const [sitting, setSitting] = useState(0);
  const [place, setPlace] = useState(0);
  const [count, setCount] = useState(1);
  const [date, setDate] = useState("");
  const [today, setToday] = useState("");
  useEffect(() => setToday(iso(new Date())), []);

  const k = kinds[kind];
  const earliest = today ? iso(plus(today, k.notice)) : "";
  const early = Boolean(date && earliest && date < earliest);
  const parts = k.id === "wedding" ? [days[day], albums[album], films[film]] : k.id === "portrait" ? [sittings[sitting], places[place]] : [counts[count]];
  const total = parts.reduce((sum, p) => sum + p.price, 0);
  const good = date && !early;

  // [what, days after the shoot, the same wait in words]
  const ready: [string, number, string][] =
    k.id === "wedding" ? [["First 20 photos", 3, "3 days later"], ["All edited photos", 35, "5 weeks later"],
      ...(film === 1 ? [["Reel", 7, "7 days later"] as [string, number, string]] : film === 2 ? [["Film", 56, "8 weeks later"] as [string, number, string]] : []),
      ...(album ? [["Album", 63, "9 weeks later, if you choose photos within a week"] as [string, number, string]] : [])]
    : k.id === "portrait" ? [["Edited photos", 7, "7 days later"]] : [["Edited photos", 7, "5 working days later"]];
  ready.sort((a, b) => a[1] - b[1]);

  return (
    <section className="planner" id="prices">
      <div className="planner-in">
        <div className="planner-form">
          <h2>Work out your price</h2>
          <p className="lead">Pick what you need. These are sample prices, with GST included.</p>
          <Choice legend="What are we photographing?" name="ns-kind" options={kinds} value={kind} onChange={setKind} />
          {k.id === "wedding" && <>
            <Choice legend="How long should we stay?" name="ns-day" options={days} value={day} onChange={setDay} />
            <Choice legend="Printed album" name="ns-album" options={albums} value={album} onChange={setAlbum} />
            <Choice legend="Wedding film" name="ns-film" options={films} value={film} onChange={setFilm} />
          </>}
          {k.id === "portrait" && <>
            <Choice legend="Who is coming?" name="ns-sitting" options={sittings} value={sitting} onChange={setSitting} />
            <Choice legend="Where?" name="ns-place" options={places} value={place} onChange={setPlace} />
          </>}
          {k.id === "product" && <Choice legend="How many photos?" name="ns-count" options={counts} value={count} onChange={setCount} />}
          <label className="when">
            <b>Date</b>
            <input type="date" value={date} min={earliest || undefined} onChange={(e) => setDate(e.target.value)} aria-describedby="ns-when" />
            <span id="ns-when" role="status">{early ? `That is too soon. We need ${k.notice} days' notice, so ${say(plus(today, k.notice))} or later.` : `We need ${k.notice} days' notice for this.`}</span>
          </label>
        </div>
        <div className="bill" aria-live="polite">
          <h3>{k.name}</h3>
          <p className="bill-total">{rupees(total)}</p>
          <dl>
            {parts[0].hours && <div><dt>Time</dt><dd>{parts[0].hours}</dd></div>}
            <div><dt>Edited photos</dt><dd>{parts[0].photos}</dd></div>
            {k.id === "wedding" && <div><dt>Album</dt><dd>{album ? `${albums[album].name}, ${albums[album].note}, ${rupees(albums[album].price)}` : "None"}</dd></div>}
            {k.id === "wedding" && <div><dt>Film</dt><dd>{film ? `${films[film].name}, ${films[film].note}, ${rupees(films[film].price)}` : "None"}</dd></div>}
            {k.id === "portrait" && <div><dt>Place</dt><dd>{places[place].name}</dd></div>}
            <div><dt>To hold the date</dt><dd>{rupees(total / 4)} now, a quarter of the total</dd></div>
          </dl>
          <h4>When you get them</h4>
          <dl>
            {ready.map(([what, after, words]) => <div key={what}><dt>{what}</dt><dd>{good ? `By ${say(plus(date, after))}` : words}</dd></div>)}
          </dl>
          <a className="btn dark" href="#date" onClick={() => setPlan(`${k.name}: ${parts.filter((p) => p.price || p.photos).map((p) => p.name.toLowerCase()).join(", ")}. ${rupees(total)}${good ? `, on ${say(plus(date, 0))}` : ""}.`)}>{good ? "Ask for this date" : "Ask for a date"}</a>
        </div>
      </div>
    </section>
  );
}
