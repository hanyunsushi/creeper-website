"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useHeaderVisibility } from '../context/HeaderVisibilityContext';
import IntroAnimation from './IntroAnimation';
import StaticHomePage from './StaticHomePage';

const LoginPage: React.FC = () => {
  const { setHeaderVisible } = useHeaderVisibility();
  const [shouldPlayAnimation, setShouldPlayAnimation] = useState(false);
  const [animationCompleted, setAnimationCompleted] = useState(false);
  const [isMenuClosing, setIsMenuClosing] = useState(false);

  // 检测是否应该播放动画 - 只有在主页刷新时才播放
  useEffect(() => {
        if (typeof window !== 'undefined') {
      // 强制机制：检查URL中是否有noAnimation参数
      const searchParams = new URLSearchParams(window.location.search);
      const noAnimation = searchParams.has('noAnimation');
      
      if (noAnimation) {
        // 如果URL中有noAnimation参数，则强制不播放动画
        console.log('检测到noAnimation参数，强制不播放动画');
        setShouldPlayAnimation(false);
        setAnimationCompleted(true); // 直接设置为动画已完成状态
            setHeaderVisible(true);
        
        // 清除sessionStorage标记，确保下次刷新时能正确触发动画
        sessionStorage.removeItem('pageVisited');
        
        // 在页面加载完成后，延迟一段时间清除URL中的noAnimation参数
        // 使用setTimeout确保页面已经完全加载
        setTimeout(() => {
          // 使用history API清除URL参数，但不触发页面刷新
          const newUrl = window.location.pathname;
          window.history.replaceState({}, document.title, newUrl);
          console.log('已清除URL中的noAnimation参数，恢复正常URL');
        }, 1000); // 延迟1秒执行，确保页面已经完全加载
        
            return;
        }

      // 检查是否是页面刷新 - 使用多种方法确保检测准确
      let isPageRefresh = false;
      
      // 方法1: 使用performance API
      const navEntries = performance.getEntriesByType('navigation');
      if (navEntries.length > 0) {
        isPageRefresh = (navEntries[0] as PerformanceNavigationTiming).type === 'reload';
        console.log('Performance API 检测刷新状态:', isPageRefresh);
      }
      
      // 方法2: 使用sessionStorage标记
      // 如果没有标记，说明是新会话或刷新
      const hasSessionFlag = sessionStorage.getItem('pageVisited');
      if (!hasSessionFlag) {
        console.log('SessionStorage 检测: 首次访问或刷新');
        isPageRefresh = true;
        // 设置标记，下次访问时可以检测到
        sessionStorage.setItem('pageVisited', 'true');
                            } else {
        console.log('SessionStorage 检测: 非刷新访问');
      }
      
      // 方法3: 检查referrer
      // 如果referrer是同一页面，可能是刷新
      const samePageReferrer = document.referrer.includes(window.location.pathname);
      console.log('Referrer 检测:', document.referrer, samePageReferrer);
      
      // 综合判断
      const finalDecision = isPageRefresh || (window.location.pathname === '/' && !document.referrer);
      
      console.log('最终刷新判断结果:', finalDecision);
      
      // 只有在主页刷新时才播放动画
      if (finalDecision && window.location.pathname === '/') {
        console.log('检测到主页刷新，播放动画');
        setShouldPlayAnimation(true);
        setAnimationCompleted(false);
        setHeaderVisible(false);
      } else {
        console.log('不是主页刷新，不播放动画');
        setShouldPlayAnimation(false);
        setAnimationCompleted(true);
        setHeaderVisible(true);
      }
    }
  }, []); // 空依赖数组，确保只在组件加载时执行一次

  // 监听菜单状态变化，如果菜单正在收缩，则不播放动画
  useEffect(() => {
    if (isMenuClosing && shouldPlayAnimation) {
      console.log('菜单正在收缩，取消动画播放');
      setShouldPlayAnimation(false);
      setAnimationCompleted(true);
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
      setAnimationCompleted(true);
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

  // 动画完成的回调函数
  const handleAnimationComplete = () => {
    console.log('动画完成，显示静态主页');
    setAnimationCompleted(true);
    setHeaderVisible(true);
  };

  return (
    <div className="login-page-container">
      {shouldPlayAnimation && !animationCompleted ? (
        <IntroAnimation onComplete={handleAnimationComplete} />
      ) : (
        <StaticHomePage />
      )}
    </div>
  );
};

export default LoginPage;

