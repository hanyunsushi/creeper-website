"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import Hls from "hls.js"
import { gsap } from "gsap"

// 视频数据结构
interface VideoItem {
  type: 'mp4' | 'hls' | 'iframe'
  src: string
  title?: string
  thumbnail?: string
}

// 使用多吉云HLS流媒体视频源
const VIDEOS: VideoItem[] = [
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=4723a135eb24d990&userId=13149&flsign=91db6a2d6ae6f341e14a5b3226a921a2&ext=.m3u8",
    title: "视频1",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+1"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=7f215449d6224a83&userId=13149&flsign=3ad0a7875310b9a556ad5b4e02327e09&ext=.m3u8",
    title: "视频2",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+2"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=15e2c310125fe2d6&userId=13149&flsign=52dcd7501f7f1048f949fd67aad87283&ext=.m3u8",
    title: "视频3",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+3"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=eb9f41208c0701b4&userId=13149&flsign=63f35c7c1d7e738d7b7408ca1a02e1c1&ext=.m3u8",
    title: "视频4",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+4"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=27a51f8eae8f4a96&userId=13149&flsign=96590aecba11a5144f866627fd494856&ext=.m3u8",
    title: "视频5",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+5"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=2a8ba99a780412f4&userId=13149&flsign=dd159e7525e9ebe1491c3a44369f08a0&ext=.m3u8",
    title: "视频6",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+6"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=6e7c588a8d15a22b&userId=13149&flsign=c7da8c952974b6b654c8fddc1a0a837e&ext=.m3u8",
    title: "视频7",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+7"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=daa5b51f1382c24f&userId=13149&flsign=c8919b1c3e5c678c7aae230cc27c6298&ext=.m3u8",
    title: "视频8",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+8"
  },
  // 新增第一组视频
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=4ccb02d295dcfc2d&userId=13149&flsign=94f50f7ef8d02bc1a8011c380d031e76&ext=.m3u8",
    title: "视频9",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+9"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=0e976fe2dc4c68e4&userId=13149&flsign=705fdba311e3fc78b299102590700e3b&ext=.m3u8",
    title: "视频10",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+10"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=067f262e87947a60&userId=13149&flsign=dc649b5ebff078aaea5122e612397a4e&ext=.m3u8",
    title: "视频11",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+11"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=387965ee3ea6c91d&userId=13149&flsign=f74cbb1abceee01a40b4dd6a30bbc1cd&ext=.m3u8",
    title: "视频12",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+12"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=ad4f8dc44a02f785&userId=13149&flsign=ed040e029c194b2310733ad2b1349509&ext=.m3u8",
    title: "视频13",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+13"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=449c51622d43d269&userId=13149&flsign=e1c060a8a012de1686fb60c5005f75ab&ext=.m3u8",
    title: "视频14",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+14"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=8a0a0fe9c1ae3a3b&userId=13149&flsign=2d1f27944dea536f932f89a2d7d71491&ext=.m3u8",
    title: "视频15",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+15"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=971108a520b76607&userId=13149&flsign=0acfe0b3eade466ddfe12effb93aafb0&ext=.m3u8",
    title: "视频16",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+16"
  },
  // 新增第二组视频
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=8d090d19ab401e1a&userId=13149&flsign=b426a98cb65492033cc0510a18fb0db7&ext=.m3u8",
    title: "视频17",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+17"
  },
  {
    type: 'hls',
    src: "https://permalink.dogevideo.com/player/get.m3u8?vcode=4b4286fcc04c31a0&userId=13149&flsign=121c2a099c266721fd3edf8a04bfd7d9&ext=.m3u8",
    title: "视频18",
    thumbnail: "https://via.placeholder.com/400x225/1a1a1a/ffffff?text=Video+18"
  },
]

interface EllipticalVideoCarouselProps {
  className?: string
}

