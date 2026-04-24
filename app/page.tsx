"use client";

import React, { useState, useEffect } from "react";
import { useHeaderVisibility } from "./context/HeaderVisibilityContext";
import IntroAnimation from "./components/IntroAnimation";

export default function Page() {
  const { setHeaderVisible } = useHeaderVisibility();
  const [animationComplete, setAnimationComplete] = useState(false);

  // 检测是否在主页
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isHomePage = window.location.pathname === "/";
      if (!isHomePage) {
        setHeaderVisible(true);
        setAnimationComplete(true);
      }
    }
  }, [setHeaderVisible]);

  const handleAnimationComplete = React.useCallback(() => {
    setAnimationComplete(true);
    setHeaderVisible(true);
  }, [setHeaderVisible]);

  // 检查是否已播放过动画（用于判断是否需要播放）
  const shouldPlayAnimation =
    typeof window !== "undefined"
      ? !sessionStorage.getItem("intro-played") &&
        window.location.pathname === "/"
      : false;

  // 动画未完成时显示动画组件
  if (!animationComplete) {
    return (
      <IntroAnimation
        onComplete={handleAnimationComplete}
        shouldPlayAnimation={shouldPlayAnimation}
      />
    );
  }

  // 动画完成后显示空白页面（因为原来的首页内容已移除）
  // 实际首页内容由其他组件负责
  return null;
}
