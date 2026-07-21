"use client";

import { useEffect } from "react";

const revealSelectors = [
  ".color-token-card",
  ".color-guide-index div",
  ".color-hierarchy-grid article",
  ".color-pairing-column article",
  ".color-semantic-row:not(.head)",
  ".color-output-row:not(.head)",
  ".docs-application-grid article",
  ".anthropic-signal-card",
  ".anthropic-proof-item",
  ".atelier-lab-card",
  ".radar-readout",
  ".diagnosis-item",
  ".metric-item",
  ".stat-item",
].join(",");

export default function CardRevealController() {
  useEffect(() => {
    const observed = new WeakSet<HTMLElement>();
    const observationRoot = document.body;
    let revealObserver: IntersectionObserver | undefined;

    const registerTargets = () => {
      const targets = Array.from(document.querySelectorAll<HTMLElement>(revealSelectors));

      targets.forEach((target, index) => {
        if (observed.has(target)) return;
        observed.add(target);
        target.classList.add("card-reveal");
        target.style.setProperty("--reveal-order", String(index % 8));

        if (revealObserver) {
          revealObserver.observe(target);
        } else {
          target.classList.add("is-in");
        }
      });
    };

    if (typeof IntersectionObserver === "undefined") {
      registerTargets();
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver?.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );

    registerTargets();

    const mutationObserver = new MutationObserver(registerTargets);
    if (observationRoot instanceof Node) {
      mutationObserver.observe(observationRoot, { childList: true, subtree: true });
    }

    return () => {
      revealObserver?.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return null;
}
