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

export default function Page() {
  const { setHeaderVisible } = useHeaderVisibility();
  const [introDecisionReady, setIntroDecisionReady] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);
  const homepageContent = useHomepageContent();
  const { grid } = homepageContent;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isHomePage = window.location.pathname === "/";
    if (!isHomePage) {
      setHeaderVisible(true);
      setAnimationComplete(true);
      setIntroDecisionReady(true);
      return;
    }

    const replayIntro = new URLSearchParams(window.location.search).has(
      "replayIntro",
    );
    const skipIntro = new URLSearchParams(window.location.search).has(
      "skipIntro",
    );
    const hasPlayed = sessionStorage.getItem("intro-played");

    if (skipIntro) {
      sessionStorage.setItem("intro-played", "true");
    }

    setAnimationComplete(Boolean(skipIntro || (hasPlayed && !replayIntro)));
    setIntroDecisionReady(true);
  }, [setHeaderVisible]);

  useEffect(() => {
    if (
      !introDecisionReady ||
      typeof window === "undefined" ||
      window.location.pathname !== "/"
    ) {
      return;
    }

    setHeaderVisible(animationComplete);
  }, [animationComplete, introDecisionReady, setHeaderVisible]);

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

  if (!introDecisionReady) {
    return null;
  }

  if (!animationComplete) {
    return (
      <IntroAnimation
        homepageContent={homepageContent}
        onComplete={handleAnimationComplete}
      />
    );
  }

  return (
    <div
      style={
        {
          "--dify-frame-width": `min(calc(100vw - ${grid.pageGutter}px), ${grid.frameMaxWidth}px)`,
        } as React.CSSProperties
      }
    >
      <section
        className="homepage-section dify-grid-surface"
        style={{
          color: "var(--sage-primary-deep)",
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
          backgroundColor: "var(--sage-page)",
          color: "var(--sage-primary-deep)",
        }}
      >
        <DataShowcase />

        <WhoWeAre />

        <ProcessCards />
      </div>

      <section
        className="homepage-section dify-grid-surface post-grid-section"
        style={{
          color: "var(--sage-primary-deep)",
        }}
      >
        <StatsSection />
        <Testimonial />
      </section>

      <StudioFooter />
    </div>
  );
}
