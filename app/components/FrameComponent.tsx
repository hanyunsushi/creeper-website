"use client"

import { useState, useRef, useEffect } from "react"
import { Slider } from "@/components/ui/slider"

interface FrameComponentProps {
  video: string
  width: string | number
  height: string | number
  className?: string
  corner: string
  edgeHorizontal: string
  edgeVertical: string
  mediaSize: number
  borderThickness: number
  borderSize: number
  onMediaSizeChange: (value: number) => void
  onBorderThicknessChange: (value: number) => void
  onBorderSizeChange: (value: number) => void
  showControls?: boolean
  label?: string
  showFrame?: boolean
  autoplayMode?: "all" | "hover"
  isHovered: boolean
}

export function FrameComponent({
  video,
  width,
  height,
  className,
  corner,
  edgeHorizontal,
  edgeVertical,
  mediaSize,
  borderThickness,
  borderSize,
  onMediaSizeChange,
  onBorderThicknessChange,
  onBorderSizeChange,
  showControls = false,
  label = "",
  showFrame = true,
  autoplayMode = "hover",
  isHovered,
}: FrameComponentProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<any>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isHlsSupported, setIsHlsSupported] = useState(false)

  // 检测是否为m3u8视频
  const isM3u8Video = video.includes('.m3u8')

  // 初始化HLS支持检测
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsHlsSupported(!!window.Hls)
    }
  }, [])

  // HLS视频加载逻辑
  useEffect(() => {
    if (!videoRef.current || !isM3u8Video) return

    const videoElement = videoRef.current

    // 动态加载HLS.js
    const loadHls = async () => {
      if (!window.Hls && isM3u8Video) {
        try {
          const Hls = (await import('hls.js')).default
          window.Hls = Hls
        } catch (error) {
          console.error('Failed to load HLS.js:', error)
          return
        }
      }

      if (window.Hls && window.Hls.isSupported()) {
        // 清理之前的HLS实例
        if (hlsRef.current) {
          hlsRef.current.destroy()
        }

        const hls = new window.Hls({
          enableWorker: false,
          lowLatencyMode: true,
          backBufferLength: 90,
        })

        hlsRef.current = hls
        hls.loadSource(video)
        hls.attachMedia(videoElement)

        hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
          // 仅在悬浮时播放
          if (isHovered) {
            videoElement.play().catch(() => {
              console.log("Autoplay prevented")
            })
          }
        })

        hls.on(window.Hls.Events.ERROR, (event: any, data: any) => {
          if (data.fatal) {
            switch (data.type) {
              case window.Hls.ErrorTypes.NETWORK_ERROR:
                console.log('Fatal network error encountered, try to recover')
                hls.startLoad()
                break
              case window.Hls.ErrorTypes.MEDIA_ERROR:
                console.log('Fatal media error encountered, try to recover')
                hls.recoverMediaError()
                break
              default:
                console.log('Fatal error, cannot recover')
                hls.destroy()
                break
            }
          }
        })
      } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari原生支持
        videoElement.src = video
      }
    }

    loadHls()

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [video, isM3u8Video])

  // 播放控制逻辑
  useEffect(() => {
    if (!videoRef.current) return

    const videoElement = videoRef.current
    const shouldPlay = autoplayMode === "all" || (autoplayMode === "hover" && isHovered)

    if (shouldPlay && !isPlaying) {
      videoElement.play().catch(() => {
        console.log("Autoplay prevented")
      })
      setIsPlaying(true)
    } else if (!shouldPlay && isPlaying) {
      videoElement.pause()
      setIsPlaying(false)
    }
  }, [autoplayMode, isHovered, isPlaying])

  // Calculate the dimensions based on the provided values
  const mediaWidth = 100 * mediaSize
  const inset = borderSize * (1 - mediaSize)
  const borderOffset = borderThickness * 200

  return (
    <div
      className={`relative ${className}`}
      style={{
        width,
        height,
      }}
    >
      {/* Main video content */}
      <div
        style={{
          position: "absolute",
          top: `${inset}%`,
          left: `${inset}%`,
          width: `${mediaWidth}%`,
          height: `${mediaWidth}%`,
          overflow: "hidden",
        }}
      >
        <video
          ref={videoRef}
          src={!isM3u8Video ? video : undefined}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
          loop
          muted
          playsInline
          preload={isM3u8Video ? "none" : "metadata"} // m3u8格式不预加载，普通视频只加载元数据
        />
      </div>

      {showFrame && (
        <>
          {/* Corner frames */}
          <img
            src={corner}
            alt="Corner frame"
            style={{
              position: "absolute",
              top: `${inset - borderOffset}px`,
              left: `${inset - borderOffset}px`,
              width: `${borderSize * 100}%`,
              height: `${borderSize * 100}%`,
              opacity: borderThickness,
              pointerEvents: "none",
            }}
          />
          <img
            src={corner}
            alt="Corner frame"
            style={{
              position: "absolute",
              top: `${inset - borderOffset}px`,
              right: `${inset - borderOffset}px`,
              width: `${borderSize * 100}%`,
              height: `${borderSize * 100}%`,
              transform: "scaleX(-1)",
              opacity: borderThickness,
              pointerEvents: "none",
            }}
          />
          <img
            src={corner}
            alt="Corner frame"
            style={{
              position: "absolute",
              bottom: `${inset - borderOffset}px`,
              left: `${inset - borderOffset}px`,
              width: `${borderSize * 100}%`,
              height: `${borderSize * 100}%`,
              transform: "scaleY(-1)",
              opacity: borderThickness,
              pointerEvents: "none",
            }}
          />
          <img
            src={corner}
            alt="Corner frame"
            style={{
              position: "absolute",
              bottom: `${inset - borderOffset}px`,
              right: `${inset - borderOffset}px`,
              width: `${borderSize * 100}%`,
              height: `${borderSize * 100}%`,
              transform: "scale(-1)",
              opacity: borderThickness,
              pointerEvents: "none",
            }}
          />

          {/* Horizontal edge frames */}
          <img
            src={edgeHorizontal}
            alt="Horizontal edge"
            style={{
              position: "absolute",
              top: `${inset - borderOffset}px`,
              left: "50%",
              transform: "translateX(-50%)",
              width: `${mediaWidth}%`,
              height: `${borderSize * 100}%`,
              opacity: borderThickness,
              pointerEvents: "none",
            }}
          />
          <img
            src={edgeHorizontal}
            alt="Horizontal edge"
            style={{
              position: "absolute",
              bottom: `${inset - borderOffset}px`,
              left: "50%",
              transform: "translateX(-50%) scaleY(-1)",
              width: `${mediaWidth}%`,
              height: `${borderSize * 100}%`,
              opacity: borderThickness,
              pointerEvents: "none",
            }}
          />

          {/* Vertical edge frames */}
          <img
            src={edgeVertical}
            alt="Vertical edge"
            style={{
              position: "absolute",
              left: `${inset - borderOffset}px`,
              top: "50%",
              transform: "translateY(-50%)",
              height: `${mediaWidth}%`,
              width: `${borderSize * 100}%`,
              opacity: borderThickness,
              pointerEvents: "none",
            }}
          />
          <img
            src={edgeVertical}
            alt="Vertical edge"
            style={{
              position: "absolute",
              right: `${inset - borderOffset}px`,
              top: "50%",
              transform: "translateY(-50%) scaleX(-1)",
              height: `${mediaWidth}%`,
              width: `${borderSize * 100}%`,
              opacity: borderThickness,
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {showControls && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            background: "rgba(0, 0, 0, 0.7)",
            padding: "10px",
            borderBottomLeftRadius: "8px",
            borderBottomRightRadius: "8px",
          }}
        >
          <div className="text-white text-sm mb-2">{label}</div>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-white text-xs w-24">Media Size:</span>
              <Slider
                value={[mediaSize]}
                min={0.2}
                max={1}
                step={0.01}
                onValueChange={(values) => onMediaSizeChange(values[0])}
                className="flex-1"
              />
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-white text-xs w-24">Border Thickness:</span>
              <Slider
                value={[borderThickness]}
                min={0}
                max={1}
                step={0.01}
                onValueChange={(values) => onBorderThicknessChange(values[0])}
                className="flex-1"
              />
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-white text-xs w-24">Border Size:</span>
              <Slider
                value={[borderSize]}
                min={0.05}
                max={0.2}
                step={0.01}
                onValueChange={(values) => onBorderSizeChange(values[0])}
                className="flex-1"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Add default export
export default FrameComponent; 