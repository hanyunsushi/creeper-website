"use client"

import { useEffect, useRef, useState } from "react"
import styled from 'styled-components'

// 基准设计尺寸
const BASE_WIDTH = 1920; // 设计稿的宽度是1920px
const SCALE_BOOST = 1.1; // 可以根据需要调整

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
  padding-top: calc(13rem * ${props => props.scale});
  padding-bottom: calc(4rem * ${props => props.scale});
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 600px;
  background: transparent;
`;

export default function PokerCarousel() {
  const containerRef = useRef<HTMLDivElement>(null)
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
      const windowWidth = window.innerWidth;
      
      // 计算基于宽度的缩放比例
      let newScale = windowWidth / BASE_WIDTH * SCALE_BOOST;
      
      // 设置最小和最大缩放限制
      newScale = Math.min(Math.max(newScale, 0.5), 1.5);
      
      setScale(newScale);
    };

    // 初始计算
    updateScale();
    
    // 添加窗口大小变化的事件监听器
    window.addEventListener('resize', updateScale);
    
    // 清理函数
    return () => window.removeEventListener('resize', updateScale);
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
    <ResponsiveSpacingContainer scale={scale} className="flex flex-col justify-center items-center">
      <ScaleContainer scale={scale}>
        <div 
          ref={containerRef}
          className="relative w-[45rem] h-[25rem] mb-4 z-10"
          style={{ userSelect: 'none' }}
        >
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
        </div>

        {/* 下方描述文字 */}
        <div className="mt-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">
            GET MORE PHOTOS OF HAKIMI
          </h2>
          <p className="text-lg text-green-400 font-bold tracking-wider">
            1999 - 2025
          </p>
        </div>
      </ScaleContainer>
    </ResponsiveSpacingContainer>
  )
} 