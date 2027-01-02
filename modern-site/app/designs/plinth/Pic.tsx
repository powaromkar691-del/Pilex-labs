/** Photo sizes made ahead of time: [large width, large height]. The small file is 800 wide at most. */
const sizesOf = {
  sitting: [1600, 1281], dining: [1300, 1456], court: [1600, 1067], bedroom: [1400, 1124], bath: [1400, 933], study: [1200, 1199],
  stone: [1600, 1067], kitchen: [1200, 1310], plaster: [1200, 1710], office: [1600, 1159],
  "m-floor": [1100, 669], "m-basalt": [720, 507], "m-teak": [1200, 392],
} as const;
export type PicName = keyof typeof sizesOf;

export function Pic({ name, alt, sizes, first = false, className }: { name: PicName; alt: string; sizes: string; first?: boolean; className?: string }) {
  const [width, height] = sizesOf[name];
  const base = `/designs/plinth/${name}`;
  return (
    // The export has no image server, so the sizes are made ahead of time.
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={`${base}-s.webp`} srcSet={width > 800 ? `${base}-s.webp 800w, ${base}-l.webp ${width}w` : undefined} sizes={sizes} width={width} height={height} alt={alt} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />
  );
}
