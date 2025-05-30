"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://vpdhzusyvcopvgphuzib.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwZGh6dXN5dmNvcHZncGh1emliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc2MjMyMTYsImV4cCI6MjA2MzE5OTIxNn0.3c8nXftBW622lfEeQxriXKNh-kU44LAMU_6nQKrw8Rs"

const supabase = createClient(supabaseUrl, supabaseKey)

export default function WebStats() {
  const [runTime, setRunTime] = useState('')
  const [pageViews, setPageViews] = useState(0)
  const [userCount, setUserCount] = useState(0)
  const [mounted, setMounted] = useState(false)

  // 网站启动时间
  const startDate = new Date('2025-05-13T10:00:00Z')

  // 计算运行时间 - 只显示年和天数
  const calculateRunTime = () => {
    const now = new Date()
    const diff = now.getTime() - startDate.getTime()
    
    const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365))
    const days = Math.floor((diff % (1000 * 60 * 60 * 24 * 365)) / (1000 * 60 * 60 * 24))
    
    if (years > 0) {
      return `${years}年 ${days}天`
    } else {
      return `${days}天`
    }
  }

  // 获取用户数量 - 从API获取
  const fetchUserCount = async () => {
    try {
      const response = await fetch('/api/stats', { method: 'GET' })
      const data = await response.json()
      setUserCount(data.userCount || 0)
    } catch (err) {
      console.log('获取用户数量失败:', err)
      setUserCount(0)
    }
  }

  // 获取统计数据 - 从API获取
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats', { method: 'GET' })
      const data = await response.json()
      setPageViews(data.pageViews || 0)
      setUserCount(data.userCount || 0)
    } catch (err) {
      console.log('获取统计数据失败:', err)
      setPageViews(1000)
      setUserCount(0)
    }
  }

  // 记录页面访问
  const recordPageView = async () => {
    try {
      // 使用sessionStorage避免同一会话重复计数
      const hasRecorded = sessionStorage.getItem('pageViewRecorded')
      if (hasRecorded) return

      const response = await fetch('/api/stats', { method: 'POST' })
      const data = await response.json()
      setPageViews(data.pageViews || 0)
      sessionStorage.setItem('pageViewRecorded', 'true')
    } catch (err) {
      console.log('记录浏览量失败:', err)
    }
  }

  useEffect(() => {
    setMounted(true)
    
    // 初始化数据
    setRunTime(calculateRunTime())
    fetchStats()
    
    // 记录本次访问
    recordPageView()

    // 每分钟更新运行时间
    const timer = setInterval(() => {
      setRunTime(calculateRunTime())
    }, 60000)

    return () => clearInterval(timer)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <div>
      <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">网站数据</h3>
      <div className="space-y-0.5">
        <div className="flex items-center gap-3 px-3 py-1.5 text-sm">
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="flex flex-col">
            <span className="text-gray-500 text-xs">运行时间：{runTime}</span>
            
          </div>
        </div>

        <div className="flex items-center gap-3 px-3 py-1.5 text-sm">
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <div className="flex flex-col">
            <span className="text-gray-500 text-xs">浏览量：{pageViews.toLocaleString()}</span>

          </div>
        </div>

        <div className="flex items-center gap-3 px-3 py-1.5 text-sm">
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <div className="flex flex-col">
            <span className="text-gray-500 text-xs">用户数量：{userCount.toLocaleString()}</span>
            
          </div>
        </div>
      </div>
    </div>
  )
} 