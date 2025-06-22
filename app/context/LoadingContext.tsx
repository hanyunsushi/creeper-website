'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

interface LoadingContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  startLoading: () => void;
  stopLoading: () => void;
  navigateWithLoading: (path: string) => void;
  preloadAndNavigate: (path: string, callback?: () => void) => void;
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
  const isLoadingRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const initialLoadDoneRef = useRef(false);
  const loadingOperationCountRef = useRef(0);
  
  // 根据路径初始化加载状态：主页不加载，其他页面加载
  const [isLoading, setIsLoading] = useState(() => {
    // 在服务端渲染时，无法获取真实路径，默认不加载
    if (typeof window === 'undefined') return false;
    // 客户端：主页不加载，其他页面加载
    return pathname !== '/' && !initialLoadDoneRef.current;
  });

  // 设置加载状态的安全方法，避免重复触发
  const setLoadingSafely = (state: boolean) => {
    // 避免重复设置相同状态
    if (isLoadingRef.current === state) {
      console.log(`🔄 Loading state already ${state ? 'active' : 'inactive'}, skipping`);
      return;
    }
    
    console.log(`🔄 Setting loading state: ${state}`);
    
    // 更新引用状态
    isLoadingRef.current = state;
    
    // 如果开始加载，增加计数；如果停止加载，减少计数
    if (state) {
      loadingOperationCountRef.current++;
      console.log(`📈 Loading operation count: ${loadingOperationCountRef.current}`);
    } else {
      // 确保计数不会小于0
      if (loadingOperationCountRef.current > 0) {
        loadingOperationCountRef.current--;
      }
      console.log(`📉 Loading operation count: ${loadingOperationCountRef.current}`);
    }
    
    // 只有当计数为0时才真正停止加载，或者当计数从0变为正数时才开始加载
    if ((state && loadingOperationCountRef.current === 1) || (!state && loadingOperationCountRef.current === 0)) {
      setIsLoading(state);
    }
    
    // 如果有正在进行的定时器，清除它
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    
    // 如果是停止加载，设置一个安全超时，确保最终会停止
    if (!state) {
      timerRef.current = setTimeout(() => {
        // 如果5秒后仍在加载，强制停止
        if (isLoadingRef.current) {
          console.log('⚠️ Force stopping loader after timeout');
          isLoadingRef.current = false;
          loadingOperationCountRef.current = 0;
          setIsLoading(false);
        }
      }, 5000);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    
    // 初始加载完成后，标记为已完成初始加载
    if (typeof window !== 'undefined') {
      const markInitialLoadDone = () => {
        initialLoadDoneRef.current = true;
        // 如果不是主页，则初始加载时显示一次加载动画
        if (pathname !== '/') {
          setLoadingSafely(true);
          timerRef.current = setTimeout(() => {
            setLoadingSafely(false);
          }, 1000);
        }
      };
      
      if (document.readyState === 'complete') {
        markInitialLoadDone();
      } else {
        window.addEventListener('load', markInitialLoadDone, { once: true });
        return () => {
          window.removeEventListener('load', markInitialLoadDone);
        };
      }
    }
    
    // 组件卸载时清理定时器
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  // 移除自动触发加载动画的路由监听逻辑
  // 只保留手动触发的加载动画

  const startLoading = () => {
    // 主页永远不允许手动开启加载动画
    if (pathname !== '/') {
      setLoadingSafely(true);
    }
  };
  
  const stopLoading = () => {
    // 停止加载动画
    setLoadingSafely(false);
  };

  const navigateWithLoading = (path: string) => {
    // 如果目标不是主页，启动加载动画
    if (path !== '/') {
      console.log('🚀 Starting loading animation for programmatic navigation:', path);
      setLoadingSafely(true);
      
      // 延迟一下再导航，确保加载动画有时间显示
      setTimeout(() => {
        // 执行导航
        router.push(path);
        
        // 设置一个合理的最小显示时间，确保加载动画不会太快消失
        // 同时设置一个最大显示时间，避免加载动画显示太久
        const minLoadingTime = 800; // 最小显示800毫秒
        const maxLoadingTime = 2000; // 最大显示2秒
        
        // 使用setTimeout确保加载动画至少显示minLoadingTime
        setTimeout(() => {
          // 检查页面是否已经加载完成
          if (document.readyState === 'complete') {
            // 如果页面已加载完成，停止加载动画
            setLoadingSafely(false);
          } else {
            // 如果页面还没加载完成，监听load事件或设置最大超时
            const loadHandler = () => {
              setLoadingSafely(false);
              window.removeEventListener('load', loadHandler);
            };
            
            // 监听页面加载完成事件
            window.addEventListener('load', loadHandler);
            
            // 设置最大显示时间，确保不会无限期显示
            setTimeout(() => {
              setLoadingSafely(false);
              window.removeEventListener('load', loadHandler);
            }, maxLoadingTime - minLoadingTime);
          }
        }, minLoadingTime);
      }, 100);
    } else {
      // 如果是主页，直接导航，不显示加载动画
      console.log('🏠 Navigating to home page without loading animation');
      
      // 设置一个标记到sessionStorage，表示这是从其他页面导航到主页的
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('navigatedToHome', 'true');
        
        // 这个标记会在一段时间后自动清除
        setTimeout(() => {
          sessionStorage.removeItem('navigatedToHome');
        }, 5000);
      }
      
      // 直接导航到主页
      router.push(path);
    }
  };

  // 新增方法：预加载页面然后导航
  const preloadAndNavigate = (path: string, callback?: () => void) => {
    console.log('🔄 预加载页面:', path);
    
    // 检查路径是否包含noAnimation参数
    const hasNoAnimationParam = path.includes('noAnimation=true');
    
    // 如果是主页，并且有noAnimation参数，设置标记
    if ((path === '/' || path.startsWith('/?')) && hasNoAnimationParam) {
      if (typeof window !== 'undefined') {
        // 设置一个更强的标记，确保在任何情况下都不会播放主页动画
        sessionStorage.setItem('navigatedToHome', 'true');
        sessionStorage.setItem('forceSkipAnimation', 'true');
        
        // 这个标记会在一段时间后自动清除
        setTimeout(() => {
          sessionStorage.removeItem('navigatedToHome');
          // forceSkipAnimation 保留更长时间，确保动画不会意外播放
          setTimeout(() => {
            sessionStorage.removeItem('forceSkipAnimation');
          }, 3000);
        }, 5000);
      }
      
      // 如果是导航到主页，直接导航不需要加载动画
      setTimeout(() => {
        router.replace(path);
        
        // 执行回调，通知菜单可以收缩
        if (callback) {
          setTimeout(callback, 300);
        }
      }, 100);
    } else {
      // 对于非主页（包括数据库页面），启动加载动画并监听完成事件
      console.log('🚀 Starting loading animation for navigation to:', path);
      
      // 先设置事件监听器，然后再启动加载和导航
      const handlePageReady = () => {
        console.log('📄 Page component ready, stopping loader and executing callback');
        setLoadingSafely(false);
        if (callback) {
          setTimeout(callback, 200);
        }
        // 移除监听器
        window.removeEventListener('page-component-ready', handlePageReady);
      };
      
      // 设置事件监听器
      console.log('🔔 Setting up event listener for page-component-ready');
      window.addEventListener('page-component-ready', handlePageReady);
      
      // 启动加载动画
      setLoadingSafely(true);
      
      // 延迟导航，确保加载动画有时间显示
      setTimeout(() => {
        console.log('🌐 Navigating to:', path);
        router.replace(path);
        
        // 设置一个最大等待时间，防止无限等待
        setTimeout(() => {
          console.log('⏰ Max wait time reached, forcing completion');
          setLoadingSafely(false);
          window.removeEventListener('page-component-ready', handlePageReady);
          if (callback) {
            callback();
          }
        }, 3000);
      }, 100);
    }
  };

  const value: LoadingContextType = {
    isLoading,
    setIsLoading: setLoadingSafely,
    startLoading,
    stopLoading,
    navigateWithLoading,
    preloadAndNavigate,
  };

  return (
    <LoadingContext.Provider value={value}>
      {children}
    </LoadingContext.Provider>
  );
}; 