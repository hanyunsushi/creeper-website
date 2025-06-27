"use client";

import React, { useEffect, useState, useRef } from "react";
import gsap from "gsap";
import dynamic from "next/dynamic";
import { videos } from "./videos";
import "./VideoSlider.css";

// 使用动态导入避免 SSR 问题
// @ts-ignore - 忽略 react-player 类型错误
const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

const VideoSlider: React.FC = () => {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // 客户端渲染检测
  useEffect(() => {
    setIsClient(true);
  }, []);

  // 初始化卡片位置和清理
  useEffect(() => {
    if (isClient && sliderRef.current) {
      initializeCards();
    }

    // 清理函数
    return () => {
      if (sliderRef.current) {
        const cards = Array.from(sliderRef.current.querySelectorAll(".video-card"));
        // 终止并移除所有与 .video-card 元素相关的动画
        gsap.killTweensOf(cards);
        // 清除 GSAP 设置的所有内联样式，确保元素状态被重置
        gsap.set(cards, { clearProps: "all" });
      }
    };
  }, [isClient, sliderRef]);

  const initializeCards = () => {
    if (!sliderRef.current) return;
    
    const cards = Array.from(sliderRef.current.querySelectorAll(".video-card"));
    gsap.to(cards, {
      y: (i) => 0 + 20 * i + "%",
      z: (i) => 15 * i,
      duration: 1,
      ease: "power3.out",
      stagger: -0.1,
    });
  };

  const handleClick = () => {
    if (isAnimating || !sliderRef.current) return;
    setIsAnimating(true);

    const slider = sliderRef.current;
    const cards = Array.from(slider.querySelectorAll(".video-card"));
    const lastCard = cards.pop();

    if (!lastCard) {
      setIsAnimating(false);
      return;
    }

    gsap.to(lastCard, {
      y: "+=150%",
      duration: 0.75,
      ease: "power3.inOut",
      onStart: () => {
        setTimeout(() => {
          slider.prepend(lastCard);
          initializeCards();
          setTimeout(() => {
            setIsAnimating(false);
          }, 1000);
        }, 300);
      },
    });
  };

  return (
    <div className="video-slider-container w-full h-full flex justify-center items-center" onClick={handleClick} style={{ position: "relative", zIndex: 10, overflow: "hidden" }}>
      <div className="video-slider w-full h-full flex justify-center items-center" ref={sliderRef} style={{ position: "relative", zIndex: 10, overflow: "hidden" }}>
        {videos.map((video) => (
          <div className="video-card mx-auto" key={video.id} style={{ zIndex: 15 }}>
            <div className="video-card-info">
              <div className="video-card-item">
                <p>{video.date}</p>
              </div>
              <div className="video-card-item">
                <p>{video.title}</p>
              </div>
              <div className="video-card-item">
                <p>{video.category}</p>
              </div>
            </div>

            <div className="video-player" style={{ zIndex: 15 }}>
              {isClient && (
                // @ts-ignore - 忽略 ReactPlayer 属性类型错误
                <ReactPlayer
                  url={`https://vimeo.com/${video.id}`}
                  controls={false}
                  autoPlay={true}
                  loop={true}
                  playing
                  muted
                  width="100%"
                  height="100%"
                  style={{ margin: '0 auto', zIndex: 15 }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VideoSlider; 