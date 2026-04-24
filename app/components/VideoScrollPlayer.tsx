"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const VideoScrollPlayer = () => {
  const videoRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!videoRef.current || !sectionRef.current) return;

    gsap.fromTo(
      videoRef.current,
      { width: "60%" },
      {
        width: "90%",
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "center center",
          scrub: 1,
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div
      ref={sectionRef}
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        padding: "40px 0 80px",
      }}
    >
      <div
        ref={videoRef}
        style={{
          aspectRatio: "16/9",
          background: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#888",
          fontSize: 14,
        }}
      >
        [ 视频播放器 ]
      </div>
    </div>
  );
};

export default VideoScrollPlayer;
