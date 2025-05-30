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

interface HeaderProps {
  noBackground?: boolean
}

export default function Header({ noBackground = false }: HeaderProps) {
  const [mounted, setMounted] = useState(false)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const pathname = usePathname()
  const isEllipticalCarouselPage = pathname === '/elliptical-carousel'

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  return (
    <>
      {/* 右上角固定按钮 */}
      <div className="fixed top-4 right-4 z-[100] flex items-center gap-3.5">
        {/* 静音按钮 - 只在椭圆轮播页面显示 */}
        {mounted && isEllipticalCarouselPage && <MuteButton />}
        
        {/* 侧边栏按钮 */}
        <Switch onClick={handleLogoClick} />
        
        {/* 动画按钮 */}
        <AnimatedButton onClick={() => setIsSideMenuOpen(false)} />
      </div>

      {/* Side Menu */}
      <AnimatePresence>
        {isSideMenuOpen && (
          <>
            {/* Overlay */}
            <motion.div 
              className="fixed inset-0 bg-black/50 z-[150]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSideMenuOpen(false)}
            />
            
            {/* Side Menu Panel */}
            <motion.div 
              className="fixed top-0 left-0 bottom-0 w-[280px] bg-white z-[200] flex flex-col text-blue-600 shadow-2xl border-r border-gray-200"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
              style={{ backgroundColor: '#ffffff', margin: 0, padding: 0 }}
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between" style={{ margin: 0, backgroundColor: '#ffffff' }}>
                <div className="flex items-center gap-3">
                  <svg 
                    className="w-6 h-6 text-black"
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                  <h2 className="text-xl font-semibold text-black">Hinaw + Partners</h2>
                </div>
              </div>
              
              {/* Navigation */}
              <nav className="flex-1 px-4 py-6">
                {/* Main Navigation */}
                <div className="space-y-6">
                  <div>
                    <h3 className="px-2 text-xs font-semibold text-black uppercase tracking-wider">站内导航</h3>
                    <ul className="mt-3 space-y-1">
                      <li>
                        <Link 
                          href="/"
                          className="group relative flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors overflow-hidden bg-gray-50"
                          onClick={() => setIsSideMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                          <svg className="w-5 h-5 text-black group-hover:text-white relative z-10 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                          </svg>
                          <span className="relative z-10 text-black group-hover:text-white transition-colors duration-300">首页</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="/explore"
                          className="group relative flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors overflow-hidden bg-gray-50"
                          onClick={() => setIsSideMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                          <svg className="w-5 h-5 text-black group-hover:text-white relative z-10 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <ellipse cx="12" cy="5" rx="8" ry="3" strokeWidth="2" />
                            <path d="M4 5V19C4 20.66 7.58 22 12 22C16.42 22 20 20.66 20 19V5" strokeWidth="2" />
                            <path d="M4 12C4 13.66 7.58 15 12 15C16.42 15 20 13.66 20 12" strokeWidth="2" />
                          </svg>
                          <span className="relative z-10 text-black group-hover:text-white transition-colors duration-300">Database</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="/contact"
                          className="group relative flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors overflow-hidden bg-gray-50"
                          onClick={() => setIsSideMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                          <svg className="w-5 h-5 text-black group-hover:text-white relative z-10 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="relative z-10 text-black group-hover:text-white transition-colors duration-300">联系</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="/shiny-button"
                          className="group relative flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors overflow-hidden bg-gray-50"
                          onClick={() => setIsSideMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                          <svg className="w-5 h-5 text-black group-hover:text-white relative z-10 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="relative z-10 text-black group-hover:text-white transition-colors duration-300">铭牌</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="/elliptical-carousel"
                          className="group relative flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors overflow-hidden bg-gray-50"
                          onClick={() => setIsSideMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                          <svg className="w-5 h-5 text-black group-hover:text-white relative z-10 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <rect x="2" y="3" width="20" height="18" rx="2" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
                            <circle cx="8" cy="9" r="2" strokeWidth={2} />
                            <path d="m9 21 3-3 3 3" strokeWidth={2} />
                            <circle cx="16" cy="9" r="2" strokeWidth={2} />
                            <circle cx="8" cy="15" r="2" strokeWidth={2} />
                            <circle cx="16" cy="15" r="2" strokeWidth={2} />
                          </svg>
                          <span className="relative z-10 text-black group-hover:text-white transition-colors duration-300">视频轮播</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* External Links */}
                  <div>
                    <h3 className="px-2 text-xs font-semibold text-black uppercase tracking-wider">其他</h3>
                    <ul className="mt-3 space-y-1">
                      <li>
                        <a 
                          href="http://172.31.192.1/signin"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors overflow-hidden bg-gray-50"
                          onClick={() => setIsSideMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                          <svg className="w-5 h-5 text-black group-hover:text-white relative z-10 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="relative z-10 text-black group-hover:text-white transition-colors duration-300">Dify</span>
                        </a>
                      </li>
                      <li>
                        <a 
                          href="https://apass.ftid.com.cn/std/03011401/08dc5cec-6593-4af6-8de4-8bf200fca00a#/custom-page?nav_code=de83215f-ba61-11ee-b8a4-fa163e0f0e33"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors overflow-hidden bg-gray-50"
                          onClick={() => setIsSideMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                          <svg className="w-5 h-5 text-black group-hover:text-white relative z-10 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                          </svg>
                          <span className="relative z-10 text-black group-hover:text-white transition-colors duration-300">明源</span>
                        </a>
                      </li>
                      <li>
                        <a 
                          href="https://www.halo.run/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors overflow-hidden bg-gray-50"
                          onClick={() => setIsSideMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                          <svg className="w-5 h-5 text-black group-hover:text-white relative z-10 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C20.832 18.477 19.246 18 17.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          <span className="relative z-10 text-black group-hover:text-white transition-colors duration-300">Halo</span>
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </nav>
              
              {/* Footer with WebStats and WorkdayCountdown */}
              <div className="px-6 py-4 border-t border-gray-200 mt-auto bg-white space-y-2">
                <WebStats />
                <WorkdayCountdown />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
