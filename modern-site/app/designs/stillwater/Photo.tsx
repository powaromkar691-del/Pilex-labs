const photos = {
  "lake-boat": [1600, 1800],
  "first-light": [1600, 1120],
  kingfisher: [1600, 1068],
  "valley-cloud": [1600, 1120],
  "verandah-rain": [1600, 1066],
  "dinner-thali": [1600, 901],
  "room-lake": [1600, 1304],
  "room-garden": [1555, 1293],
  "room-family": [1600, 936],
  "room-boathouse": [1060, 1273],
} as const;

export type PhotoName = keyof typeof photos;

export function Photo({ name, alt, sizes, eager = false }: { name: PhotoName; alt: string; sizes: string; eager?: boolean }) {
  const [width, height] = photos[name];
  const base = `/designs/stillwater/${name}`;
  return (
    // The export has no image server, so the sizes are made ahead of time.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${base}-800.webp`} srcSet={`${base}-800.webp 800w, ${base}-1600.webp ${width}w`} sizes={sizes} width={width} height={height} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
  );
}
