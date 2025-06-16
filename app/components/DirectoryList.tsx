"use client"

import Link from 'next/link'
import React from 'react'

interface DirectoryItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  date: string;
  link: string;
}

const directoryItems: DirectoryItem[] = [
  {
    id: '1',
    number: '01',
    title: '狗狗文化传媒有限公司',
    subtitle: '专业涩影制片工作团队',
    date: '筹备中',
    link: '#'
  },
  {
    id: '2',
    number: '02',
    title: '狗答辩轻食店',
    subtitle: '纯纯底层食品',
    date: '筹备中',
    link: '#'
  },
  {
    id: '3',
    number: '03',
    title: '专业热水器直播工作室',
    subtitle: '香香软软的草莓糕',
    date: '筹备中',
    link: '#'
  },
  {
    id: '4',
    number: '04',
    title: 'x仆咖啡店',
    subtitle: '霓虹纯原装进口高级咖啡服务从业者',
    date: '筹备中',
    link: '#'
  },
  {
    id: '5',
    number: '05',
    title: '洛圣都租车行',
    subtitle: 'gogogo出发咯',
    date: '筹备中',
    link: '#'
  },
  {
    id: '6',
    number: '06',
    title: '经验app',
    subtitle: '万恶之源说是',
    date: '筹备中',
    link: '#'
  }
]

export default function DirectoryList() {
  return (
    <div className="w-full bg-transparent text-white py-12">
      <div className="px-8">
        <h2 className="text-3xl font-bold mb-8">项目目录</h2>
        
        <div className="space-y-1">
          {directoryItems.map((item) => (
            <React.Fragment key={item.id}>
              <Link 
                href={item.link}
                className="group relative flex items-center justify-between py-6 px-4 overflow-hidden bg-black"
              >
                {/* 悬浮动画背景 */}
                <div className="absolute inset-0 bg-blue-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
                
                <div className="flex items-center gap-6 relative z-10">
                  <span className="text-5xl font-bold opacity-70 group-hover:text-white transition-colors">{item.number}</span>
                  <div>
                    <h3 className="text-2xl font-bold group-hover:text-white transition-colors">{item.title}</h3>
                    <p className="text-gray-400 group-hover:text-white transition-colors">{item.subtitle}</p>
                  </div>
                </div>
                
                <span className="text-gray-400 group-hover:text-white transition-colors relative z-10">{item.date}</span>
              </Link>
              
              {/* 分隔线 */}
              <div className="h-px bg-gray-800"></div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  )
} 