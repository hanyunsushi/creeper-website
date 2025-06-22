"use client";

import React, { useEffect, useRef } from 'react';
import gsap from "gsap";
import Lenis from 'lenis';
import './LoginPage.css';
import TeamSection from './TeamSection';

const StaticHomePage: React.FC = () => {
  const componentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // 确保页面可以正常滚动
    document.body.style.overflow = 'auto';
    document.body.style.height = 'auto';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.documentElement.style.overflow = 'auto';
    document.documentElement.style.height = 'auto';
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';

    // 初始化 Lenis 平滑滚动
    lenisRef.current = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });

    // 动画循环函数
    function raf(time: number) {
      lenisRef.current?.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    console.log('Lenis initialized for StaticHomePage');

    // 设置静态状态的样式
    const updateStyles = (animate = false) => {
      const isMobile = window.innerWidth <= 900;
      
      gsap.set(".overlay", { display: "none" });
      gsap.set(".image-grid .img:not(.hero-img)", { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" });
      
      // 根据是否需要动画来设置hero-img
      const heroScale = isMobile ? 2.5 : 4;
      const yOffset = isMobile ? -30 : -50; // 移动端调整Y偏移量
      
      if (animate) {
        gsap.to(".hero-img", { 
            y: yOffset, 
            scale: heroScale,
            clipPath: "polygon(20% 10%, 80% 10%, 80% 90%, 20% 90%)",
            transformOrigin: "center center", // 确保缩放从中心开始
            duration: 0.3,
            ease: "power2.out"
        });
      } else {
        gsap.set(".hero-img", { 
            y: yOffset, 
            scale: heroScale,
            clipPath: "polygon(20% 10%, 80% 10%, 80% 90%, 20% 90%)",
            transformOrigin: "center center"
        });
      }
      
      gsap.set(".hero-img img", { scale: 1 });
      gsap.set(".banner-img", { scale: 1, opacity: 1 });
      gsap.set(".banner-img-1", { left: "40%", rotate: -20 });
      gsap.set(".banner-img-2", { left: "60%", rotate: 20 });
      gsap.set("nav", { y: "0%" });
      
      // 确保标题可见
      gsap.set(".title h1", { y: "0%" });
    };

    const context = gsap.context(() => {
      updateStyles(false); // 初始设置不需要动画
    }, componentRef);

    // 防抖函数
    let resizeTimeout: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        updateStyles(true); // resize时使用动画
      }, 100); // 100ms防抖
    };

    window.addEventListener('resize', handleResize);

    return () => {
      context.revert();
      clearTimeout(resizeTimeout); // 清理防抖timeout
      window.removeEventListener('resize', handleResize);
      // 清理 Lenis
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  return (
    <div ref={componentRef} className="login-page-container static-homepage-container" style={{
      minHeight: '100vh',
      width: '100%',
      position: 'relative',
      willChange: 'transform' // 优化Lenis性能
    }}>
      {/* 上半部分：hero区域 - 现在允许滚动 */}
      <div className="hero-section" style={{
        position: 'relative',
        height: '100vh',
        width: '100%',
        overflow: 'visible'
      }}>
        {/* 中间的hero图片 - 从动画的九宫格转换而来 */}
        <div className="image-grid">
          <div className="grid-row">
            <div className="img"><img src="/img1.jpeg" alt="" /></div>
            <div className="img"><img src="/img2.jpeg" alt="" /></div>
            <div className="img"><img src="/img3.jpeg" alt="" /></div>
          </div>
          <div className="grid-row">
            <div className="img"><img src="/img4.jpeg" alt="" /></div>
            <div className="img hero-img"><img src="/img5.jpeg" alt="" /></div>
            <div className="img"><img src="/img6.jpeg" alt="" /></div>
          </div>
          <div className="grid-row">
            <div className="img"><img src="/img7.jpeg" alt="" /></div>
            <div className="img"><img src="/img8.jpeg" alt="" /></div>
            <div className="img"><img src="/img9.jpeg" alt="" /></div>
          </div>
        </div>

        {/* 顶部导航 */}
        <nav>
          <div className="links">
            {/* Index and Work links removed as per request */}
          </div>
          <div className="nav-logo">
            {/* Logo removed as per request */}
          </div>
          <div className="links">
          </div>
        </nav>

        {/* Banner图片 */}
        <div className="banner-img banner-img-1"><img src="/img7.jpeg" alt="" /></div>
        <div className="banner-img banner-img-2"><img src="/img16.jpeg" alt="" /></div>

        {/* 标题 */}
        <div className="title">
          <h1>Hinaw + Partners</h1>
        </div>


      </div>

      {/* 下半部分：可滚动的内容区域，包含测试组件 */}
      <div className="content-section" style={{ 
        position: 'relative',
        background: '#fff',
        minHeight: '100vh',
        padding: '4rem 2rem',
        zIndex: 10,
        width: '100%'
      }}>
        {/* 团队组件 */}
        <TeamSection />

        {/* 底部留白 */}
        <div style={{ height: '5rem' }}></div>
      </div>
    </div>
  );
};

export default StaticHomePage; 