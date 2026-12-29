"use client";

import React, { useEffect, useRef } from "react";

type FuzzyTextProps = {
  children: React.ReactNode;
  fontSize?: number | string;
  fontWeight?: string | number;
  fontFamily?: string;
  color?: string;
  enableHover?: boolean;
  baseIntensity?: number;
  hoverIntensity?: number;
  fuzzRange?: number;
  fps?: number;
  direction?: "horizontal" | "vertical" | "both";
  transitionDuration?: number;
  clickEffect?: boolean;
  glitchMode?: boolean;
  glitchInterval?: number;
  glitchDuration?: number;
  gradient?: string[] | null;
  letterSpacing?: number;
  className?: string;
  ariaLabel?: string;
};

export function FuzzyText({
  children,
  fontSize = "clamp(2rem, 8vw, 8rem)",
  fontWeight = 900,
  fontFamily = "inherit",
  color = "#fff",
  enableHover = true,
  baseIntensity = 0.12,
  hoverIntensity = 0.4,
  fuzzRange = 24,
  fps = 30,
  direction = "horizontal",
  transitionDuration = 180,
  clickEffect = false,
  glitchMode = false,
  glitchInterval = 2000,
  glitchDuration = 200,
  gradient = null,
  letterSpacing = 0,
  className = "",
  ariaLabel
}: FuzzyTextProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const text = React.Children.toArray(children).join("");

  useEffect(() => {
    let animationFrameId = 0;
    let glitchTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let glitchEndTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let clickTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !text) return;

    const initialise = async () => {
      const computedFontFamily =
        fontFamily === "inherit"
          ? window.getComputedStyle(canvas).fontFamily || "sans-serif"
          : fontFamily;
      const fontSizeString = typeof fontSize === "number" ? fontSize + "px" : fontSize;
      const fontString = fontWeight + " " + fontSizeString + " " + computedFontFamily;

      try {
        await document.fonts.load(fontString);
      } catch {
        await document.fonts.ready;
      }
      if (cancelled) return;

      const measureNode = document.createElement("span");
      measureNode.style.position = "absolute";
      measureNode.style.visibility = "hidden";
      measureNode.style.whiteSpace = "nowrap";
      measureNode.style.fontSize = fontSizeString;
      measureNode.style.fontFamily = computedFontFamily;
      measureNode.style.fontWeight = String(fontWeight);
      document.body.appendChild(measureNode);
      const numericFontSize = Number.parseFloat(window.getComputedStyle(measureNode).fontSize);
      measureNode.remove();

      const offscreen = document.createElement("canvas");
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) return;

      const resolvedFont = fontWeight + " " + numericFontSize + "px " + computedFontFamily;
      offCtx.font = resolvedFont;
      offCtx.textBaseline = "alphabetic";

      let totalWidth = 0;
      if (letterSpacing !== 0) {
        for (const character of text) totalWidth += offCtx.measureText(character).width + letterSpacing;
        totalWidth -= letterSpacing;
      } else {
        totalWidth = offCtx.measureText(text).width;
      }

      const metrics = offCtx.measureText(text);
      const actualLeft = metrics.actualBoundingBoxLeft ?? 0;
      const actualRight = letterSpacing !== 0 ? totalWidth : (metrics.actualBoundingBoxRight ?? metrics.width);
      const ascent = metrics.actualBoundingBoxAscent ?? numericFontSize;
      const descent = metrics.actualBoundingBoxDescent ?? numericFontSize * 0.2;
      const textWidth = Math.ceil(letterSpacing !== 0 ? totalWidth : actualLeft + actualRight);
      const textHeight = Math.ceil(ascent + descent);
      const extraWidth = 10;
      const offscreenWidth = textWidth + extraWidth;

      offscreen.width = offscreenWidth;
      offscreen.height = textHeight;
      offCtx.font = resolvedFont;
      offCtx.textBaseline = "alphabetic";
      offCtx.fillStyle =
        gradient && gradient.length >= 2
          ? (() => {
              const fill = offCtx.createLinearGradient(0, 0, offscreenWidth, 0);
              gradient.forEach((shade, index) => fill.addColorStop(index / (gradient.length - 1), shade));
              return fill;
            })()
          : color;

      const xOffset = extraWidth / 2;
      if (letterSpacing !== 0) {
        let x = xOffset;
        for (const character of text) {
          offCtx.fillText(character, x, ascent);
          x += offCtx.measureText(character).width + letterSpacing;
        }
      } else {
        offCtx.fillText(text, xOffset - actualLeft, ascent);
      }

      const horizontalMargin = fuzzRange + 20;
      const verticalMargin = direction === "vertical" || direction === "both" ? fuzzRange + 10 : 0;
      const logicalWidth = offscreenWidth + horizontalMargin * 2;
      const logicalHeight = textHeight + verticalMargin * 2;
      canvas.width = logicalWidth;
      canvas.height = logicalHeight;

      // Keep the canvas crisp on high-density screens without changing its layout size.
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(logicalWidth * ratio);
      canvas.height = Math.round(logicalHeight * ratio);
      canvas.style.width = logicalWidth + "px";
      canvas.style.height = logicalHeight + "px";
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.translate(horizontalMargin, verticalMargin);

      const isInsideText = (x: number, y: number) =>
        x >= horizontalMargin + xOffset &&
        x <= horizontalMargin + xOffset + textWidth &&
        y >= verticalMargin &&
        y <= verticalMargin + textHeight;

      let hovering = false;
      let clicking = false;
      let glitching = false;
      let currentIntensity = baseIntensity;
      let targetIntensity = baseIntensity;
      let lastFrameTime = 0;
      const frameDuration = 1000 / Math.max(1, Math.min(60, fps));

      const scheduleGlitch = () => {
        if (!glitchMode || cancelled) return;
        glitchTimeoutId = setTimeout(() => {
          if (cancelled) return;
          glitching = true;
          glitchEndTimeoutId = setTimeout(() => {
            glitching = false;
            scheduleGlitch();
          }, glitchDuration);
        }, glitchInterval);
      };
      if (glitchMode) scheduleGlitch();

      const render = (timestamp: number) => {
        if (cancelled) return;
        if (timestamp - lastFrameTime < frameDuration) {
          animationFrameId = window.requestAnimationFrame(render);
          return;
        }
        lastFrameTime = timestamp;

        ctx.clearRect(
          -fuzzRange - 20,
          -fuzzRange - 10,
          logicalWidth + 2 * (fuzzRange + 20),
          logicalHeight + 2 * (fuzzRange + 10)
        );

        targetIntensity = clicking || glitching ? 1 : hovering && enableHover ? hoverIntensity : baseIntensity;
        if (transitionDuration > 0) {
          const step = frameDuration / transitionDuration;
          currentIntensity += Math.sign(targetIntensity - currentIntensity) *
            Math.min(Math.abs(targetIntensity - currentIntensity), step);
        } else {
          currentIntensity = targetIntensity;
        }

        for (let row = 0; row < textHeight; row++) {
          const dx = direction === "horizontal" || direction === "both"
            ? Math.floor(currentIntensity * (Math.random() - 0.5) * fuzzRange)
            : 0;
          const dy = direction === "vertical" || direction === "both"
            ? Math.floor(currentIntensity * (Math.random() - 0.5) * fuzzRange * 0.5)
            : 0;
          ctx.drawImage(offscreen, 0, row, offscreenWidth, 1, dx, row + dy, offscreenWidth, 1);
        }
        animationFrameId = window.requestAnimationFrame(render);
      };
      animationFrameId = window.requestAnimationFrame(render);

      const updateHover = (event: PointerEvent) => {
        if (!enableHover) return;
        const rect = canvas.getBoundingClientRect();
        hovering = isInsideText(
          (event.clientX - rect.left) * (logicalWidth / Math.max(1, rect.width)),
          (event.clientY - rect.top) * (logicalHeight / Math.max(1, rect.height))
        );
      };
      const clearHover = () => { hovering = false; };
      const handleClick = (event: MouseEvent) => {
        if (!clickEffect) return;
        event.stopPropagation();
        clicking = true;
        if (clickTimeoutId) clearTimeout(clickTimeoutId);
        clickTimeoutId = setTimeout(() => { clicking = false; }, 170);
      };

      canvas.addEventListener("pointermove", updateHover);
      canvas.addEventListener("pointerleave", clearHover);
      canvas.addEventListener("click", handleClick);

      const cleanup = () => {
        window.cancelAnimationFrame(animationFrameId);
        if (glitchTimeoutId) clearTimeout(glitchTimeoutId);
        if (glitchEndTimeoutId) clearTimeout(glitchEndTimeoutId);
        if (clickTimeoutId) clearTimeout(clickTimeoutId);
        canvas.removeEventListener("pointermove", updateHover);
        canvas.removeEventListener("pointerleave", clearHover);
        canvas.removeEventListener("click", handleClick);
      };
      cleanupRef.current = cleanup;
    };

    const cleanupRef = { current: () => undefined };
    void initialise();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animationFrameId);
      if (glitchTimeoutId) clearTimeout(glitchTimeoutId);
      if (glitchEndTimeoutId) clearTimeout(glitchEndTimeoutId);
      if (clickTimeoutId) clearTimeout(clickTimeoutId);
      cleanupRef.current();
    };
  }, [
    text, fontSize, fontWeight, fontFamily, color, enableHover, baseIntensity,
    hoverIntensity, fuzzRange, fps, direction, transitionDuration, clickEffect,
    glitchMode, glitchInterval, glitchDuration, gradient, letterSpacing
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      role="img"
      aria-label={ariaLabel || text}
      aria-hidden={ariaLabel ? undefined : true}
    />
  );
}

export default FuzzyText;
