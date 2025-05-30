'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';

interface LoadingContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  startLoading: () => void;
  stopLoading: () => void;
  navigateWithLoading: (path: string) => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};

// 导出一个便捷的导航Hook
export const useNavigateWithLoading = () => {
  const { navigateWithLoading } = useLoading();
  return navigateWithLoading;
};

interface LoadingProviderProps {
  children: ReactNode;
}

export const LoadingProvider: React.FC<LoadingProviderProps> = ({ children }) => {
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  
  // 根据路径初始化加载状态：主页不加载，其他页面加载
  const [isLoading, setIsLoading] = useState(() => {
    // 在服务端渲染时，无法获取真实路径，默认不加载
    if (typeof window === 'undefined') return false;
    // 客户端：主页不加载，其他页面加载
    return pathname !== '/';
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 监听路由变化，立即响应
  useEffect(() => {
    if (!isMounted) return;
    
    // 主页永远不显示加载动画
    if (pathname === '/') {
      setIsLoading(false);
      return;
    }
    
    // 其他页面显示加载动画
    setIsLoading(true);
    
    // 其他页面显示完整的加载动画
    const animationDuration = 3000;
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, animationDuration);

    return () => clearTimeout(timer);
  }, [pathname, isMounted]);

  // 添加路由拦截，提前启动加载动画
  useEffect(() => {
    if (!isMounted) return;

    // 拦截所有链接点击事件
    const handleLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a[href]') as HTMLAnchorElement;
      
      if (link && link.href) {
        // 排除外部链接和锚点链接
        const url = new URL(link.href);
        const targetPath = url.pathname;
        const isExternal = url.origin !== window.location.origin;
        const isSamePage = targetPath === pathname;
        
        // 只对内部链接且目标页面不是主页和当前页面的情况显示加载动画
        if (!isExternal && targetPath !== '/' && !isSamePage) {
          console.log('🚀 Starting loading animation for:', targetPath);
          setIsLoading(true);
        }
      }
    };

    // 拦截按钮和其他元素的点击，检查是否会触发路由跳转
    const handleGenericClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // 检查是否点击了可能触发路由跳转的元素
      if (target.dataset.navigate || target.getAttribute('data-navigate')) {
        const targetPath = target.dataset.navigate || target.getAttribute('data-navigate');
        if (targetPath && targetPath !== '/' && targetPath !== pathname) {
          console.log('🚀 Starting loading animation for navigation:', targetPath);
          setIsLoading(true);
        }
      }
    };

    // 监听整个文档的点击事件（使用捕获阶段确保在其他事件处理器之前执行）
    document.addEventListener('click', handleLinkClick, true);
    document.addEventListener('click', handleGenericClick, true);
    
    return () => {
      document.removeEventListener('click', handleLinkClick, true);
      document.removeEventListener('click', handleGenericClick, true);
    };
  }, [pathname, isMounted]);

  // 监听浏览器前进后退按钮
  useEffect(() => {
    if (!isMounted) return;

    const handlePopState = () => {
      // 浏览器导航时，根据即将到达的页面决定是否显示加载动画
      const currentPath = window.location.pathname;
      if (currentPath !== '/') {
        console.log('🚀 Starting loading animation for browser navigation:', currentPath);
        setIsLoading(true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isMounted]);

  const startLoading = () => {
    // 主页永远不允许手动开启加载动画
    if (pathname !== '/') {
      setIsLoading(true);
    }
  };
  
  const stopLoading = () => {
    // 主页立即停止，其他页面延迟停止确保完整播放
    if (pathname === '/') {
      setIsLoading(false);
    } else {
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const navigateWithLoading = (path: string) => {
    // 如果目标不是主页，启动加载动画
    if (path !== '/') {
      console.log('🚀 Starting loading animation for programmatic navigation:', path);
      setIsLoading(true);
    }
    
    // 执行导航
    router.push(path);
  };

  const value: LoadingContextType = {
    isLoading,
    setIsLoading,
    startLoading,
    stopLoading,
    navigateWithLoading,
  };

  return (
    <LoadingContext.Provider value={value}>
      {children}
    </LoadingContext.Provider>
  );
}; 