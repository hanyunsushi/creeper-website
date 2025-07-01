"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import DiagonalSlider from '../components/DiagonalSlider';
import Copy from '../components/Copy';
import BtnLink from '../components/BtnLink';
import WhoWeAre from '../components/WhoWeAre';
import ProcessCards from '../components/ProcessCards';
import StudioFooter from '../components/StudioFooter';

import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from 'lenis';

gsap.registerPlugin(SplitText, ScrollTrigger);

const TeamPage: React.FC = () => {
  const router = useRouter();
  const mountedRef = useRef(false);
  const [isValidAccess, setIsValidAccess] = useState(false);
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const studioRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef<number | null>(null);
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);

  // 处理刷新重定向
  useEffect(() => {
    // 仅在浏览器环境中执行
    if (typeof window !== 'undefined') {
      // 延迟检查，给点时间让sessionStorage设置完成
      const timer = setTimeout(() => {
        const hasNavigationFlag = sessionStorage.getItem('team-navigation');
        
        console.log('Team页面加载，检查导航标记:', hasNavigationFlag);
        
        if (!hasNavigationFlag) {
          console.log('未找到导航标记，可能是刷新操作，重定向到主页');
          router.replace('/');
        } else {
          console.log('找到导航标记，正常显示页面，并移除标记');
          // 正常导航，清除标记
          sessionStorage.removeItem('team-navigation');
          // 标记为有效访问，可以显示页面内容
          setIsValidAccess(true);
        }
        // 检查完成
        setIsCheckingAccess(false);
      }, 50); // 减少到50ms，进一步加快检查速度
      
      return () => clearTimeout(timer);
    }
  }, [router]);

  // 处理组件挂载和卸载
  useEffect(() => {
    // 标记组件已挂载
    mountedRef.current = true;

    // 触发页面组件准备完毕事件
    const triggerPageReady = () => {
      if (typeof window !== 'undefined') {
        console.log('Team页面组件准备完毕，触发事件');
        const pageReadyEvent = new Event('page-component-ready');
        window.dispatchEvent(pageReadyEvent);
      }
    };

    // 使用requestIdleCallback或setTimeout来确保组件已完全渲染
    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(triggerPageReady);
      } else {
        setTimeout(triggerPageReady, 50);
      }
    }

    // 清理函数
    return () => {
      // 标记组件已卸载
      mountedRef.current = false;
      
      // 清理所有ScrollTrigger实例
      scrollTriggersRef.current.forEach(trigger => trigger.kill());
      scrollTriggersRef.current = [];
      
      // 清理RAF循环
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      
      // 清理Lenis
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  // 防抖的RAF函数
  const debouncedRaf = useCallback((time: number) => {
    if (lenisRef.current && mountedRef.current) {
      lenisRef.current.raf(time);
    }
    if (mountedRef.current) {
      rafRef.current = requestAnimationFrame(debouncedRaf);
    }
  }, []);

  // Lenis平滑滚动初始化
  useEffect(() => {
    if (!isValidAccess || !mountedRef.current) return;

    // 先清理之前的实例
    if (lenisRef.current) {
      lenisRef.current.destroy();
      lenisRef.current = null;
    }

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // 检测是否为移动设备
    const isMobile = window.innerWidth <= 768;
    
    const scrollSettings = isMobile
      ? {
          duration: 1,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          direction: 'vertical' as const,
          gestureDirection: 'vertical' as const,
          smooth: true,
          smoothTouch: true,
          touchMultiplier: 1.5,
          infinite: false,
          lerp: 0.08, // 提高性能
          wheelMultiplier: 1,
          orientation: 'vertical' as const,
          smoothWheel: true,
          syncTouch: true,
        }
      : {
          duration: 1.2,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          direction: 'vertical' as const,
          gestureDirection: 'vertical' as const,
          smooth: true,
          smoothTouch: false,
          touchMultiplier: 2,
          infinite: false,
          lerp: 0.12, // 提高性能
          wheelMultiplier: 1,
          orientation: 'vertical' as const,
          smoothWheel: true,
          syncTouch: true,
        };

    // 初始化Lenis
    lenisRef.current = new Lenis(scrollSettings);

    // 启动RAF循环
    rafRef.current = requestAnimationFrame(debouncedRaf);

    // 连接Lenis和ScrollTrigger（使用防抖）
    let scrollTimeout: NodeJS.Timeout;
    lenisRef.current.on('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        if (mountedRef.current) {
          ScrollTrigger.update();
        }
      }, 16); // 约60fps
    });

    // 清理函数
    return () => {
      clearTimeout(scrollTimeout);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, [isValidAccess, debouncedRaf]);

  // Studio页面动画效果
  useGSAP(() => {
    if (!studioRef.current || !mountedRef.current) return;

    const missionLinkWrapper = studioRef.current.querySelector(".mission-link");

    if (missionLinkWrapper) {
      gsap.set(missionLinkWrapper, { y: 30, opacity: 0 });

      const trigger = ScrollTrigger.create({
        trigger: missionLinkWrapper.closest(".mission-intro-copy"),
        start: "top 75%",
        once: true,
        onEnter: () => {
          if (mountedRef.current) {
            gsap.to(missionLinkWrapper, {
              y: 0,
              opacity: 1,
              duration: 1,
              delay: 1.2,
              ease: "power3.out",
            });
          }
        },
      });

      // 保存ScrollTrigger实例以便清理
      scrollTriggersRef.current.push(trigger);
    }

    // 延迟刷新，避免初始化时的性能问题
    setTimeout(() => {
      if (mountedRef.current) {
        ScrollTrigger.refresh();
      }
    }, 100);

    // 清理函数
    return () => {
      scrollTriggersRef.current.forEach(trigger => trigger.kill());
      scrollTriggersRef.current = [];
    };
  }, [isValidAccess]);

  // 如果正在检查访问权限，显示空白页面（避免闪烁）
  if (isCheckingAccess) {
    return (
      <div style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100vh', 
        backgroundColor: '#000',
        zIndex: 9999
      }}>
        {/* 空白页面，快速检查后要么显示内容要么跳转 */}
      </div>
    );
  }

  // 如果不是有效访问，也显示空白（理论上不会到这里，因为会被重定向）
  if (!isValidAccess) {
    return null;
  }

  return (
    <>
      {/* 第一部分：保留原始的DiagonalSlider */}
      <div 
        style={{ 
          height: '100vh', 
          position: 'relative',
          zIndex: 1
        }}
      >
        <DiagonalSlider height="100vh" />
      </div>
      
      {/* Wu-Wei Studio 页面内容 */}
      <div className="studio" ref={studioRef} style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
        color: '#e4e7df'
      }}>


        <section 
          className="studio-header"
          style={{
            width: '100%',
            padding: '5rem 1.5rem 10rem 1.5rem',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            color: '#e4e7df'
          }}
        >
          <div 
            className="studio-header-copy"
            style={{ width: '60%' }}
          >
            <Copy>
              <h2>
                At Wu Wei Studio, we approach every project with quiet focus.
                Through close collaboration and considered process, we build
                digital work that reflects both the needs of our clients and the
                values of our practice.
              </h2>
            </Copy>
          </div>
        </section>

        <WhoWeAre />

        <section 
          className="mission-intro"
          style={{
            position: 'relative',
            width: '100vw',
            height: '100svh',
            padding: '1.5rem',
            backgroundColor: '#e6eef5',
            color: '#000',
            display: 'flex',
            alignItems: 'center',
            gap: '3rem'
          }}
        >
          <div 
            className="mission-intro-col-sm"
            style={{ flex: 2 }}
          ></div>
          <div 
            className="mission-intro-col-lg"
            style={{ flex: 4 }}
          >
            <div 
              className="mission-intro-copy"
              style={{
                width: '75%',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem'
              }}
            >
              <Copy>
                <h3>
                  We are a digital studio dedicated to creating clear and
                  purposeful online experiences. Our work is rooted in
                  structure, guided by systems, and shaped through close
                  collaboration.
                </h3>
                <br />
                <h3>
                  With a focus on design and development, we build scalable
                  solutions that reflect quiet precision and long-term value.
                  Every project is an exercise in restraint, intention, and
                  technical care.
                </h3>
              </Copy>

              <div 
                className="mission-link"
                style={{ marginTop: '4.5rem' }}
              >
                <BtnLink route="/work" label="View Work" />
              </div>
            </div>
          </div>
        </section>

        <ProcessCards />

        <section 
          className="recognition"
          style={{
            position: 'relative',
            width: '100%',
            height: '100svh',
            padding: '1.5rem',
            backgroundColor: '#000',
            color: '#e4e7df',
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center'
          }}
        >
          <div 
            className="recognition-copy"
            style={{
              width: '60%',
              display: 'flex',
              flexDirection: 'column',
              gap: '3rem'
            }}
          >
            <Copy>
              <p 
                className="sm caps"
                style={{ color: '#666666' }}
              >
                (Recognition)
              </p>
              <br />
              <h2>
                At the core of Hinaw + Partners is a spirit of collaboration, youth energy, and a commitment to quality. Our cross-industry approach allows us to innovate and adapt quickly, delivering value through diverse offerings that reflect contemporary tastes and needs.
                Whether you're looking for entertainment, transportation, lifestyle services, or automotive care, Hinaw + Partners is your go-to partner for modern, reliable, and exciting experiences.
              </h2>
            </Copy>
          </div>
        </section>
      </div>
      
      <StudioFooter />
    </>
  );
};

export default TeamPage; 