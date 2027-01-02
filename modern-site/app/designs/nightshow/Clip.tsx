"use client";

import { useEffect, useRef, useState } from "react";
import { useShow } from "./Show";

const base = "/designs/nightshow";

/** A silent looping clip. Its poster is a normal picture underneath, so the first frame never flashes. */
export function Clip({ name, tall, webm = true, width, height, covered = false, eager = false }: {
  name: string; tall?: boolean; webm?: boolean; width: number; height: number; covered?: boolean; eager?: boolean;
}) {
  const { playing, setPlaying, ready } = useShow();
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    // Watch the wrapper: the video itself has no box until it has a file.
    const el = ref.current?.parentElement;
    if (!el) return;
    const a = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: "90% 0px" });
    const b = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    a.observe(el);
    b.observe(el);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);

  // Nothing is downloaded until the clip is near and video is wanted.
  useEffect(() => {
    if (!ready || !near || !playing || src) return;
    const upright = tall && window.matchMedia("(max-aspect-ratio: 4/5)").matches;
    const file = `${base}/${name}${upright ? "-tall" : ""}`;
    const av1 = webm && ref.current?.canPlayType('video/webm; codecs="av01.0.08M.10"') === "probably";
    setSrc(av1 ? `${file}.webm` : `${file}.mp4`);
  }, [ready, near, playing, src, name, tall, webm]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !src) return;
    if (playing && seen && !covered) {
      el.play().catch((error: DOMException) => { if (error.name === "NotAllowedError") setPlaying(false); });
    } else el.pause();
  }, [src, playing, seen, covered, setPlaying]);

  const poster = `${base}/${name}-poster-${width}.webp`;
  return (
    <div className="clip" aria-hidden="true">
      <picture>
        {tall && <source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/${name}-poster-tall-720.webp`} width={720} height={1280} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} width={width} height={height} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding={eager ? "sync" : "async"} />
      </picture>
      <video ref={ref} src={src ?? undefined} muted playsInline loop preload="auto" tabIndex={-1} disablePictureInPicture />
    </div>
  );
}

export function Pic({ name, widths, width, height, alt, sizes, className, eager }: {
  name: string; widths: number[]; width: number; height: number; alt: string; sizes: string; className?: string; eager?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={`${base}/${name}-${widths[0]}.webp`} srcSet={widths.map((w) => `${base}/${name}-${w}.webp ${w}w`).join(", ")} sizes={sizes} width={width} height={height} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}
