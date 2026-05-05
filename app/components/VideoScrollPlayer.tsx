"use client";

import { useEffect, useRef } from "react";
import { useHomepageContent } from "../lib/homepageContent";

const MIN_PLAYER_SCALE = 0.8;

const VideoScrollPlayer = () => {
  const { video } = useHomepageContent();
  const sectionRef = useRef<HTMLElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const player = playerRef.current;
    if (!section || !player) return;

    let frame = 0;

    const applyScale = () => {
      frame = 0;
      const playerRect = player.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const travel = window.innerHeight - viewportCenter;
      const progress = (window.innerHeight - playerRect.top) / travel;
      const scale = playerRect.top <= viewportCenter
        ? 1
        : MIN_PLAYER_SCALE + progress * (1 - MIN_PLAYER_SCALE);

      player.style.transform = `scale(${Math.min(1, Math.max(MIN_PLAYER_SCALE, scale)).toFixed(4)})`;
    };

    const requestScale = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(applyScale);
    };

    applyScale();
    window.addEventListener("scroll", requestScale, { passive: true });
    window.addEventListener("resize", requestScale);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestScale);
      window.removeEventListener("resize", requestScale);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="homepage-section dify-grid-surface"
      style={{
        width: "100%",
        position: "relative",
        color: "var(--sage-primary-deep)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
      }}
    >
      <div
        className="dify-layout-frame dify-media-frame"
      >
        <div className="dify-layout-cell media-top-cell" />
        <div className="dify-layout-cell media-player-cell">
          <div ref={playerRef} className="media-scale-target">
            {video.src ? (
              <video
                controls
                playsInline
                poster={video.poster || undefined}
                src={video.src}
                style={{
                  width: "100%",
                  aspectRatio: "16/9",
                  background: "#000",
                  display: "block",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  aspectRatio: "16/9",
                  background: "#000",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#888",
                  fontSize: 14,
                  borderRadius: 0,
                }}
              >
                {video.label}
              </div>
            )}
          </div>
        </div>
        <div className="dify-layout-cell media-bottom-cell" />
      </div>
    </section>
  );
};

export default VideoScrollPlayer;
