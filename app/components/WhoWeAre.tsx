"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const WhoWeAre = () => {
  const containerRef = useRef<HTMLElement>(null);
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);

  useGSAP(() => {
    const section = containerRef.current;
    const whoweareScroll = section?.querySelector(".whoweare-scroll") as HTMLElement | null;
    const whoweareViewport = section?.querySelector(".whoweare-container") as HTMLElement | null;
    if (!section || !whoweareScroll || !whoweareViewport) return;

    const containerWidth = whoweareScroll.scrollWidth;
    const viewportWidth = whoweareViewport.clientWidth;

    const maxTranslateX = Math.max(containerWidth - viewportWidth, 0);
    const targetProgress = 1;
    const maxTranslateAtTarget = maxTranslateX / targetProgress;

    const images = [
      { id: "#whoweare-img-1", endTranslateX: -800 },
      { id: "#whoweare-img-2", endTranslateX: -1200 },
      { id: "#whoweare-img-3", endTranslateX: -600 },
      { id: "#whoweare-img-4", endTranslateX: -1000 },
      { id: "#whoweare-img-5", endTranslateX: -900 },
    ];

    gsap.set(".whoweare-container", { clipPath: "none" });
    gsap.set(whoweareScroll, { opacity: 1, scale: 1 });

    const scrollTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: `+=${window.innerHeight * 6}`,
      pin: true,
      pinSpacing: true,
      anticipatePin: 0.5,
      invalidateOnRefresh: true,
      onUpdate: (self: any) => {
        const progress = self.progress;
        const translateX = -Math.min(progress * maxTranslateAtTarget, maxTranslateX);

        gsap.set(whoweareScroll, {
          x: translateX,
        });

        images.forEach((img) => {
          gsap.set(img.id, {
            x: `${img.endTranslateX * progress}px`,
          });
        });
      },
    });

    scrollTriggersRef.current.push(scrollTrigger);

    // 清理函数
    return () => {
      scrollTriggersRef.current.forEach(trigger => trigger.kill());
      scrollTriggersRef.current = [];
    };
  }, []);

  return (
    <section className="whoweare dify-blue-grid-surface" ref={containerRef}>
      <div className="dify-layout-frame whoweare-frame">
        <aside className="whoweare-copy dify-layout-cell">
          <p className="process-detail-kicker stacked-label">
            <span>我们的方式</span>
            <small>Our Method</small>
          </p>
          <h2 className="whoweare-brand">
            <span>creeper</span>
            <small>& co</small>
          </h2>
          <p>
            A culture-tech creative partner for brands, spaces, creators and
            founders with quiet ambition and a need for precise impact.
          </p>
        </aside>
        <div className="whoweare-container dify-layout-cell">
          <div className="whoweare-scroll">
            <div className="whoweare-header">
              <h1>creeper & co</h1>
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
