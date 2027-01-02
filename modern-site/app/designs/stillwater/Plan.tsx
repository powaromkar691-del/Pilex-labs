import type { Room } from "./rooms";

/** A plan of the room. Every room is drawn to the same scale: ten units to a foot. */
export function Plan({ room }: { room: Room }) {
  const [w, d] = room.size.map((n) => n * 10);
  const out = room.outside * 10;
  const x = 3;
  const mid = x + w / 2;
  const y = 297 - d;
  const bath = { w: 70, h: Math.min(90, d * 0.5) };
  const bed = (bx: number, by: number, bw: number, key: string) => (
    <g key={key} className="sw-plan-bed"><rect x={bx} y={by} width={bw} height={66} /><path d={`M${bx} ${by + 46}h${bw}M${bx + bw / 2} ${by + 46}v20`} /></g>
  );
  const bedY = 297 - 66 - 5;
  return (
    <svg className="sw-plan" viewBox="0 0 320 300" role="img" aria-label={`Plan of the ${room.name}: ${room.size[0]} by ${room.size[1]} feet inside, with a ${room.outside} foot deep ${room.outsideName.toLowerCase()} facing the ${room.front.toLowerCase()}`}>
      <text x={mid} y={y - out - 10} textAnchor="middle">{room.front}</text>
      <rect className="sw-plan-out" x={x} y={y - out} width={w} height={out} />
      <text x={mid} y={y - out / 2 + 5} textAnchor="middle">{room.outsideName}</text>
      <rect className="sw-plan-wall" x={x} y={y} width={w} height={d} />
      <path className="sw-plan-glass" d={`M${x + w * 0.3} ${y}h${w * 0.4}`} />
      <rect className="sw-plan-bath" x={x + w - bath.w} y={y + d - bath.h} width={bath.w} height={bath.h} />
      <text x={x + w - bath.w / 2} y={y + d - bath.h / 2 + 5} textAnchor="middle">Bath</text>
      {room.id === "family"
        ? [bed(x + 12, bedY, 60, "king"), bed(x + 84, bedY, 50, "double")]
        : bed(x + (w - bath.w) / 2 - 30, bedY, room.id === "garden" ? 50 : 60, "bed")}
      <text x={x + w - 12} y={y + 26} textAnchor="end">{room.size[0]} × {room.size[1]} ft</text>
      {room.id === "boathouse" && <rect className="sw-plan-day" x={x + 10} y={y + 14} width={30} height={64} />}
    </svg>
  );
}
