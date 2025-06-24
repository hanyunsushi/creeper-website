"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useHeaderVisibility } from '../context/HeaderVisibilityContext';
import IntroAnimation from './IntroAnimation';
import AuthCard from './AuthCard';

const LoginPage: React.FC = () => {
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

  // 检测菜单收缩状态 - 保留基本的菜单收缩事件监听
  useEffect(() => {
    // 使用自定义事件来监听菜单状态
    const handleMenuClosing = () => {
      console.log('菜单正在收缩，暂时阻止主页动画');
      setIsMenuClosing(true);
      setShouldPlayAnimation(false); // 立即阻止动画播放
      setHeaderVisible(true);
      
      // 菜单收缩动画大约需要1.3秒完成
      setTimeout(() => {
        setIsMenuClosing(false);
        console.log('菜单收缩完成，允许主页动画');
      }, 1500); // 设置稍长一点的时间，确保菜单完全收缩
    };
    
    // 监听自定义事件
    window.addEventListener('menu-closing', handleMenuClosing);

    return () => {
      window.removeEventListener('menu-closing', handleMenuClosing);
    };
  }, [setHeaderVisible]);

  // 动画完成的回调函数 - 现在不切换到静态页面
  const handleAnimationComplete = React.useCallback(() => {
    console.log('动画完成，保持动画状态');
    setHeaderVisible(true);
  }, [setHeaderVisible]);

  return (
    <div className="login-page-container">
      {shouldPlayAnimation ? (
        <IntroAnimation 
          onComplete={handleAnimationComplete} 
          shouldPlayAnimation={shouldPlayAnimation}
        />
      ) : (
        <AuthCard onComplete={() => setHeaderVisible(true)} />
      )}
    </div>
  );
};

export default LoginPage;

