"use client";

import { useEffect } from "react";
import { gsap } from "gsap";

type LayerMotion = {
  x?: number;
  y?: number;
  rotation?: number;
  scale?: number;
  duration?: number;
  delay?: number;
};

const layerChoreography: Record<string, Record<string, LayerMotion>> = {
  observe: {
    collage: { x: 3.5, y: -3, rotation: -1.2, scale: 1.07 },
    signal: { x: 8, y: -12, rotation: 13, scale: 1.18, duration: 0.58, delay: 0.08 },
    note: { x: -7, y: -9, rotation: -11, scale: 1.1, duration: 0.66, delay: 0.16 },
  },
  plan: {
    workspace: { y: -3, rotation: 0.8, scale: 1.04 },
    tokens: { x: 6, y: -10, rotation: 11, scale: 1.16, duration: 0.62, delay: 0.12 },
    "left-hand": { scale: 1.18, duration: 0.54 },
    "right-hand": { scale: 1.18, duration: 0.54 },
  },
  produce: {
    film: { x: 7, scale: 1.03 },
    papers: { x: -3, y: -5, rotation: -4, scale: 1.04, duration: 0.72, delay: 0.08 },
    camera: { x: 3, y: -3, rotation: -4, scale: 1.07, duration: 0.64 },
    tokens: { x: -7, y: -11, rotation: 14, scale: 1.18, duration: 0.52, delay: 0.18 },
  },
  publish: {
    portal: { y: -4, scale: 1.06 },
    branch: { x: 4, rotation: 9, scale: 1.04, duration: 0.66 },
    papers: { x: 4, y: -8, rotation: 7, scale: 1.07, duration: 0.56, delay: 0.12 },
    nodes: { x: 7, y: -5, scale: 1.28, duration: 0.48, delay: 0.2 },
    "hand-token": { x: -6, y: -3, rotation: -3, scale: 1.08, duration: 0.7 },
    hand: { x: -6, y: -3, rotation: -3, scale: 1.08, duration: 0.7 },
  },
  review: {
    wheel: { rotation: 18, scale: 1.04 },
    growth: { y: -7, rotation: 3, scale: 1.09, duration: 0.62, delay: 0.1 },
    "hand-token": { x: -5, y: 4, rotation: -3, scale: 1.06, duration: 0.68 },
    hand: { x: -5, y: 4, rotation: -3, scale: 1.06, duration: 0.68 },
    marker: { x: 8, y: -11, rotation: 9, scale: 1.22, duration: 0.48, delay: 0.2 },
  },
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
        const cleanups: Array<() => void> = [];

        stages.forEach((stage, index) => {
          const mode = stage.dataset.methodMotion ?? "observe";
          const motions = layerChoreography[mode] ?? layerChoreography.observe;
          const traces = stage.querySelectorAll<SVGGeometryElement>(".method-card__motion-trace");
          const pulses = stage.querySelectorAll<SVGGraphicsElement>(".method-card__motion-pulse");
          const card = stage.closest<HTMLElement>(".method-card");
          const duration = 2.8 + index * 0.15;
          const timeline = gsap.timeline({
            paused: true,
            repeat: -1,
            yoyo: true,
            defaults: { ease: "sine.inOut" },
          });

          Object.entries(motions).forEach(([layerName, motion]) => {
            const layer = stage.querySelector<HTMLElement>(`[data-method-layer="${layerName}"]`);
            if (!layer) return;
            timeline.to(
              layer,
              {
                xPercent: motion.x ?? 0,
                yPercent: motion.y ?? 0,
                rotation: motion.rotation ?? 0,
                scale: motion.scale ?? 1,
                duration: duration * (motion.duration ?? 1),
              },
              motion.delay ?? 0,
            );
          });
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
              { scale: 1.6, autoAlpha: 1, duration: duration * 0.36, stagger: 0.12 },
              0.22,
            );
          }

          let returnTween: gsap.core.Tween | null = null;
          const start = () => {
            if (document.hidden) return;
            returnTween?.kill();
            returnTween = null;
            if (timeline.time() > 0) timeline.play();
            else timeline.restart();
          };
          const stop = () => {
            returnTween?.kill();
            timeline.pause();
            if (timeline.time() <= 0) {
              timeline.pause(0);
              return;
            }
            returnTween = timeline.tweenTo(0, {
              duration: Math.min(0.65, Math.max(0.28, timeline.time() * 0.22)),
              ease: "sine.inOut",
              onComplete: () => {
                timeline.pause(0);
                returnTween = null;
              },
            });
          };
          card?.addEventListener("pointerenter", start);
          card?.addEventListener("pointerleave", stop);
          cleanups.push(() => {
            card?.removeEventListener("pointerenter", start);
            card?.removeEventListener("pointerleave", stop);
            returnTween?.kill();
          });
          timelines.set(stage, timeline);
        });

        const pauseWhenHidden = () => {
          if (document.hidden) timelines.forEach((timeline) => timeline.pause(0));
        };

        document.addEventListener("visibilitychange", pauseWhenHidden);
        board.dataset.methodMotionReady = "true";

        return () => {
          document.removeEventListener("visibilitychange", pauseWhenHidden);
          cleanups.forEach((cleanup) => cleanup());
          timelines.forEach((timeline) => timeline.kill());
          delete board.dataset.methodMotionReady;
        };
      },
    );

    return () => media.revert();
  }, []);

  return null;
};

export default OpenDesignMethodMotion;
