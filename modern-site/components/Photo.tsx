import { photos, type PhotoName } from "@/lib/photos";

/** A responsive photo. Pass alt="" where nearby text already carries the meaning. */
export function Photo({ name, sizes, alt, eager = false }: { name: PhotoName; sizes: string; alt?: string; eager?: boolean }) {
  const { width, height, alt: described } = photos[name];
  const widths = [480, 960, 1600].filter((w) => w <= width);
  return (
    // The export has no image server, so the sizes are made ahead of time.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/photos/${name}-960.webp`} srcSet={widths.map((w) => `/photos/${name}-${w}.webp ${w}w`).join(", ")} sizes={sizes} width={width} height={height} alt={alt ?? described} loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}
