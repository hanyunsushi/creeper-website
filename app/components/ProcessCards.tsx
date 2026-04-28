"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const processCardsData = [
  {
    index: "01",
    title: "Principles",
    image: "/images/process/process_001.jpeg",
    description:
      "We are young entrepreneurs driven by innovation, teamwork, and quality, creating fresh experiences across entertainment, lifestyle, and tech.",
  },
  {
    index: "02",
    title: "Approach",
    image: "/images/process/process_002.jpeg",
    description:
      "Our approach blends creativity with action, shaping fresh solutions in entertainment, lifestyle, and tech for today's dynamic world.",
  },
  {
    index: "03",
    title: "Practice",
    image: "/images/process/process_003.jpeg",
    description:
      "Our practice is rooted in real-world needs, shaping smart, creative solutions across entertainment, lifestyle, and digital experiences.",
  },
  {
    index: "04",
    title: "Vision",
    image: "/images/process/process_004.jpeg",
    description:
      "Our vision is to shape the future through bold ideas, meaningful experiences, and cross-industry creativity that connects with today's world.",
  },
];

const ProcessCards = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);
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

      if (detailSticky && cards.length > 0) {
        const detailPinTrigger = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          endTrigger: cards[cards.length - 1],
          end: "bottom bottom",
          pin: detailSticky,
          pinSpacing: false,
          id: "process-detail-pin",
        });
        triggers.push(detailPinTrigger);
      }

      cards.forEach((card, index) => {
        if (index < cards.length - 1) {
          const pinTrigger = ScrollTrigger.create({
            trigger: card,
            start: "top top",
            endTrigger: cards[cards.length - 1],
            end: "top top",
            pin: true,
            pinSpacing: false,
            id: `process-inline-pin-${index}`,
          });
          triggers.push(pinTrigger);
        }

        const activeTrigger = ScrollTrigger.create({
          trigger: card,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index),
        });
        triggers.push(activeTrigger);

        if (index < cards.length - 1) {
          const animationTrigger = ScrollTrigger.create({
            trigger: cards[index + 1],
            start: "top bottom",
            end: "top top",
            onUpdate: (self) => {
              const progress = self.progress;

              gsap.set(card, {
                scale: 1,
                rotation: 0,
                "--after-opacity": progress * 0.06,
              });
            },
          });
          triggers.push(animationTrigger);
        }
      });

      scrollTriggersRef.current = triggers;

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
                  <span>我们的理念</span>
                  <small>Our Principles</small>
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
