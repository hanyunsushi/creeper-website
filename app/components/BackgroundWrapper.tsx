"use client"

import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'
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
  // 主页不再使用背景图片
  const useBackgroundImage = isContactPage || isAuthPage || isExplorePage
  
  // 背景模糊状态
  const [blurAmount, setBlurAmount] = useState(0)
  const MAX_BLUR = 8 // 最大模糊值(px)
  
  // 滚动监听
  useEffect(() => {
    // 对联系页面和登录/探索页面应用固定模糊效果
    if (isContactPage || isExplorePage || isAuthPage) {
      setBlurAmount(MAX_BLUR) // 对这些页面使用最大模糊效果
    } else {
      setBlurAmount(0) // 其他页面不模糊
    }
  }, [isContactPage, isExplorePage, isAuthPage, pathname])
  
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
      {/* 背景层 - 与主内容同级，互不干扰 */}
      <div 
        className={`fixed inset-0 z-[-1] ${useBackgroundImage ? 'bg-black' : 'bg-transparent'}`}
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
              transition: 'filter 0.2s ease-out',
            }}
            onError={() => console.error('背景图片加载失败')}
            onLoad={() => console.log('背景图片加载成功')}
          />
        )}
      </div>
      
      {/* 主内容层 */}
      <div 
        id="main-content-wrapper" 
        style={{ 
          minHeight: '100vh', 
          display: 'flex', 
          flexDirection: 'column',
          position: 'relative',
          // 确保内容在背景之上，但本身不创建新的堆叠上下文干扰pin
          zIndex: 1, 
        }}
      >
        {children}
      </div>
    </>
  )
} 