'use client';

import { useEffect } from 'react';
import { useLoading } from '@/app/context/LoadingContext';

interface UsePageLoadingOptions {
  /**
   * 页面加载完成前的最小等待时间（毫秒）
   */
  minLoadingTime?: number;
  /**
   * 是否自动检测页面加载完成
   */
  autoDetect?: boolean;
  /**
   * 自定义加载检测函数
   */
  loadingDetector?: () => boolean;
}

export const usePageLoading = (options: UsePageLoadingOptions = {}) => {
  const { 
    minLoadingTime = 1000, 
    autoDetect = true, 
    loadingDetector 
  } = options;
  
  const { isLoading, startLoading, stopLoading } = useLoading();

  useEffect(() => {
    if (!autoDetect) return;

    const startTime = Date.now();
    
    const checkAndStopLoading = () => {
      const isCustomLoadingComplete = loadingDetector ? loadingDetector() : true;
      const isMinTimeElapsed = Date.now() - startTime >= minLoadingTime;
      
      if (isCustomLoadingComplete && isMinTimeElapsed) {
        stopLoading();
      } else {
        // 如果条件未满足，稍后再检查
        setTimeout(checkAndStopLoading, 100);
      }
    };

    // 检查DOM是否加载完成
    if (document.readyState === 'complete') {
      checkAndStopLoading();
    } else {
      const handleLoad = () => checkAndStopLoading();
      window.addEventListener('load', handleLoad);
      return () => window.removeEventListener('load', handleLoad);
    }
  }, [minLoadingTime, autoDetect, loadingDetector, stopLoading]);

  return {
    isLoading,
    startLoading,
    stopLoading,
    /**
     * 开始加载并在指定时间后停止
     */
    showLoadingFor: (duration: number) => {
      startLoading();
      setTimeout(() => stopLoading(), duration);
    },
    /**
     * 异步操作期间显示加载
     */
    withLoading: async <T>(asyncOperation: () => Promise<T>): Promise<T> => {
      startLoading();
      try {
        const result = await asyncOperation();
        return result;
      } finally {
        setTimeout(() => stopLoading(), 300); // 稍微延迟以避免闪烁
      }
    }
  };
}; 