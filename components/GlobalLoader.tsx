'use client';

import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { useLoading } from '@/app/context/LoadingContext';

const GlobalLoader: React.FC = () => {
  const { isLoading, stopLoading } = useLoading();
  const [isClient, setIsClient] = useState(false);
  const [direction, setDirection] = useState<'top' | 'right' | 'bottom' | 'left'>('top');
  const directionRef = useRef<'top' | 'right' | 'bottom' | 'left'>('top');
  const loadingStateRef = useRef<boolean>(false);
  const animationInProgressRef = useRef<boolean>(false);
  const animationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const debugIdRef = useRef<number>(0);
  
  // 根据isLoading初始化shouldRender和isVisible
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (animationTimerRef.current) {
        clearTimeout(animationTimerRef.current);
      }
    };
  }, []);

  // 安全超时，确保最终会停止加载动画
  useEffect(() => {
    // 如果是加载状态，设置安全超时
    if (isLoading) {
      const safetyTimeoutId = setTimeout(() => {
        console.log('🚨 GlobalLoader: Safety timeout triggered - forcing animation to complete');
        if (loadingStateRef.current) {
          stopLoading();
          animationInProgressRef.current = false;
        }
      }, 8000); // 8秒安全超时
      
      return () => clearTimeout(safetyTimeoutId);
    }
  }, [isLoading, stopLoading]);

  useEffect(() => {
    setIsClient(true);
    // 客户端挂载时，根据当前isLoading状态设置初始值
    setShouldRender(isLoading);
    setIsVisible(isLoading);
    loadingStateRef.current = isLoading;
    
    // 随机选择一个方向
    const directions: Array<'top' | 'right' | 'bottom' | 'left'> = ['top', 'right', 'bottom', 'left'];
    const randomDirection = directions[Math.floor(Math.random() * directions.length)];
    setDirection(randomDirection);
    directionRef.current = randomDirection;
  }, []);

  useEffect(() => {
    // 生成唯一的调试ID
    const debugId = ++debugIdRef.current;
    
    // 避免重复触发相同的加载状态
    if (loadingStateRef.current === isLoading) {
      console.log(`🔄 GlobalLoader[${debugId}]: Loading state unchanged (${isLoading}), skipping update`);
      return;
    }
    
    // 更新当前状态引用
    loadingStateRef.current = isLoading;
    console.log(`🔄 GlobalLoader[${debugId}]: Loading state changed to ${isLoading}`);
    
    // 清除任何现有的动画计时器
    if (animationTimerRef.current) {
      console.log(`🧹 GlobalLoader[${debugId}]: Clearing existing animation timer`);
      clearTimeout(animationTimerRef.current);
      animationTimerRef.current = null;
    }
    
    // 如果动画正在进行中，不要重复触发
    if (animationInProgressRef.current) {
      console.log(`⚠️ GlobalLoader[${debugId}]: Animation already in progress, completing current animation first`);
      
      // 如果当前动画是显示，但现在需要隐藏，强制完成当前动画并开始隐藏
      if (!isLoading) {
        console.log(`🔄 GlobalLoader[${debugId}]: Forcing hide animation`);
        setIsVisible(false);
        
        animationTimerRef.current = setTimeout(() => {
          setShouldRender(false);
          animationInProgressRef.current = false;
          console.log(`✅ GlobalLoader[${debugId}]: Forced hide animation complete`);
        }, 600);
      }
      return;
    }
    
    if (!isLoading) {
      // 标记动画开始
      animationInProgressRef.current = true;
      console.log(`🔄 GlobalLoader[${debugId}]: Starting hide animation`);
      
      // 开始淡出动画
      setIsVisible(false);
      
      // 动画完成后移除组件
      animationTimerRef.current = setTimeout(() => {
        setShouldRender(false);
        // 标记动画结束
        animationInProgressRef.current = false;
        console.log(`✅ GlobalLoader[${debugId}]: Hide animation complete`);
      }, 600); // 比CSS过渡时间稍长一点，确保动画完成
    } else {
      // 标记动画开始
      animationInProgressRef.current = true;
      console.log(`🔄 GlobalLoader[${debugId}]: Starting show animation`);
      
      // 每次显示时随机选择一个方向
      const directions: Array<'top' | 'right' | 'bottom' | 'left'> = ['top', 'right', 'bottom', 'left'];
      const randomDirection = directions[Math.floor(Math.random() * directions.length)];
      console.log(`🧭 GlobalLoader[${debugId}]: Selected direction: ${randomDirection}`);
      setDirection(randomDirection);
      directionRef.current = randomDirection;
      
      // 先设置应该渲染
      setShouldRender(true);
      
      // 确保DOM更新后再设置可见性，避免跳过动画
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsVisible(true);
          console.log(`👁️ GlobalLoader[${debugId}]: Set visible to true`);
          
          // 动画完成后重置标记
          animationTimerRef.current = setTimeout(() => {
            animationInProgressRef.current = false;
            console.log(`✅ GlobalLoader[${debugId}]: Show animation complete`);
          }, 600); // 比CSS过渡时间稍长一点
        });
      });
    }
  }, [isLoading]);

  if (!isClient || !shouldRender) return null;

  return (
    <LoaderOverlay $isVisible={isVisible} $direction={direction}>
      <div 
        className="blue-panel" 
        onAnimationEnd={(e) => {
          const animationName = (e.target as any).style.animationName || 'unknown';
          console.log(`🎬 GlobalLoader: Animation ended, direction: ${direction}, visible: ${isVisible}, animation: ${animationName}`);
          
          // 动画结束时如果是隐藏状态，确保标记动画已完成
          if (!isVisible) {
            console.log('🏁 GlobalLoader: Hide animation ended naturally, resetting state');
            animationInProgressRef.current = false;
          }
        }} 
      />
    </LoaderOverlay>
  );
};

const slideInFromTop = keyframes`
  from {
    transform: translateY(-100%);
  }
  to {
    transform: translateY(0);
  }
`;

const slideOutToTop = keyframes`
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-100%);
  }
`;

const slideInFromRight = keyframes`
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
`;

const slideOutToRight = keyframes`
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(100%);
  }
`;

const slideInFromBottom = keyframes`
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
`;

const slideOutToBottom = keyframes`
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(100%);
  }
`;

const slideInFromLeft = keyframes`
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
`;

const slideOutToLeft = keyframes`
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-100%);
  }
`;

const LoaderOverlay = styled.div<{ $isVisible: boolean, $direction: 'top' | 'right' | 'bottom' | 'left' }>`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  pointer-events: ${props => props.$isVisible ? 'auto' : 'none'};
  
  .blue-panel {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #0066ff;
    animation: ${props => {
      if (props.$isVisible) {
        switch (props.$direction) {
          case 'top': return slideInFromTop;
          case 'right': return slideInFromRight;
          case 'bottom': return slideInFromBottom;
          case 'left': return slideInFromLeft;
          default: return slideInFromTop;
        }
      } else {
        switch (props.$direction) {
          case 'top': return slideOutToTop;
          case 'right': return slideOutToRight;
          case 'bottom': return slideOutToBottom;
          case 'left': return slideOutToLeft;
          default: return slideOutToTop;
        }
      }
    }} 0.5s ease-in-out forwards;
  }
`;

export default GlobalLoader; 