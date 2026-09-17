(() => {
  const narrowQuery = window.matchMedia("(orientation: portrait) and (max-width: 900px)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let cleanup = null;
  let observer = null;
  let frame = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const getScrollY = () => window.scrollY || document.documentElement.scrollTop || 0;

  const setProgressState = (items, progress, aria = false) => {
    const position = progress * (items.length - 1);
    items.forEach((item, index) => {
      const distance = Math.abs(position - index);
      item.style.visibility = "visible";
      item.style.opacity = String(clamp(1 - distance, 0, 1));
      item.style.pointerEvents = distance < 0.5 ? "auto" : "none";
      if (aria) item.setAttribute("aria-hidden", distance < 0.5 ? "false" : "true");
    });
  };

  const unwrapMobileReveal = () => {
    document.querySelectorAll(".od-video-exit-triptych__copy-body-text").forEach((text) => {
      if (text.dataset.narrowTextReady === "true") return;
      const content = text.textContent || "";
      if (!content.trim()) return;
      text.replaceChildren(document.createTextNode(content));
      text.dataset.narrowTextReady = "true";
    });
  };

  const setup = () => {
    if (cleanup) return true;
    const root = document.querySelector(".pillars-solutions");
    const sticky = root?.querySelector(".pillars-solutions__sticky");
    const rail = root?.querySelector(".pillars-solutions__scroll");
    const media = root ? [...root.querySelectorAll(".pillars-solutions__media")] : [];
    const descriptions = root ? [...root.querySelectorAll(".pillars-solutions__description")] : [];
    const thumbnails = root ? [...root.querySelectorAll(".pillars-solutions__thumbnail")] : [];
    const details = root ? [...root.querySelectorAll(".pillars-solutions__details")] : [];
    const titles = root ? [...root.querySelectorAll(".pillars-solutions__title")] : [];
    const navItems = root ? [...root.querySelectorAll(".pillars-solutions__nav-item")] : [];

    if (!root || !sticky || !rail || media.length !== 3 || descriptions.length !== 3 || thumbnails.length !== 3 || details.length !== 3 || titles.length !== 3 || navItems.length !== 3) return false;

    let sectionStart = 0;
    let sectionTravel = 1;
    let activeIndex = -1;

    const setMediaFrame = (index, progress, opacity = "1", zIndex = 1) => {
      const item = media[index];
      if (!item) return;
      const reveal = clamp(progress, 0, 1);
      item.style.visibility = "visible";
      item.style.opacity = opacity;
      item.style.zIndex = String(zIndex);
      item.style.setProperty(
        "clip-path",
        `polygon(0% ${100 - reveal * 100}%, 100% ${100 - reveal * 100}%, 100% 100%, 0% 100%)`,
        "important",
      );
      item.querySelector("img")?.style.setProperty(
        "transform",
        `scale(${index === 0 || reveal >= 1 ? 1 : 1.4 - reveal * 0.4})`,
        "important",
      );
    };

    const update = () => {
      frame = 0;
      const rootRect = root.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const currentStart = rootRect.top + getScrollY();
      const currentTravel = Math.max(rootRect.height - stickyRect.height, 1);
      sectionStart = currentStart;
      sectionTravel = currentTravel;
      const progress = clamp((getScrollY() - currentStart) / currentTravel, 0, 1);
      const nextIndex = Math.min(2, Math.floor(progress * 3));
      const changed = activeIndex !== nextIndex;
      activeIndex = nextIndex;
      root.dataset.activeSlide = String(nextIndex);

      media.forEach((item, index) => {
        const segmentStart = index === 0 ? 0 : index / 3;
        const segmentEnd = index === 2 ? 1 : (index + 1) / 3;
        const revealProgress = clamp((progress - segmentStart) / Math.max(segmentEnd - segmentStart, 0.001), 0, 1);
        const isActive = index === nextIndex;
        const isOutgoing = index === nextIndex - 1;
        const clipProgress = isActive && index > 0 ? revealProgress : 1;
        const visibleProgress = isActive || isOutgoing || index === 0 && nextIndex === 0 ? clipProgress : 0;
        setMediaFrame(index, visibleProgress, "1", isActive ? 3 : isOutgoing ? 2 : 1);
      });
      const setDiscreteState = (items, aria = false) => {
        items.forEach((item, index) => {
          const isActive = index === nextIndex;
          item.style.visibility = "visible";
          item.style.opacity = isActive ? "1" : "0";
          item.style.pointerEvents = isActive ? "auto" : "none";
          if (aria) item.setAttribute("aria-hidden", isActive ? "false" : "true");
        });
      };
      setDiscreteState(descriptions, true);
      setDiscreteState(thumbnails);
      setDiscreteState(details);
      setDiscreteState(titles, true);
      navItems.forEach((item, index) => item.classList.toggle("is-active", index === nextIndex));
      if (changed) {
        const revealTargets = [descriptions[nextIndex], titles[nextIndex], ...titles[nextIndex].querySelectorAll("[data-eladio-reveal]"), ...details[nextIndex].querySelectorAll("[data-eladio-reveal]")];
        window.dispatchEvent(new CustomEvent("od-eladio-text-reveal", { detail: revealTargets }));
      }
    };

    const queueUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const measure = () => {
      const rect = root.getBoundingClientRect();
      sectionStart = rect.top + getScrollY();
      sectionTravel = Math.max(rect.height - sticky.getBoundingClientRect().height, 1);
      queueUpdate();
    };

    const resizeObserver = typeof window.ResizeObserver === "function" ? new window.ResizeObserver(measure) : null;
    resizeObserver?.observe(root);
    resizeObserver?.observe(sticky);
    resizeObserver?.observe(rail);
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("scrollend", queueUpdate, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("page-component-ready", measure);
    measure();

    root.dataset.pillarsNarrowReady = "true";
    cleanup = () => {
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("scrollend", queueUpdate);
      window.removeEventListener("resize", measure);
      window.removeEventListener("page-component-ready", measure);
      resizeObserver?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      root.querySelectorAll("[style]").forEach((item) => {
        if (item.matches(".pillars-solutions__media, .pillars-solutions__media img, .pillars-solutions__description, .pillars-solutions__thumbnail, .pillars-solutions__details, .pillars-solutions__title")) item.removeAttribute("style");
      });
      navItems.forEach((item) => item.classList.remove("is-active"));
      delete root.dataset.activeSlide;
      delete root.dataset.pillarsNarrowReady;
      cleanup = null;
    };
    return true;
  };

    const start = () => {
    if (!narrowQuery.matches || reducedMotionQuery.matches) {
      cleanup?.();
      observer?.disconnect();
      observer = null;
      return;
    }
    unwrapMobileReveal();
    if (setup()) return;
    if (observer) return;
    observer = new MutationObserver(() => {
      if (!setup()) return;
      observer.disconnect();
      observer = null;
    });
    if (document.body?.nodeType === 1) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  narrowQuery.addEventListener?.("change", start);
  reducedMotionQuery.addEventListener?.("change", start);
  window.addEventListener("page-component-ready", start);
  start();
})();
