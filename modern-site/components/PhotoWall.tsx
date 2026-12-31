import { Photo } from "@/components/Photo";
import type { PhotoName } from "@/lib/photos";

const rows: PhotoName[][] = [
  ["open-sign", "sari", "wheel", "pav-bhaji", "barbershop", "yellow-bins"],
  ["clothes-window", "coffee-plants", "mechanic", "hair-wash", "spices", "pallet-racks", "loft-cafe"],
];

/** The kinds of business we build for: two rows of photos that slide past each other as the page scrolls. */
export function PhotoWall() {
  return (
    <div className="photo-wall" aria-hidden="true">
      {rows.map((row, i) => <div key={i} className="photo-row">{row.map((name) => <Photo key={name} name={name} sizes="(min-width: 900px) 34vw, 62vw" alt="" />)}</div>)}
    </div>
  );
}
