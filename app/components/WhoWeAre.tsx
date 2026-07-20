"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const WhoWeAre = () => {
  const containerRef = useRef<HTMLElement>(null);
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);
  const horizontalScrollSpeed = 1.3;

  useGSAP(() => {
    const section = containerRef.current;
    const whoweareScroll = section?.querySelector(".whoweare-scroll") as HTMLElement | null;
    const whoweareViewport = section?.querySelector(".whoweare-container") as HTMLElement | null;
    if (!section || !whoweareScroll || !whoweareViewport) return;

    let maxTranslateX = 0;
    let maxTranslateAtTarget = 0;

    const measureScrollWidth = () => {
      const containerWidth = whoweareScroll.scrollWidth;
      const viewportWidth = whoweareViewport.clientWidth;
      maxTranslateX = Math.max(containerWidth - viewportWidth, 0);
      maxTranslateAtTarget = maxTranslateX;
    };

    const getScrollDistance = () => {
      measureScrollWidth();
      return Math.max(window.innerHeight * 6, maxTranslateX + window.innerHeight * 1.25) / horizontalScrollSpeed;
    };

    const images = [
      { id: "#whoweare-img-1", endTranslateX: -800 },
      { id: "#whoweare-img-2", endTranslateX: -1200 },
      { id: "#whoweare-img-3", endTranslateX: -600 },
      { id: "#whoweare-img-4", endTranslateX: -1000 },
      { id: "#whoweare-img-5", endTranslateX: -900 },
    ]
      .map((image) => {
        const element = section.querySelector<HTMLElement>(image.id);
        return element ? { ...image, element } : null;
      })
      .filter((image): image is { id: string; endTranslateX: number; element: HTMLElement } => image !== null);

    gsap.set(whoweareViewport, { clipPath: "none" });
    gsap.set(whoweareScroll, { opacity: 1, scale: 1 });
    measureScrollWidth();

    const scrollTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: () => `+=${getScrollDistance()}`,
      pin: true,
      pinSpacing: true,
      anticipatePin: 0.5,
      invalidateOnRefresh: true,
      onRefresh: (self) => {
        measureScrollWidth();
        gsap.set(whoweareScroll, { x: -Math.min(self.progress * maxTranslateAtTarget, maxTranslateX) });
      },
      onUpdate: (self: any) => {
        const progress = self.progress;
        const translateX = -Math.min(progress * maxTranslateAtTarget, maxTranslateX);

        gsap.set(whoweareScroll, {
          x: translateX,
        });

        images.forEach((image) => {
          gsap.set(image.element, {
            x: `${image.endTranslateX * progress}px`,
          });
        });
      },
    });

    scrollTriggersRef.current.push(scrollTrigger);
    const refreshAfterAssets = () => ScrollTrigger.refresh();
    section.querySelectorAll("img").forEach((image) => {
      if (image instanceof HTMLImageElement && !image.complete) {
        image.addEventListener("load", refreshAfterAssets, { once: true });
        image.addEventListener("error", refreshAfterAssets, { once: true });
      }
    });
    window.setTimeout(refreshAfterAssets, 120);
    window.setTimeout(refreshAfterAssets, 520);

    // 清理函数
    return () => {
      section.querySelectorAll("img").forEach((image) => {
        if (image instanceof HTMLImageElement) {
          image.removeEventListener("load", refreshAfterAssets);
          image.removeEventListener("error", refreshAfterAssets);
        }
      });
      scrollTriggersRef.current.forEach(trigger => trigger.kill());
      scrollTriggersRef.current = [];
    };
  }, []);

  return (
    <section className="whoweare dify-blue-grid-surface" ref={containerRef}>
      <div className="dify-layout-frame whoweare-frame">
        <aside className="whoweare-copy dify-layout-cell">
          <p className="process-detail-kicker stacked-label">
            <span>工作方式</span>
            <small>Our way of working</small>
          </p>
          <h2 className="whoweare-brand">
            <span>Kreeper</span>
            <small>& co</small>
          </h2>
          <p>
            Kreeper & Co 从业务与内容现场出发，把拍摄、创意与运营组织在同一条工作链上。
          </p>
        </aside>
        <div className="whoweare-container dify-layout-cell">
          <div className="whoweare-scroll">
            <div className="whoweare-panorama" aria-hidden="true">
              <img
                src="/images/generated/whoweare-aerial-mountain-panorama.jpg"
                alt=""
                decoding="async"
              />
            </div>
            <div className="whoweare-header">
              <h1>Kreeper &amp; Co</h1>
            </div>

            <div className="whoweare-img" id="whoweare-img-1">
              <img src="/images/generated/brand-workbench.jpg" alt="" />
            </div>
            <div className="whoweare-img" id="whoweare-img-2">
              <img src="/images/generated/interface-layers.jpg" alt="" />
            </div>
            <div className="whoweare-img" id="whoweare-img-3">
              <img src="/images/generated/culture-data.jpg" alt="" />
            </div>
            <div className="whoweare-img" id="whoweare-img-4">
              <img src="/images/generated/spatial-model.jpg" alt="" />
            </div>
            <div className="whoweare-img" id="whoweare-img-5">
              <img src="/images/generated/content-studio.jpg" alt="" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhoWeAre; 
