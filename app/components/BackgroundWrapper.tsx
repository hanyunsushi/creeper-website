"use client"

import React from 'react'

export default function BackgroundWrapper({ children }: { children: React.ReactNode }) {
  return (
    <>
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
