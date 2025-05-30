"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { FrameComponent } from "@/app/components/FrameComponent"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"

const GRID_SIZE = 12
const CELL_SIZE = 60 // pixels per grid cell

// 环湾城视频源
const VIDEOS = [
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/%E6%B7%B1%E5%9C%B3-YI9hDruCRgmMCSjAsTQqS9K6gzhChe.mp4",
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/%E6%96%B0%E8%90%A5%E9%94%80%E4%B8%AD%E5%BF%83-aTkiXM44xGTl797ydMhdBdDZXH0h53.mp4",
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/%E9%80%9A%E8%A7%88-1P4PIRA6kyDvKSJUqN8YvO5N0MYJHb.mp4",
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/%E7%A6%8F%E7%94%B0-SDKdPKRN9pOBWw8OdB6VqTqY4lOLtT.mp4",
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/%E5%98%89%E4%BD%A9%E4%B9%90-0wQpMg0PjDAAPRvw4NxbKCaWhtNdyx.mp4",
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/%E6%88%BF%E9%97%B43-8tRJDYY5Iq5OdcuupUchbrJ78qLVqh.mp4",
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/%E7%90%86%E6%83%B3%E6%B7%B1%E5%9C%B3-%E6%98%A5-OKYmgiK0FOP9eEGxvkhH2Bru2NFx3I.mp4",
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/pet-TRwgwzHNDGuxP0SHRxO1noyE0yMiIu.mp4",
  "https://wpnkpr0sxscxespz.public.blob.vercel-storage.com/%E7%8E%AF%E6%B9%BE%E5%9F%8E/%E4%B8%9A%E4%B8%BB%E8%AF%B4%EF%BD%9C%E6%B7%B1%E6%B8%AF%E5%8F%8C%E5%9F%8E%E5%B7%A5%E4%BD%9C%E7%94%9F%E6%B4%BB%E7%9A%84%E4%B8%9A%E4%B8%BBSuki%E5%92%8CDaniel%EF%BC%8C%E8%AE%B2%E8%BF%B0%E4%BA%86%E4%BB%96%E4%BB%AC%E5%AE%89%E5%AE%B6%E9%87%91%E5%9C%B0%E7%8E%AF%E6%B9%BE%E5%9F%8E%EF%BC%8C%E4%BB%8E%E5%BF%83%E5%8A%A8%E5%88%B0%E5%BF%83%E5%AE%9A%E7%9A%84%E8%BF%87%E7%A8%8B%E3%80%82%23%E7%88%B1%E6%83%85%20%23%E9%87%91%E5%9C%B0%E7%8E%AF%E6%B9%BE%E5%9F%8E%20%23%E8%B1%AA%E5%AE%85%20%23%E6%B7%B1%E5%9C%B3%20%23%E4%BA%BA%E6%96%87%E8%AE%B0%E5%BD%95-PdFtIxz8aFhfThvXM6uN9COruFRNLi.mp4",
] as const

interface Frame {
  id: number
  video: string
  defaultPos: { x: number; y: number; w: number; h: number }
  corner: string
  edgeHorizontal: string
  edgeVertical: string
  mediaSize: number
  borderThickness: number
  borderSize: number
  isHovered: boolean
}

