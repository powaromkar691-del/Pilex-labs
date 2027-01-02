"use client";
import { useEffect, useRef, useState } from "react";
import { classes, clock, days, slots, type ClassId, type Slot } from "./Schedule";

type Part = "any" | "morning" | "late" | "evening";
const parts: [Part, string][] = [["any", "Any time"], ["morning", "Before 9 am"], ["late", "9 am to 1 pm"], ["evening", "After 4 pm"]];
const partOf = (s: Slot): Part => (s.start < 540 ? "morning" : s.start < 780 ? "late" : "evening");

// The board is drawn to scale. Two blocks of time, with the afternoon break folded away.
const MORNING = [360, 750];
const EVENING = [960, 1290];
const GAP = 40;
const top = (min: number) => (min < EVENING[0] ? min - MORNING[0] : min - EVENING[0] + (MORNING[1] - MORNING[0]) + GAP);
const hours = [360, 420, 480, 540, 600, 660, 720, 960, 1020, 1080, 1140, 1200, 1260];

function nextDate(day: number) {
  const d = new Date();
  const ahead = (day + 1 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + ahead);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long" });
}

export function Timetable() {
  const [type, setType] = useState<ClassId | "all">("all");
  const [level, setLevel] = useState("any");
  const [part, setPart] = useState<Part>("any");
  const [women, setWomen] = useState(false);
  const [day, setDay] = useState(0);
  const [chosen, setChosen] = useState<Slot | null>(null);
  const [date, setDate] = useState("");
  const [status, setStatus] = useState<"" | "missing" | "done">("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const pick = (e: Event) => {
      setType((e as CustomEvent<ClassId>).detail);
      setLevel("any"); setPart("any"); setWomen(false);
    };
    window.addEventListener("ironroot:class", pick);
    return () => window.removeEventListener("ironroot:class", pick);
  }, []);

  const shown = slots.filter((s) =>
    (type === "all" || s.type === type) &&
    (level === "any" || s.level === level || s.level === "All levels") &&
    (part === "any" || partOf(s) === part) &&
    (!women || s.women));
  const filtered = shown.length !== slots.length;
  const reset = () => { setType("all"); setLevel("any"); setPart("any"); setWomen(false); };
  const choose = (s: Slot) => { setChosen(s); setDate(nextDate(s.day)); setStatus(""); };

  return (
    <div className="booking">
      <div className="board-side">
        <div className="filters">
          <fieldset className="plates">
            <legend>Class</legend>
            <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")}>All</button>
            {(Object.keys(classes) as ClassId[]).map((id) => (
              <button type="button" key={id} className={`c-${id}`} aria-pressed={type === id} onClick={() => setType(type === id ? "all" : id)}>{classes[id].name}</button>
            ))}
          </fieldset>
          <label>Level
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="any">Any level</option><option value="Beginner">New to this</option><option value="Regular">Regular</option>
            </select>
          </label>
          <label>Time of day
            <select value={part} onChange={(e) => setPart(e.target.value as Part)}>
              {parts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
          <label className="tick"><input type="checkbox" checked={women} onChange={(e) => setWomen(e.target.checked)} />Women only</label>
        </div>
        <p className="count" role="status">
          {shown.length === 0 ? "No class matches all of these." : `${shown.length} ${shown.length === 1 ? "class" : "classes"} a week${filtered ? " match" + (shown.length === 1 ? "es" : "") : ""}.`}{" "}
          {filtered && <button type="button" className="text-link" onClick={reset}>Show all {slots.length}</button>}
        </p>

        <div className="day-tabs" role="group" aria-label="Day">
          {days.map((d, i) => {
            const n = shown.filter((s) => s.day === i).length;
            return <button type="button" key={d} aria-pressed={day === i} aria-label={`${d}, ${n} classes`} onClick={() => setDay(i)}>{d.slice(0, 3)}<span>{n}</span></button>;
          })}
        </div>

        <div className="board">
          <div className="hours" aria-hidden="true">
            {hours.map((h) => <span key={h} style={{ "--top": top(h) } as React.CSSProperties}>{clock(h).replace(":00", "")}</span>)}
          </div>
          {days.map((d, i) => {
            const list = shown.filter((s) => s.day === i);
            return (
              <section key={d} className={day === i ? "day is-day" : "day"} aria-label={d}>
                <h3>{d.slice(0, 3)}<span>{d.slice(3)}</span></h3>
                <ul>
                  {list.map((s) => {
                    const c = classes[s.type];
                    return (
                      <li key={s.id} style={{ "--top": top(s.start), "--min": c.minutes } as React.CSSProperties}>
                        <button type="button" className={`slot c-${s.type}`} aria-pressed={chosen?.id === s.id} onClick={() => choose(s)}>
                          <span className="slot-time">{clock(s.start).slice(0, -3)}<span> {clock(s.start).slice(-2)}</span></span>
                          <span className="slot-name">{c.name}</span>
                          <span className="slot-more">{c.minutes} min, {s.level.toLowerCase()}</span>
                          {s.women && <span className="slot-women">Women<span> only</span></span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {list.length === 0 && <p className="none">No matching class on {d}.</p>}
              </section>
            );
          })}
          <p className="break">Afternoon break. Doors open again at 4 pm, except on Sunday.</p>
        </div>
      </div>

      <form id="trial" ref={form} className="trial" noValidate={false} onSubmit={(e) => {
        e.preventDefault();
        setStatus(chosen ? "done" : "missing");
      }}>
        <h3>Book a trial</h3>
        <div className={chosen ? `ticket c-${chosen.type}` : "ticket"} aria-live="polite">
          {chosen ? (
            <>
              <strong>{classes[chosen.type].name}</strong>
              <span>{days[chosen.day]} {date}</span>
              <span>{clock(chosen.start)} to {clock(chosen.start + classes[chosen.type].minutes)}</span>
              <span>{chosen.women ? "Women only, batch" : "Batch"} of {classes[chosen.type].batch}</span>
            </>
          ) : <span>Tap a class in the timetable and it will show here.</span>}
        </div>
        <label>Your name<input name="name" autoComplete="name" required /></label>
        <label>Phone number<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="00000 00000" /></label>
        <label>Have you trained before?
          <select name="before" defaultValue="never"><option value="never">No, this is new to me</option><option value="some">A little, some time ago</option><option value="now">Yes, I train now</option></select>
        </label>
        <button type="submit" className="button">Book this trial</button>
        <p className="form-note" role="status">
          {status === "missing" && <strong>Choose a class in the timetable first, then book.</strong>}
          {status === "done" && <strong>This is an example design, so nothing was sent. On your own website, this booking would reach your front desk.</strong>}
          {status === "" && "₹250 for one class, taken off your first month if you join. Sample price."}
        </p>
      </form>

      {chosen && status !== "done" && (
        <a className="chosen-bar" href="#trial">
          <span>{days[chosen.day].slice(0, 3)} {clock(chosen.start)}, {classes[chosen.type].name}</span>
          <b>Fill in your details</b>
        </a>
      )}
    </div>
  );
}
