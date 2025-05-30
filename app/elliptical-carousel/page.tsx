"use client"

import EllipticalVideoCarousel from "../components/EllipticalVideoCarousel"
import Link from "next/link"

export default function EllipticalCarouselPage() {
  return (
    <div className="elliptical-carousel-page h-screen overflow-hidden" style={{ backgroundColor: "black" }}>

      {/* 椭圆视频轮播组件 */}
      <EllipticalVideoCarousel />
    </div>
  )
} 