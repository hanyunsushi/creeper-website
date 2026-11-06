"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SCROLL_REVEAL_DELAYS = [80, 260, 700, 1200];
const SMOOTH_SCROLL_EVENT = "od-smooth-scroll-by";
const SCROLL_HOME_EVENT = "od-scroll-home";

const easeOutExpo = (time: number) => Math.min(1, 1.001 - Math.pow(2, -10 * time));

const getTopbarOffset = () => {
  const topbar = document.querySelector<HTMLElement>("[data-topbar]");
  return topbar?.getBoundingClientRect().height ?? 0;
};

const getHashTarget = (hash: string) => {
  const rawId = decodeURIComponent(hash.replace(/^#/, ""));
  if (!rawId) return null;

  const byId = document.getElementById(rawId);
  if (byId) return byId;

  const escapedId =
    typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape(rawId)
      : rawId.replace(/"/g, '\\"');

  return document.querySelector<HTMLElement>(`[name="${escapedId}"]`);
};

export default function OpenDesignSmoothScroll() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const body = document.body;
    const timers = new Set<number>();
    const assetTargets = Array.from(document.querySelectorAll<HTMLImageElement | HTMLIFrameElement>(".od-base-page img, .od-base-page iframe"));
    const scrollPositionKey = `creeper-scroll-position:${window.location.pathname}${window.location.search}`;
    const previousScrollRestoration = window.history.scrollRestoration;
    const hasHashTarget = Boolean(window.location.hash);
    let rafId = 0;
    let resizeFrame = 0;
    let resizeTimer = 0;
    let lastResizeRefresh = -Infinity;
    let lenis: Lenis | null = null;

    const readSavedScrollPosition = () => {
      try {
        const value = window.sessionStorage.getItem(scrollPositionKey);
        const position = value === null ? 0 : Number(value);
        return Number.isFinite(position) ? Math.max(0, position) : 0;
      } catch {
        return 0;
      }
    };

    const saveScrollPosition = () => {
      if (hasHashTarget) return;
      try {
        window.sessionStorage.setItem(scrollPositionKey, String(window.scrollY));
      } catch {
        // Session storage is optional; the current native position remains a safe fallback.
      }
    };

    const restoreScrollPosition = () => {
      if (hasHashTarget) return;
      const position = readSavedScrollPosition();
      if (lenis) {
        lenis.scrollTo(position, { immediate: true, force: true });
        return;
      }
      window.scrollTo({ top: position, left: 0, behavior: "auto" });
    };

    const refreshScrollSystems = () => {
      lenis?.resize();
      ScrollTrigger.refresh();
      ScrollTrigger.update();
    };

    const scheduleRefresh = (delay: number) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        refreshScrollSystems();
      }, delay);
      timers.add(timer);
    };

    const scrollToHash = (hash: string, immediate = false) => {
      const target = getHashTarget(hash);
      if (!target) return false;

      const offset = -getTopbarOffset();
      if (lenis) {
        lenis.scrollTo(target, {
          offset,
          immediate,
          force: true,
          duration: immediate ? 0 : 1.05,
          easing: easeOutExpo,
        });
        return true;
      }

      const top = target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: reduceMotion.matches ? "auto" : "smooth",
      });
      return true;
    };

    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!target) return;

      const href = target.getAttribute("href");
      if (!href) return;

      const url = new URL(href, window.location.href);

      if (target.matches("[data-kreeper-brand]") && url.origin === window.location.origin && url.pathname === "/" && window.location.pathname === "/") {
        event.preventDefault();
        if (lenis) {
          lenis.scrollTo(0, {
            duration: reduceMotion.matches ? 0 : 1.05,
            easing: easeOutExpo,
            force: true,
          });
          return;
        }
        window.scrollTo({ top: 0, left: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
        return;
      }

      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return;

      if (scrollToHash(url.hash)) {
        event.preventDefault();
        if (window.location.hash !== url.hash) {
          window.history.pushState(null, "", url.hash);
        }
      }
    };

    const handleResize = () => {
      if (!resizeFrame) resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        lenis?.resize();
        const now = performance.now();
        if (now - lastResizeRefresh >= 120) {
          lastResizeRefresh = now;
          ScrollTrigger.refresh();
        }
        ScrollTrigger.update();
      });
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refreshScrollSystems, 160);
    };

    const handleAssetSettled = () => {
      scheduleRefresh(40);
      scheduleRefresh(220);
    };

    const handleSmoothScrollBy = (event: Event) => {
      const deltaY = (event as CustomEvent<{ deltaY?: unknown }>).detail?.deltaY;
      if (typeof deltaY !== "number" || !Number.isFinite(deltaY) || !lenis || reduceMotion.matches) return;

      event.preventDefault();
      lenis.scrollTo(lenis.targetScroll + deltaY, {
        duration: 1.05,
        easing: easeOutExpo,
        force: true,
      });
    };

    const handleScrollHome = (event: Event) => {
      event.preventDefault();
      try {
        window.sessionStorage.removeItem("creeper-scroll-position:/");
      } catch {
        // Session storage is optional; scrolling home remains available.
      }
      if (lenis) {
        lenis.scrollTo(0, {
          duration: reduceMotion.matches ? 0 : 1.05,
          easing: easeOutExpo,
          force: true,
        });
        return;
      }
      window.scrollTo({ top: 0, left: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    };

    root.classList.add("od-smooth-scroll");
    body.classList.add("od-smooth-scroll");
    window.history.scrollRestoration = "manual";
    document.addEventListener("click", handleAnchorClick);
    window.addEventListener("resize", handleResize);
    window.addEventListener("load", refreshScrollSystems);
    window.addEventListener("pagehide", saveScrollPosition);
    window.addEventListener(SMOOTH_SCROLL_EVENT, handleSmoothScrollBy);
    window.addEventListener(SCROLL_HOME_EVENT, handleScrollHome);
    assetTargets.forEach((asset) => {
      if (asset instanceof HTMLImageElement && asset.complete) return;
      asset.addEventListener("load", handleAssetSettled);
      asset.addEventListener("error", handleAssetSettled);
    });

    if (!reduceMotion.matches) {
      lenis = new Lenis({
        autoResize: false,
        duration: 1.05,
        easing: easeOutExpo,
        lerp: 0.11,
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.92,
        touchMultiplier: 1.15,
        infinite: false,
        anchors: false,
      });

      lenis.on("scroll", () => {
        ScrollTrigger.update();
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };

      rafId = window.requestAnimationFrame(raf);
    }

    window.requestAnimationFrame(() => {
      restoreScrollPosition();
      scheduleRefresh(80);
      scheduleRefresh(260);
    });

    SCROLL_REVEAL_DELAYS.forEach(scheduleRefresh);
    if (window.location.hash) {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        refreshScrollSystems();
        scrollToHash(window.location.hash, true);
      }, 420);
      timers.add(timer);
    }

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("load", refreshScrollSystems);
      window.removeEventListener("pagehide", saveScrollPosition);
      window.removeEventListener(SMOOTH_SCROLL_EVENT, handleSmoothScrollBy);
      window.removeEventListener(SCROLL_HOME_EVENT, handleScrollHome);
      assetTargets.forEach((asset) => {
        asset.removeEventListener("load", handleAssetSettled);
        asset.removeEventListener("error", handleAssetSettled);
      });
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(resizeFrame);
      window.clearTimeout(resizeTimer);
      saveScrollPosition();
      lenis?.destroy();
      window.history.scrollRestoration = previousScrollRestoration;
      ScrollTrigger.update();
      root.classList.remove("od-smooth-scroll");
      body.classList.remove("od-smooth-scroll");
    };
  }, []);

  return null;
}
