"use client";

import { createContext, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { Photo } from "./Photo";
import { Plan } from "./Plan";
import { extraGuest, rooms, type Room } from "./rooms";

const DAY = 86_400_000;
const MAX_NIGHTS = 14;
const MAX_GUESTS = 5;
const toDate = (s: string) => new Date(`${s}T00:00:00Z`);
const toInput = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (s: string, n: number) => toInput(new Date(toDate(s).getTime() + n * DAY));
const niceDate = (s: string) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(toDate(s)).replace(",", "");
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function price(room: Room, from: string, nights: number, guests: number) {
  let weekend = 0;
  for (let i = 0; i < nights; i++) if ([5, 6].includes(toDate(addDays(from, i)).getUTCDay())) weekend++;
  const week = nights - weekend;
  const extra = Math.max(0, guests - room.includes);
  const lines = [
    { label: `${plural(week, "night")} Sunday to Thursday at ${rupees(room.week)}`, amount: week * room.week },
    { label: `${plural(weekend, "night")} Friday or Saturday at ${rupees(room.weekend)}`, amount: weekend * room.weekend },
    { label: `${plural(extra, "extra guest")} at ${rupees(extraGuest)} a night`, amount: extra * nights * extraGuest },
  ].filter((l) => l.amount > 0);
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
}

type Stay = {
  today: string; from: string; to: string; nights: number; problem: string; guests: number; room: Room;
  setFrom: (v: string) => void; setTo: (v: string) => void; setGuests: (n: number) => void; setRoom: (r: Room) => void;
};
const StayContext = createContext<Stay | null>(null);
function useStay() {
  const stay = useContext(StayContext);
  if (!stay) throw new Error("useStay needs StayProvider");
  return stay;
}

export function StayProvider({ children }: { children: ReactNode }) {
  const [today, setToday] = useState("");
  const [from, setFromRaw] = useState("");
  const [to, setTo] = useState("");
  const [guests, setGuests] = useState(2);
  const [room, setRoom] = useState(rooms[0]);

  // The page is built ahead of time, so the dates can only be set in the browser.
  useEffect(() => {
    const now = new Date();
    const local = toInput(new Date(now.getTime() - now.getTimezoneOffset() * 60_000));
    const friday = addDays(local, ((5 - toDate(local).getUTCDay() + 7) % 7) || 7);
    setToday(local);
    setFromRaw(friday);
    setTo(addDays(friday, 2));
  }, []);

  const value = useMemo<Stay>(() => {
    const gap = from && to ? Math.round((toDate(to).getTime() - toDate(from).getTime()) / DAY) : 0;
    let problem = "";
    if (!from || !to) problem = "Choose a check-in and a check-out date.";
    else if (from < today) problem = "Check-in has to be today or later.";
    else if (gap < 1) problem = "Check-out has to be after check-in.";
    else if (gap > MAX_NIGHTS) problem = `For more than ${MAX_NIGHTS} nights, please call the house.`;
    return {
      today, from, to, guests, room, problem, nights: problem ? 0 : gap, setTo, setGuests, setRoom,
      setFrom: (v) => {
        setFromRaw(v);
        // Keep the same length of stay when a new check-in passes the old check-out.
        if (v && v >= today && to && v >= to) setTo(addDays(v, Math.min(Math.max(gap, 1), MAX_NIGHTS)));
      },
    };
  }, [today, from, to, guests, room]);

  return <StayContext.Provider value={value}>{children}</StayContext.Provider>;
}

export function RoomChooser() {
  const { today, from, to, nights, problem, guests, room, setFrom, setTo, setGuests, setRoom } = useStay();
  const fits = guests <= room.sleeps;
  const bigger = rooms.find((r) => r.sleeps >= guests);
  const cost = nights ? price(room, from, nights, guests) : null;
  const [front, back] = room.size;

  return (
    <div className="sw-chooser">
      <div className="sw-bar">
        <label className="sw-field"><span>Check-in</span><input type="date" value={from} min={today || undefined} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="sw-field"><span>Check-out</span><input type="date" value={to} min={from ? addDaysSafe(from) : undefined} onChange={(e) => setTo(e.target.value)} /></label>
        <div className="sw-field" role="group" aria-labelledby="sw-guests">
          <span id="sw-guests">Guests aged 6 and over</span>
          <div className="sw-stepper">
            <button type="button" aria-label="One guest fewer" disabled={guests <= 1} onClick={() => setGuests(guests - 1)}><Minus aria-hidden size={18} /></button>
            <output aria-live="polite">{guests}</output>
            <button type="button" aria-label="One guest more" disabled={guests >= MAX_GUESTS} onClick={() => setGuests(guests + 1)}><Plus aria-hidden size={18} /></button>
          </div>
        </div>
        <p className="sw-nights" role="status">{problem || <>{plural(nights, "night")}<span>{niceDate(from)} to {niceDate(to)}</span></>}</p>
      </div>

      <div className="sw-stage">
        <div className="sw-room-photos">
          {rooms.map((r) => (
            <div key={r.id} className={r === room ? "is-on" : undefined} aria-hidden={r !== room}>
              <Photo name={r.photo} alt={r.alt} sizes="(max-width: 860px) 100vw, 56vw" />
            </div>
          ))}
        </div>

        <fieldset className="sw-list">
          <legend className="sw-hidden">Room</legend>
          {rooms.map((r) => {
            const small = guests > r.sleeps;
            return (
              <label key={r.id} className={`sw-room${r === room ? " is-on" : ""}${small ? " is-small" : ""}`}>
                <input type="radio" name="room" value={r.id} checked={r === room} onChange={() => setRoom(r)} />
                <span className="sw-room-name">{r.name}</span>
                <span className="sw-room-price">{rupees(r.week)}</span>
                <span className="sw-room-facts">{r.size[0] * r.size[1]} sq ft, {small ? <strong>too small for {guests}</strong> : `sleeps ${r.sleeps}`}. {r.bed}. {r.view}.</span>
              </label>
            );
          })}
          <p className="sw-note">Price for a night, Sunday to Thursday, for the whole room with breakfast.</p>
        </fieldset>

        <div className="sw-detail">
          <Plan room={room} />
          <div>
            <h3>{room.name}</h3>
            <p>{room.doors}. {front} by {back} feet inside, plus a {room.outside} foot deep {room.outsideName.toLowerCase()}.</p>
            <ul>{room.extras.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>

        <div className="sw-total" aria-live="polite">
          {!fits ? (
            <>
              <p className="sw-total-lead">The {room.name.replace(/^The /, "")} sleeps {room.sleeps}. You have {guests} guests.</p>
              {bigger && <button type="button" className="sw-button" onClick={() => setRoom(bigger)}>Switch to the {bigger.name}</button>}
            </>
          ) : !cost ? (
            <p className="sw-total-lead">{problem}</p>
          ) : (
            <>
              <ul>{cost.lines.map((l) => <li key={l.label}><span>{l.label}</span><span>{rupees(l.amount)}</span></li>)}</ul>
              <p className="sw-sum"><span>Sample total for {plural(nights, "night")}</span><strong>{rupees(cost.total)}</strong></p>
              <a className="sw-button" href="#enquire">Enquire about these dates</a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** A half-typed year can be out of range, and the browser's minimum is only a hint. */
function addDaysSafe(s: string) {
  const d = toDate(s);
  return Number.isNaN(d.getTime()) ? undefined : addDays(s, 1);
}

export function EnquiryForm() {
  const { from, to, nights, guests, room, problem } = useStay();
  const [done, setDone] = useState("");
  const fits = guests <= room.sleeps;
  const cost = nights && fits ? price(room, from, nights, guests) : null;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDone("This is an example design, so nothing was sent. On your own site, this enquiry would reach you with the room, dates and sample total filled in.");
  }

  return (
    <form onSubmit={submit} onChange={() => setDone("")}>
      <div className="sw-summary">
        <p className="sw-summary-room">{room.name}</p>
        <p>
          {cost
            ? `${niceDate(from)} to ${niceDate(to)}, ${plural(nights, "night")}, ${plural(guests, "guest")}. Sample total ${rupees(cost.total)} before tax.`
            : fits ? problem : `This room sleeps ${room.sleeps} and you have ${guests} guests.`}
        </p>
        <a href="#rooms">Change room or dates</a>
      </div>
      <label className="sw-field"><span>Your name</span><input name="name" autoComplete="name" required /></label>
      <label className="sw-field"><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" inputMode="tel" required /></label>
      <label className="sw-field sw-wide"><span>Anything we should know? (optional)</span><textarea name="note" rows={3} placeholder="Small children, food, a late arrival" /></label>
      <button className="sw-button" type="submit" disabled={!cost}>Send the enquiry</button>
      <p className="sw-sent" role="status">{done}</p>
    </form>
  );
}
