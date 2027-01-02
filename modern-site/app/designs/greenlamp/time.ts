import { useSyncExternalStore } from "react";

// Sample hours, in minutes from midnight, India time. 25:00 means 1 am the next morning.
export const HOURS = [
  { day: "Sunday", open: 540, close: 1380, from: 600, to: 1200 },
  ...["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day) => ({ day, open: 480, close: 1500, from: 600, to: 1320 })),
];
export const DAYS = HOURS.map((h) => h.day);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY = 1440;

export type Now = { dayNumber: number; minutes: number };

/** India keeps one time zone with no clock change, so a fixed offset is exact. */
function nowInIndia(slot: number): Now {
  const total = slot / 2 + 330;
  return { dayNumber: Math.floor(total / DAY), minutes: Math.floor(total) % DAY };
}
const subscribe = (tick: () => void) => { const t = setInterval(tick, 5000); return () => clearInterval(t); };
/** Null until the page is running in the browser, so the saved page never prints a stale time. */
export function useNow(): Now | null {
  const slot = useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 30000), () => -1);
  return slot < 0 ? null : nowInIndia(slot);
}

export const weekday = (dayNumber: number) => (((dayNumber + 4) % 7) + 7) % 7;
export function dateOf(dayNumber: number) {
  const d = new Date(dayNumber * 86400000);
  return { day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()], year: d.getUTCFullYear(), iso: d.toISOString().slice(0, 10) };
}
export const longDate = (n: number, year?: number) => { const d = dateOf(n); return `${DAYS[weekday(n)]} ${d.day}\u00a0${d.month}${year && year !== d.year ? ` ${d.year}` : ""}`; };

export function clock(minutes: number) {
  const m = ((minutes % DAY) + DAY) % DAY, h = Math.floor(m / 60), r = m % 60;
  if (m === 0) return "midnight";
  if (m === 720) return "12\u00a0noon";
  return `${h % 12 || 12}${r ? `:${String(r).padStart(2, "0")}` : ""}\u00a0${h < 12 ? "am" : "pm"}`;
}

/** Which shop day we are in, and whether the door is open. 12:30 am on Tuesday still belongs to Monday. */
export function shopState({ dayNumber, minutes }: Now) {
  const before = HOURS[weekday(dayNumber - 1)], today = HOURS[weekday(dayNumber)];
  if (minutes + DAY < before.close) return { open: true, shopDay: dayNumber - 1, at: minutes + DAY, until: before.close, next: "" };
  if (minutes >= today.open && minutes < today.close) return { open: true, shopDay: dayNumber, at: minutes, until: today.close, next: "" };
  const later = minutes < today.open, next = later ? today : HOURS[weekday(dayNumber + 1)];
  return { open: false, shopDay: dayNumber, at: minutes, until: 0, next: `${clock(next.open)}${later ? "" : " tomorrow"}` };
}

/** The next six times worth offering. Pickup is on the half hour, delivery in two-hour rounds. */
export function timeSlots(now: Now, way: "pickup" | "delivery") {
  const found: string[] = [], ready = now.minutes + 45;
  for (let d = -1; d < 4 && found.length < 6; d++) {
    const h = HOURS[weekday(now.dayNumber + d)];
    const [start, end, step] = way === "pickup" ? [h.open + 30, h.close - 30, 30] : [h.from, h.to - 120, 120];
    let taken = 0;
    for (let m = start; m <= end && found.length < 6 && taken < (way === "pickup" ? 4 : 6); m += step) {
      const at = d * DAY + m;
      if (at < ready) continue;
      const on = Math.floor(at / DAY), name = on === 0 ? "Today" : on === 1 ? "Tomorrow" : DAYS[weekday(now.dayNumber + on)];
      found.push(way === "pickup" ? `${name}, ${clock(m)}` : `${name}, ${clock(m)} to ${clock(m + 120)}`);
      taken++;
    }
  }
  return found;
}
