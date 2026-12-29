"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

type TubesInstance = {
  tubes: {
    setColors: (colors: string[]) => void;
    setLightsColors: (colors: string[]) => void;
  };
  destroy?: () => void;
  dispose?: () => void;
};

type TubesCursorFactory = (
  canvas: HTMLCanvasElement,
  options: {
    tubes: {
      colors: string[];
      lights: {
        intensity: number;
        colors: string[];
      };
    };
  },
) => TubesInstance;

interface TubesBackgroundProps {
  children?: ReactNode;
  className?: string;
  enableClickInteraction?: boolean;
}

const randomColors = (count: number) =>
  new Array(count)
    .fill(0)
    .map(
      () =>
        "#" +
        Math.floor(Math.random() * 16777215)
          .toString(16)
          .padStart(6, "0"),
    );

export function TubesBackground({
  children,
  className,
  enableClickInteraction = true,
}: TubesBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tubesRef = useRef<TubesInstance | null>(null);

  useEffect(() => {
    let mounted = true;

    const initTubes = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      try {
        // Load the exact reference build in the browser, not in the Next.js bundle.
        // @ts-ignore -- this module is intentionally loaded from its CDN URL.
        const module = await import(
          /* webpackIgnore: true */
          "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js"
        );

        if (!mounted) return;

        const TubesCursor = module.default as TubesCursorFactory;
        const app = TubesCursor(canvas, {
          tubes: {
            colors: ["#f967fb", "#53bc28", "#6958d5"],
            lights: {
              intensity: 200,
              colors: ["#83f36e", "#fe8a2e", "#ff008a", "#60aed5"],
            },
          },
        });

        tubesRef.current = app;
      } catch (error) {
        console.error("Failed to load the Knotframe tubes background:", error);
      }
    };

    void initTubes();

    return () => {
      mounted = false;
      const app = tubesRef.current;
      if (app?.destroy) app.destroy();
      else if (app?.dispose) app.dispose();
      tubesRef.current = null;
    };
  }, []);

  const handleClick = () => {
    if (!enableClickInteraction || !tubesRef.current) return;

    tubesRef.current.tubes.setColors(randomColors(3));
    tubesRef.current.tubes.setLightsColors(randomColors(4));
  };

  return (
    <div
      className={["tubes-background", className].filter(Boolean).join(" ")}
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        className="tubes-background__canvas"
        aria-label="Interactive neon tubes that respond to pointer movement. Click to randomize colours."
        role="img"
      />
      <div className="tubes-background__content">{children}</div>
    </div>
  );
}

export default TubesBackground;
