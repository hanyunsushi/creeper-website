"use client"

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import collection from './collection';
import './styles.css';

export default function CircleGalleryPage() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const galleryContainerRef = useRef<HTMLDivElement>(null);
  const titleContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 注册GSAP插件
    gsap.registerPlugin(SplitText);
    
    // 保存原始样式
    const originalBodyOverflow = document.body.style.overflow;
    const originalBodyMargin = document.body.style.margin;
    const originalBodyPadding = document.body.style.padding;
    const originalBodyHeight = document.body.style.height;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalHtmlMargin = document.documentElement.style.margin;
    const originalHtmlPadding = document.documentElement.style.padding;
    const originalHtmlHeight = document.documentElement.style.height;
    
    // 设置样式以消除白条
    document.body.style.overflow = 'hidden';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.height = '100vh';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';
    document.documentElement.style.height = '100vh';
    
    const gallery = galleryRef.current;
    const galleryContainer = galleryContainerRef.current;
    const titleContainer = titleContainerRef.current;
    
    if (!gallery || !galleryContainer || !titleContainer) return;
    
    const cards: HTMLDivElement[] = [];
    const transformState: Array<{
      currentRotation: number;
      targetRotation: number;
      currentX: number;
      targetX: number;
      currentY: number;
      targetY: number;
      currentScale: number;
      targetScale: number;
      angle: number;
    }> = [];
    
    let currentTitle: HTMLElement | null = null;
    let isPreviewActive = false;
    let isTransitioning = false;
    
    const config = {
      imageCount: 25,
      radius: 275,
      sensitivity: 500,
      effectFalloff: 250,
      cardMoveAmount: 50,
      lerpFactor: 0.15,
      isMobile: window.innerWidth < 1000,
    };
    
    const parallaxState = {
      targetX: 0,
      targetY: 0,
      targetZ: 0,
      currentX: 0,
      currentY: 0,
      currentZ: 0,
    };
    
    // 创建卡片
    for (let i = 0; i < config.imageCount; i++) {
      const angle = (i / config.imageCount) * Math.PI * 2;
      const x = config.radius * Math.cos(angle);
      const y = config.radius * Math.sin(angle);
      const cardIndex = i % 20;
      
      const card = document.createElement("div");
      card.className = "card";
      card.dataset.index = i.toString();
      card.dataset.title = collection[cardIndex].title;
      
      const img = document.createElement("img");
      img.src = collection[cardIndex].img;
      card.appendChild(img);
      
      gsap.set(card, {
        x,
        y,
        rotation: (angle * 180) / Math.PI + 90,
        transformPerspective: 800,
        transformOrigin: "center center",
      });
      
      gallery.appendChild(card);
      cards.push(card);
      transformState.push({
        currentRotation: 0,
        targetRotation: 0,
        currentX: 0,
        targetX: 0,
        currentY: 0,
        targetY: 0,
        currentScale: 1,
        targetScale: 1,
        angle,
      });
      
      card.addEventListener("click", (e) => {
        if (!isPreviewActive && !isTransitioning) {
          togglePreview(parseInt(card.dataset.index as string));
          e.stopPropagation();
        }
      });
    }
    
    function togglePreview(index: number): void {
      isPreviewActive = true;
      isTransitioning = true;
      
      const angle = transformState[index].angle;
      const targetPosition = (Math.PI * 3) / 2;
      let rotationRadians = targetPosition - angle;
      
      if (rotationRadians > Math.PI) rotationRadians -= Math.PI * 2;
      else if (rotationRadians < -Math.PI) rotationRadians += Math.PI * 2;
      
      transformState.forEach((state) => {
        state.currentRotation = state.targetRotation = 0;
        state.currentScale = state.targetScale = 1;
        state.currentX = state.targetX = state.currentY = state.targetY = 0;
      });
      
      gsap.to(gallery, {
        onStart: () => {
          cards.forEach((card, i) => {
            gsap.to(card, {
              x: config.radius * Math.cos(transformState[i].angle),
              y: config.radius * Math.sin(transformState[i].angle),
              rotationY: 0,
              scale: 1,
              duration: 1.25,
              ease: "power4.out",
            });
          });
        },
        scale: 5,
        y: 1300,
        rotation: (rotationRadians * 180) / Math.PI + 360,
        duration: 2,
        ease: "power4.inOut",
        onComplete: () => {
          isTransitioning = false;
        },
      });
      
      gsap.to(parallaxState, {
        currentX: 0,
        currentY: 0,
        currentZ: 0,
        duration: 0.5,
        ease: "power2.out",
        onUpdate: () => {
          gsap.set(galleryContainer, {
            rotateX: parallaxState.currentX,
            rotateY: parallaxState.currentY,
            rotation: parallaxState.currentZ,
            transformOrigin: "center center",
          });
        },
      });
      
      if (titleContainer) {
        const titleText = cards[index].dataset.title;
        const p = document.createElement("p");
        p.textContent = titleText || '';
        titleContainer.appendChild(p);
        currentTitle = p;
        
        const splitText = new SplitText(p, {
          type: "words",
          wordsClass: "word",
        });
        const words = splitText.words;
        
        gsap.set(words, { y: "125%" });
        gsap.to(words, {
          y: "0%",
          duration: 0.75,
          delay: 1.25,
          stagger: 0.1,
          ease: "power4.out",
        });
      }
    }
    
    function resetGallery(): void {
      if (isTransitioning) return;
      
      isTransitioning = true;
      
      if (currentTitle) {
        const words = currentTitle.querySelectorAll(".word");
        gsap.to(words, {
          y: "-125%",
          duration: 0.75,
          delay: 0.5,
          stagger: 0.1,
          ease: "power4.out",
          onComplete: () => {
            if (currentTitle) {
              currentTitle.remove();
              currentTitle = null;
            }
          },
        });
      }
      
      const viewportWidth = window.innerWidth;
      let galleryScale = 1;
      
      if (viewportWidth < 768) {
        galleryScale = 0.6;
      } else if (viewportWidth < 1200) {
        galleryScale = 0.8;
      }
      
      gsap.to(gallery, {
        scale: galleryScale,
        y: 0,
        x: 0,
        rotation: 0,
        duration: 2.5,
        ease: "power4.inOut",
        onComplete: () => {
          isPreviewActive = false;
          isTransitioning = false;
          parallaxState.targetX = 0;
          parallaxState.targetY = 0;
          parallaxState.targetZ = 0;
          parallaxState.currentX = 0;
          parallaxState.currentY = 0;
          parallaxState.currentZ = 0;
        },
      });
    }
    
    function handleResize(): void {
      const viewportWidth = window.innerWidth;
      config.isMobile = viewportWidth < 1000;
      
      let galleryScale = 1;
      
      if (viewportWidth < 768) {
        galleryScale = 0.6;
      } else if (viewportWidth < 1200) {
        galleryScale = 0.8;
      }
      
      gsap.set(gallery, {
        scale: galleryScale,
      });
      
      if (!isPreviewActive) {
        parallaxState.targetX = 0;
        parallaxState.targetY = 0;
        parallaxState.targetZ = 0;
        parallaxState.currentX = 0;
        parallaxState.currentY = 0;
        parallaxState.currentZ = 0;
        
        transformState.forEach((state) => {
          state.targetRotation = 0;
          state.currentRotation = 0;
          state.targetScale = 1;
          state.currentScale = 1;
          state.targetX = 0;
          state.currentX = 0;
          state.targetY = 0;
          state.currentY = 0;
        });
      }
    }
    
    // 点击事件处理函数
    const handleClick: EventListener = () => {
      if (isPreviewActive && !isTransitioning) {
        resetGallery();
      }
    };
    
    // 鼠标移动处理函数
    const handleMouseMove: EventListener = (e: Event) => {
      if (isPreviewActive) return;
      
      const mouseEvent = e as MouseEvent;
      const mouseX = mouseEvent.clientX;
      const mouseY = mouseEvent.clientY;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const deltaX = mouseX - centerX;
      const deltaY = mouseY - centerY;
      
      parallaxState.targetX = (deltaY / config.sensitivity) * 15;
      parallaxState.targetY = (deltaX / config.sensitivity) * 15;
      parallaxState.targetZ = (deltaX / config.sensitivity) * 5;
      
      cards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        const cardCenterX = rect.left + rect.width / 2;
        const cardCenterY = rect.top + rect.height / 2;
        
        const distanceX = mouseX - cardCenterX;
        const distanceY = mouseY - cardCenterY;
        const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
        
        const effect = Math.max(0, 1 - distance / config.effectFalloff);
        
        transformState[i].targetRotation = effect * 25 * (distanceY / config.effectFalloff);
        transformState[i].targetScale = 1 + effect * 0.2;
        transformState[i].targetX = effect * (distanceX / 10);
        transformState[i].targetY = effect * (distanceY / 10);
      });
    };
    
    // 添加事件监听器
    document.addEventListener("click", handleClick);
    document.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("resize", handleResize);
    handleResize();
    
    // 动画循环
    function animate() {
      // 更新视差状态
      parallaxState.currentX += (parallaxState.targetX - parallaxState.currentX) * config.lerpFactor;
      parallaxState.currentY += (parallaxState.targetY - parallaxState.currentY) * config.lerpFactor;
      parallaxState.currentZ += (parallaxState.targetZ - parallaxState.currentZ) * config.lerpFactor;
      
      gsap.set(galleryContainer, {
        rotateX: parallaxState.currentX,
        rotateY: parallaxState.currentY,
        rotation: parallaxState.currentZ,
        transformOrigin: "center center",
      });
      
      // 更新卡片状态
      cards.forEach((card, i) => {
        transformState[i].currentRotation +=
          (transformState[i].targetRotation - transformState[i].currentRotation) *
          config.lerpFactor;
        transformState[i].currentScale +=
          (transformState[i].targetScale - transformState[i].currentScale) *
          config.lerpFactor;
        transformState[i].currentX +=
          (transformState[i].targetX - transformState[i].currentX) * config.lerpFactor;
        transformState[i].currentY +=
          (transformState[i].targetY - transformState[i].currentY) * config.lerpFactor;
        
        gsap.set(card, {
          rotationY: transformState[i].currentRotation,
          scale: transformState[i].currentScale,
          x: config.radius * Math.cos(transformState[i].angle) + transformState[i].currentX,
          y: config.radius * Math.sin(transformState[i].angle) + transformState[i].currentY,
        });
      });
      
      requestAnimationFrame(animate);
    }
    
    requestAnimationFrame(animate);
    
    // 清理函数
    return () => {
      // 恢复原始样式
      document.body.style.overflow = originalBodyOverflow;
      document.body.style.margin = originalBodyMargin;
      document.body.style.padding = originalBodyPadding;
      document.body.style.height = originalBodyHeight;
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.documentElement.style.margin = originalHtmlMargin;
      document.documentElement.style.padding = originalHtmlPadding;
      document.documentElement.style.height = originalHtmlHeight;
      
      document.removeEventListener("click", handleClick);
      document.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="ring-container">
      <nav>
        <div></div>
        <div></div>
      </nav>
      
      <div className="gallery-container" ref={galleryContainerRef}>
        <div className="gallery" ref={galleryRef}></div>
      </div>
      <div className="title-container" ref={titleContainerRef}></div>
      
      <footer>
        <div></div>
        <div></div>
      </footer>
    </div>
  );
}
