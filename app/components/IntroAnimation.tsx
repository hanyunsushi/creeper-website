"use client";

import React, { useEffect, useState, useRef } from "react";
import "./IntroAnimation.css";

interface IntroAnimationProps {
  onComplete: () => void;
  shouldPlayAnimation?: boolean;
}

const IntroAnimation: React.FC<IntroAnimationProps> = ({
  onComplete,
  shouldPlayAnimation = true,
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const minDurationRef = useRef(false);
  const pageLoadedRef = useRef(false);

  useEffect(() => {
    // 检查是否已播放过
    const hasPlayed = sessionStorage.getItem("intro-played");

    if (hasPlayed || !shouldPlayAnimation) {
      setIsVisible(false);
      onComplete();
      return;
    }

    // 尝试完成动画
    const tryComplete = () => {
      // 需同时满足：最小时长 4s + 页面加载完成
      if (minDurationRef.current && pageLoadedRef.current) {
        setIsFadingOut(true);
        setTimeout(() => {
          sessionStorage.setItem("intro-played", "true");
          setIsVisible(false);
          onComplete();
        }, 800);
      }
    };

    // 最短 4 秒后标记时间已过
    const minTimer = setTimeout(() => {
      minDurationRef.current = true;
      tryComplete();
    }, 4000);

    const fallbackTimer = setTimeout(() => {
      minDurationRef.current = true;
      pageLoadedRef.current = true;
      tryComplete();
    }, 5500);

    // 监听页面加载完成
    const checkLoaded = () => {
      if (document.readyState === "complete") {
        pageLoadedRef.current = true;
        tryComplete();
      }
    };

    checkLoaded();
    window.addEventListener("load", checkLoaded);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(fallbackTimer);
      window.removeEventListener("load", checkLoaded);
    };
  }, [onComplete, shouldPlayAnimation]);

  if (!isVisible) return null;

  const letters = ["H", "I", "N", "A", "W"];

  return (
    <div className={`intro-overlay ${isFadingOut ? "fade-out" : ""}`}>
      <div className="intro-logo">
        <div className="logo-main">
          {letters.map((letter, i) => (
            <span key={i} className="logo-letter">{letter}</span>
          ))}
        </div>
        <div className="progress-dots">
          <span className="progress-dot" />
          <span className="progress-dot" />
          <span className="progress-dot" />
        </div>
        <span className="logo-sub">+ PARTNERS</span>
      </div>
    </div>
  );
};

export default IntroAnimation;
