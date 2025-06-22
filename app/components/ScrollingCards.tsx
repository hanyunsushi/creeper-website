"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/all";

gsap.registerPlugin(useGSAP);
gsap.registerPlugin(ScrollTrigger);

interface CardProps {
  title: string;
  copy: string;
  index: number;
}

const Card: React.FC<CardProps> = ({ title, copy, index }) => {
  return (
    <div className={`stack-card card-${index + 1}`} style={{
      width: '100%',
      minHeight: '500px',
      marginBottom: '2rem',
      position: 'relative'
    }}>
      <div className="stack-card-inner" style={{
        width: '100%',
        height: '100%',
        minHeight: '500px',
        padding: '3rem 2rem',
        display: 'flex',
        gap: '2rem',
        alignItems: 'center',
        borderRadius: '1rem',
        backgroundColor: index === 0 ? '#c3abff' : 
                       index === 1 ? '#ffffff' : 
                       index === 2 ? '#fed35b' : '#1e1e1e',
        color: index === 3 ? '#fff' : '#333',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
      }}>
        <div className="stack-card-content" style={{
          flex: '2',
          zIndex: 2
        }}>
          <h2 style={{
            fontSize: '2.5rem',
            fontWeight: '600',
            lineHeight: '1.1',
            marginBottom: '1.5rem',
            color: 'inherit'
          }}>{title}</h2>
          <p style={{
            fontSize: '1.1rem',
            fontWeight: '400',
            lineHeight: '1.6',
            color: 'inherit'
          }}>{copy}</p>
        </div>
        <div className="stack-card-img" style={{
          flex: '1',
          height: '300px',
          borderRadius: '1rem',
          overflow: 'hidden',
          zIndex: 1
        }}>
          <img 
            src={`/assets/card-${index + 1}.jpeg`} 
            alt={title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        </div>
      </div>
    </div>
  );
};

const ScrollingCards: React.FC = () => {
  const cards = [
    {
      title: "Brand Foundation",
      copy: "The heart of your company's story. It shapes your vision, values, and voice, ensuring a clear and powerful impact in every interaction.",
    },
    {
      title: "Design Identity",
      copy: "Your brand's visual fingerprint. It crafts a distinctive look that sparks recognition and builds emotional connections with your audience.",
    },
    {
      title: "Digital Presence",
      copy: "Our web solutions combine cutting-edge design and seamless functionality to create experiences that captivate and inspire your audience.",
    },
    {
      title: "Product Design",
      copy: "We craft user-first products that are both functional and visually appealing, delivering solutions that leave a lasting impression.",
    },
  ];

  const container = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      console.log('ScrollingCards useGSAP initialized');
      const cards = gsap.utils.toArray(".stack-card");
      console.log('Found cards:', cards.length);

      if (cards.length === 0) {
        console.log('No cards found');
        return;
      }

      // 简单的堆叠效果
      cards.forEach((card, index) => {
        const isLastCard = index === cards.length - 1;
        const cardInner = (card as Element).querySelector(".stack-card-inner");

        if (!isLastCard && cardInner) {
          ScrollTrigger.create({
            trigger: card as gsap.DOMTarget,
            start: "top 60%",
            end: "bottom 40%",
            pin: true,
            pinSpacing: false,
            onEnter: () => console.log(`Card ${index + 1} pinned`),
            onLeave: () => console.log(`Card ${index + 1} unpinned`),
          });

          gsap.to(cardInner, {
            y: -50 * (cards.length - index),
            ease: "none",
            scrollTrigger: {
              trigger: card as gsap.DOMTarget,
              start: "top 60%",
              end: "bottom 40%",
              scrub: true,
              onUpdate: () => console.log(`Card ${index + 1} animating`),
            },
          });
        }
      });

      return () => {
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      };
    },
    { scope: container }
  );

  return (
    <div 
      ref={container} 
      style={{
        width: '100%',
        fontFamily: '"Haffer TRIAL", -apple-system, BlinkMacSystemFont, sans-serif',
        margin: '2rem 0',
        padding: '1rem'
      }}
    >
      {/* Hero图片 */}
      <div style={{
        width: '100%',
        height: '400px',
        marginBottom: '3rem',
        borderRadius: '1rem',
        overflow: 'hidden'
      }}>
        <img 
          src="/assets/hero.jpeg" 
          alt="Hero"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        />
      </div>

      {/* Intro部分 */}
      <div className="stack-intro" style={{
        width: '100%',
        minHeight: '400px',
        padding: '4rem 2rem',
        backgroundColor: '#f8f9fa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '3rem',
        borderRadius: '1rem'
      }}>
        <h1 style={{
          fontSize: '3rem',
          fontWeight: '600',
          lineHeight: '1.2',
          textAlign: 'center',
          color: '#333',
          maxWidth: '800px',
          margin: '0'
        }}>
          Creating standout brands for startups that bring joy and leave lasting impressions.
        </h1>
      </div>

      {/* 卡片区域 */}
      <div className="stack-cards">
        {cards.map((card, index) => (
          <Card key={index} {...card} index={index} />
        ))}
      </div>

      {/* Outro部分 */}
      <div className="stack-outro" style={{
        width: '100%',
        minHeight: '400px',
        padding: '4rem 2rem',
        backgroundColor: '#f1f3f4',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: '3rem',
        borderRadius: '1rem'
      }}>
        <h1 style={{
          fontSize: '3rem',
          fontWeight: '600',
          lineHeight: '1.2',
          textAlign: 'center',
          color: '#333',
          maxWidth: '800px',
          margin: '0'
        }}>
          Let's build a brand that leaves a mark.
        </h1>
      </div>
    </div>
  );
};

export default ScrollingCards; 