const initialFrames: Frame[] = [
  {
    id: 1,
    video: VIDEOS[0],
    defaultPos: { x: 0, y: 0, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/bcf576df9c38b05f/1_corner_update.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/bcf576df9c38b05f/1_vert_update.png",
    edgeVertical: "https://static.cdn-luma.com/files/bcf576df9c38b05f/1_hori_update.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
  {
    id: 2,
    video: VIDEOS[1],
    defaultPos: { x: 4, y: 0, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/bcf576df9c38b05f/2_corner_update.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/bcf576df9c38b05f/2_vert_update.png",
    edgeVertical: "https://static.cdn-luma.com/files/bcf576df9c38b05f/2_hori_update.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
  {
    id: 3,
    video: VIDEOS[2],
    defaultPos: { x: 8, y: 0, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/3d36d1e0dba2476c/3_Corner_update.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/3d36d1e0dba2476c/3_hori_update.png",
    edgeVertical: "https://static.cdn-luma.com/files/3d36d1e0dba2476c/3_Vert_update.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
  {
    id: 4,
    video: VIDEOS[3],
    defaultPos: { x: 0, y: 4, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/9e67e05f37e52522/4_corner_update.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/9e67e05f37e52522/4_hori_update.png",
    edgeVertical: "https://static.cdn-luma.com/files/9e67e05f37e52522/4_vert_update.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
  {
    id: 5,
    video: VIDEOS[4],
    defaultPos: { x: 4, y: 4, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/9e67e05f37e52522/5_corner_update.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/9e67e05f37e52522/5_hori_update.png",
    edgeVertical: "https://static.cdn-luma.com/files/9e67e05f37e52522/5_verti_update.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
  {
    id: 6,
    video: VIDEOS[5],
    defaultPos: { x: 8, y: 4, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/1199340587e8da1d/6_corner.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/1199340587e8da1d/6_corner-1.png",
    edgeVertical: "https://static.cdn-luma.com/files/1199340587e8da1d/6_vert.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
  {
    id: 7,
    video: VIDEOS[6],
    defaultPos: { x: 0, y: 8, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/b80b5aa00ccc33bd/7_corner.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/b80b5aa00ccc33bd/7_hori.png",
    edgeVertical: "https://static.cdn-luma.com/files/b80b5aa00ccc33bd/7_vert.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
  {
    id: 8,
    video: VIDEOS[7],
    defaultPos: { x: 4, y: 8, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/981e483f71aa764b/8_corner.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/981e483f71aa764b/8_hori.png",
    edgeVertical: "https://static.cdn-luma.com/files/981e483f71aa764b/8_verticle.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
  {
    id: 9,
    video: VIDEOS[8],
    defaultPos: { x: 8, y: 8, w: 4, h: 4 },
    corner: "https://static.cdn-luma.com/files/981e483f71aa764b/9_corner.png",
    edgeHorizontal: "https://static.cdn-luma.com/files/981e483f71aa764b/9_hori.png",
    edgeVertical: "https://static.cdn-luma.com/files/981e483f71aa764b/9_vert.png",
    mediaSize: 1,
    borderThickness: 0,
    borderSize: 80,
    isHovered: false,
  },
]

export default function DynamicFrameLayout() {
  const [frames, setFrames] = useState<Frame[]>(initialFrames)
  const [hovered, setHovered] = useState<{ row: number; col: number } | null>(null)
  const [hoverSize, setHoverSize] = useState(6)
  const [gapSize, setGapSize] = useState(4)
  const [showControls, setShowControls] = useState(false)
  const [cleanInterface, setCleanInterface] = useState(true)
  const [showFrames, setShowFrames] = useState(true)

  const getRowSizes = () => {
    if (hovered === null) {
      return "4fr 4fr 4fr"
    }
    const { row } = hovered
    const nonHoveredSize = (12 - hoverSize) / 2
    return [0, 1, 2].map((r) => (r === row ? `${hoverSize}fr` : `${nonHoveredSize}fr`)).join(" ")
  }

  const getColSizes = () => {
    if (hovered === null) {
      return "4fr 4fr 4fr"
    }
    const { col } = hovered
    const nonHoveredSize = (12 - hoverSize) / 2
    return [0, 1, 2].map((c) => (c === col ? `${hoverSize}fr` : `${nonHoveredSize}fr`)).join(" ")
  }

  const getTransformOrigin = (x: number, y: number) => {
    const vertical = y === 0 ? "top" : y === 4 ? "center" : "bottom"
    const horizontal = x === 0 ? "left" : x === 4 ? "center" : "right"
    return `${vertical} ${horizontal}`
  }

  const updateFrameProperty = (id: number, property: keyof Frame, value: number) => {
    setFrames(frames.map((frame) => (frame.id === id ? { ...frame, [property]: value } : frame)))
  }

  const toggleControls = () => {
    setShowControls(!showControls)
  }

  const toggleCleanInterface = () => {
    setCleanInterface(!cleanInterface)
    if (!cleanInterface) {
      setShowControls(false)
    }
  }

  const updateCodebase = () => {
    console.log("Updating codebase with current values:")
    console.log("Hover Size:", hoverSize)
    console.log("Gap Size:", gapSize)
    console.log("Frames:", frames)
    // Here you would typically make an API call to update the codebase
    // For now, we'll just log the values
  }

  return (
    <section className="bg-background py-16 min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-row justify-center items-stretch gap-8">
        {/* 左侧文字栏 */}
        <div className="flex flex-col justify-center w-1/3 space-y-8">
          <div className="text-left">
            <h1 className="text-6xl font-light text-white mb-4 italic tracking-wide">
              Hinaw
            </h1>
            <h2 className="text-6xl font-light text-white mb-8 italic tracking-wide">
                   +
            </h2>
            <h3 className="text-6xl font-light text-white italic tracking-wide">
              Partners?
            </h3>
          </div>
          
          <div className="text-white/70 space-y-6 max-w-md">
            <p className="text-sm leading-relaxed">
            哎哟我滴妈小白手套AUV好胖好可爱，哈基米莫那买路多阿西噶哈压库哪路，胖宝宝胖宝宝胖宝宝胖宝宝胖宝宝，哈基米哈基米哈基米哈基米哈基米，哎哟我滴妈哎哟我滴妈哎哟我滴妈哈哈哈~~哎哟我滴妈好胖好可爱~~咪！离离原上AUV，一岁一咪咪 叮咚鸡，なんで春日影をやったの！！！！待って 行かないで！
            </p>
            
            <p className="text-sm leading-relaxed">
            楼上下来叮咚带一段打go搞合蒜，哎哟我滴妈哎哟我滴妈哎哟我地 妈~~哈~~哈基米 咪咪基哈，哈基米莫阿西噶哎哟我滴妈~咪咪咪咪咪咪咪咪咪米 咪咪，野火哈基米春风吹又咪，AUV好胖好可爱，小白手套AUVAUVAUVAUV。
            </p>
            
            <p className="text-sm leading-relaxed">
            圆头耄耋永垂不朽。
            </p>
          </div>
        </div>

        {/* 右侧视频区域 */}
        <div className="w-2/3 space-y-4">
          {!cleanInterface && (
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Dynamic Frame Layout</h2>
              <div className="space-x-2">
                <Button onClick={toggleControls}>{showControls ? "Hide Controls" : "Show Controls"}</Button>
                <Button onClick={updateCodebase}>Update Codebase</Button>
                <Button onClick={toggleCleanInterface}>{cleanInterface ? "Show UI" : "Hide UI"}</Button>
              </div>
            </div>
          )}
          {!cleanInterface && showControls && (
            <>
              <div className="space-y-2">
                <label htmlFor="hover-size" className="block text-sm font-medium text-gray-200">
                  Hover Size: {hoverSize}
                </label>
                <Slider
                  id="hover-size"
                  min={4}
                  max={8}
                  step={0.1}
                  value={[hoverSize]}
                  onValueChange={(value) => setHoverSize(value[0])}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="gap-size" className="block text-sm font-medium text-gray-200">
                  Gap Size: {gapSize}px
                </label>
                <Slider
                  id="gap-size"
                  min={0}
                  max={20}
                  step={1}
                  value={[gapSize]}
                  onValueChange={(value) => setGapSize(value[0])}
                />
              </div>
            </>
          )}
          <div
            className="relative w-full h-full"
            style={{
              display: "grid",
              gridTemplateRows: getRowSizes(),
              gridTemplateColumns: getColSizes(),
              gap: `${gapSize}px`,
              transition: "grid-template-rows 0.4s ease, grid-template-columns 0.4s ease",
              minHeight: "600px",
              height: "calc(100vh - 200px)",
            }}
          >
            {frames.map((frame) => {
              const row = Math.floor(frame.defaultPos.y / 4)
              const col = Math.floor(frame.defaultPos.x / 4)
              const transformOrigin = getTransformOrigin(frame.defaultPos.x, frame.defaultPos.y)

              return (
                <motion.div
                  key={frame.id}
                  className="relative"
                  style={{
                    transformOrigin,
                    transition: "transform 0.4s ease",
                    height: "100%",
                  }}
                  onMouseEnter={() => setHovered({ row, col })}
                  onMouseLeave={() => setHovered(null)}
                >
                  <FrameComponent
                    video={frame.video}
                    width="100%"
                    height="100%"
                    className="absolute inset-0"
                    corner={frame.corner}
                    edgeHorizontal={frame.edgeHorizontal}
                    edgeVertical={frame.edgeVertical}
                    mediaSize={frame.mediaSize}
                    borderThickness={frame.borderThickness}
                    borderSize={frame.borderSize}
                    onMediaSizeChange={(value: number) => updateFrameProperty(frame.id, "mediaSize", value)}
                    onBorderThicknessChange={(value: number) => updateFrameProperty(frame.id, "borderThickness", value)}
                    onBorderSizeChange={(value: number) => updateFrameProperty(frame.id, "borderSize", value)}
                    showControls={showControls && !cleanInterface}
                    label={`Frame ${frame.id}`}
                    showFrame={showFrames}
                    isHovered={
                      hovered?.row === Math.floor(frame.defaultPos.y / 4) &&
                      hovered?.col === Math.floor(frame.defaultPos.x / 4)
                    }
                  />
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
