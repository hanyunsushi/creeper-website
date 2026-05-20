"use client";

import { useEffect, useRef } from "react";

type GuizangAsciiBackgroundProps = {
  className?: string;
};

type CanvasMetrics = {
  width: number;
  height: number;
  dpr: number;
  glyphRgb: string;
  sparkRgb: string;
};

function drawGuizangField(
  canvas: HTMLCanvasElement,
  time: number,
  metrics: CanvasMetrics,
) {
  if (metrics.width < 4 || metrics.height < 4) return;

  const backingWidth = Math.round(metrics.width * metrics.dpr);
  const backingHeight = Math.round(metrics.height * metrics.dpr);

  if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
    canvas.width = backingWidth;
    canvas.height = backingHeight;
  }

  const context = canvas.getContext("2d");
  if (!context) return;

  context.setTransform(metrics.dpr, 0, 0, metrics.dpr, 0, 0);
  context.clearRect(0, 0, metrics.width, metrics.height);

  const compact = metrics.width < 760;
  const cell = compact ? 13 : 16;
  const fontSize = compact ? 10 : 13;
  const columns = Math.ceil(metrics.width / cell);
  const rows = Math.ceil(metrics.height / cell);
  const chars = "   ...:::---+++***ooo0011";

  context.font = `500 ${fontSize}px "JetBrains Mono", "DM Mono", ui-monospace, monospace`;
  context.textBaseline = "top";

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const radial = Math.hypot(column - columns * 0.54, row - rows * 0.48);
      const wave =
        Math.sin(column * 0.18 + time) +
        Math.sin(row * 0.25 - time * 0.78) +
        Math.sin((column + row) * 0.11 + time * 0.42) +
        Math.sin(radial * 0.16 - time * 0.62);
      const value = (wave / 4 + 1) / 2;

      if (value < 0.23) continue;

      const index = Math.min(chars.length - 1, Math.floor(value * chars.length));
      const char = chars[index];
      if (char === " ") continue;

      const pulse = 0.72 + Math.sin(time * 1.8 + column * 0.08) * 0.12;
      const alpha = Math.max(0, Math.min(0.62, 0.07 + (value - 0.22) * pulse));
      context.fillStyle = `rgba(${metrics.glyphRgb},${alpha.toFixed(3)})`;
      context.fillText(char, column * cell, row * cell);

      if (value > 0.78 && (row + column) % 5 === 0) {
        context.fillStyle = `rgba(${metrics.sparkRgb},${(alpha * 0.38).toFixed(3)})`;
        context.fillRect(column * cell + cell * 0.64, row * cell + cell * 0.36, 2, 2);
      }
    }
  }
}

export default function GuizangAsciiBackground({
  className = "",
}: GuizangAsciiBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const metricsRef = useRef<CanvasMetrics>({
    width: 0,
    height: 0,
    dpr: 1,
    glyphRgb: "255,250,240",
    sparkRgb: "199,154,58",
  });
  const lastDrawRef = useRef(0);
  const lastScrollAtRef = useRef(0);
  const isVisibleRef = useRef(false);
  const autoFrameTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    let drawFrameId = 0;
    let resizeFrameId = 0;
    let autoFrameTimeoutId = 0;
    const start = performance.now();
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const syncMetrics = () => {
      const rect = canvas.getBoundingClientRect();
      const styles = getComputedStyle(canvas);
      metricsRef.current = {
        width: rect.width,
        height: rect.height,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        glyphRgb: styles.getPropertyValue("--guizang-glyph-rgb").trim() || "255,250,240",
        sparkRgb: styles.getPropertyValue("--guizang-spark-rgb").trim() || "199,154,58",
      };
    };

    const drawNow = (now: number) => {
      if (!isVisibleRef.current) return;
      drawGuizangField(canvas, ((now - start) / 1000) * 0.58, metricsRef.current);
      lastDrawRef.current = now;
    };

    const scheduleDraw = (minInterval = 0) => {
      if (!isVisibleRef.current || drawFrameId) return;
      const now = performance.now();
      if (minInterval > 0 && now - lastDrawRef.current < minInterval) return;
      drawFrameId = requestAnimationFrame((frameNow) => {
        drawFrameId = 0;
        drawNow(frameNow);
      });
    };

    const clearAutoFrame = () => {
      if (autoFrameTimeoutId) {
        window.clearTimeout(autoFrameTimeoutId);
        autoFrameTimeoutId = 0;
      }
      autoFrameTimeoutRef.current = null;
    };

    const scheduleAutoFrame = () => {
      clearAutoFrame();
      if (!isVisibleRef.current || document.hidden) return;

      const isScrolling = performance.now() - lastScrollAtRef.current < 160;
      const animationInterval = prefersReducedMotion ? 520 : isScrolling ? 1000 / 12 : 1000 / 24;

      autoFrameTimeoutId = window.setTimeout(() => {
        autoFrameTimeoutId = 0;
        autoFrameTimeoutRef.current = null;
        scheduleDraw();
        scheduleAutoFrame();
      }, animationInterval);
      autoFrameTimeoutRef.current = autoFrameTimeoutId;
    };

    const handleResize = () => {
      if (resizeFrameId) cancelAnimationFrame(resizeFrameId);
      resizeFrameId = requestAnimationFrame(() => {
        syncMetrics();
        scheduleDraw();
      });
    };
    const handleScroll = () => {
      lastScrollAtRef.current = performance.now();
      scheduleDraw(prefersReducedMotion ? 360 : 1000 / 12);
    };
    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearAutoFrame();
      } else if (isVisibleRef.current) {
        scheduleDraw();
        scheduleAutoFrame();
      }
    };

    syncMetrics();

    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(handleResize);
    observer?.observe(canvas);
    const visibilityObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              isVisibleRef.current = Boolean(entry?.isIntersecting);
              if (isVisibleRef.current) {
                syncMetrics();
                scheduleDraw();
                scheduleAutoFrame();
              } else {
                clearAutoFrame();
              }
            },
            { rootMargin: "96px 0px", threshold: 0.01 },
          );
    if (visibilityObserver) {
      visibilityObserver.observe(root);
    } else {
      isVisibleRef.current = true;
      scheduleDraw();
      scheduleAutoFrame();
    }
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (drawFrameId) cancelAnimationFrame(drawFrameId);
      if (resizeFrameId) cancelAnimationFrame(resizeFrameId);
      clearAutoFrame();
      observer?.disconnect();
      visibilityObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <div ref={rootRef} className={`guizang-site-background ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="guizang-site-background__canvas" />
      <div className="guizang-site-background__grid" />
      <div className="guizang-site-background__dots" />
    </div>
  );
}
