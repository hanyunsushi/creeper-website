"use client"

import { useEffect } from "react"

export default function ScrollManager() {
  // 添加滚动逻辑，使组件在滚动时能够独占视窗
  useEffect(() => {
    // 获取所有section组件
    const sections = document.querySelectorAll('section');
    if (sections.length < 3) return;
    
    // 获取poker组件（最后一个section）
    const pokerSection = sections[sections.length - 1];
    
    // 当前视图索引
    let currentIndex = 0;
    // 是否正在滚动中
    let isScrolling = false;
    // 是否已经滚动到了poker组件
    let isAtPoker = false;
    // 是否poker组件完全居中在视窗中
    let isPokerCentered = false;
    // 是否已经滚动过了poker组件
    let isPastPoker = false;
    // 是否在poker组件附近（滚动过poker但仍在触发范围内）
    let isNearPoker = false;
    // 滚动冷却时间(毫秒) - 增加到1000ms以确保平滑滚动完成
    const scrollCooldown = 1000;
    // 滚动灵敏度 - 较大的值需要更大的滚动距离才会触发
    const scrollSensitivity = 50;
    // 累积的滚动距离
    let scrollAccumulator = 0;
    // poker附近的范围（以像素为单位）
    const nearPokerThreshold = 500;
    
    // 是否已经到达页面底部
    let isAtPageBottom = false;
    // 是否是小窗口
    let isSmallWindow = false;
    
    // 上次滚动时间戳
    let lastScrollTime = 0;
    // 最小滚动间隔(ms)
    const minScrollInterval = 50;
    
    // 是否正在进行平滑滚动动画（由系统执行）
    let isSmoothScrolling = false;
    
    // 检查当前滚动位置，更新状态
    const checkScrollPosition = () => {
      // 获取poker组件的位置
      const pokerRect = pokerSection.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // 判断当前是否在poker组件
      isAtPoker = pokerRect.top <= windowHeight && pokerRect.bottom >= 0;
      
      // 判断poker组件是否居中在视窗中（中心点在视窗中心的30%范围内）
      const pokerCenter = pokerRect.top + pokerRect.height / 2;
      const windowCenter = windowHeight / 2;
      const centerThreshold = windowHeight * 0.3; // 视窗高度的30%
      
      isPokerCentered = Math.abs(pokerCenter - windowCenter) < centerThreshold;
      
      // 判断当前是否已经滚动过了poker组件
      isPastPoker = pokerRect.bottom <= 0;
      
      // 检查是否是小窗口 (比如宽度小于768px或特定高度比)
      isSmallWindow = window.innerWidth < 768 || (window.innerHeight / window.innerWidth < 0.75);
      
      // 检查是否已到达页面底部
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const windowHeightWithBuffer = window.innerHeight + 50; // 添加50px缓冲
      
      isAtPageBottom = scrollTop + windowHeightWithBuffer >= documentHeight;
      
      // 修改isNearPoker逻辑，如果在小窗口且已经滚到底部，则不算在poker附近
      if (isSmallWindow && isAtPageBottom) {
        isNearPoker = false; // 让小窗口在底部时不再触发反弹
      } else {
        // 判断是否在poker组件附近（滚动过poker但仍在触发范围内）
        isNearPoker = isPastPoker && Math.abs(pokerRect.bottom) < nearPokerThreshold;
      }
      
      // 更新当前索引
      if (isPastPoker) {
        // 如果已经滚动过了poker组件，设置索引为sections.length（超出范围的值）
        currentIndex = sections.length;
      } else {
        // 否则，查找当前在视口中的section
        for (let i = 0; i < sections.length; i++) {
          const rect = sections[i].getBoundingClientRect();
          // 如果section在视口中央附近，则认为当前在这个section
          if (rect.top <= windowHeight / 2 && rect.bottom >= windowHeight / 2) {
            currentIndex = i;
            break;
          }
        }
      }
    };
    
    // 检测是否允许新的滚动事件
    const canProcessScrollEvent = () => {
      const now = Date.now();
      // 如果正在滚动中或者间隔时间太短，不处理新的滚动
      if (isScrolling || isSmoothScrolling || now - lastScrollTime < minScrollInterval) {
        return false;
      }
      lastScrollTime = now;
      return true;
    };
    
    // 防抖函数
    const debounce = (func: Function, delay: number) => {
      let timeout: ReturnType<typeof setTimeout> | null = null;
      return function(...args: any[]) {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => {
          func(...args);
        }, delay);
      };
    };

    // 滚动到指定组件
    const scrollToSection = (index: number) => {
      if (index < 0 || index >= sections.length || isScrolling || isSmoothScrolling) return;
      
      // 设置滚动状态
      isScrolling = true;
      isSmoothScrolling = true;
      currentIndex = index;
      scrollAccumulator = 0; // 重置累积滚动
      
      // 使用平滑滚动效果
      sections[index].scrollIntoView({ behavior: 'smooth' });
      
      // 滚动完成后重置标志
      setTimeout(() => {
        isScrolling = false;
        // 给浏览器额外的时间完成平滑滚动动画
        setTimeout(() => {
          isSmoothScrolling = false;
          checkScrollPosition(); // 更新状态
        }, 200);
      }, scrollCooldown);
    };
    
    // 滚动到poker组件居中位置
    const scrollToPokerCenter = () => {
      if (isScrolling || isSmoothScrolling) return;
      
      // 如果在小窗口模式且已经接近底部，不执行回弹
      if (isSmallWindow && isAtPageBottom) return;
      
      isScrolling = true;
      isSmoothScrolling = true;
      
      // 计算需要滚动的距离，使poker组件居中
      const pokerRect = pokerSection.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const pokerHeight = pokerRect.height;
      const scrollY = window.scrollY;
      
      // 计算poker组件顶部应该在的位置，使其居中
      const targetScrollY = scrollY + pokerRect.top - (windowHeight - pokerHeight) / 2;
      
      // 平滑滚动到目标位置
      window.scrollTo({
        top: targetScrollY,
        behavior: 'smooth'
      });
      
      // 滚动完成后重置标志
      setTimeout(() => {
        isScrolling = false;
        // 给浏览器额外的时间完成平滑滚动动画
        setTimeout(() => {
          isSmoothScrolling = false;
          checkScrollPosition(); // 更新状态
        }, 200);
      }, scrollCooldown);
    };
    
    // 处理滚轮事件
    const handleWheel = (event: WheelEvent) => {
      // 如果不能处理滚动事件，直接返回
      if (!canProcessScrollEvent()) {
        event.preventDefault();
        return;
      }
      
      // 更新滚动位置状态
      checkScrollPosition();
      
      // 如果在小窗口且已到达页面底部，则不干预向下滚动
      if (isSmallWindow && isAtPageBottom && event.deltaY > 0) {
        return; // 允许自然滚动，不反弹
      }
      
      // 如果在poker组件附近，并且是向上滚动，滚动到poker居中位置
      if (isNearPoker && event.deltaY < 0) {
        // 在小窗口模式下不执行此反弹
        if (isSmallWindow) return;
        
        event.preventDefault();
        scrollToPokerCenter();
        return;
      }
      
      // 如果已经滚动过了poker组件，且不在附近，不干预滚动行为
      if (isPastPoker && !isNearPoker) {
        return; // 允许自然滚动
      }
      
      // 如果当前在poker组件，并且是向下滚动，不干预滚动行为
      if (isAtPoker && event.deltaY > 0) {
        return; // 允许自然滚动到poker组件后面
      }
      
      // 如果当前在poker组件，并且是向上滚动，只有在poker组件居中时才捕捉到前一个组件
      if (isAtPoker && event.deltaY < 0) {
        if (isPokerCentered) {
          event.preventDefault();
          scrollToSection(currentIndex - 1);
        }
        return;
      }
      
      // 对于前面的组件（非poker组件），阻止默认滚动行为，实现平滑滚动
      event.preventDefault();
      
      // 累积滚动距离
      scrollAccumulator += event.deltaY;
      
      // 只有当累积滚动超过阈值时才触发滚动
      if (Math.abs(scrollAccumulator) > scrollSensitivity) {
        // 根据滚动方向确定下一个索引
        const nextIndex = scrollAccumulator > 0 ? 
          Math.min(currentIndex + 1, sections.length - 1) : 
          Math.max(currentIndex - 1, 0);
        
        if (nextIndex !== currentIndex) {
          scrollToSection(nextIndex);
        } else {
          // 如果没有更多的部分可滚动，重置累积器
          scrollAccumulator = 0;
        }
      }
    };
    
    // 处理键盘事件
    const handleKeyDown = (event: KeyboardEvent) => {
      // 如果不能处理滚动事件，直接返回
      if (!canProcessScrollEvent()) {
        return;
      }
      
      // 更新滚动位置状态
      checkScrollPosition();
      
      // 如果在小窗口且已到达页面底部，则不干预向下箭头
      if (isSmallWindow && isAtPageBottom && event.key === 'ArrowDown') {
        return; // 允许自然滚动，不反弹
      }
      
      // 如果在poker组件附近，并且是向上箭头，滚动到poker居中位置
      if (isNearPoker && event.key === 'ArrowUp') {
        // 在小窗口模式下不执行此反弹
        if (isSmallWindow) return;
        
        event.preventDefault();
        scrollToPokerCenter();
        return;
      }
      
      // 如果已经滚动过了poker组件，且不在附近，不干预滚动行为
      if (isPastPoker && !isNearPoker) {
        return; // 允许自然滚动
      }
      
      // 如果当前在poker组件，并且是向下箭头，不干预滚动行为
      if (isAtPoker && event.key === 'ArrowDown') {
        return; // 允许自然滚动到poker组件后面
      }
      
      // 如果当前在poker组件，并且是向上箭头，只有在poker组件居中时才捕捉到前一个组件
      if (isAtPoker && event.key === 'ArrowUp') {
        if (isPokerCentered) {
          event.preventDefault();
          scrollToSection(currentIndex - 1);
        }
        return;
      }
      
      // 对于前面的组件（非poker组件），处理键盘导航
      
      // 上下箭头键导航
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const nextIndex = Math.min(currentIndex + 1, sections.length - 1);
        if (nextIndex !== currentIndex) {
          scrollToSection(nextIndex);
        }
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const nextIndex = Math.max(currentIndex - 1, 0);
        if (nextIndex !== currentIndex) {
          scrollToSection(nextIndex);
        }
      }
    };
    
    // 添加触摸事件支持
    let touchStartY = 0;
    
    const handleTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0].clientY;
    };
    
    const handleTouchMove = (event: TouchEvent) => {
      // 如果不能处理滚动事件，直接返回
      if (!canProcessScrollEvent()) {
        event.preventDefault();
        return;
      }
      
      // 更新滚动位置状态
      checkScrollPosition();
      
      const touchY = event.touches[0].clientY;
      const diff = touchStartY - touchY;
      
      // 如果在小窗口且已到达页面底部，则不干预向下滑动
      if (isSmallWindow && isAtPageBottom && diff > 0) {
        return; // 允许自然滑动，不反弹
      }
      
      // 如果在poker组件附近，并且是向上滑动，滚动到poker居中位置
      if (isNearPoker && diff < 0) {
        // 在小窗口模式下不执行此反弹
        if (isSmallWindow) return;
        
        event.preventDefault();
        if (Math.abs(diff) > 50) {
          scrollToPokerCenter();
          touchStartY = touchY;
        }
        return;
      }
      
      // 如果已经滚动过了poker组件，且不在附近，不干预滚动行为
      if (isPastPoker && !isNearPoker) {
        return; // 允许自然滚动
      }
      
      // 如果当前在poker组件，并且是向下滑动，不干预滚动行为
      if (isAtPoker && diff > 0) {
        return; // 允许自然滚动到poker组件后面
      }
      
      // 如果当前在poker组件，并且是向上滑动，只有在poker组件居中时才捕捉到前一个组件
      if (isAtPoker && diff < 0) {
        if (isPokerCentered) {
          event.preventDefault();
          if (Math.abs(diff) > 50) {
            scrollToSection(currentIndex - 1);
            touchStartY = touchY;
          }
        }
        return;
      }
      
      // 对于前面的组件（非poker组件），阻止默认滚动行为，实现平滑滚动
      event.preventDefault();
      
      // 只有当触摸移动距离超过阈值时才触发滚动
      if (Math.abs(diff) > 50) {
        const nextIndex = diff > 0 ? 
          Math.min(currentIndex + 1, sections.length - 1) : 
          Math.max(currentIndex - 1, 0);
        
        if (nextIndex !== currentIndex) {
          scrollToSection(nextIndex);
        }
        
        // 重置触摸起始位置
        touchStartY = touchY;
      }
    };
    
    // 监听滚动事件，用于更新状态 - 应用防抖
    const debouncedHandleScroll = debounce(() => {
      // 只有在非滚动状态时才更新状态
      if (!isScrolling) {
        checkScrollPosition();
      }
    }, 100);
    
    // 检测平滑滚动是否开始
    const detectSmoothScrolling = () => {
      let lastScrollTop = window.scrollY;
      let scrollCount = 0;
      let consecutiveScrolls = 0;
      
      return function() {
        const currentScrollTop = window.scrollY;
        
        // 如果滚动位置变化，增加计数器
        if (currentScrollTop !== lastScrollTop) {
          scrollCount++;
          consecutiveScrolls++;
          
          // 如果短时间内连续滚动超过3次，认为是平滑滚动中
          if (consecutiveScrolls > 3) {
            isSmoothScrolling = true;
            // 在滚动似乎停止后重置状态
            clearTimeout(window.scrollEndTimeout);
            window.scrollEndTimeout = setTimeout(() => {
              isSmoothScrolling = false;
              consecutiveScrolls = 0;
            }, 100);
          }
        } else {
          // 重置连续滚动计数
          consecutiveScrolls = 0;
        }
        
        lastScrollTop = currentScrollTop;
      };
    };
    
    const handleScroll = detectSmoothScrolling();
    
    // 添加事件监听器，减少wheel事件的捕获频率
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('scroll', handleScroll);
    
    // 初始检查
    checkScrollPosition();
    
    // 初始滚动到顶部
    window.scrollTo(0, 0);
    
    // 清理函数
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(window.scrollEndTimeout);
    };
  }, []);
  
  // 这个组件不渲染任何内容，只处理滚动逻辑
  return null;
} 