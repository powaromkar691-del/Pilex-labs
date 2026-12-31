"use client";

import { useRef } from "react";
import { CORDS, loosePose, shapePose, type Placement, type Shape, type Stage } from "@/lib/cords";
import { useCords } from "@/components/useCords";

type Poses = { key: string; loose: ReturnType<typeof loosePose>[]; tied: ReturnType<typeof shapePose>[]; at: Placement; radius: number };

const place = (shape: Shape, { width, height }: Stage): Placement & { gap: number } => {
  const wide = width >= 900;
  const across = shape === "braid" || shape === "gather" || shape === "loops";
  if (!wide) return { x: across ? 0 : width * 0.12, y: 0, size: Math.min(height * 0.42, width * 0.4), gap: 11 };
  if (across) return { x: width * 0.04, y: 0, size: height * 0.4, gap: 17 };
  return { x: width * 0.22, y: 0, size: Math.min(height * 0.43, width * 0.24), gap: 17 };
};

/** The page's own knot. It starts loose and ties itself once when the page opens. */
export function CordHero({ shape }: { shape: Shape }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const poses = useRef<Poses | null>(null);

  useCords(canvasRef, ({ stage, time, pointer, still }) => {
    const key = `${shape}:${stage.width}x${stage.height}`;
    if (poses.current?.key !== key) {
      const at = place(shape, stage);
      poses.current = {
        key, at, radius: at.gap * 0.47,
        loose: CORDS.map((_, i) => loosePose(i, stage, { ...at, size: at.size * 0.9 })),
        tied: CORDS.map((_, i) => shapePose(shape, i, stage, at, at.gap)),
      };
    }
    const p = poses.current;
    const t = Math.min(1, time / 2.1);
    return {
      from: p.loose, to: p.tied, blend: still ? 1 : 1 - Math.pow(1 - t, 3),
      tilt: { x: pointer.y * 0.1, y: pointer.x * 0.14, cx: p.at.x, cy: p.at.y },
      radius: p.radius, active: -1, sway: still ? 0 : 3, time,
    };
  });

  return <div className="cord-stage" aria-hidden="true"><canvas ref={canvasRef} /></div>;
}
