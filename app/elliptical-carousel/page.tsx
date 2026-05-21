"use client"

import React, { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import VideoSlider from "../components/VideoSlider"
import CinemaNavBar from "../components/CinemaNavBar"

gsap.registerPlugin(ScrollTrigger);

export default function CinemaPage() {
  
  useEffect(() => {
    // 组件挂载时，为沉浸式体验准备环境
    document.body.classList.add("cinema-route");
    document.documentElement.classList.add("cinema-route");
    document.body.style.overflow = 'hidden';
    
    // 组件卸载时，执行最彻底的清理
    return () => {
      // 恢复body的滚动条
      document.body.classList.remove("cinema-route");
      document.documentElement.classList.remove("cinema-route");
      document.body.style.overflow = '';
      
      // 彻底杀死并重置所有ScrollTrigger实例，这是解决页面切换后布局偏移和卡顿的关键
      ScrollTrigger.killAll();

      // 作为双重保险，杀死所有可能正在body上运行的gsap动画
      gsap.killTweensOf(window, document.body);
    };
  }, []); // 空依赖数组确保这个effect只在挂载和卸载时运行一次

  return (
    <div className="cinema-page h-screen w-screen flex flex-col" style={{ backgroundColor: "black", position: "relative" }}>
      <CinemaNavBar />
      <div className="w-full h-full flex justify-center items-center" style={{ overflow: "hidden", position: "relative", zIndex: 4 }}>
        <VideoSlider />
      </div>
    </div>
  )
}
