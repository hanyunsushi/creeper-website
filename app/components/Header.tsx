"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import MuteButton from "./MuteButton"
import WorkdayCountdown from "./WorkdayCountdown"
import WebStats from "./WebStats"
import { usePathname } from 'next/navigation'
import Switch from "./Switch"
import AnimatedButton from "./AnimatedButton"
import { useLoading } from "../context/LoadingContext"
import FullScreenMenu from "./FullScreenMenu"

interface HeaderProps {
  noBackground?: boolean
}

export default function Header({ noBackground = false }: HeaderProps) {
  const [mounted, setMounted] = useState(false)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const pathname = usePathname()
  const isEllipticalCarouselPage = pathname === '/elliptical-carousel'
  const isHomePage = pathname === '/'
  const { navigateWithLoading } = useLoading()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  // The handleNavClick logic is now inside FullScreenMenu
  // Keeping this comment for clarity during review
  // const handleNavClick = (path: string) => (e: React.MouseEvent) => {
  //   e.preventDefault()
  //   setIsSideMenuOpen(false)
  //   navigateWithLoading(path)
  // }

  // 在主页不显示菜单和联系按钮
  if (isHomePage) {
    return null
  }

  return (
    <>
      {/* 左上角Logo文本 - 在视频轮播页面不显示 */}
      {!isEllipticalCarouselPage && (
        <div className="fixed top-4 left-4 z-[100]">
          <div className="logo">
            <p style={{ 
              fontSize: '14px', 
              fontWeight: 500, 
              margin: 0, 
              padding: 0, 
              lineHeight: 1, 
              letterSpacing: '0.5px',
              textShadow: '0 0 1px rgba(255, 255, 255, 0.2)'
            }}>
              <span style={{ 
                fontWeight: 'bolder', 
                color: '#fff',
                WebkitTextStroke: '0.5px rgba(255, 255, 255, 0.2)'
              }}>Hinaw</span>
              <span style={{
                color: '#6a6a6a',
                WebkitTextStroke: '0.5px rgba(255, 255, 255, 0.2)'
              }}> + Partners</span>
            </p>
          </div>
        </div>
      )}
      
      {/* 右上角固定按钮 */}
      <div className="fixed top-4 right-4 z-[100] flex items-center gap-3.5">
        {/* 静音按钮 - 只在椭圆轮播页面显示 */}
        {mounted && isEllipticalCarouselPage && <MuteButton />}
        
        {/* 侧边栏按钮 - This now controls the FullScreenMenu */}
        <Switch onClick={handleLogoClick} />
        
        {/* 动画按钮 */}
        <AnimatedButton onClick={() => setIsSideMenuOpen(false)} />
      </div>

      {/* Full Screen Menu */}
      <FullScreenMenu isOpen={isSideMenuOpen} onClose={() => setIsSideMenuOpen(false)} />
    </>
  )
}
