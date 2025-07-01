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
    const whoweareScroll = document.querySelector(".whoweare-scroll") as HTMLElement;
    if (!whoweareScroll) return;

    const containerWidth = whoweareScroll.offsetWidth;
    const viewportWidth = window.innerWidth;

    const maxTranslateX = containerWidth - viewportWidth;
    const targetProgress = 1;
    const maxTranslateAtTarget = maxTranslateX / targetProgress;

    const images = [
      { id: "#whoweare-img-1", endTranslateX: -800 },
      { id: "#whoweare-img-2", endTranslateX: -1200 },
      { id: "#whoweare-img-3", endTranslateX: -600 },
      { id: "#whoweare-img-4", endTranslateX: -1000 },
      { id: "#whoweare-img-5", endTranslateX: -900 },
    ];

    // 创建剪切路径动画的ScrollTrigger
    const clipPathTrigger = ScrollTrigger.create({
      trigger: ".whoweare",
      start: "top bottom",
      end: `bottom+=${window.innerHeight * 2} top`,
      scrub: 1,
      onUpdate: (self: any) => {
        const progress = self.progress;
        const clipPathValue = Math.min(progress * 100, 100);

        gsap.set(".whoweare-container", {
          clipPath: `circle(${clipPathValue}% at 50% 50%)`,
        });
      },
    } as any);

    // 创建主要滚动动画的ScrollTrigger
    const mainScrollTrigger = ScrollTrigger.create({
      trigger: ".whoweare",
      start: "top top",
      end: `+=${window.innerHeight * 6}`,
      pin: true,
      pinSpacing: true,
      scrub: 1,
      anticipatePin: 0.5,
      invalidateOnRefresh: true,
      onUpdate: (self: any) => {
        const progress = self.progress;

        let opacity, scale, translateX;

        if (progress <= 0.3) {
          const fadeProgress = progress / 0.3;
          opacity = fadeProgress;
          scale = 0.85 + 0.15 * fadeProgress;
          translateX = 0;
        } else {
          opacity = 1;
          scale = 1;
          const adjustedProgress = (progress - 0.3) / (1 - 0.3);
          translateX = -Math.min(
            adjustedProgress * maxTranslateAtTarget,
            maxTranslateX
          );
        }

        gsap.set(whoweareScroll, {
          opacity: opacity,
          scale: scale,
          x: translateX,
        });
      },
    });

    // 保存主要的ScrollTrigger实例
    scrollTriggersRef.current.push(clipPathTrigger, mainScrollTrigger);

    // 为每个图片创建ScrollTrigger
    const imageScrollTriggers = images.map((img) => {
      return ScrollTrigger.create({
        trigger: ".whoweare",
        start: "top top",
        end: `+=${window.innerHeight * 6}`,
        scrub: 1,
        onUpdate: (self: any) => {
          const progress = self.progress;

          if (progress >= 0.3) {
            const adjustedProgress = (progress - 0.3) / (1 - 0.3);
            gsap.set(img.id, {
              x: `${img.endTranslateX * adjustedProgress}px`,
            });
          }
        },
      });
    });

    // 保存图片ScrollTrigger实例
    scrollTriggersRef.current.push(...imageScrollTriggers);

    // 清理函数
    return () => {
      scrollTriggersRef.current.forEach(trigger => trigger.kill());
      scrollTriggersRef.current = [];
    };
  }, []);

  return (
    <section className="whoweare" ref={containerRef}>
      <div className="whoweare-container">
        <div className="whoweare-scroll">
          <div className="whoweare-header">
            <h1>HINAW+PARTNERS</h1>
          </div>

          <div className="whoweare-img" id="whoweare-img-1">
            <img src="/images/who-we-are/team-1.jpg" alt="" />
          </div>
          <div className="whoweare-img" id="whoweare-img-2">
            <img src="/images/who-we-are/team-2.jpg" alt="" />
          </div>
          <div className="whoweare-img" id="whoweare-img-3">
            <img src="/images/who-we-are/team-3.jpg" alt="" />
          </div>
          <div className="whoweare-img" id="whoweare-img-4">
            <img src="/images/who-we-are/team-4.jpg" alt="" />
          </div>
          <div className="whoweare-img" id="whoweare-img-5">
            <img src="/images/who-we-are/team-5.jpg" alt="" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhoWeAre; 