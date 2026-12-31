"use client";

import { useEffect, useRef, type RefObject } from "react";
import { create2DCords, createWebGLCords, type CordRenderer, type CordState, type Stage } from "@/lib/cords";

export type CordFrame = {
  stage: Stage;
  /** Seconds since the scene started. */
  time: number;
  /** Pointer position from -1 to 1, eased. */
  pointer: { x: number; y: number };
  still: boolean;
};

/**
 * Runs a cord scene on a canvas. `describe` returns what to draw for this frame,
 * or null to skip it. The loop stops when the canvas is off screen or the tab is hidden.
 */
export function useCords(canvasRef: RefObject<HTMLCanvasElement | null>, describe: (frame: CordFrame) => CordState | null) {
  const describeRef = useRef(describe);
  useEffect(() => { describeRef.current = describe; });

  useEffect(() => {
    let canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement!;
    let disposed = false;
    let renderer: CordRenderer | undefined;
    let raf = 0;
    let visible = true;
    let began = 0;
    const stage: Stage = { width: 1, height: 1 };
    const pointer = { x: 0, y: 0 };
    const aim = { x: 0, y: 0 };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const paint = (now: number) => {
      // On navigation the refs clear a moment before this effect is cleaned up.
      if (!renderer || !canvasRef.current) return;
      if (!began) began = now;
      pointer.x += (aim.x - pointer.x) * 0.05;
      pointer.y += (aim.y - pointer.y) * 0.05;
      const still = motion.matches;
      const state = describeRef.current({ stage, time: still ? 100 : (now - began) / 1000, pointer: still ? { x: 0, y: 0 } : pointer, still });
      if (!state) return;
      renderer.draw(state);
      if (canvas && !canvas.dataset.ready) canvas.dataset.ready = "true";
    };
    const loop = (now: number) => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;
      paint(now);
      if (!motion.matches) raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf && renderer && visible && !document.hidden) raf = requestAnimationFrame(loop); };

    const measure = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height || !renderer) return;
      if (width === stage.width && height === stage.height) return;
      stage.width = width;
      stage.height = height;
      renderer.resize(stage);
      wake();
    };
    const theme = () => { renderer?.theme(document.documentElement.dataset.theme !== "light"); wake(); };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      aim.x = (event.clientX / window.innerWidth) * 2 - 1;
      aim.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
    const sized = new ResizeObserver(measure);
    const themed = new MutationObserver(theme);
    seen.observe(host);
    sized.observe(host);
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    motion.addEventListener("change", wake);

    const start = async () => {
      try {
        renderer = await createWebGLCords(canvas!, window.innerWidth < 760);
      } catch {
        if (disposed || !canvas) return;
        // A canvas that failed to give a WebGL context can't be reused for 2D.
        const fresh = canvas.cloneNode(false) as HTMLCanvasElement;
        canvas.replaceWith(fresh);
        canvas = fresh;
        renderer = create2DCords(fresh);
      }
      if (disposed) { renderer.dispose(); return; }
      theme();
      measure();
      wake();
    };
    void start();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      themed.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", wake);
      document.removeEventListener("visibilitychange", wake);
      motion.removeEventListener("change", wake);
      renderer?.dispose();
    };
  }, [canvasRef]);
}
