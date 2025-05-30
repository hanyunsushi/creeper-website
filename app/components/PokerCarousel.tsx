"use client"

import { useEffect, useRef, useState } from "react"

interface PokerElement extends HTMLDivElement {
  nums?: number;
}

export default function PokerCarousel() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [imgIndex, setImgIndex] = useState(5) // 对应原代码的img_index
  const [pokerElements, setPokerElements] = useState<PokerElement[]>([])

  const transformData = [
    "rotate(-10deg)",
    "rotate(-6deg) translate(35%, -12%)",
    "rotate(-2deg) translate(65%, -19%)",
    "rotate(2deg) translate(95%, -26%)",
    "rotate(6deg) translate(125%, -23%)",
  ]

  const totalImages = 10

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
    <div className="w-full pt-52 pb-16 flex flex-col justify-center items-center min-h-[600px] bg-black">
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
    </div>
  )
} 