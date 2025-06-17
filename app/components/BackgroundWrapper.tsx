"use client"

import { usePathname } from 'next/navigation'
import React, { useEffect } from 'react'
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
  
  // 调试信息
  useEffect(() => {
    console.log('BackgroundWrapper Path:', pathname)
    console.log('Is Contact Page:', isContactPage)
    console.log('Is Explore Page:', isExplorePage)
    console.log('Using Background Image:', useBackgroundImage)
  }, [pathname, isContactPage, isExplorePage, useBackgroundImage])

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
            style={{ objectFit: 'cover', opacity: 0.9 }}
            onError={() => console.error('背景图片加载失败')}
            onLoad={() => console.log('背景图片加载成功')}
          />
        )}
      </div>
      {children}
    </>
  )
} 