export default function EllipticalVideoCarousel({ className = "" }: EllipticalVideoCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(Math.floor(VIDEOS.length / 2)) // 从中间视频开始
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalVideoItem, setModalVideoItem] = useState<VideoItem | null>(null)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const hlsInstances = useRef<(Hls | null)[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const meteorContainerRef = useRef<HTMLDivElement>(null)
  // 新增：记录每个视频的播放状态
  const videoStates = useRef<{ currentTime: number; wasPlaying: boolean }[]>(
    VIDEOS.map(() => ({ currentTime: 0, wasPlaying: false }))
  )
  
  const animationTime = 500
  
  const videoWidth = 25 // vw
  const videoSpacing = 1.78 // vw
  const videoStep = videoWidth + videoSpacing
  
  // 只使用原始的8个视频
  const totalWidth = VIDEOS.length * videoStep // 容器总宽度
  
  // 创建自然拖尾流星效果
  const createMeteorWithTrail = useCallback(() => {
    if (!meteorContainerRef.current) return
    
    // 流星轨迹：从右上角到左下角，增加随机性
    const startX = window.innerWidth + 100 + Math.random() * 200 // 从屏幕右侧外开始，增加随机性
    const startY = -300 + Math.random() * 200 // 从屏幕上方更高的位置开始（-300到-100）
    const endX = -200 + Math.random() * 150 // 到屏幕左侧外结束，增加随机性
    const endY = window.innerHeight + 100 + Math.random() * 200 // 到屏幕下方外结束，增加随机性
    
    const duration = 3.5 + Math.random() * 1.5 // 随机持续时间3.5-5秒
    const trailLength = 30 + Math.floor(Math.random() * 15) // 随机拖尾长度30-45
    const trailParticles: HTMLElement[] = []
    
    // 创建拖尾粒子（从尾部到头部）
    for (let i = 0; i < trailLength; i++) {
      const particle = document.createElement('div')
      particle.style.position = 'fixed'
      particle.style.left = startX + 'px'
      particle.style.top = startY + 'px'
      particle.style.borderRadius = '50%'
      particle.style.pointerEvents = 'none'
      particle.style.zIndex = '1' // 降低层级，确保在星空之上但在视频之下
      
      // 拖尾粒子的大小和透明度递减（越靠后越小越透明）
      const progress = i / (trailLength - 1)
      const size = 1.5 + (3.5 - 1.5) * (1 - progress) // 从1.5px到3.5px
      const opacity = 0.1 + (0.95 - 0.1) * (1 - progress) // 提高最小透明度从0.1到0.95
      const glowIntensity = 1 - progress * 0.8
      
      particle.style.width = size + 'px'
      particle.style.height = size + 'px'
      particle.style.background = `rgba(255, 255, 255, ${opacity})`
      particle.style.boxShadow = `
        0 0 ${3 * glowIntensity}px rgba(255, 255, 255, ${opacity}), 
        0 0 ${6 * glowIntensity}px rgba(255, 255, 255, ${opacity * 0.8}),
        0 0 ${9 * glowIntensity}px rgba(255, 255, 255, ${opacity * 0.6})`
      
      // 添加到组件内的流星容器，确保只在此组件页面显示
      meteorContainerRef.current.appendChild(particle)
      trailParticles.push(particle)
    }
    
    // 动画时间线
    const tl = gsap.timeline({
      onComplete: () => {
        // 清理所有粒子
        trailParticles.forEach(particle => {
          if (particle.parentNode) {
            particle.parentNode.removeChild(particle)
          }
        })
      }
    })
    
    // 为每个拖尾粒子创建延迟动画，形成自然的拖尾效果
    trailParticles.forEach((particle, index) => {
      const delay = index * 0.01 // 减少粒子延迟到10ms，让流星更快显示
      const progress = index / (trailLength - 1)
      const finalOpacity = 0.1 + (0.95 - 0.1) * (1 - progress)
      
      // 粒子出现动画 - 从更高的初始透明度开始
      tl.fromTo(particle, 
        {
          x: 0,
          y: 0,
          opacity: finalOpacity * 0.3, // 从30%的最终透明度开始，而不是0
          scale: 0.5
        },
        {
          x: endX - startX,
          y: endY - startY,
          opacity: finalOpacity,
          scale: 1,
          duration: duration,
          ease: "power1.out",
          delay: delay
        }, 0
      )
      
      // 粒子消失动画（延迟淡出，确保到达终点）
      tl.to(particle, {
        opacity: 0,
        scale: 0.2,
        duration: 1.2,
        delay: delay,
        ease: "power2.out"
      }, duration - 0.8) // 在接近终点时才开始淡出
    })
    
  }, [])

  // 流星定时器
  useEffect(() => {
    // 创建随机间隔的流星
    const createRandomMeteor = () => {
      createMeteorWithTrail()
      // 随机间隔8-15秒创建下一个流星
      const randomInterval = 8000 + Math.random() * 7000
      setTimeout(createRandomMeteor, randomInterval)
    }

    // 立即创建一个流星用于测试
    createMeteorWithTrail()
    
    // 延迟3-8秒后开始随机流星循环
    const initialDelay = 3000 + Math.random() * 5000
    const initialTimeout = setTimeout(createRandomMeteor, initialDelay)

    // 额外的流星定时器，增加流星密度
    const extraMeteorInterval = setInterval(() => {
      // 30%概率创建额外流星
      if (Math.random() < 0.3) {
        createMeteorWithTrail()
      }
    }, 12000)

    return () => {
      clearTimeout(initialTimeout)
      clearInterval(extraMeteorInterval)
      // 清理所有流星粒子
      if (meteorContainerRef.current) {
        meteorContainerRef.current.innerHTML = ''
      }
    }
  }, [createMeteorWithTrail])

  // 为所有视频设置src以显示第一帧
  useEffect(() => {
    VIDEOS.forEach((videoItem, index) => {
      const video = videoRefs.current[index]
      if (video && videoItem.type === 'hls') {
        if (videoItem.src.includes('.m3u8')) {
          // HLS视频需要创建HLS实例才能显示第一帧
          if (Hls.isSupported()) {
            if (!hlsInstances.current[index]) {
              const hls = new Hls({
                enableWorker: false, // 轻量级实例，用于显示第一帧
                lowLatencyMode: false,
                maxBufferLength: 2,
                maxMaxBufferLength: 4,
                startLevel: -1,
                capLevelToPlayerSize: true
              })
              
              hls.loadSource(videoItem.src)
              hls.attachMedia(video)
              hlsInstances.current[index] = hls
              
              hls.on(Hls.Events.MANIFEST_PARSED, () => {
                // 恢复之前的播放位置，如果是第一次则显示第一帧
                const savedTime = videoStates.current[index].currentTime
                video.currentTime = savedTime
              })
              
              hls.on(Hls.Events.FRAG_LOADED, () => {
                // 片段加载完成，恢复播放位置
                const savedTime = videoStates.current[index].currentTime
                if (video.currentTime !== savedTime) {
                  video.currentTime = savedTime
                }
              })
            }
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            // Safari原生支持
            video.src = videoItem.src
            video.currentTime = videoStates.current[index].currentTime
          }
        } else {
          // 普通MP4视频
          video.src = videoItem.src
          video.currentTime = videoStates.current[index].currentTime
        }
      }
    })
  }, [])

  // 播放当前视频
  useEffect(() => {
    // 如果弹窗打开，暂停当前视频并保存状态
    if (isModalOpen) {
      const currentVideo = videoRefs.current[currentIndex]
      if (currentVideo) {
        videoStates.current[currentIndex].currentTime = currentVideo.currentTime
        videoStates.current[currentIndex].wasPlaying = !currentVideo.paused
        currentVideo.pause()
      }
      return
    }

    // 处理所有视频
    videoRefs.current.forEach((video, index) => {
      if (video) {
        if (index === currentIndex) {
          // 当前视频：升级HLS配置（如果需要）并播放
          const videoItem = VIDEOS[index]
          if (videoItem.type === 'hls' && hlsInstances.current[index]) {
            const existingHls = hlsInstances.current[index]
            
            // 检查是否需要升级HLS实例
            if (existingHls && existingHls.config.enableWorker === false) {
              // 保存当前播放位置
              videoStates.current[index].currentTime = video.currentTime
              
              // 销毁轻量级实例，创建完整实例
              existingHls.destroy()
              
              const hls = new Hls({
                enableWorker: true, // 启用worker提高性能
                lowLatencyMode: false
              })
              hls.loadSource(videoItem.src)
              hls.attachMedia(video)
              hlsInstances.current[index] = hls
              
              hls.on(Hls.Events.MANIFEST_PARSED, () => {
                // 恢复播放位置并开始播放
                const savedTime = videoStates.current[index].currentTime
                video.currentTime = savedTime
                video.play().catch(() => {})
              })
            } else {
              // HLS实例已经是完整版本，直接播放
              video.play().catch(() => {})
            }
          } else {
            // 普通MP4视频直接播放
            video.play().catch(() => {})
          }
        } else {
          // 非当前视频：保存播放状态并暂停，但不重置到第一帧
          if (!video.paused) {
            videoStates.current[index].currentTime = video.currentTime
            videoStates.current[index].wasPlaying = true
            video.pause()
          }
        }
      }
    })
    
  }, [currentIndex, isModalOpen])

  // 实时更新当前播放视频的进度
  useEffect(() => {
    const updateVideoProgress = () => {
      const currentVideo = videoRefs.current[currentIndex]
      if (currentVideo && !currentVideo.paused) {
        videoStates.current[currentIndex].currentTime = currentVideo.currentTime
      }
    }

    const interval = setInterval(updateVideoProgress, 1000) // 每秒更新一次进度
    
    return () => clearInterval(interval)
  }, [currentIndex])

  // 视频点击处理
  const handleVideoClick = useCallback((videoItem: VideoItem, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isDragging) {
      setModalVideoItem(videoItem)
      setIsModalOpen(true)
    }
  }, [isDragging])

  // 关闭弹窗
  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    setModalVideoItem(null)
  }, [])

  // 拖动处理
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    setDragStart(e.clientX)
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return
    const diff = e.clientX - dragStart
    setDragOffset(diff)
  }, [isDragging, dragStart])

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return
    setIsDragging(false)
    
    const threshold = 50
    if (Math.abs(dragOffset) > threshold) {
      const direction = dragOffset > 0 ? -1 : 1
      setCurrentIndex(prevIndex => {
        let newIndex = prevIndex + direction
        
        // 边界检测，回弹到中间视频
        if (newIndex < 0) {
          // 回弹到中间视频
          newIndex = Math.floor(VIDEOS.length / 2)
        } else if (newIndex >= VIDEOS.length) {
          // 回弹到中间视频
          newIndex = Math.floor(VIDEOS.length / 2)
        }
        
        return newIndex
      })
    }
    
    setDragOffset(0)
  }, [isDragging, dragOffset])

  // 滚轮处理 - 添加防抖和灵敏度控制
  const [lastWheelTime, setLastWheelTime] = useState(0)
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault()
    
    const now = Date.now()
    // 防抖：限制滚轮触发频率，至少间隔300ms
    if (now - lastWheelTime < 300) {
      return
    }
    setLastWheelTime(now)
    
    // 降低灵敏度：需要更大的滚动量才触发
    if (Math.abs(e.deltaY) < 50) {
      return
    }
    
    const direction = e.deltaY > 0 ? 1 : -1
    setCurrentIndex(prevIndex => {
      let newIndex = prevIndex + direction
      
      // 边界检测，回弹到中间视频
      if (newIndex < 0) {
        // 回弹到中间视频
        newIndex = Math.floor(VIDEOS.length / 2)
      } else if (newIndex >= VIDEOS.length) {
        // 回弹到中间视频
        newIndex = Math.floor(VIDEOS.length / 2)
      }
      
      return newIndex
    })
  }, [lastWheelTime])

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  // 添加滚轮事件监听
  useEffect(() => {
    const container = containerRef.current?.parentElement
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false })
      return () => {
        container.removeEventListener('wheel', handleWheel)
      }
    }
  }, [handleWheel])

  // 组件卸载时清理所有HLS实例
  useEffect(() => {
    return () => {
      // 清理所有HLS实例
      hlsInstances.current.forEach((hls, index) => {
        if (hls) {
          hls.destroy()
        }
      })
      hlsInstances.current = []
    }
  }, [])

  return (
    <div className={`relative w-full h-screen overflow-hidden bg-black flex items-center ${className}`}>
      {/* 流星容器 - 只在此组件页面显示 */}
      <div ref={meteorContainerRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 1 }} />

      {/* 椭圆遮罩容器 */}
      <div
        className="absolute w-full overflow-hidden cursor-grab active:cursor-grabbing select-none"
        style={{
          height: 'calc(25vw / 0.72)',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 50, // 确保视频在流星之上，但低于header
          WebkitMask: `url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDQwIiBoZWlnaHQ9IjUwMCIgdmlld0JveD0iMCAwIDE0NDAgNTAwIiBpZD0iaiI+CiAgPHBhdGggZmlsbD0icmdiKDIwMCwyMDAsMjAwKSIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMCAwczI3NS4wNCAxMDAgNzIwIDEwMFMxNDQwIDAgMTQ0MCAwdjUwMHMtMjc1LjA0LTEwMC03MjAtMTAwUzAgNTAwIDAgNTAwVjB6Ii8+Cjwvc3ZnPgo=")`,
          mask: `url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDQwIiBoZWlnaHQ9IjUwMCIgdmlld0JveD0iMCAwIDE0NDAgNTAwIiBpZD0iaiI+CiAgPHBhdGggZmlsbD0icmdiKDIwMCwyMDAsMjAwKSIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMCAwczI3NS4wNCAxMDAgNzIwIDEwMFMxNDQwIDAgMTQ0MCAwdjUwMHMtMjc1LjA0LTEwMC03MjAtMTAwUzAgNTAwIDAgNTAwVjB6Ii8+Cjwvc3ZnPgo=")`,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
          WebkitMaskSize: '100vw',
          maskSize: '100vw'
        }}
        onMouseDown={handleMouseDown}
      >
        {/* 视频容器 */}
        <motion.div
          ref={containerRef}
          className="flex absolute h-full"
          style={{
            width: `${totalWidth}vw`, // 扩展容器宽度
            transform: `translate(${50 - videoWidth/2}vw, 0)`, // 真正居中
            left: `${-currentIndex * videoStep + (dragOffset * 0.05)}vw`,
            zIndex: 50 // 确保视频容器在流星之上
          }}
          animate={{
            left: `${-currentIndex * videoStep}vw`
          }}
          transition={{
            duration: isDragging ? 0 : animationTime / 1000,
            ease: "easeInOut"
          }}
        >
          {VIDEOS.map((videoItem, index) => {
            const isCurrentVideo = index === currentIndex
            
            return (
            <div
              key={index}
              className="relative inline-block cursor-pointer overflow-hidden bg-black"
              style={{
                width: `${videoWidth}vw`,
                height: '100%',
                marginRight: `${videoSpacing}vw`,
                zIndex: 40 // 确保视频div在流星之上但低于header
              }}
              onClick={(e) => handleVideoClick(videoItem, e)}
            >
              {videoItem.type === 'hls' ? (
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el
                    if (el) {
                      el.volume = 0.3 // 设置默认音量为30%
                    }
                  }}
                  className="w-full h-full object-cover transition-transform hover:scale-105"
                  style={{ zIndex: 30 }} // 确保视频元素低于header
                  loop
                  playsInline
                  preload="metadata" // 加载元数据和第一帧
                />
              ) : (
                <iframe
                  src={videoItem.src}
                  className="w-full h-full object-cover transition-transform hover:scale-105"
                  style={{ pointerEvents: 'none', zIndex: 30 }} // 确保iframe在最上层
                  frameBorder="0"
                  allowFullScreen
                />
              )}
            </div>
            )
          })}
        </motion.div>
      </div>

      {/* 视频弹出模态框 */}
      {isModalOpen && modalVideoItem && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center"
          style={{ zIndex: 9999 }}
          onClick={closeModal}
        >
          <div className="relative max-w-4xl max-h-[70vh] w-[70vw] h-[70vh] mx-4">
            <button
              onClick={closeModal}
              className="absolute -top-12 right-0 text-white text-3xl hover:text-gray-300 bg-black bg-opacity-50 rounded-full w-10 h-10 flex items-center justify-center"
              style={{ zIndex: 10000 }}
            >
              ✕
            </button>
            <video
              ref={(video) => {
                if (video && modalVideoItem.src.includes('.m3u8')) {
                  if (Hls.isSupported()) {
                    const hls = new Hls()
                    hls.loadSource(modalVideoItem.src)
                    hls.attachMedia(video)
                    hls.on(Hls.Events.MANIFEST_PARSED, () => {
                      video.play().catch(() => {})
                    })
                  } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = modalVideoItem.src
                    video.play().catch(() => {})
                  }
                }
              }}
              className="w-full h-full object-contain"
              controls
              muted
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  )
} 