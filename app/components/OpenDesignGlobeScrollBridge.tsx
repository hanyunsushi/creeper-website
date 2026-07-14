"use client";

import { useEffect } from "react";

const GLOBE_WHEEL_MESSAGE = "creeper-globe-wheel";
const SMOOTH_SCROLL_EVENT = "od-smooth-scroll-by";

export default function OpenDesignGlobeScrollBridge() {
  useEffect(() => {
    const handleGlobeWheel = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: unknown; deltaY?: unknown } | null;
      if (data?.type !== GLOBE_WHEEL_MESSAGE || typeof data.deltaY !== "number") return;
      if (!Number.isFinite(data.deltaY)) return;

      const smoothScrollEvent = new CustomEvent<{ deltaY: number }>(SMOOTH_SCROLL_EVENT, {
        detail: { deltaY: data.deltaY },
        cancelable: true,
      });

      const handledBySmoothScroll = !window.dispatchEvent(smoothScrollEvent);
      if (!handledBySmoothScroll) {
        window.scrollBy({ top: data.deltaY, behavior: "auto" });
      }
    };

    window.addEventListener("message", handleGlobeWheel);
    return () => window.removeEventListener("message", handleGlobeWheel);
  }, []);

  return null;
}
