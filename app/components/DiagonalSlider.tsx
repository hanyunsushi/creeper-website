"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

interface DiagonalSliderProps {
  height?: string;
}

const DiagonalSlider: React.FC<DiagonalSliderProps> = ({ height = "100vh" }) => {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [mounted, setMounted] = useState(false);

  const sliderContent = [
    "cultural",
    "tech",
    "creative",
    "co-brief",
    "co-build",
    "co-grow",
  ];

  const sliderImages = [
    ["/images/generated/culture-data.jpg", "/images/generated/brand-workbench.jpg"],
    ["/images/generated/interface-layers.jpg", "/images/generated/data-radar.jpg"],
    ["/images/generated/digital-installation.jpg", "/images/generated/material-detail.jpg"],
    ["/images/generated/workshop-table.jpg", "/images/generated/office-cocreation.jpg"],
    ["/images/generated/spatial-model.jpg", "/images/generated/launch-projection.jpg"],
    ["/images/generated/klein-architecture.jpg", "/images/generated/content-studio.jpg"],
  ];

  useEffect(() => {
    setMounted(true);
    // 给初始幻灯片添加标识，确保它能被正确管理
    if (sliderRef.current) {
      const initialSlide = sliderRef.current.querySelector('.slide');
      if (initialSlide && !initialSlide.hasAttribute('data-slide-index')) {
        initialSlide.setAttribute('data-slide-index', '0');
      }
    }

    // 清理函数
    return () => {
      setMounted(false);
      // 清理所有GSAP动画
      if (sliderRef.current) {
        gsap.killTweensOf(sliderRef.current.querySelectorAll("*"));
      }
    };
  }, []);

  const handleSliderClick = () => {
    if (!sliderRef.current || !mounted) return;

    const slider = sliderRef.current;
    const currentSlide = slider.querySelector(".slide:not(.exiting)") as HTMLElement;
    const slideTheme = activeSlide % 2 ? "dark" : "light";
    const nextIndex = (activeSlide + 1) % sliderContent.length;

    if (currentSlide) {
      const existingImgs = currentSlide.querySelectorAll("img");
      gsap.to(existingImgs, {
        top: "0%",
        duration: 1.5,
        ease: "power4.inOut",
      });
      currentSlide.classList.add("exiting");
    }

    const newSlide = document.createElement("div");
    newSlide.classList.add("slide");
    newSlide.classList.add(slideTheme);
    newSlide.setAttribute('data-slide-index', nextIndex.toString());
    newSlide.style.clipPath = "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)";

    const newSlideImg1 = document.createElement("div");
    newSlideImg1.className = "slide-img slide-img-1";
    const img1 = document.createElement("img");
    img1.src = sliderImages[nextIndex][0];
    img1.style.top = "100%";
    img1.alt = `Slider image ${nextIndex + 1}-1`;
    img1.onerror = () => {
      console.warn(`Image not found: ${sliderImages[nextIndex][0]}`);
    };
    newSlideImg1.appendChild(img1);
    newSlide.appendChild(newSlideImg1);

    const newSlideContent = document.createElement("div");
    newSlideContent.classList.add("slide-content");
    newSlideContent.innerHTML = `<h1 style="scale: 1.5">${sliderContent[nextIndex]}</h1>`;
    newSlide.appendChild(newSlideContent);

    const newSlideImg2 = document.createElement("div");
    newSlideImg2.className = "slide-img slide-img-2";
    const img2 = document.createElement("img");
    img2.src = sliderImages[nextIndex][1];
    img2.style.top = "100%";
    img2.alt = `Slider image ${nextIndex + 1}-2`;
    img2.onerror = () => {
      console.warn(`Image not found: ${sliderImages[nextIndex][1]}`);
    };
    newSlideImg2.appendChild(img2);
    newSlide.appendChild(newSlideImg2);

    slider.appendChild(newSlide);

    gsap.to(newSlide, {
      clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      duration: 1.5,
      ease: "power4.inOut",
      onStart: () => {
        gsap.to([img1, img2], {
          top: "50%",
          duration: 1.5,
          ease: "power4.inOut",
        });
      },
      onComplete: () => {
        removeExtraSlides(slider);
      },
    });

    gsap.to(".slide-content h1", {
      scale: 1,
      duration: 1.5,
      ease: "power4.inOut",
    });

    setActiveSlide(nextIndex);
  };

  const removeExtraSlides = (container: HTMLElement) => {
    // 更精确的清理逻辑，确保正确识别和清理旧幻灯片
    const slides = Array.from(container.children).filter(child => 
      child.classList.contains('slide')
    );
    
    // 保留最新的3个幻灯片（当前、上一个、下一个）
    while (slides.length > 3) {
      const oldestSlide = slides.shift();
      if (oldestSlide && oldestSlide.parentNode) {
        // 确保不删除正在动画的幻灯片
        if (!oldestSlide.classList.contains('exiting')) {
          oldestSlide.parentNode.removeChild(oldestSlide);
        }
      }
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div 
      ref={sliderRef}
      className="diagonal-slider"
      onClick={handleSliderClick}
      style={{ height }}
    >
      <div className="slide dark" data-slide-index="0">
        <div className="slide-img slide-img-1">
          <img src={sliderImages[0][0]} alt="Slider image 1-1" />
        </div>
        <div className="slide-content">
          <h1>{sliderContent[0]}</h1>
        </div>
        <div className="slide-img slide-img-2">
          <img src={sliderImages[0][1]} alt="Slider image 1-2" />
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .diagonal-slider {
            position: relative;
            width: 100%;
            background: var(--ikb, #002fa7);
            cursor: pointer;
            overflow: hidden;
          }

          .diagonal-slider .slide {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 2;
            background: var(--paper, #f3efe5);
            overflow: hidden;
          }

          .diagonal-slider .slide.dark {
            background: var(--ikb, #002fa7);
          }

          .diagonal-slider .slide-content {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
          }

          .diagonal-slider .slide-content h1 {
            font-family: var(--font-sans-guide, "Inter Tight", "Helvetica Neue", sans-serif);
            font-size: 20vw;
            text-transform: uppercase;
            font-weight: 760;
            letter-spacing: -0.07em;
            color: var(--ink, #171512);
            margin: 0;
            line-height: 1;
          }

          .diagonal-slider .slide.dark .slide-content h1 {
            color: var(--warm-white, #fffaf0);
          }

          .diagonal-slider .slide-img {
            position: absolute;
            width: 250px;
            height: 150vh;
            filter: saturate(0.35) sepia(0.08);
            clip-path: inset(0);
            border-left: 1px solid var(--ink, #171512);
            border-right: 1px solid var(--ink, #171512);
          }

          .diagonal-slider .slide-img img {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            width: 250px;
            height: 600px;
            object-fit: cover;
          }

          .diagonal-slider .slide-img-1 {
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-20deg);
          }

          .diagonal-slider .slide-img-2 {
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(20deg);
          }

          @media (max-width: 768px) {
            .diagonal-slider .slide-content h1 {
              font-size: 25vw;
            }
            
            .diagonal-slider .slide-img {
              width: 180px;
            }
            
            .diagonal-slider .slide-img img {
              width: 180px;
              height: 400px;
            }
          }
        `
      }} />
    </div>
  );
};

export default DiagonalSlider;
