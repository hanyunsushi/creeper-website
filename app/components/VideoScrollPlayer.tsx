"use client";

import { useEffect, useRef } from "react";
import { useHomepageContent } from "../lib/homepageContent";
import { IntroVideoPreview } from "./IntroAnimation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const VideoScrollPlayer = () => {
  const homepageContent = useHomepageContent();
  const { video } = homepageContent;
  const sectionRef = useRef<HTMLElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const player = playerRef.current;
    if (!section || !player) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        player,
        { scale: 0.9 },
        {
          scale: 1,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: section,
            start: "top 92%",
            end: "bottom 45%",
            scrub: 1.8,
            invalidateOnRefresh: true,
          },
        }
      );
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="homepage-section dify-grid-surface dify-media-section"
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
                  background: "var(--sage-primary)",
                  display: "block",
                  objectFit: "cover",
                }}
              />
            ) : (
              <IntroVideoPreview homepageContent={homepageContent} playbackFps={24} />
            )}
          </div>
        </div>
        <div className="dify-layout-cell media-bottom-cell" />
      </div>
    </section>
  );
};

export default VideoScrollPlayer;
