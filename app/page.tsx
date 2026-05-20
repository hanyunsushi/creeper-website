"use client";

import React, { useState, useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useHeaderVisibility } from "./context/HeaderVisibilityContext";
import IntroAnimation from "./components/IntroAnimation";
import HeroSection from "./components/HeroSection";
import VideoScrollPlayer from "./components/VideoScrollPlayer";
import StatsSection from "./components/StatsSection";
import Testimonial from "./components/Testimonial";
import DataShowcase from "./components/DataShowcase";
import AtelierZeroRooms from "./components/AtelierZeroRooms";
import WhoWeAre from "./components/WhoWeAre";
import ProcessCards from "./components/ProcessCards";
import StudioFooter from "./components/StudioFooter";
import GuizangAsciiBackground from "./components/GuizangAsciiBackground";
import { useHomepageContent } from "./lib/homepageContent";

const waitForNextPaint = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

const waitForDocumentComplete = () => {
  if (document.readyState === "complete") {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    window.addEventListener("load", () => resolve(), { once: true });
  });
};

const waitForImage = (image: HTMLImageElement) => {
  if (image.complete) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const finish = () => {
      image.removeEventListener("load", finish);
      image.removeEventListener("error", finish);
      resolve();
    };

    image.addEventListener("load", finish, { once: true });
    image.addEventListener("error", finish, { once: true });
  });
};

const waitForVideo = (video: HTMLVideoElement) => {
  if (!video.currentSrc && !video.src) {
    return Promise.resolve();
  }

  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const finish = () => {
      video.removeEventListener("loadeddata", finish);
      video.removeEventListener("canplaythrough", finish);
      video.removeEventListener("error", finish);
      resolve();
    };

    video.addEventListener("loadeddata", finish, { once: true });
    video.addEventListener("canplaythrough", finish, { once: true });
    video.addEventListener("error", finish, { once: true });
  });
};

const waitForHomepageReady = async () => {
  await waitForNextPaint();

  const fontReady = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();
  const mediaReady = Promise.all([
    ...Array.from(document.images, waitForImage),
    ...Array.from(document.querySelectorAll("video"), waitForVideo),
  ]);

  await Promise.all([waitForDocumentComplete(), fontReady, mediaReady]);
  await waitForNextPaint();
};

export default function Page() {
  const { setHeaderVisible } = useHeaderVisibility();
  const [animationComplete, setAnimationComplete] = useState(false);
  const [pageAssetsReady, setPageAssetsReady] = useState(false);
  const homepageContent = useHomepageContent();
  const { grid } = homepageContent;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isHomePage = window.location.pathname === "/";
    if (!isHomePage) {
      setHeaderVisible(true);
      setAnimationComplete(true);
      setPageAssetsReady(true);
      return;
    }

    let cancelled = false;

    setHeaderVisible(false);
    setAnimationComplete(false);
    setPageAssetsReady(false);

    waitForHomepageReady().then(() => {
      if (!cancelled) {
        setPageAssetsReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [setHeaderVisible]);

  useEffect(() => {
    setHeaderVisible(animationComplete);
  }, [animationComplete, setHeaderVisible]);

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

  return (
    <div
      aria-busy={!animationComplete}
      style={
        {
          "--dify-frame-width": `min(calc(100vw - ${grid.pageGutter}px), ${grid.frameMaxWidth}px)`,
        } as React.CSSProperties
      }
    >
      {!animationComplete && (
        <IntroAnimation
          homepageContent={homepageContent}
          pageReady={pageAssetsReady}
          onComplete={handleAnimationComplete}
        />
      )}

      <section
        className="homepage-section dify-grid-surface hero-home-section"
        style={{
          color: "var(--sage-primary-deep)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <GuizangAsciiBackground className="hero-pattern-bg" />
        <HeroSection />
      </section>

      <VideoScrollPlayer />

      <div
        className="studio dify-blue-grid-surface section-surface-fill"
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: "var(--sage-page)",
          color: "var(--sage-primary-deep)",
        }}
      >
        <DataShowcase />

        <AtelierZeroRooms />

        <WhoWeAre />

        <ProcessCards />
      </div>

      <section
        className="homepage-section dify-grid-surface post-grid-section section-surface-fill"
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
