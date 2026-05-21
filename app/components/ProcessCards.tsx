"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const processCardsData = [
  {
    index: "01",
    title: "Cultural",
    image: "/images/generated/culture-data.jpg",
    description:
      "先进入文化语境、用户心理和业务现场，找到品牌真正能站住的根。",
  },
  {
    index: "02",
    title: "Tech",
    image: "/images/generated/interface-layers.jpg",
    description:
      "用 AI 工作流、网页体验、互动技术和数据复盘，让创意可上线、可延展、可量化。",
  },
  {
    index: "03",
    title: "Creative",
    image: "/images/generated/digital-installation.jpg",
    description:
      "把策略压缩成视觉系统、内容栏目、空间触点和发布 campaign，让结果被记住。",
  },
  {
    index: "04",
    title: "& co",
    image: "/images/generated/workshop-table.jpg",
    description:
      "合作不是交易。我们共同定义问题、判断方向、完成系统、发布引爆并持续复盘增长。",
  },
];

const ProcessCards = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const cards = Array.from(
        sectionRef.current.querySelectorAll(".process-inline-card")
      ) as HTMLElement[];
      const detailSticky = sectionRef.current.querySelector(
        ".process-detail-sticky"
      ) as HTMLElement | null;
      scrollTriggersRef.current.forEach((trigger) => trigger.kill());
      scrollTriggersRef.current = [];

      const triggers: ScrollTrigger[] = [];
      const pinStart = "top top";
      const pinEnd = "top top";
      const updateActiveIndex = (index: number) => {
        if (activeIndexRef.current === index) return;
        activeIndexRef.current = index;
        setActiveIndex(index);
      };

      if (detailSticky && cards.length > 0) {
        const detailPinTrigger = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: pinStart,
          endTrigger: cards[cards.length - 1],
          end: "bottom bottom",
          pin: detailSticky,
          pinSpacing: false,
          pinType: "transform",
          anticipatePin: 1,
          invalidateOnRefresh: true,
          id: "process-detail-pin",
        });
        triggers.push(detailPinTrigger);
      }

      cards.forEach((card, index) => {
        if (index < cards.length - 1) {
          const pinTrigger = ScrollTrigger.create({
            trigger: card,
            start: pinStart,
            endTrigger: cards[cards.length - 1],
            end: pinEnd,
            pin: true,
            pinSpacing: false,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            id: `process-inline-pin-${index}`,
          });
          triggers.push(pinTrigger);
        }

        const activeTrigger = ScrollTrigger.create({
          trigger: card,
          start: "top center",
          end: "bottom center",
          onEnter: () => updateActiveIndex(index),
          onEnterBack: () => updateActiveIndex(index),
        });
        triggers.push(activeTrigger);
      });

      scrollTriggersRef.current = triggers;
      window.requestAnimationFrame(() => ScrollTrigger.refresh());

      return () => {
        scrollTriggersRef.current.forEach((trigger) => trigger.kill());
        scrollTriggersRef.current = [];
      };
    },
    { scope: sectionRef }
  );

  return (
    <section className="process-cards dify-blue-grid-surface" ref={sectionRef}>
      <div className="dify-layout-frame process-integrated-frame">
        <div className="process-list dify-layout-cell">
          {processCardsData.map((card, index) => (
            <article
              key={card.index}
              data-process-card
              data-index={index}
              className={`process-inline-card ${
                index === activeIndex ? "is-active" : ""
              }`}
              style={{ zIndex: index + 1 }}
            >
              <div className="process-inline-index">{card.index}</div>
              <div className="process-inline-body">
                <h2>{card.title}</h2>
                <div className="process-inline-image">
                  <img src={card.image} alt="" />
                </div>
              </div>
            </article>
          ))}
        </div>

        <aside className="process-detail dify-layout-cell">
          <div className="process-detail-sticky">
            {processCardsData.map((card, index) => (
              <div
                key={card.index}
                className={`process-detail-panel ${
                  index === activeIndex ? "is-active" : ""
                }`}
                aria-hidden={index !== activeIndex}
              >
                <p className="process-detail-kicker stacked-label">
                  <span>共创方法</span>
                  <small>Our Method</small>
                </p>
                <div className="process-detail-index">{card.index}</div>
                <h2>{card.title}</h2>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
};

export default ProcessCards;
