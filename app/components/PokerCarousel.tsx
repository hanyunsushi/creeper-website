"use client"

import { useEffect, useRef, useState } from "react"
import styled from 'styled-components'

// 基准设计尺寸
const BASE_WIDTH = 1920; // 设计稿的宽度是1920px
const SCALE_BOOST = 1.0; // 调整为1.0，不额外增加大小

interface PokerElement extends HTMLDivElement {
  nums?: number;
}

// 创建一个缩放容器
const ScaleContainer = styled.div<{ scale: number }>`
  transform: scale(${props => props.scale});
  transform-origin: center center;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;

// 创建能随比例缩放的容器
const ResponsiveSpacingContainer = styled.div<{ scale: number }>`
  width: 100%;
  height: 100vh; /* 使用100vh确保占满整个视口高度 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: transparent;
  overflow: hidden;
  padding: 0; /* 移除所有内边距 */
  margin-top: 25vh; /* 增加顶部间距，与上方组件保持距离 */
`;

// 创建一个外层容器来控制整体尺寸和溢出
const OuterContainer = styled.div`
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  max-width: 2000px;
  margin: 0 auto;
  padding: 0; /* 移除所有内边距 */
  box-sizing: border-box;
`;

// 主要内容容器
const ContentContainer = styled.div`
  position: relative;
  width: 45rem;
  height: 25rem;
  z-index: 10;
  user-select: none;
  margin: 0; /* 移除所有外边距 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  transform: translateY(-2vh); /* 稍微向上移动，以实现更好的视觉居中 */
