'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/app/context/LoadingContext';

const LoadingManager: React.FC = () => {
  const pathname = usePathname();
  const { startLoading, stopLoading } = useLoading();
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    // 主页永远不启动加载动画
    if (pathname === '/') {
      setIsInitialLoad(false);
      return;
    }

    // 其他页面才启动加载动画
    startLoading();

    // 检查页面是否完全加载
    const checkPageLoaded = () => {
      // 检查文档是否加载完成
      if (document.readyState === 'complete') {
        // 减少等待时间，让加载动画更快响应
        const timer = setTimeout(() => {
          stopLoading();
          setIsInitialLoad(false);
        }, 200); // 从500ms减少到200ms

        return () => clearTimeout(timer);
      }
    };

    // 立即检查当前状态
    checkPageLoaded();

    // 监听页面加载完成事件
    const handleLoad = () => {
      const timer = setTimeout(() => {
        stopLoading();
        setIsInitialLoad(false);
      }, 200); // 从500ms减少到200ms
      
      return () => clearTimeout(timer);
    };

    // 监听DOM内容加载完成
    const handleDOMContentLoaded = () => {
      // DOM加载完成后，快速响应
      const timer = setTimeout(() => {
        stopLoading();
        setIsInitialLoad(false);
      }, 100); // 从300ms减少到100ms
      
      return () => clearTimeout(timer);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', handleDOMContentLoaded);
      window.addEventListener('load', handleLoad);
    } else {
      // 如果文档已经加载完成，直接处理
      handleLoad();
    }

    return () => {
      document.removeEventListener('DOMContentLoaded', handleDOMContentLoaded);
      window.removeEventListener('load', handleLoad);
    };
  }, [pathname, startLoading, stopLoading, isInitialLoad]);

  // 监听图片和其他资源加载 - 只对非主页生效
  useEffect(() => {
    // 主页不需要监听资源加载
    if (pathname === '/') {
      return;
    }

    const images = document.querySelectorAll('img');
    const videos = document.querySelectorAll('video');
    
    let loadedCount = 0;
    const totalResources = images.length + videos.length;

    if (totalResources === 0) {
      // 如果没有媒体资源，快速完成加载
      setTimeout(() => {
        stopLoading();
      }, 100);
      return;
    }

    const handleResourceLoad = () => {
      loadedCount++;
      if (loadedCount === totalResources) {
        setTimeout(() => {
          stopLoading();
        }, 100); // 从200ms减少到100ms
      }
    };

    const handleResourceError = () => {
      loadedCount++;
      if (loadedCount === totalResources) {
        setTimeout(() => {
          stopLoading();
        }, 100); // 从200ms减少到100ms
      }
    };

    // 为所有图片添加加载监听器
    images.forEach((img) => {
      if (img.complete) {
        handleResourceLoad();
      } else {
        img.addEventListener('load', handleResourceLoad);
        img.addEventListener('error', handleResourceError);
      }
    });

    // 为所有视频添加加载监听器
    videos.forEach((video) => {
      if (video.readyState >= 3) { // HAVE_FUTURE_DATA
        handleResourceLoad();
      } else {
        video.addEventListener('canplaythrough', handleResourceLoad);
        video.addEventListener('error', handleResourceError);
      }
    });

    return () => {
      images.forEach((img) => {
        img.removeEventListener('load', handleResourceLoad);
        img.removeEventListener('error', handleResourceError);
      });
      videos.forEach((video) => {
        video.removeEventListener('canplaythrough', handleResourceLoad);
        video.removeEventListener('error', handleResourceError);
      });
    };
  }, [pathname, stopLoading]);

  return null; // 这个组件不渲染任何内容
};

export default LoadingManager; 