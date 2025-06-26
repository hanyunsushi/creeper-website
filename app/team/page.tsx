"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import TeamSection from '../components/TeamSection';
import HorizontalScrollSlider from '../components/HorizontalScrollSlider';
import AnimatedText from '../components/AnimatedText';
import DiagonalSlider from '../components/DiagonalSlider';

const TeamPage: React.FC = () => {
  const router = useRouter();
  const mountedRef = useRef(false);
  const [isValidAccess, setIsValidAccess] = useState(false);
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);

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
      }, 100); // 减少到100ms，加快检查速度
      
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
        setTimeout(triggerPageReady, 100);
      }
    }

    // 清理函数
    return () => {
      // 标记组件已卸载
      mountedRef.current = false;
    };
  }, []);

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
    <div style={{ position: 'relative' }}>
      {/* 第一部分：DiagonalSlider */}
      <div 
        style={{ 
          height: '100vh', 
          position: 'relative',
          zIndex: 1
        }}
      >
        <DiagonalSlider height="100vh" />
      </div>
      
      {/* 第二部分：TeamSection */}
      <div 
        className="team-page-container"
        style={{
          minHeight: '100vh',
          background: '#000',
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
      
      {/* 第四部分：AnimatedText */}
      <div 
        style={{ 
          height: '500vh', // 增加高度为5个视窗，给AnimatedText足够的滚动空间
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
      
      {/* 第五部分：结尾区块 */}
      {/* <div 
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1,
          padding: '4rem 2rem'
        }}
      >
        <div style={{
          textAlign: 'center',
          color: '#fff',
          maxWidth: '800px'
        }}>
          <h1 style={{
            fontSize: 'clamp(2rem, 6vw, 4rem)',
            marginBottom: '2rem',
            fontWeight: '700',
            lineHeight: '1.2'
          }}>
            Built for designers who shape the web
          </h1>
          <p style={{
            fontSize: 'clamp(1.1rem, 2.5vw, 1.3rem)',
            lineHeight: '1.6',
            opacity: 0.9,
            marginBottom: '3rem'
          }}>
            加入我们，一起创造下一代数字体验
          </p>
        </div>
      </div> */}
    </div>
  );
};

export default TeamPage; 