`;

export default function PokerCarousel() {
  const containerRef = useRef<HTMLDivElement>(null)
  const outerRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const [imgIndex, setImgIndex] = useState(5) // 对应原代码的img_index
  const [pokerElements, setPokerElements] = useState<PokerElement[]>([])
  const [scale, setScale] = useState(SCALE_BOOST)

  const transformData = [
    "rotate(-10deg)",
    "rotate(-6deg) translate(35%, -12%)",
    "rotate(-2deg) translate(65%, -19%)",
    "rotate(2deg) translate(95%, -26%)",
    "rotate(6deg) translate(125%, -23%)",
  ]

  const totalImages = 10

  // 屏幕分辨率缩放适配
  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current || !outerRef.current || !sectionRef.current) return;
      
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const aspectRatio = windowWidth / windowHeight;
      
      // 设置section为视口高度，确保独占整个视窗
      sectionRef.current.style.height = '100vh';
      sectionRef.current.style.display = 'flex';
      sectionRef.current.style.alignItems = 'center'; // 确保垂直居中
      sectionRef.current.style.justifyContent = 'center'; // 确保水平居中
      sectionRef.current.style.boxSizing = 'border-box';
      sectionRef.current.style.overflow = 'hidden';
      sectionRef.current.style.padding = '0'; // 移除所有内边距
      
      // 计算最佳缩放比例 - 基于视口大小和内容尺寸
      const contentWidth = 1000; // 估计内容宽度（扑克牌展示区域）
      const contentHeight = 600; // 估计内容高度（扑克牌展示区域）
      
      // 计算宽度和高度的缩放比例
      const widthScale = (windowWidth * 0.8) / contentWidth; // 使用80%的视口宽度
      const heightScale = (windowHeight * 0.7) / contentHeight; // 使用70%的视口高度
      
      // 选择较小的缩放比例，确保内容完全适应屏幕
      let newScale = Math.min(widthScale, heightScale);
      
      // 限制最小和最大缩放比例
      newScale = Math.max(newScale, 0.5); // 不小于0.5
      newScale = Math.min(newScale, 1.2); // 不大于1.2
      
      // 根据设备类型调整缩放
      if (windowWidth < 640) { // 手机
        newScale = Math.min(newScale, 0.7);
      } else if (windowWidth < 1024) { // 平板
        newScale = Math.min(newScale, 0.9);
      } else if (aspectRatio > 2) { // 超宽屏
        newScale = Math.min(newScale * 0.9, 1.1);
      }
      
      console.log(`Window: ${windowWidth}x${windowHeight}, Scale: ${newScale}`);
      
      // 应用缩放
      setScale(newScale);
      
      // 应用缩放样式
      if (outerRef.current) {
        outerRef.current.style.transform = '';
        outerRef.current.style.width = '100%';
        outerRef.current.style.maxWidth = '2000px';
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

  // 初始化 - 对应原代码的init()
  useEffect(() => {
    if (containerRef.current) {
      const elements = Array.from(containerRef.current.querySelectorAll('.poker')) as PokerElement[]
      elements.forEach((obj, index) => {
        obj.nums = index
      })
      setPokerElements(elements)
    }
  }, [])

  // 移动逻辑 - 完全对应原代码的move()
  const handleMove = () => {
    pokerElements.forEach((ele) => {
      let nums = ele.nums!
      if (nums + 1 >= pokerElements.length) {
        nums = 0
        ele.style.transition = ""
        const img = ele.querySelector('img')
        if (img) {
          img.src = `/poker-images/photo (${imgIndex}).webp`
        }
        // 更新imgIndex
        setImgIndex(prev => (prev + 1) % totalImages)
      } else {
        nums += 1
        ele.style.transition = "transform 0.3s ease"
      }
      ele.style.zIndex = nums.toString()
      ele.style.transform = transformData[nums]
      ele.nums = nums
    })
  }

  return (
    <section 
      ref={sectionRef}
      id="poker-section"
      className="bg-transparent w-full relative"
      style={{ 
        height: '100vh', 
        margin: 0, 
        padding: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      <OuterContainer ref={outerRef}>
        <ResponsiveSpacingContainer scale={scale}>
          <ScaleContainer scale={scale}>
            <ContentContainer ref={containerRef}>
              {/* PHOTOS标题 - 容器内部背景文字 */}
              <div className="absolute -top-44 left-1/2 transform -translate-x-1/2 text-center" style={{ zIndex: -1 }}>
                <h1 className="font-bold text-white tracking-[0.2em]" style={{ fontSize: '11rem', lineHeight: '0.8' }}>
                  PHOTOS
                </h1>
              </div>

              {/* 渲染5张扑克牌 - 对应原HTML结构 */}
              <div 
                className="poker absolute w-[20rem] h-[26rem] border-[0.15rem] border-white rounded-[1.5rem] bg-[#17f700] overflow-hidden"
                style={{ 
                  transformOrigin: 'bottom left',
                  transform: 'rotate(-10deg)',
                  zIndex: 0
                }}
              >
                <img 
                  src="/poker-images/photo (4).webp" 
                  alt="poker"
                  className="relative w-full h-full object-cover"
                />
              </div>

              <div 
                className="poker absolute w-[20rem] h-[26rem] border-[0.15rem] border-white rounded-[1.5rem] bg-[#17f700] overflow-hidden"
                style={{ 
                  transformOrigin: 'bottom left',
                  transform: 'rotate(-6deg) translate(35%, -12%)',
                  zIndex: 1
                }}
              >
                <img 
                  src="/poker-images/photo (3).webp" 
                  alt="poker"
                  className="relative w-full h-full object-cover"
                />
              </div>

              <div 
                className="poker absolute w-[20rem] h-[26rem] border-[0.15rem] border-white rounded-[1.5rem] bg-[#17f700] overflow-hidden"
                style={{ 
                  transformOrigin: 'bottom left',
                  transform: 'rotate(-2deg) translate(65%, -19%)',
                  zIndex: 2
                }}
              >
                <img 
                  src="/poker-images/photo (2).webp" 
                  alt="poker"
                  className="relative w-full h-full object-cover"
                />
              </div>

              <div 
                className="poker absolute w-[20rem] h-[26rem] border-[0.15rem] border-white rounded-[1.5rem] bg-[#17f700] overflow-hidden"
                style={{ 
                  transformOrigin: 'bottom left',
                  transform: 'rotate(2deg) translate(95%, -26%)',
                  zIndex: 3
                }}
              >
                <img 
                  src="/poker-images/photo (1).webp" 
                  alt="poker"
                  className="relative w-full h-full object-cover"
                />
              </div>

              <div 
                className="poker absolute w-[20rem] h-[26rem] border-[0.15rem] border-white rounded-[1.5rem] bg-[#17f700] overflow-hidden"
                style={{ 
                  transformOrigin: 'bottom left',
                  transform: 'rotate(6deg) translate(125%, -23%)',
                  zIndex: 4
                }}
              >
                <img 
                  src="/poker-images/photo (0).webp" 
                  alt="poker"
                  className="relative w-full h-full object-cover"
                />
              </div>

              {/* 最右侧卡牌的点击区域和蒙版效果 */}
              <div
                className="absolute w-[20rem] h-[26rem] border-[0.15rem] border-white rounded-[1.5rem] bg-white bg-opacity-0 hover:bg-opacity-20 transition-all duration-300 cursor-pointer z-[9999]"
                style={{
                  transformOrigin: 'bottom left',
                  transform: 'rotate(6deg) translate(125%, -23%)',
                }}
                onClick={handleMove}
              />
            </ContentContainer>

            {/* 下方描述文字 */}
            <div className="mt-4 text-center">
              <h2 className="text-2xl font-bold text-white mb-2">
                GET MORE PHOTOS OF HAKIMI
              </h2>
              <p className="text-lg text-green-400 font-bold tracking-wider">
                1999 - 2025
              </p>
            </div>
          </ScaleContainer>
        </ResponsiveSpacingContainer>
      </OuterContainer>
    </section>
  )
} 