"use client"

import { useRef, useEffect, useState } from "react"
import type { FC } from "react"
import { motion, useInView } from "framer-motion"
import styled from 'styled-components'
import Lottie from 'lottie-react'
import typingAnimation from '../../public/敲键盘.json'

// 基准设计尺寸
const BASE_WIDTH = 1920; // 设计稿的宽度是1920px
const BASE_HEIGHT = 1080; // 设计稿的高度是1080px
const SCALE_BOOST = 1.1; // 额外增加10%的大小

// 旋转按钮组件
const AwesomeButton = () => {
  return (
    <ButtonWrapper>
      <button className="button">
        <p className="button__text">
          <span style={{'--index': 0} as any}>H</span>
          <span style={{'--index': 1} as any}>I</span>
          <span style={{'--index': 2} as any}>N</span>
          <span style={{'--index': 3} as any}>A</span>
          <span style={{'--index': 4} as any}>W</span>
          <span style={{'--index': 5} as any}>+</span>
          <span style={{'--index': 6} as any}>P</span>
          <span style={{'--index': 7} as any}>A</span>
          <span style={{'--index': 8} as any}>R</span>
          <span style={{'--index': 9} as any}>T</span>
          <span style={{'--index': 10} as any}>N</span>
          <span style={{'--index': 11} as any}>E</span>
          <span style={{'--index': 12} as any}>R</span>
          <span style={{'--index': 13} as any}>S</span>
        </p>
        <div className="button__circle">
          <svg viewBox="0 0 14 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="button__icon" width={14}>
            <path d="M7 2v11M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <svg viewBox="0 0 14 15" fill="none" width={14} xmlns="http://www.w3.org/2000/svg" className="button__icon button__icon--copy">
            <path d="M7 2v11M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
      </button>
    </ButtonWrapper>
  )
}

const ButtonWrapper = styled.div`
  .button {
    cursor: pointer;
    border: none;
    background: #2563eb;
    color: #fff;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    overflow: hidden;
    position: relative;
    display: grid;
    place-content: center;
    transition:
      background 300ms,
      transform 200ms;
    font-weight: 600;
  }

  .button__text {
    position: absolute;
    inset: 0;
    animation: text-rotation 8s linear infinite;

    > span {
      position: absolute;
      transform: rotate(calc(25.7deg * var(--index)));
      inset: 7px;
      font-size: 14px;
    }
  }

  .button__circle {
    position: relative;
    width: 45px;
    height: 45px;
    overflow: hidden;
    background: #fff;
    color: #2563eb;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .button__icon--copy {
    position: absolute;
    transform: translate(-150%, 150%);
  }

  .button:hover {
    background: #000;
    transform: scale(1.05);
  }

  .button:hover .button__icon {
    color: #000;
  }

  .button:hover .button__icon:first-child {
    transition: transform 0.3s ease-in-out;
    transform: translate(150%, -150%);
  }

  .button:hover .button__icon--copy {
    transition: transform 0.3s ease-in-out 0.1s;
    transform: translate(0);
  }

  @keyframes text-rotation {
    to {
      rotate: 360deg;
    }
  }
`

// 创建一个固定尺寸的容器组件
const FixedSizeContainer = styled.div`
  width: 1920px; /* 固定宽度，与设计稿相同 */
  height: 1080px; /* 固定高度，与设计稿相同 */
  position: relative;
  background: transparent;
  overflow: visible; /* 改为visible以确保内容不被裁剪 */
  
  /* 禁用所有响应式类名的效果，确保布局固定 */
  * {
    /* 禁用Tailwind的响应式类 */
    &[class*="sm:"],
    &[class*="md:"],
    &[class*="lg:"],
    &[class*="xl:"] {
      /* 覆盖响应式样式 */
      @media (min-width: 0px) {
        all: unset;
        /* 保留一些基本样式 */
        box-sizing: border-box;
        display: block;
      }
    }
  }
`;

// 创建一个缩放容器
const ScaleContainer = styled.div<{ scale: number }>`
  transform: translate(-50%, -50%) scale(${props => props.scale});
  transform-origin: center center; /* 保持中心原点 */
  width: 1920px; /* 与FixedSizeContainer相同 */
  height: 1080px; /* 与FixedSizeContainer相同 */
  position: absolute;
  top: 50%;
  left: 50%;
`;

// 创建一个外层容器来控制整体尺寸
const OuterContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 2000px;
  margin: 0 auto;
  padding: 0 1rem;
  
  @media (min-width: 640px) {
    padding: 0 1.5rem;
  }
  
  @media (min-width: 1024px) {
    padding: 0 2rem;
  }
