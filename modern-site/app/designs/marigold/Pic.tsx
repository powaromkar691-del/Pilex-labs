const DIR = "/designs/marigold/";

/** Photo with two ready-made widths. */
export function Pic({ name, w, h, widths, sizes, alt, eager = false, className }: { name: string; w: number; h: number; widths: [number, number]; sizes: string; alt: string; eager?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={`${DIR}${name}-${widths[1]}.webp`} srcSet={widths.map((x) => `${DIR}${name}-${x}.webp ${x}w`).join(", ")} sizes={sizes} width={w} height={h} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding={eager ? "sync" : "async"} />
  );
}

/** The square egg mark used on food packs in India, always beside the words. */
export function EggMark({ egg }: { egg: boolean }) {
  return <span className={`egg-mark ${egg ? "has-egg" : "no-egg"}`} aria-hidden="true"><i /></span>;
}
