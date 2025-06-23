"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { isWorkingHours, getCalendarData, formatDateString, saveCalendarData, CalendarEntry } from '@/app/lib/calendar'

interface WorkdayCountdownProps {
  className?: string
}

// MXNZP API返回的日历数据接口
interface MXNZPCalendarDay {
  date: string;
  weekDay: number;
  yearTips: string;
  type: number; // 0: 工作日, 1: 休息日, 2: 节假日
  typeDes: string; // 描述，如"工作日"，"休息日"，"元旦"等
  chineseZodiac: string;
  solarTerms: string;
  avoid: string;
  lunarCalendar: string;
  suit: string;
  dayOfYear: number;
  weekOfYear: number;
  constellation: string;
  indexWorkDayOfMonth: number;
}

interface MXNZPCalendarMonth {
  month: number;
  year: number;
  days: MXNZPCalendarDay[];
}

interface MXNZPApiResponse {
  code: number;
  msg: string;
  data: MXNZPCalendarMonth[];
}

export default function WorkdayCountdown({ className = "" }: WorkdayCountdownProps) {
  const [timeLeft, setTimeLeft] = useState('')
  const [progress, setProgress] = useState(0)
  const [isWorkTime, setIsWorkTime] = useState(false)
  const [showAfterWorkMessage, setShowAfterWorkMessage] = useState(false)
  const [apiStatus, setApiStatus] = useState<'loading' | 'success' | 'error'>('loading')

  // 计算剩余工作时间
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const currentHour = now.getHours()
      const currentMinute = now.getMinutes()
      const currentDay = now.getDay() // 0是周日，1-5是周一到周五，6是周六

      // 从日历数据中获取今天是否是工作日
      const calendar = getCalendarData()
      const todayString = formatDateString(now)
      const todayEntry = calendar.find(entry => entry.date === todayString)
      
      // 判断今天是否是工作日 - 优先使用日历数据，如果没有则使用周一到周五的规则
      const isWorkday = todayEntry 
        ? todayEntry.isWorkday 
        : (currentDay >= 1 && currentDay <= 5) // 默认周一到周五是工作日

      // 检查是否是工作时间（工作日 + 9:00-18:00之间）
      const workTime = isWorkday && currentHour >= 9 && currentHour < 18
      setIsWorkTime(workTime)
      
      console.log('工时状态:', {
        now: now.toLocaleString(),
        isWorkday,
        currentHour,
        workTime,
        calendarData: calendar.length > 0 ? '已加载' : '未加载'
      })

      if (workTime) {
        const startTime = new Date(now)
        startTime.setHours(9, 0, 0, 0)
        const endTime = new Date(now)
        endTime.setHours(18, 0, 0, 0)
        
        const total = endTime.getTime() - startTime.getTime()
        const elapsed = now.getTime() - startTime.getTime()
        const remaining = endTime.getTime() - now.getTime()
        
        // 计算进度百分比，确保不超过100%
        const progressPercent = Math.min((elapsed / total) * 100, 100)
        setProgress(progressPercent)

        // 计算剩余时间
        const hours = Math.floor(remaining / (1000 * 60 * 60))
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))
        setTimeLeft(`${hours}小时${minutes}分钟`)
        setShowAfterWorkMessage(false)
      } else {
        // 检查是否在下班后30分钟内
        const isAfterWork = isWorkday && currentHour === 18 && currentMinute < 30
        setShowAfterWorkMessage(isAfterWork)
        
        // 如果不是工作时间，进度为100%（完成）或0%（非工作日）
        if (currentHour >= 18 && isWorkday) {
          setProgress(100)
        } else {
          setProgress(0)
        }
        
        // 设置剩余时间
        if (isWorkday && currentHour < 9) {
          // 上班前，显示"尚未开始"
          setTimeLeft('尚未开始')
        } else if (isWorkday && currentHour >= 18) {
          // 下班后，显示"已结束"
          setTimeLeft('已结束')
        } else {
          // 非工作日
          setTimeLeft('非工作日')
        }
      }
    }

    // 初始化
    updateTime()
    
    // 每分钟更新一次
    const interval = setInterval(updateTime, 60000)

    // 从MXNZP API获取日历数据
    const fetchCalendarData = async () => {
      try {
        setApiStatus('loading')
        
        // 获取当前日期
        const today = new Date()
        const year = today.getFullYear()
        const month = today.getMonth() + 1
        const yearMonth = `${year}${month < 10 ? '0' + month : month}`
        
        // 从环境变量获取API凭证
        const appId = process.env.NEXT_PUBLIC_MXNZP_APP_ID
        const appSecret = process.env.NEXT_PUBLIC_MXNZP_APP_SECRET
        
        if (!appId || !appSecret) {
          console.error('未配置MXNZP API凭证')
          setApiStatus('error')
          return
        }
        
        // 构建API请求URL
        const requestUrl = `https://www.mxnzp.com/api/holiday/list/month/${yearMonth}?ignoreHoliday=false&app_id=${appId}&app_secret=${appSecret}`
        
        console.log('请求MXNZP API:', requestUrl)
        const response = await fetch(requestUrl)
        
        if (!response.ok) {
          throw new Error(`API请求失败: ${response.status}`)
        }
        
        const responseData: MXNZPApiResponse = await response.json()
        
        if (responseData.code !== 1) {
          throw new Error(`API返回错误: ${responseData.msg}`)
        }
        
        // 将API返回的数据转换为应用所需的格式
        const calendarEntries: CalendarEntry[] = []
        
        responseData.data.forEach(month => {
          month.days.forEach(day => {
            // type: 0-工作日, 1-休息日, 2-节假日
            // 工作日是true，休息日和节假日是false
            const isWorkday = day.type === 0
            
            calendarEntries.push({
              date: day.date,
              isWorkday: isWorkday,
              name: day.typeDes !== '工作日' && day.typeDes !== '休息日' ? day.typeDes : undefined
            })
          })
        })
        
        // 保存到localStorage
        saveCalendarData(calendarEntries)
        
        setApiStatus('success')
        console.log('日历数据获取成功', calendarEntries)
        
        // 获取新数据后更新时间显示
        updateTime()
      } catch (error) {
        console.error('获取日历数据失败:', error)
        setApiStatus('error')
      }
    }
    
    fetchCalendarData()

    return () => clearInterval(interval)
  }, [])

  return (
    <div className={`w-full space-y-4 ${className}`}>
      {isWorkTime ? (
        <div 
          className="relative overflow-hidden"
          style={{
            height: '48px',
            width: '320px',
            borderRadius: '100px',
            backgroundColor: 'white',
            margin: '0 auto',
            boxSizing: 'border-box'
          }}
        >
          {/* 已完成部分：黑色背景，从右边增长，直线剪裁 */}
          <motion.div
            className="absolute top-0 right-0 h-full"
            style={{
              backgroundColor: '#0f0f0f',
              boxSizing: 'border-box'
            }}
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
          
          {/* 文字：使用mix-blend-mode实现颜色反转 */}
          <div 
            className="absolute inset-0 flex items-center justify-center"
                style={{ 
              boxSizing: 'border-box',
              color: 'white',
                  fontFamily: "'PingFang SC', sans-serif",
              fontSize: '16px',
              fontWeight: '500',
              mixBlendMode: 'difference',
              zIndex: 10
                }}
              >
            <span style={{ whiteSpace: 'nowrap' }}>剩余工时：{timeLeft}</span>
          </div>
        </div>
      ) : showAfterWorkMessage ? (
        <div 
          style={{
            height: '48px',
            width: '320px',
            borderRadius: '100px',
            backgroundColor: '#dc2626',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box'
          }}
        >
          <span 
            className="text-base font-medium" 
            style={{ 
              fontFamily: "'PingFang SC', sans-serif",
              color: 'white',
              margin: 0,
              padding: 0,
              boxSizing: 'border-box'
            }}
          >
            工作结束，请立刻打卡
          </span>
        </div>
      ) : (
        <div 
          style={{
            height: '48px',
            width: '320px',
            borderRadius: '100px',
            backgroundColor: '#2563eb',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box'
          }}
        >
          <span 
            className="text-base font-medium" 
            style={{ 
              fontFamily: "'PingFang SC', sans-serif",
              color: 'white',
              margin: 0,
              padding: 0,
              boxSizing: 'border-box'
            }}
          >
            {timeLeft === '非工作日' ? '今日休沐' : `剩余工时：${timeLeft}`}
          </span>
        </div>
      )}
    </div>
  )
} 