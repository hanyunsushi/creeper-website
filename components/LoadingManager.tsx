'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/app/context/LoadingContext';

const LoadingManager: React.FC = () => {
  const pathname = usePathname();
  const { stopLoading } = useLoading();
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const hasRunRef = useRef(false);
  const resourcesLoadedRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 确保在组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // 只在初始加载时执行一次
  useEffect(() => {
    // 避免重复执行
    if (hasRunRef.current || pathname === '/') {
      return;
    }
    
    hasRunRef.current = true;
    
    // 检查页面是否完全加载
    const checkPageLoaded = () => {
      // 检查文档是否加载完成
      if (document.readyState === 'complete') {
        console.log('📄 Document complete - stopping loader');
        stopLoading();
        setIsInitialLoad(false);
        return true;
      }
      return false;
    };

    // 如果页面已加载完成，立即停止加载动画
    if (checkPageLoaded()) {
      return;
    }

    // 监听页面加载完成事件
    const handleLoad = () => {
      console.log('🌐 Window load event - stopping loader');
      stopLoading();
      setIsInitialLoad(false);
    };

    // 监听DOM内容加载完成
    const handleDOMContentLoaded = () => {
      console.log('🔄 DOM content loaded - stopping loader');
      stopLoading();
      setIsInitialLoad(false);
    };

    window.addEventListener('load', handleLoad, { once: true });
    document.addEventListener('DOMContentLoaded', handleDOMContentLoaded, { once: true });

    // 设置安全超时，确保加载动画最终会停止
    timeoutRef.current = setTimeout(() => {
      console.log('⏱️ Safety timeout - stopping loader');
      stopLoading();
      setIsInitialLoad(false);
    }, 3000); // 3秒安全超时

    return () => {
      window.removeEventListener('load', handleLoad);
      document.removeEventListener('DOMContentLoaded', handleDOMContentLoaded);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [pathname, stopLoading]);

  // 监听图片和其他资源加载 - 只对非主页生效且只在初始加载时执行一次
  useEffect(() => {
    // 避免重复执行或在主页执行
    if (!isInitialLoad || pathname === '/' || hasRunRef.current === false) {
      return;
    }
    
    // 如果已经处理过资源加载，不再重复处理
    if (resourcesLoadedRef.current) {
      return;
    }
    
    resourcesLoadedRef.current = true;
    
    const images = document.querySelectorAll('img');
    const videos = document.querySelectorAll('video');
    
    let loadedCount = 0;
    const totalResources = images.length + videos.length;

    if (totalResources === 0) {
      // 如果没有媒体资源，快速完成加载
      console.log('📦 No resources to load - stopping loader');
      stopLoading();
      return;
    }

    const handleResourceLoad = () => {
      loadedCount++;
      if (loadedCount === totalResources) {
        console.log(`📦 All ${totalResources} resources loaded - stopping loader`);
        stopLoading();
      }
    };

    const handleResourceError = () => {
      loadedCount++;
      if (loadedCount === totalResources) {
        console.log(`📦 All ${totalResources} resources attempted (with errors) - stopping loader`);
        stopLoading();
      }
    };

    // 为所有图片添加加载监听器
    images.forEach((img) => {
      if (img.complete) {
        handleResourceLoad();
      } else {
        img.addEventListener('load', handleResourceLoad, { once: true });
        img.addEventListener('error', handleResourceError, { once: true });
      }
    });

    // 为所有视频添加加载监听器
    videos.forEach((video) => {
      if (video.readyState >= 3) { // HAVE_FUTURE_DATA
        handleResourceLoad();
      } else {
        video.addEventListener('canplaythrough', handleResourceLoad, { once: true });
        video.addEventListener('error', handleResourceError, { once: true });
      }
    });

    // 设置一个最大等待时间，避免无限等待资源加载
    const timeoutId = setTimeout(() => {
      console.log('⏱️ Resource loading timeout - stopping loader');
      stopLoading();
    }, 5000); // 5秒超时

    return () => {
      clearTimeout(timeoutId);
      images.forEach((img) => {
        img.removeEventListener('load', handleResourceLoad);
        img.removeEventListener('error', handleResourceError);
      });
      videos.forEach((video) => {
        video.removeEventListener('canplaythrough', handleResourceLoad);
        video.removeEventListener('error', handleResourceError);
      });
    };
  }, [pathname, stopLoading, isInitialLoad]);

  return null; // 这个组件不渲染任何内容
};

export default LoadingManager; 