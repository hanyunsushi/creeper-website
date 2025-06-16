"use client"

import { usePathname } from 'next/navigation'
import React from 'react'
import Image from 'next/image'

export default function BackgroundWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isContactPage = pathname === '/contact'
  const isExplorePage = pathname === '/explore'
  const isResetPage = pathname === '/auth/reset'
  const isEllipticalCarouselPage = pathname === '/elliptical-carousel'
  const isHomePage = pathname === '/'
  const isAuthPage = pathname?.startsWith('/auth')
  
  // 需要使用背景图片的页面
  const useBackgroundImage = isHomePage || isContactPage || isAuthPage
  
  return (
    <>
      {/* 背景层 - 根据路径改变 */}
      <div 
        className={`fixed inset-0 z-[-1] ${isExplorePage ? 'bg-[#f8f9fa]' : 'bg-black'}`}
      >
        {useBackgroundImage && (
          <Image
            src="/images/background.jpg"
            alt="Background"
            fill
            priority
            quality={100}
            style={{ objectFit: 'cover' }}
          />
        )}
      </div>
      {children}
    </>
  )
} 