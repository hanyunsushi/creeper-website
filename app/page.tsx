"use client"

import React, { useState, useEffect } from 'react';
import { useHeaderVisibility } from './context/HeaderVisibilityContext';
import IntroAnimation from "./components/IntroAnimation";

export default function Page() {
  const { setHeaderVisible } = useHeaderVisibility();
  const [shouldPlayAnimation, setShouldPlayAnimation] = useState(false);
  const [isMenuClosing, setIsMenuClosing] = useState(false);

  // 检测是否应该播放动画 - 在主页时播放动画
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // 检查导航类型
      const navEntries = performance.getEntriesByType('navigation');
      let navigationType = 'navigate';
      
      if (navEntries.length > 0) {
        navigationType = (navEntries[0] as PerformanceNavigationTiming).type;
      }
      
      // 如果在主页，无论是刷新还是首次访问都播放动画
      if (window.location.pathname === '/') {
        console.log(`检测到主页访问（${navigationType}），播放动画`);
        setShouldPlayAnimation(true);
        setHeaderVisible(false);
      } else {
        console.log('不在主页，不播放动画');
        setShouldPlayAnimation(false);
        setHeaderVisible(true);
      }
    }
  }, [setHeaderVisible]);

  // 监听菜单状态变化，如果菜单正在收缩，则不播放动画
  useEffect(() => {
    if (isMenuClosing && shouldPlayAnimation) {
      console.log('菜单正在收缩，取消动画播放');
      setShouldPlayAnimation(false);
      setHeaderVisible(true);
    }
  }, [isMenuClosing, shouldPlayAnimation, setHeaderVisible]);

  // 检测菜单收缩状态
  useEffect(() => {
    const handleMenuClosing = () => {
      console.log('菜单正在收缩，暂时阻止主页动画');
      setIsMenuClosing(true);
      setShouldPlayAnimation(false);
      setHeaderVisible(true);
      
      setTimeout(() => {
        setIsMenuClosing(false);
        console.log('菜单收缩完成，允许主页动画');
      }, 1500);
    };
    
    window.addEventListener('menu-closing', handleMenuClosing);

    return () => {
      window.removeEventListener('menu-closing', handleMenuClosing);
    };
  }, [setHeaderVisible]);

  // 动画完成的回调函数
  const handleAnimationComplete = React.useCallback(() => {
    console.log('主页动画完成');
    setHeaderVisible(true);
  }, [setHeaderVisible]);

  return (
    <IntroAnimation 
      onComplete={handleAnimationComplete} 
      shouldPlayAnimation={shouldPlayAnimation}
    />
  );
}
