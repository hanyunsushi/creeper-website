"use client";

import { useEffect } from "react";
import { gsap } from "gsap";

const motionOffsets: Record<string, { x: number; y: number; rotation: number }> = {
  observe: { x: 1.4, y: -1, rotation: 0.35 },
  plan: { x: -1.1, y: 0.8, rotation: -0.4 },
  produce: { x: 1.8, y: 0, rotation: 0 },
  publish: { x: -1.2, y: -0.6, rotation: 0.45 },
  review: { x: 0.6, y: -0.5, rotation: 1.25 },
};

const OpenDesignMethodMotion = () => {
  useEffect(() => {
    const board = document.querySelector<HTMLElement>("[data-od-id='method-board']");
    if (!board) return;

    const media = gsap.matchMedia();
    media.add(
      {
        allowMotion: "(prefers-reduced-motion: no-preference)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const stages = Array.from(board.querySelectorAll<HTMLElement>("[data-method-motion]"));
        if (!stages.length || context.conditions?.reduceMotion) return;

        const timelines = new Map<HTMLElement, gsap.core.Timeline>();
        const visibleStages = new Set<HTMLElement>();
        const cleanups: Array<() => void> = [];

        stages.forEach((stage, index) => {
          const mode = stage.dataset.methodMotion ?? "observe";
          const offset = motionOffsets[mode] ?? motionOffsets.observe;
          const image = stage.querySelector<HTMLElement>(".method-card__image");
          const parallax = stage.querySelector<HTMLElement>(".method-card__motion-parallax");
          const traces = stage.querySelectorAll<SVGGeometryElement>(".method-card__motion-trace");
          const pulses = stage.querySelectorAll<SVGGraphicsElement>(".method-card__motion-pulse");
          const card = stage.closest<HTMLElement>(".method-card");
          const duration = 5.6 + index * 0.45;
          const timeline = gsap.timeline({
            paused: true,
            repeat: -1,
            yoyo: true,
            defaults: { ease: "sine.inOut" },
          });

          if (image) {
            timeline.to(
              image,
              { xPercent: offset.x * 0.32, yPercent: offset.y * 0.32, scale: 1.012, duration },
              0,
            );
          }
          if (parallax) {
            timeline.to(
              parallax,
              {
                xPercent: offset.x,
                yPercent: offset.y,
                rotation: offset.rotation,
                scale: mode === "review" ? 1.015 : 1.008,
                duration: duration * 0.86,
              },
              0,
            );
          }
          if (traces.length) {
            timeline.to(
              traces,
              { strokeDashoffset: 0, duration: duration * 0.62, stagger: 0.12 },
              0.25,
            );
          }
          if (pulses.length) {
            timeline.to(
              pulses,
              { scale: 1.18, autoAlpha: 0.92, duration: duration * 0.42, stagger: 0.16 },
              0.45,
            );
          }

          const speedUp = () => gsap.to(timeline, { timeScale: 1.45, duration: 0.3, overwrite: true });
          const slowDown = () => gsap.to(timeline, { timeScale: 1, duration: 0.45, overwrite: true });
          card?.addEventListener("pointerenter", speedUp);
          card?.addEventListener("pointerleave", slowDown);
          card?.addEventListener("focusin", speedUp);
          card?.addEventListener("focusout", slowDown);
          cleanups.push(() => {
            card?.removeEventListener("pointerenter", speedUp);
            card?.removeEventListener("pointerleave", slowDown);
            card?.removeEventListener("focusin", speedUp);
            card?.removeEventListener("focusout", slowDown);
          });
          timelines.set(stage, timeline);
        });

        const syncVisibility = () => {
          timelines.forEach((timeline, stage) => {
            if (!document.hidden && visibleStages.has(stage)) timeline.play();
            else timeline.pause();
          });
        };

        const observer = "IntersectionObserver" in window
          ? new IntersectionObserver(
              (entries) => {
                entries.forEach((entry) => {
                  const stage = entry.target as HTMLElement;
                  if (entry.isIntersecting) visibleStages.add(stage);
                  else visibleStages.delete(stage);
                });
                syncVisibility();
              },
              { rootMargin: "12% 0px 12% 0px", threshold: 0.08 },
            )
          : null;

        stages.forEach((stage) => {
          if (observer) observer.observe(stage);
          else visibleStages.add(stage);
        });
        if (!observer) syncVisibility();
        document.addEventListener("visibilitychange", syncVisibility);
        board.dataset.methodMotionReady = "true";

        return () => {
          observer?.disconnect();
          document.removeEventListener("visibilitychange", syncVisibility);
          cleanups.forEach((cleanup) => cleanup());
          timelines.forEach((timeline) => timeline.kill());
          visibleStages.clear();
          delete board.dataset.methodMotionReady;
        };
      },
    );

    return () => media.revert();
  }, []);

  return null;
};

export default OpenDesignMethodMotion;
