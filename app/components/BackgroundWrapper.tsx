"use client"

import { usePathname } from 'next/navigation'
import React, { useEffect, useState, useRef } from 'react'
import Image from 'next/image'

export default function BackgroundWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isContactPage = pathname === '/contact'
  const isExplorePage = pathname === '/explore'
  const isResetPage = pathname === '/auth/reset'
  const isEllipticalCarouselPage = pathname === '/elliptical-carousel'
  const isHomePage = pathname === '/'
  const isAuthPage = pathname?.startsWith('/auth')
  
  // 需要使用背景图片的页面 - 确保登录页面(explore)和联系页面使用相同背景
  const useBackgroundImage = isHomePage || isContactPage || isAuthPage || isExplorePage
  
  // 背景模糊状态
  const [blurAmount, setBlurAmount] = useState(0)
  const MAX_BLUR = 8 // 最大模糊值(px)
  const heroSectionRef = useRef<HTMLElement | null>(null)
  const dynamicSectionRef = useRef<HTMLElement | null>(null)
  
  // 处理滚动事件，计算模糊程度
  const handleScroll = () => {
    // 对联系页面和登录/探索页面应用固定模糊效果
    if (isContactPage || isExplorePage || isAuthPage) {
      setBlurAmount(MAX_BLUR) // 对这些页面使用最大模糊效果
      return
    }
    
    // 只有首页需要动态模糊效果
    if (!isHomePage) {
      setBlurAmount(0)
      return
    }
    
    // 获取hero和dynamic组件元素
    const heroSection = heroSectionRef.current || document.querySelector('section:first-child')
    const dynamicSection = dynamicSectionRef.current || document.querySelector('section:nth-child(2)')
    
    if (!heroSection || !dynamicSection) return
    
    const heroRect = heroSection.getBoundingClientRect()
    const dynamicRect = dynamicSection.getBoundingClientRect()
    const windowHeight = window.innerHeight
    
    // 检查hero组件是否在视口中
    const isHeroInView = heroRect.bottom > 0
    
    // 如果hero完全在视口中，不添加模糊
    if (isHeroInView && heroRect.bottom >= windowHeight) {
      setBlurAmount(0)
      return
    }
    
    // 计算从hero到dynamic的过渡区域
    const transitionStart = 0 // 相对hero底部的位置
    const transitionEnd = windowHeight * 0.5 // 相对hero底部的位置，调整为视口高度的50%
    
    // 计算当前位置在过渡区域中的比例
    const progress = isHeroInView 
      ? 1 - (heroRect.bottom / windowHeight)
      : 1
    
    // 根据滚动位置计算模糊量，范围在0到MAX_BLUR之间
    const calculatedBlur = Math.min(MAX_BLUR * progress, MAX_BLUR)
    
    // 应用模糊效果
    setBlurAmount(calculatedBlur)
  }
  
  // 滚动监听
  useEffect(() => {
    // 初始化
    heroSectionRef.current = document.querySelector('section:first-child')
    dynamicSectionRef.current = document.querySelector('section:nth-child(2)')
    
    // 初始检查
    handleScroll()
    
    // 添加滚动事件监听
    window.addEventListener('scroll', handleScroll, { passive: true })
    
    // 清理函数
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [isHomePage, isContactPage, isExplorePage, isAuthPage, pathname])
  
  // 调试信息
  useEffect(() => {
    console.log('BackgroundWrapper Path:', pathname)
    console.log('Is Contact Page:', isContactPage)
    console.log('Is Explore Page:', isExplorePage)
    console.log('Using Background Image:', useBackgroundImage)
    console.log('Blur Amount:', blurAmount)
  }, [pathname, isContactPage, isExplorePage, useBackgroundImage, blurAmount])

  return (
    <>
      {/* 背景层 - 根据路径改变 */}
      <div 
        className={`fixed inset-0 z-[-1] ${useBackgroundImage ? 'bg-black' : 'bg-[#f8f9fa]'}`}
      >
        {useBackgroundImage && (
          <Image
            src="/images/background.jpg"
            alt="Background"
            fill
            priority
            quality={100}
            style={{ 
              objectFit: 'cover', 
              opacity: 0.9,
              filter: `blur(${blurAmount}px)`,
              transition: 'filter 0.2s ease-out', // 平滑过渡效果
            }}
            onError={() => console.error('背景图片加载失败')}
            onLoad={() => console.log('背景图片加载成功')}
          />
        )}
      </div>
      {children}
    </>
  )
} 