"use client";

import React, { useState, useEffect } from "react";
import { useHeaderVisibility } from "./context/HeaderVisibilityContext";
import IntroAnimation from "./components/IntroAnimation";
import HeroSection from "./components/HeroSection";
import LogoBar from "./components/LogoBar";
import VideoScrollPlayer from "./components/VideoScrollPlayer";
import StatsSection from "./components/StatsSection";
import Testimonial from "./components/Testimonial";

export default function Page() {
  const { setHeaderVisible } = useHeaderVisibility();
  const [animationComplete, setAnimationComplete] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const isHomePage = window.location.pathname === "/";
      if (!isHomePage) {
        setHeaderVisible(true);
        setAnimationComplete(true);
      }
    }
  }, [setHeaderVisible]);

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
    <div style={{ background: "#fff", color: "#000" }}>
      <div style={{ height: "100vh" }} />
      <HeroSection />
      <LogoBar />
      <VideoScrollPlayer />
      <StatsSection />
      <Testimonial />
      <div style={{ height: "200vh" }} />
    </div>
  );
}
