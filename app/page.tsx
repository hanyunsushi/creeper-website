"use client";

import React, { useState, useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useHeaderVisibility } from "./context/HeaderVisibilityContext";
import IntroAnimation from "./components/IntroAnimation";
import HeroSection from "./components/HeroSection";
import LogoBar from "./components/LogoBar";
import VideoScrollPlayer from "./components/VideoScrollPlayer";
import StatsSection from "./components/StatsSection";
import Testimonial from "./components/Testimonial";
import DataShowcase from "./components/DataShowcase";
import WhoWeAre from "./components/WhoWeAre";
import ProcessCards from "./components/ProcessCards";
import StudioFooter from "./components/StudioFooter";
import { useHomepageContent } from "./lib/homepageContent";
import GridEditorOverlay from "./components/GridEditorOverlay";

export default function Page() {
  const { setHeaderVisible } = useHeaderVisibility();
  const [animationComplete, setAnimationComplete] = useState(false);
  const { grid } = useHomepageContent();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const isHomePage = window.location.pathname === "/";
      if (!isHomePage) {
        setHeaderVisible(true);
        setAnimationComplete(true);
      }
    }
  }, [setHeaderVisible]);

  useEffect(() => {
    if (!animationComplete || typeof window === "undefined") return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      syncTouch: true,
      lerp: 0.1,
    });

    let frameId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frameId = requestAnimationFrame(raf);
    };

    frameId = requestAnimationFrame(raf);
    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      cancelAnimationFrame(frameId);
      lenis.destroy();
    };
  }, [animationComplete]);

  const handleAnimationComplete = React.useCallback(() => {
    setAnimationComplete(true);
    setHeaderVisible(true);
  }, [setHeaderVisible]);

  const shouldPlayAnimation =
    typeof window !== "undefined"
      ? !sessionStorage.getItem("intro-played") &&
        window.location.pathname === "/"
      : false;

  if (!animationComplete) {
    return (
      <IntroAnimation
        onComplete={handleAnimationComplete}
        shouldPlayAnimation={shouldPlayAnimation}
      />
    );
  }

  return (
    <div
      style={
        {
          "--dify-frame-width": `min(calc(100vw - ${grid.pageGutter}px), ${grid.frameMaxWidth}px)`,
          "--row-size": `${grid.rowSize}px`,
          "--grid-guide-columns": grid.guideColumns,
        } as React.CSSProperties
      }
    >
      <section
        className="homepage-section dify-grid-surface"
        style={{
          color: "#000",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <HeroSection />
        <LogoBar />
      </section>

      <VideoScrollPlayer />

      <div
        className="studio dify-blue-grid-surface"
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: "#fff",
          color: "#000",
        }}
      >
        <DataShowcase />

        <WhoWeAre />

        <ProcessCards />
      </div>

      <section
        className="homepage-section dify-grid-surface post-grid-section"
        style={{
          color: "#000",
        }}
      >
        <StatsSection />
        <Testimonial />
      </section>

      <StudioFooter />
      <GridEditorOverlay />
    </div>
  );
}
