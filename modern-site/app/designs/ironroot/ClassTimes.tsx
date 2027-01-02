"use client";
import type { ClassId } from "./Schedule";

/** Jumps to the timetable with one class already chosen in the filter. */
export function ClassTimes({ type, children }: { type: ClassId; children: React.ReactNode }) {
  return (
    <a className="text-link" href="#timetable" onClick={() => window.dispatchEvent(new CustomEvent("ironroot:class", { detail: type }))}>
      {children}
    </a>
  );
}
