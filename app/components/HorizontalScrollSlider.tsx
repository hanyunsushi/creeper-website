"use client";

import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { usePathname } from 'next/navigation';

gsap.registerPlugin(ScrollTrigger);

const slidesData = [
  { image: '/img1.jpeg', title: 'Refined Reception\nLasting Impact' },
  { image: '/img2.jpeg', title: 'Practical Luxury\nSmart Living' },
  { image: '/img3.jpeg', title: 'Modern Concrete\nWarm Details' },
  { image: '/img4.jpeg', title: 'Curved Elements\nModern Flow' },
  { image: '/img5.jpeg', title: 'Minimal Design\nNatural Light' }
];

const HorizontalScrollSlider: React.FC = () => {
  const componentRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useLayoutEffect(() => {
    // 创建一个GSAP上下文，以便在组件卸载时自动清理
    const ctx = gsap.context(() => {
      let lenis: Lenis;
      let scrollTriggerInstance: ScrollTrigger;
      let tickerFunction: (time: number) => void;
      
      const timeoutId = setTimeout(() => {
        // 确保先销毁任何可能存在的实例
        if (lenis) lenis.destroy();
        ScrollTrigger.getAll().forEach(st => st.kill());
        
        // 初始化新的Lenis实例
        lenis = new Lenis({
          duration: 1.2,
          smoothWheel: true,
          wheelMultiplier: 1,
          touchMultiplier: 2,
        });
        
        // 设置动画循环
        const raf = (time: number) => { 
          lenis.raf(time); 
          requestAnimationFrame(raf); 
        };
        requestAnimationFrame(raf);

        // 连接Lenis和ScrollTrigger
        lenis.on('scroll', ScrollTrigger.update);
        
        // 创建ticker函数并保存引用以便清理
        tickerFunction = (time: number) => { lenis.raf(time * 1000); };
        gsap.ticker.add(tickerFunction);
        gsap.ticker.lagSmoothing(0);
        
        // 获取DOM元素
        const stickySection = componentRef.current?.querySelector('.sticky') as HTMLElement;
        const slidesContainer = componentRef.current?.querySelector('.slides') as HTMLElement;
        const slider = componentRef.current?.querySelector('.slider') as HTMLElement;
        if (!stickySection || !slidesContainer || !slider) return;
        
        // 获取所有幻灯片元素
        const slides = gsap.utils.toArray<HTMLElement>('.slide');
        
        const stickyHeight = window.innerWidth <= 768 ? window.innerHeight * 4 : window.innerHeight * 6;
        const totalMove = slidesContainer.offsetWidth - slider.offsetWidth;
        const slideWidth = slider.offsetWidth;
        
        // 初始化标题位置
        slides.forEach((slide) => {
          const title = slide.querySelector(".title h1");
          gsap.set(title, { y: window.innerWidth <= 768 ? -100 : -200 });
        });
        
        let currentVisibleIndex: number | null = null;
        
        // --- 标题动画观察者 ---
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const currentIndex = Array.from(slides).indexOf(entry.target as HTMLElement);
              const titles = Array.from(slides).map((slide) =>
                slide.querySelector(".title h1")
              );
              
              const threshold = window.innerWidth <= 768 ? 0.15 : 0.25;
              
              if (entry.intersectionRatio >= threshold) {
                currentVisibleIndex = currentIndex;
                titles.forEach((title, index) => {
                  gsap.to(title, {
                    y: index === currentIndex ? 0 : (window.innerWidth <= 768 ? -100 : -200),
                    duration: 0.5,
                    ease: "power2.out",
                    overwrite: true,
                  });
                });
              } else if (
                entry.intersectionRatio < threshold &&
                currentVisibleIndex === currentIndex
              ) {
                const prevIndex = currentIndex - 1;
                currentVisibleIndex = prevIndex >= 0 ? prevIndex : null;
                
                titles.forEach((title, index) => {
                  gsap.to(title, {
                    y: index === prevIndex ? 0 : (window.innerWidth <= 768 ? -100 : -200),
                    duration: 0.5,
                    ease: "power2.out",
                    overwrite: true,
                  });
                });
              }
            });
          },
          {
            root: slider,
            threshold: [0, 0.15, 0.25],
          }
        );
        
        slides.forEach((slide) => observer.observe(slide));
        
        // --- 主水平滚动动画 ---
        scrollTriggerInstance = ScrollTrigger.create({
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
              const image = slide.querySelector("img");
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
          invalidateOnRefresh: true,
        });

        // 强制刷新ScrollTrigger以确保正确计算尺寸
        ScrollTrigger.refresh();

      }, 100);

      // 返回清理函数
      return () => {
        clearTimeout(timeoutId);
        if (lenis) lenis.destroy();
        if (tickerFunction) gsap.ticker.remove(tickerFunction);
        if (scrollTriggerInstance) scrollTriggerInstance.kill();
        ScrollTrigger.getAll().forEach(st => st.kill());
      };
    }, componentRef);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div ref={componentRef}>
      <section className="sticky">
        <div className="slider">
          <div className="slides">
            {slidesData.map((slide, index) => (
              <div key={index} className="slide">
                <div className="img"><img src={slide.image} alt="" /></div>
                <div className="title">
                  <h1>{slide.title.replace('<br />', '\n')}</h1>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="outro">
        <h1>Shaping timeless spaces with contemporary vision</h1>
      </section>
      <style jsx>{`
        section {
          position: relative;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
        }
        section.sticky {
          background-color: transparent;
          padding: 0;
        }
        .slider {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        .slides {
          position: relative;
          width: 500%; /* 5 slides */
          height: 100%;
          display: flex;
          will-change: transform;
        }
        .slide {
          position: relative;
          flex: 1;
          height: 100%;
        }
        .img {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        .img img {
          position: relative;
          width: 100%;
          height: 100%;
          object-fit: cover;
          will-change: transform, scale;
          transform: translateX(0) scale(1.35); /* Initial scale for parallax */
        }
        .title {
          position: relative;
          width: max-content;
          height: 200px;
          margin: 1.5rem;
          clip-path: polygon(0 0, 100% 0, 100% 100%, 0% 100%);
          z-index: 2;
        }
        .title h1 {
          position: relative;
          color: #fff;
          text-transform: uppercase;
          font-size: clamp(2.5rem, 5vw, 5.3rem);
          font-weight: 900;
          letter-spacing: -2px;
          line-height: 0.9;
          white-space: pre-line;
          will-change: transform;
        }
        section.outro {
          background-color: #141414;
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
        }
        .outro h1 {
          color: #fff;
          text-transform: uppercase;
          font-size: clamp(2rem, 4vw, 4rem);
          font-weight: 900;
          letter-spacing: -2px;
          line-height: 0.9;
        }

        /* 移动端样式优化 */
        @media (max-width: 768px) {
          section.sticky {
            padding: 1rem;
          }
          .slides {
            width: 500%;
            height: 100%;
          }
          .slide {
            width: 20%; /* 确保每个slide占用正确的宽度 */
            flex-shrink: 0;
          }
          .img img {
            transform: translateX(0) scale(1.35); /* 保持与桌面端一致 */
          }
          .title {
            margin: 1rem;
            height: auto;
            max-width: calc(100% - 2rem);
          }
          .title h1 {
            font-size: clamp(1.5rem, 8vw, 3rem);
            line-height: 1.1;
          }
        }
      `}</style>
    </div>
  );
};

export default HorizontalScrollSlider;