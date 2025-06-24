"use client";

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// 注册ScrollTrigger插件
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const HorizontalScrollSlider: React.FC = () => {
  const stickyRef = useRef<HTMLElement>(null);
  const slidesContainerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let lenis: any;
    let scrollTrigger: ScrollTrigger;
    let observer: IntersectionObserver;
    let raf: (time: number) => void;

    const initAnimation = async () => {
      // 动态加载 Lenis
      const { default: Lenis } = await import('lenis');
      lenis = new Lenis();
      
      raf = (time: number) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);

      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);

      const stickySection = stickyRef.current;
      const slidesContainer = slidesContainerRef.current;
      const slider = sliderRef.current;
      
      if (!stickySection || !slidesContainer || !slider) {
        return;
      }

      const slides = Array.from(stickySection.querySelectorAll('.slide'));
      const stickyHeight = window.innerHeight * 5;
      const totalMove = slidesContainer.offsetWidth - slider.offsetWidth;
      const slideWidth = slider.offsetWidth;
      
      // 初始化标题动画，默认全部隐藏
      slides.forEach((slide) => {
        const title = slide.querySelector('.title h1');
        if (title) {
          gsap.set(title, { y: 100, opacity: 0 });
        }
      });

      // 主滚动动画
      scrollTrigger = ScrollTrigger.create({
        trigger: stickySection,
        start: "top top",
        end: `+=${stickyHeight}px`,
        scrub: 1,
        pin: true,
        pinSpacing: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const mainMove = progress * totalMove;
          gsap.set(slidesContainer, { x: -mainMove });
        },
      });

      // 标题动画的观察者
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const title = entry.target.querySelector('.title h1');
            if (title) {
              gsap.to(title, {
                y: entry.isIntersecting ? 0 : 100,
                opacity: entry.isIntersecting ? 1 : 0,
                duration: 0.8,
                ease: 'power3.out',
              });
            }
          });
        },
        {
          root: slider,
          threshold: 0.5,
        }
      );

      slides.forEach((slide) => observer.observe(slide));
    };

    initAnimation();

    // 清理函数
    return () => {
      scrollTrigger?.kill();
      observer?.disconnect();
      if (lenis) {
        lenis.destroy();
      }
      gsap.ticker.remove(raf);
    };
  }, []);

  const slides = [
    {
      image: '/img1.jpeg',
      title: 'Refined Reception\nLasting Impact'
    },
    {
      image: '/img2.jpeg',
      title: 'Practical Luxury\nSmart Living'
    },
    {
      image: '/img3.jpeg',
      title: 'Modern Concrete\nWarm Details'
    },
    {
      image: '/img4.jpeg',
      title: 'Curved Elements\nModern Flow'
    },
    {
      image: '/img5.jpeg',
      title: 'Minimal Design\nNatural Light'
    }
  ];

  return (
    <div className="horizontal-scroll-wrapper">
      <style jsx global>{`
        body {
          overflow-x: hidden;
        }
        
        /* 确保组件图片样式不被其他CSS覆盖 */
        .horizontal-scroll-container img {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          position: relative !important;
          display: block !important;
          opacity: 1 !important;
        }
      `}</style>
      
      <style jsx>{`
        .horizontal-scroll-wrapper {
          width: 100%;
          position: relative;
          overflow: hidden;
        }

        .horizontal-scroll-container {
          width: 100%;
          position: relative;
        }

        .horizontal-scroll-container section {
          position: relative;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
        }

        .horizontal-scroll-container section.sticky {
          background-color: #b4aea7;
          padding: 1.5rem;
          opacity: 1;
          visibility: visible;
        }

        .horizontal-scroll-container section.outro {
          background-color: #141414;
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 2rem;
        }

        .horizontal-scroll-container .outro h1 {
          color: #fff;
          text-transform: uppercase;
          font-size: clamp(2rem, 4vw, 4rem);
          font-weight: 900;
          letter-spacing: -2px;
          line-height: 0.9;
        }

        .horizontal-scroll-container .slider {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .horizontal-scroll-container .slides {
          position: relative;
          width: 500%;
          height: 100%;
          display: flex;
          will-change: transform;
          transform: translateX(0);
        }

        .horizontal-scroll-container .slide {
          position: relative;
          flex: 1;
          height: 100%;
          min-width: 20%;
        }

        .horizontal-scroll-container .img {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .horizontal-scroll-container .img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          will-change: transform, scale;
          transform: translateX(0) scale(1.1);
          opacity: 1;
          display: block;
          position: relative;
        }

        .horizontal-scroll-container .title {
          position: relative;
          width: max-content;
          height: 200px;
          margin: 1.5rem;
          clip-path: polygon(0 0, 100% 0, 100% 100%, 0% 100%);
          z-index: 2;
        }

        .horizontal-scroll-container .title h1 {
          position: relative;
          color: #fff;
          text-transform: uppercase;
          font-size: clamp(2.5rem, 5vw, 5.3rem);
          font-weight: 900;
          letter-spacing: -2px;
          line-height: 0.9;
          will-change: transform;
          white-space: pre-line;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }

        @media (max-width: 768px) {
          .horizontal-scroll-container section {
            padding: 1rem;
          }
          
          .horizontal-scroll-container .title {
            margin: 1rem;
          }
        }
      `}</style>
      
      <div className="horizontal-scroll-container">
        <section className="sticky" ref={stickyRef}>
          <div className="slider" ref={sliderRef}>
            <div className="slides" ref={slidesContainerRef}>
              {slides.map((slide, index) => (
                <div key={index} className="slide">
                  <div className="img">
                    <img 
                      src={slide.image} 
                      alt={`Slide ${index + 1}`}
                      onLoad={() => console.log(`Image ${index + 1} loaded`)}
                      onError={(e) => console.error(`Failed to load image ${index + 1}:`, e)}
                    />
                  </div>
                  <div className="title">
                    <h1>{slide.title}</h1>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="outro">
          <h1>Shaping timeless spaces with contemporary vision</h1>
        </section>
      </div>
    </div>
  );
};

export default HorizontalScrollSlider; 