`;

export default function Hero() {
  const imageRef = useRef(null)
  const isImageInView = useInView(imageRef, { once: false, amount: 0.3 })
  const [scale, setScale] = useState(SCALE_BOOST)
  const heroRef = useRef<HTMLDivElement>(null)
  
  // 屏幕分辨率缩放适配
  useEffect(() => {
    const updateScale = () => {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      // 计算宽度和高度的缩放比例，选择较小的那个以保持比例
      const widthScale = windowWidth / BASE_WIDTH;
      const heightScale = windowHeight / BASE_HEIGHT;
      
      // 选择较小的缩放比例，确保内容完全显示
      let newScale = Math.min(widthScale, heightScale) * SCALE_BOOST;
      
      // 确保最小和最大缩放限制
      newScale = Math.max(Math.min(newScale, 1.5), 0.3);
      
      setScale(newScale);
      
      // 确保hero容器正确设置
      if (heroRef.current) {
        heroRef.current.style.display = 'flex';
        heroRef.current.style.alignItems = 'center';
        heroRef.current.style.justifyContent = 'center';
        heroRef.current.style.width = '100%';
        heroRef.current.style.height = '100vh';
        heroRef.current.style.overflow = 'hidden';
      }
    };

    // 初始计算
    updateScale();
    
    // 添加窗口大小变化的事件监听器
    window.addEventListener('resize', updateScale);
    window.addEventListener('orientationchange', updateScale);
    
    // 延迟执行以确保在DOM渲染后应用
    const timeoutId = setTimeout(updateScale, 100);
    
    // 清理函数
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('orientationchange', updateScale);
      clearTimeout(timeoutId);
    };
  }, []);
  
  return (
    <section className="bg-transparent w-full relative overflow-hidden" style={{ height: '100vh', margin: 0, padding: 0 }}>
      <OuterContainer ref={heroRef}>
        <ScaleContainer scale={scale}>
          <FixedSizeContainer>
            {/* 顶部大标题区域 */}
            <div className="relative isolate flex items-center justify-center h-full">
              <div className="w-full max-w-7xl mx-auto px-4">
                {/* 居中的文字布局 */}
                <div className="flex items-center justify-center relative">
                  <motion.div
                    className="text-center relative"
                    ref={imageRef}
                  >
                    {/* HINAW + PARTNERS 标题 - 从左侧滑入 */}
                    <div className="space-y-2">
                      {/* HINAW行包含lottie动画和文字 */}
                      <div className="flex items-center justify-end relative">
                        {/* lottie动画保持在hero范围内 */}
                        <motion.div
                          className="absolute"
                          style={{ 
                            width: '850px', /* 原来650px的110% */
                            height: '850px', /* 原来650px的110% */
                            left: '-350px',
                            top: '-200px', /* 调整位置，使其位于PARTNERS上方 */
                            transform: 'scale(1.5)', /* 放大20% */
                            zIndex: -1 /* 修改为负值，确保它在文本z轴下方 */
                          }}
                          initial={{ opacity: 0, x: -400 }}
                          animate={{ 
                            opacity: isImageInView ? 1 : 0, 
                            x: isImageInView ? 0 : -400 
                          }}
                          transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                        >
                          <Lottie animationData={typingAnimation} />
                        </motion.div>
                        
                        <motion.h1 
                          style={{
                            fontSize: '10rem', // 固定字体大小
                            fontWeight: 900,
                            color: 'white',
                            lineHeight: 'none',
                            letterSpacing: 'tight',
                            textAlign: 'right',
                            position: 'relative',
                            zIndex: 2
                          }}
                          initial={{ opacity: 0, x: -300 }}
                          animate={{ 
                            opacity: isImageInView ? 1 : 0, 
                            x: isImageInView ? 0 : -300 
                          }}
                          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                        >
                          HINAW
                        </motion.h1>
                      </div>
                      
                      {/* 旋钮往左移一个身位 */}
                      <motion.div 
                        style={{ 
                          display: 'flex',
                          justifyContent: 'flex-end',
                          paddingTop: '1rem',
                          paddingBottom: '1rem',
                          paddingRight: '130px',
                          position: 'relative',
                          zIndex: 2
                        }}
                        initial={{ opacity: 0, x: -300 }}
                        animate={{ 
                          opacity: isImageInView ? 1 : 0, 
                          x: isImageInView ? 0 : -300 
                        }}
                        transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
                      >
                        <div style={{ transform: 'scale(1.2)' }}>
                          <AwesomeButton />
                        </div>
                      </motion.div>
                      
                      <motion.h2 
                        style={{
                          fontSize: '10rem', // 固定字体大小
                          fontWeight: 900,
                          color: 'white',
                          lineHeight: 'none',
                          letterSpacing: 'tight',
                          textAlign: 'right',
                          position: 'relative',
                          zIndex: 2
                        }}
                        initial={{ opacity: 0, x: -300 }}
                        animate={{ 
                          opacity: isImageInView ? 1 : 0, 
                          x: isImageInView ? 0 : -300 
                        }}
                        transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
                      >
                        PARTNERS
                      </motion.h2>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </FixedSizeContainer>
        </ScaleContainer>
      </OuterContainer>
    </section>
  )
}
