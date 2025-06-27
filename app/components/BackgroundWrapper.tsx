"use client"

import { usePathname } from 'next/navigation'
import React, { useEffect } from 'react'

export default function BackgroundWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  
  // 调试信息
  useEffect(() => {
    console.log('BackgroundWrapper Path:', pathname)
  }, [pathname])

  return (
    <>
      {/* 移除背景层，因为每个页面都有自己的背景 */}
      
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