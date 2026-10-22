(() => {
  const narrowQuery = window.matchMedia("(orientation: portrait) and (max-width: 900px)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let cleanup = null;
  let observer = null;

  const setup = () => {
    if (cleanup) return true;
    if (!narrowQuery.matches || reducedMotionQuery.matches) return false;
    const services = document.getElementById("services");
    const rail = services?.querySelector(".service-tech__work-rail");
    const root = services?.querySelector(".whoweare-act3");
    const stage = root?.querySelector(".whoweare-act3__stage");
    const viewport = root?.querySelector(".whoweare-act3__viewport");
    const track = root?.querySelector(".whoweare-act3__track");
    const cards = root ? [...root.querySelectorAll(".whoweare-act3__card")] : [];
    if (!services || !rail || !root || !stage || !viewport || !track || !cards.length) return false;

    let frame = 0;
    let travel = 0;
    let needsMeasure = true;
    const previousTransform = track.style.getPropertyValue("transform");
    const previousPriority = track.style.getPropertyPriority("transform");

    const update = () => {
      frame = 0;
      if (services.dataset.serviceWorkOpen !== "true" || !root.classList.contains("is-open") || root.dataset.workEntryComplete !== "true") return;
      if (needsMeasure) {
        const lastCard = cards[cards.length - 1];
        travel = Math.max(lastCard.offsetLeft + lastCard.offsetWidth / 2 - viewport.clientWidth / 2, 0);
        rail.style.setProperty("--whoweare-narrow-travel", `${travel}px`);
        needsMeasure = false;
      }
      const rect = rail.getBoundingClientRect();
      const scrollDistance = Math.max(rail.offsetHeight - stage.offsetHeight, 1);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollDistance));
      track.style.setProperty("transform", `translate3d(${-travel * progress}px, 0, 0)`, "important");
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    const invalidate = () => {
      needsMeasure = true;
      queue();
    };
    const componentObserver = new MutationObserver(invalidate);
    componentObserver.observe(root, { attributes: true, attributeFilter: ["class", "data-work-entry-complete"] });
    componentObserver.observe(services, { attributes: true, attributeFilter: ["data-service-work-open"] });
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(invalidate) : null;
    resizeObserver?.observe(viewport);
    resizeObserver?.observe(track);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    window.addEventListener("page-component-ready", invalidate);
    root.dataset.whoweareNarrowReady = "true";
    queue();

    cleanup = () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("page-component-ready", invalidate);
      componentObserver.disconnect();
      resizeObserver?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      if (previousTransform) track.style.setProperty("transform", previousTransform, previousPriority);
      else track.style.removeProperty("transform");
      rail.style.removeProperty("--whoweare-narrow-travel");
      delete root.dataset.whoweareNarrowReady;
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
    if (setup() || observer) return;
    observer = new MutationObserver(() => { if (setup()) { observer.disconnect(); observer = null; } });
    if (document.body?.nodeType === 1) observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-service-work-open"] });
  };

  narrowQuery.addEventListener?.("change", start);
  reducedMotionQuery.addEventListener?.("change", start);
  window.addEventListener("page-component-ready", start);
  start();
})();

(() => {
  const preparedImages = new WeakSet();

  const prepareImages = (root) => {
    if (!root) return;
    root.querySelectorAll("img").forEach((image) => {
      if (preparedImages.has(image)) return;
      preparedImages.add(image);
      image.loading = "eager";
      image.decoding = "async";
      if (!image.complete && typeof image.decode === "function") image.decode().catch(() => {});
    });
  };

  const restoreTriptychCopy = (root) => {
    const gap = root.querySelector(".od-video-exit-triptych__right-gap");
    if (!gap || gap.querySelector(".od-video-exit-triptych__right-gap-copy")) return;
    const copy = document.createElement("div");
    copy.className = "od-video-exit-triptych__right-gap-copy";
    copy.innerHTML = '<span lang="zh-CN">工作现场</span><span lang="en">Work in Context</span>';
    gap.appendChild(copy);
  };

  const prepareHomepageMedia = () => {
    const root = document.querySelector(".od-base-page");
    if (!root) return;
    prepareImages(root.querySelector("#method .method-board"));
    prepareImages(root.querySelector('[data-od-react-slot="whoweare"]'));
    restoreTriptychCopy(root);
  };

  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(prepareHomepageMedia, { timeout: 800 });
    } else {
      window.setTimeout(prepareHomepageMedia, 0);
    }
  };

  schedule();
  window.addEventListener("page-component-ready", schedule, { passive: true });
  if (document.body) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
})();
