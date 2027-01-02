"use client";
import { useState } from "react";
import { dateOf, longDate, useNow, weekday } from "./time";

const SPARE = 5, CELLS = 42;
const short = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Stepper({ id, label, value, set, step, min, max }: { id: string; label: string; value: string; set: (v: string) => void; step: number; min: number; max: number }) {
  const n = Number(value) || 0;
  const move = (by: number) => set(String(Math.min(max, Math.max(min, n + by))));
  return (
    <div className="stepper"><label htmlFor={id}>{label}</label>
      <div><button type="button" aria-label={`Less: ${label}`} onClick={() => move(-step)}>−</button>
        <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={value} onChange={(e) => set(e.target.value)} />
        <button type="button" aria-label={`More: ${label}`} onClick={() => move(step)}>+</button></div>
    </div>
  );
}

export function Refill() {
  const now = useNow();
  const [have, setHave] = useState("30");
  const [take, setTake] = useState("2");
  const h = Number(have), t = Number(take);
  const good = h > 0 && h <= 999 && t >= 0.5 && t <= 20;
  const days = good ? Math.floor(h / t) : 0;
  const today = now?.dayNumber ?? 0;
  const lastDay = today + days - 1, order = Math.max(today, lastDay - SPARE);
  const year = dateOf(today).year;
  const lead = now ? weekday(today) : 0;

  function save() {
    const d = dateOf(order).iso.replaceAll("-", ""), e = dateOf(order + 1).iso.replaceAll("-", "");
    const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Example//Refill//EN", "BEGIN:VEVENT", `UID:refill-${d}@example.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${e}`, "SUMMARY:Order the monthly refill", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
    const a = document.createElement("a"); a.href = url; a.download = "refill-date.ics"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  return (
    <div className="planner">
      <div className="ask">
        <Stepper id="gl-have" label="Tablets I have now" value={have} set={setHave} step={1} min={1} max={999} />
        <Stepper id="gl-take" label="Tablets I take in a day" value={take} set={setTake} step={0.5} min={0.5} max={20} />
      </div>
      <div className="answer" aria-live="polite">
        {!good ? <p>Enter how many tablets you have, up to 999, and how many you take in a day, from half a tablet to 20.</p>
          : days < 1 ? <p>That is less than one day’s tablets. Call the shop now on 00000 00000.</p>
          : !now ? <p>{have} tablets at {take} a day last {days} days.</p>
          : <><p className="say">{order === today ? "Order today" : <>Order again on <b>{longDate(order, year)}</b></>}</p>
            <p>{have} tablets at {take} a day last {days} {days === 1 ? "day" : "days"}, up to {longDate(lastDay, year)}. The date above leaves {Math.min(SPARE, days - 1)} {Math.min(SPARE, days - 1) === 1 ? "day" : "days"} spare, in case we have to get them in.</p></>}
      </div>
      <div className="month" aria-hidden="true">
        {short.map((d) => <span key={d} className="dow">{d}</span>)}
        {Array.from({ length: CELLS }, (_, i) => {
          const n = today + i - lead, d = dateOf(n).day;
          const k = i < lead ? "past" : n === order && days > 0 ? "day on order" : n <= lastDay ? (n > order ? "day on spare" : "day on") : "day";
          return <span key={i} className={k}>{now && i >= lead ? d : ""}</span>;
        })}
      </div>
      <p className="month-key" aria-hidden="true"><span><i className="day on" />Tablets left</span><span><i className="day on order" />Order day</span><span><i className="day on spare" />Spare days</span></p>
      <div className="after">
        <button type="button" className="button lamp" disabled={!good || days < 1 || !now} onClick={save}>Save this date to my calendar</button>
        <p>This only counts tablets. Take them as your doctor has told you, and ask the pharmacist if anything is unclear. What you enter stays on this page.</p>
      </div>
    </div>
  );
}
