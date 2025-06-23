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

    const initAnimation = async () => {
      try {
        // 动态加载 Lenis
        const { default: Lenis } = await import('lenis');
        
        const lenis = new Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 1,
          touchMultiplier: 2,
        });
        
        function raf(time: number) {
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
          console.error('Missing required elements for horizontal scroll');
          return;
        }

        const slides = stickySection.querySelectorAll('.slide');
        console.log(`Found ${slides.length} slides`);

        if (slides.length === 0) {
          console.error('No slides found');
          return;
        }

        // 等待图片加载完成
        const images = stickySection.querySelectorAll('img');
        await Promise.all(Array.from(images).map(img => {
          return new Promise((resolve) => {
            if (img.complete) {
              resolve(img);
            } else {
              img.onload = () => resolve(img);
              img.onerror = () => resolve(img);
            }
          });
        }));

        const stickyHeight = window.innerHeight * 6;
        const totalMove = slidesContainer.offsetWidth - slider.offsetWidth;
        const slideWidth = slider.offsetWidth;

        console.log('Animation setup:', { 
          stickyHeight, 
          totalMove, 
          slideWidth,
          slidesContainerWidth: slidesContainer.offsetWidth,
          sliderWidth: slider.offsetWidth
        });

        // 初始化标题动画
        slides.forEach((slide, index) => {
          const title = slide.querySelector('.title h1');
          if (title) {
            gsap.set(title, { y: -200 });
            console.log(`Initialized title for slide ${index}`);
          }
        });

        let currentVisibleIndex: number | null = null;

        // IntersectionObserver for title animations
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const currentIndex = Array.from(slides).indexOf(entry.target as Element);
              const titles = Array.from(slides).map((slide) =>
                slide.querySelector('.title h1')
              ).filter(Boolean);

              if (entry.intersectionRatio >= 0.25) {
                currentVisibleIndex = currentIndex;
                titles.forEach((title, index) => {
                  if (title) {
                    gsap.to(title, {
                      y: index === currentIndex ? 0 : -200,
                      duration: 0.5,
                      ease: "power2.out",
                      overwrite: true,
                    });
                  }
                });
              } else if (
                entry.intersectionRatio < 0.25 &&
                currentVisibleIndex === currentIndex
              ) {
                const prevIndex = currentIndex - 1;
                currentVisibleIndex = prevIndex >= 0 ? prevIndex : null;

                titles.forEach((title, index) => {
                  if (title) {
                    gsap.to(title, {
                      y: index === prevIndex ? 0 : -200,
                      duration: 0.5,
                      ease: "power2.out",
                      overwrite: true,
                    });
                  }
                });
              }
            });
          },
          {
            root: slider,
            threshold: [0, 0.25],
          }
        );

        slides.forEach((slide) => observer.observe(slide));

        // ScrollTrigger for horizontal scrolling
        const scrollTrigger = ScrollTrigger.create({
          trigger: stickySection,
          start: "top top",
          end: `+=${stickyHeight}px`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          onUpdate: (self) => {
            const progress = self.progress;
            const mainMove = progress * totalMove;

            gsap.set(slidesContainer, {
              x: -mainMove,
            });

            const currentSlide = Math.floor(mainMove / slideWidth);
            const slideProgress = (mainMove % slideWidth) / slideWidth;

            slides.forEach((slide, index) => {
              const image = slide.querySelector('img');
              if (image) {
                if (index === currentSlide || index === currentSlide + 1) {
                  const relativeProgress =
                    index === currentSlide ? slideProgress : slideProgress - 1;
                  const parallaxAmount = relativeProgress * slideWidth * 0.25;
                  gsap.set(image, {
                    x: parallaxAmount,
                    scale: 1.35,
                  });
                } else {
                  gsap.set(image, {
                    x: 0,
                    scale: 1.35,
                  });
                }
              }
            });
          },
        });

        console.log('Horizontal scroll animation initialized');

        // 清理函数
        return () => {
          scrollTrigger.kill();
          observer.disconnect();
          lenis.destroy();
        };
      } catch (error) {
        console.error('Failed to initialize horizontal scroll:', error);
      }
    };

    const timer = setTimeout(initAnimation, 100);
    return () => clearTimeout(timer);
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
          height: 800vh !important;
        }
      `}</style>
      
      <style jsx>{`
        .horizontal-scroll-wrapper {
          width: 100%;
          position: relative;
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
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .horizontal-scroll-container .img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          will-change: transform, scale;
          transform: translateX(0) scale(1.35);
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