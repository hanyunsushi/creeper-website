"use client"

import { motion } from "framer-motion"
import Image from "next/image"

const marqueeImages = [
  "/images/marquee/腾讯视频.png",
  "/images/marquee/fttk.png",
  "/images/marquee/Burberry.png",
  "/images/marquee/bottega.png",
  "/images/marquee/prada.png", 
  "/images/marquee/dify.png",
  "/images/marquee/hnsfdx.png",
  "/images/marquee/hnws.png",
  "/images/marquee/uos.png",
  "/images/marquee/qwen.png",
  "/images/marquee/claude.png",
  "/images/marquee/lv.png",
  "/images/marquee/myicon.png",
  "/images/marquee/tb.png",
  "/images/marquee/momotaro.png"
]

export default function MarqueeLogos() {
  return (
    <div className="relative w-full overflow-hidden bg-transparent h-10">
      <motion.div
        className="flex whitespace-nowrap"
        animate={{ x: ["0%", "-100%"] }}
        transition={{ 
          repeat: Number.POSITIVE_INFINITY, 
          ease: "linear", 
          duration: 25,
          repeatType: "loop",
          repeatDelay: 0
        }}
      >
        {/* 复制多份确保无缝循环 */}
        {[...Array(7)].map((_, index) => (
          <div key={index} className="flex items-center">
            {marqueeImages.map((src, innerIndex) => (
              <div key={innerIndex} className="flex items-center mx-2">
                <div className="relative flex items-center justify-center h-7 bg-transparent">
                  <div className="relative h-full">
                    <Image
                      src={src}
                      alt="Brand logo"
                      width={0}
                      height={0}
                      style={{
                        height: '60%',
                        width: 'auto',
                        maxWidth: 'none',
                        objectFit: 'contain'
                      }}
                      sizes="(max-width: 768px) 36px, (max-width: 1024px) 42px, 48px"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}
