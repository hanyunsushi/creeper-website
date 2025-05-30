"use client"

import { usePathname } from 'next/navigation'
import React from 'react'

export default function BackgroundWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isContactPage = pathname === '/contact'
  const isExplorePage = pathname === '/explore'
  const isResetPage = pathname === '/auth/reset'
  const isEllipticalCarouselPage = pathname === '/elliptical-carousel'
  
  return (
    <>
      {/* 背景层 - 根据路径改变 */}
      <div 
        className={`fixed inset-0 z-[-1] ${isContactPage || isExplorePage || isResetPage ? 'bg-[#f8f9fa]' : 'bg-black'}`}
      ></div>
      {children}
    </>
  )
} 