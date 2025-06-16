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
  
  return (
    <>
      {/* 背景层 - 根据路径改变 */}
      <div 
        className={`fixed inset-0 z-[-1] ${isContactPage || isExplorePage || isResetPage ? 'bg-[#f8f9fa]' : 'bg-black'}`}
      >
        {isHomePage && (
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