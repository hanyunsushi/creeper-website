"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ProcessCards = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);

  const processCardsData = [
    {
      index: "01",
      title: "Principles",
      image: "/images/process/process_001.jpeg",
      description:
        "We are young entrepreneurs driven by innovation, teamwork, and quality — creating fresh experiences across entertainment, lifestyle, and tech.",
    },
    {
      index: "02",
      title: "Approach",
      image: "/images/process/process_002.jpeg",
      description:
        "Our approach blends creativity with action — shaping fresh solutions in entertainment, lifestyle, and tech for today's dynamic world.",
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

  useGSAP(() => {
    const processCards = containerRef.current?.querySelectorAll(".process-card");
    if (!processCards) return;

    // 清理之前的ScrollTrigger实例
    scrollTriggersRef.current.forEach(trigger => trigger.kill());
    scrollTriggersRef.current = [];

    const triggers: ScrollTrigger[] = [];

    processCards.forEach((card, index) => {
      // 固定卡片的ScrollTrigger
      if (index < processCards.length - 1) {
        const pinTrigger = ScrollTrigger.create({
          trigger: card,
          start: "top top",
          endTrigger: processCards[processCards.length - 1],
          end: "top top",
          pin: true,
          pinSpacing: false,
          id: `card-pin-${index}`,
        });
        triggers.push(pinTrigger);
      }

      // 卡片动画的ScrollTrigger
      if (index < processCards.length - 1) {
        const animationTrigger = ScrollTrigger.create({
          trigger: processCards[index + 1],
          start: "top bottom",
          end: "top top",
          onUpdate: (self: any) => {
            const progress = self.progress;
            const scale = 1 - progress * 0.25;
            const rotation = (index % 2 === 0 ? 5 : -5) * progress;
            const afterOpacity = progress;

            gsap.set(card, {
              scale: scale,
              rotation: rotation,
              "--after-opacity": afterOpacity,
            });
          },
        });
        triggers.push(animationTrigger);
      }
    });

    // 保存所有ScrollTrigger实例
    scrollTriggersRef.current = triggers;

    // 清理函数
    return () => {
      scrollTriggersRef.current.forEach(trigger => trigger.kill());
      scrollTriggersRef.current = [];
    };
  }, []);

  return (
    <div className="process-cards" ref={containerRef} style={{
      position: "relative",
      width: "100%",
      height: "100%",
      backgroundColor: "#000"
    }}>
      {processCardsData.map((cardData, index) => (
        <div 
          key={index} 
          className="process-card"
          style={{
            position: "relative",
            width: "100vw",
            height: "100svh",
            backgroundColor: "#e6eef5",
            color: "#000",
            padding: "1.5rem",
            display: "flex",
            gap: "3rem",
            willChange: "transform"
          }}
        >
          <div 
            className="process-card-index"
            style={{
              flex: 2,
              color: "#000"
            }}
          >
            <h1>{cardData.index}</h1>
          </div>
          <div 
            className="process-card-content"
            style={{
              flex: 4,
              paddingTop: "1.5rem",
              color: "#000"
            }}
          >
            <div 
              className="process-card-content-wrapper"
              style={{
                width: "75%",
                display: "flex",
                flexDirection: "column",
                gap: "1.5rem"
              }}
            >
              <h1 
                className="process-card-header"
                style={{ width: "75%" }}
              >
                {cardData.title}
              </h1>

              <div className="process-card-img">
                <img 
                  src={cardData.image} 
                  alt="" 
                  style={{
                    aspectRatio: "5/3",
                    width: "100%",
                    height: "100%",
                    objectFit: "cover"
                  }}
                />
              </div>

              <div 
                className="process-card-copy"
                style={{
                  display: "flex",
                  gap: "1.5rem"
                }}
              >
                <div 
                  className="process-card-copy-title"
                  style={{ flex: 2 }}
                >
                  <p className="caps">(About the Partnership)</p>
                </div>
                <div 
                  className="process-card-copy-description"
                  style={{ flex: 4 }}
                >
                  <p>{cardData.description}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProcessCards; 