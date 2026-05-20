"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useHeaderVisibility } from "../context/HeaderVisibilityContext";
import styles from "./page.module.css";

function drawAsciiField(
  canvas: HTMLCanvasElement,
  time: number,
  lowPower: boolean,
) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 4 || rect.height < 4) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(rect.width * dpr);
  const height = Math.round(rect.height * dpr);

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  const compact = rect.width < 760;
  const cell = compact ? 13 : 16;
  const fontSize = compact ? 10 : 13;
  const cols = Math.ceil(rect.width / cell);
  const rows = Math.ceil(rect.height / cell);
  const chars = "   ...:::---+++***ooo0011";

  ctx.font = `500 ${fontSize}px "JetBrains Mono", "DM Mono", ui-monospace, monospace`;
  ctx.textBaseline = "top";

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const radial = Math.hypot(col - cols * 0.54, row - rows * 0.48);
      const wave =
        Math.sin(col * 0.18 + time) +
        Math.sin(row * 0.25 - time * 0.78) +
        Math.sin((col + row) * 0.11 + time * 0.42) +
        Math.sin(radial * 0.16 - time * 0.62);
      const value = (wave / 4 + 1) / 2;

      if (value < (lowPower ? 0.32 : 0.23)) continue;

      const index = Math.min(chars.length - 1, Math.floor(value * chars.length));
      const char = chars[index];
      if (char === " ") continue;

      const pulse = lowPower ? 0.52 : 0.72 + Math.sin(time * 1.8 + col * 0.08) * 0.12;
      const alpha = Math.max(0, Math.min(0.62, 0.07 + (value - 0.22) * pulse));
      ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
      ctx.fillText(char, col * cell, row * cell);

      if (value > 0.78 && (row + col) % 5 === 0) {
        ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.38).toFixed(3)})`;
        ctx.fillRect(col * cell + cell * 0.64, row * cell + cell * 0.36, 2, 2);
      }
    }
  }
}

function AsciiBackground({ lowPower }: { lowPower: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let raf = 0;
    let resizeRaf = 0;
    const start = performance.now();

    const render = (now: number) => {
      drawAsciiField(canvas, ((now - start) / 1000) * 0.58, lowPower);
      if (!lowPower) {
        raf = requestAnimationFrame(render);
      }
    };

    const handleResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        drawAsciiField(canvas, 1.8, lowPower);
      });
    };

    render(performance.now());
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", handleResize);
    };
  }, [lowPower]);

  return <canvas ref={canvasRef} className={styles.asciiCanvas} aria-hidden="true" />;
}

export default function GuizangPptPreviewPage() {
  const { setHeaderVisible } = useHeaderVisibility();
  const [lowPower, setLowPower] = useState(false);

  useEffect(() => {
    setHeaderVisible(false);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "b") {
        setLowPower((value) => !value);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      setHeaderVisible(true);
    };
  }, [setHeaderVisible]);

  return (
    <section className={styles.page} aria-label="Guizang PPT ASCII preview">
      <AsciiBackground lowPower={lowPower} />

      <div className={styles.orthogonalGrid} aria-hidden="true" />
      <div className={styles.microDotField} aria-hidden="true" />

      <div className={styles.chrome}>
        <div className={styles.chromeLeft}>
          <span>GUIZANG PPT</span>
          <span>SWISS ASCII</span>
          <span>IKB FIELD</span>
        </div>
        <div className={styles.chromeRight}>SS · 26.05.14 · 01 / 01</div>
      </div>

      <div className={styles.stage} role="main">
        <div className={styles.kicker}>BLUE BACKGROUND TEMPLATE</div>

        <h1 className={styles.title}>
          做一份
          <br />
          <span>杂志风</span> PPT
        </h1>

        <div className={styles.bottomRail}>
          <p className={styles.lead}>
            克莱因蓝封面、ASCII 呼吸场、点阵式信息密度。
            <br />
            适合作为 AI / 科技 / 发布会风格网页 PPT 的开场页。
          </p>

          <div className={styles.metrics} aria-label="Template metrics">
            <div>
              <span>MODE</span>
              <strong>ASCII</strong>
            </div>
            <div>
              <span>COLOR</span>
              <strong>IKB</strong>
            </div>
            <div>
              <span>GRID</span>
              <strong>16PX</strong>
            </div>
          </div>
        </div>
      </div>

      <button
        className={styles.toggle}
        type="button"
        onClick={() => setLowPower((value) => !value)}
        aria-pressed={lowPower}
        aria-label={lowPower ? "Resume ASCII animation" : "Pause ASCII animation"}
      >
        {lowPower ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        <span>{lowPower ? "PLAY" : "STATIC"}</span>
      </button>

      <div className={styles.hint}>B · STATIC</div>
    </section>
  );
}
