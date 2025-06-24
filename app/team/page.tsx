"use client";

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import TeamSection from '../components/TeamSection';
import HorizontalScrollSlider from '../components/HorizontalScrollSlider';
import AnimatedText from '../components/AnimatedText';

const TeamPage: React.FC = () => {
  const router = useRouter();
  const mountedRef = useRef(false);

  // 处理刷新重定向
  useEffect(() => {
    // 仅在浏览器环境中执行
    if (typeof window !== 'undefined') {
      // 检查是否是通过站内导航到达此页面
      const referrer = document.referrer;
      const currentOrigin = window.location.origin;
      const isFromSameOrigin = referrer.startsWith(currentOrigin);
      
      // 检查sessionStorage中是否有导航标记
      const hasNavigationFlag = sessionStorage.getItem('team-navigation');
      
      // 如果没有导航标记且不是来自站内导航，则认为是刷新
      if (!hasNavigationFlag && !isFromSameOrigin) {
        // 刷新操作，重定向到主页
        router.replace('/');
      } else {
        // 清除导航标记（如果存在）
        sessionStorage.removeItem('team-navigation');
      }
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
        setTimeout(triggerPageReady, 100);
      }
    }

    // 清理函数
    return () => {
      // 标记组件已卸载
      mountedRef.current = false;
      
      // 清理GSAP和ScrollTrigger
      if (typeof window !== 'undefined') {
        // 尝试导入GSAP并清理
        try {
          const gsapImport = require('gsap');
          const ScrollTriggerImport = require('gsap/ScrollTrigger').ScrollTrigger;
          
          if (ScrollTriggerImport) {
            ScrollTriggerImport.getAll().forEach((st: any) => st.kill());
            ScrollTriggerImport.refresh();
          }
        } catch (error) {
          console.log("GSAP清理失败", error);
        }
      }
    };
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      {/* 第一部分：AnimatedText */}
      <div 
        style={{ 
          height: '100vh', 
          position: 'relative',
          zIndex: 1
        }}
      >
        <AnimatedText 
          paragraphs={[
            "Hinaw + Partners是一个充满活力的创意空间，我们的团队由思考敏捷、构建专注的设计师组成。这不仅仅是一个工具平台，更是将大胆创意转化为生动界面的地方，通过色彩、节奏和创意控制来实现。",
            "我们相信，优秀的设计始于clarity明晰，终于expression表达。这就是为什么Hinaw + Partners致力于简化您的工作流程，同时扩展您的创意触及范围。从最初的概念到最终交付，这是一个让您的想法成形、调色板焕发生机、界面开始展现的空间。"
          ]}
          backgroundColor="#141414"
          height="100vh"
        />
      </div>
      
      {/* 不再需要空白区域，由AnimatedText组件内部滚动控制 */}
      
      {/* 第二部分：TeamSection */}
      <div 
        className="team-page-container"
        style={{
          minHeight: '100vh',
          background: '#fff',
          position: 'relative',
          padding: '4rem 2rem',
          zIndex: 1
        }}
      >
        <TeamSection />
      </div>
      
      {/* 第三部分：HorizontalScrollSlider */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <HorizontalScrollSlider />
      </div>
    </div>
  );
};

export default TeamPage; 