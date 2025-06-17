"use client"

import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { FrameComponent } from "@/app/components/FrameComponent"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"

const GRID_SIZE = 12
const CELL_SIZE = 60 // pixels per grid cell

// 环湾城视频源 - 更新为m3u8格式
const VIDEOS = [
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=4b4286fcc04c31a0&userId=13149&flsign=121c2a099c266721fd3edf8a04bfd7d9&ext=.m3u8",
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=8d090d19ab401e1a&userId=13149&flsign=b426a98cb65492033cc0510a18fb0db7&ext=.m3u8",
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=971108a520b76607&userId=13149&flsign=0acfe0b3eade466ddfe12effb93aafb0&ext=.m3u8",
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=8a0a0fe9c1ae3a3b&userId=13149&flsign=2d1f27944dea536f932f89a2d7d71491&ext=.m3u8",
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=449c51622d43d269&userId=13149&flsign=e1c060a8a012de1686fb60c5005f75ab&ext=.m3u8",
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=ad4f8dc44a02f785&userId=13149&flsign=ed040e029c194b2310733ad2b1349509&ext=.m3u8",
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=387965ee3ea6c91d&userId=13149&flsign=f74cbb1abceee01a40b4dd6a30bbc1cd&ext=.m3u8",
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=067f262e87947a60&userId=13149&flsign=dc649b5ebff078aaea5122e612397a4e&ext=.m3u8",
  "https://permalink.dogevideo.com/player/get.m3u8?vcode=0e976fe2dc4c68e4&userId=13149&flsign=705fdba311e3fc78b299102590700e3b&ext=.m3u8",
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
  const [scale, setScale] = useState(1)
  const containerRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  // 添加缩放逻辑，确保在不同窗口大小下正确显示
  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current || !sectionRef.current || !contentRef.current) return;
      
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const aspectRatio = windowWidth / windowHeight;
      
      // 设置section为视口高度，确保独占整个视窗
      sectionRef.current.style.height = '100vh';
      sectionRef.current.style.display = 'flex';
      sectionRef.current.style.alignItems = 'center';
      sectionRef.current.style.justifyContent = 'center';
      sectionRef.current.style.boxSizing = 'border-box'; // 确保padding不会增加元素总宽度
      sectionRef.current.style.overflow = 'hidden'; // 防止内容溢出
      
      // 确保固定的边距 - 根据窗口比例动态调整
      let paddingVertical = '4rem'; // 默认上下内边距
      let paddingHorizontal = '4rem'; // 默认左右内边距
      
      // 极端窗口比例下调整内边距
      if (aspectRatio < 0.6) { // 非常窄的窗口
        paddingVertical = '2rem';
        paddingHorizontal = '0.5rem'; // 极窄窗口几乎不设置左右边距
      } else if (aspectRatio > 2.5) { // 非常宽的窗口
        paddingVertical = '3rem';
        paddingHorizontal = '3rem';
      } else if (windowWidth < 640) { // 极小屏幕设备
        paddingVertical = '1rem';
        paddingHorizontal = '0.5rem';
      } else if (windowWidth < 768) { // 小屏幕设备
        paddingVertical = '2rem';
        paddingHorizontal = '1rem';
      } else if (windowWidth < 1024) { // 中等屏幕设备
        paddingVertical = '3rem';
        paddingHorizontal = '2rem';
      }
      
      sectionRef.current.style.paddingTop = paddingVertical;
      sectionRef.current.style.paddingBottom = paddingVertical;
      sectionRef.current.style.paddingLeft = paddingHorizontal;
      sectionRef.current.style.paddingRight = paddingHorizontal;
      
      // 计算内容区域的可用高度和宽度
      const paddingVerticalPx = parseFloat(paddingVertical) * 16; // 转换rem为px
      const paddingHorizontalPx = parseFloat(paddingHorizontal) * 16; // 转换rem为px
      const availableHeight = windowHeight - paddingVerticalPx * 2; // 减去上下padding
      const availableWidth = windowWidth - paddingHorizontalPx * 2; // 减去左右padding
      
      // 计算最佳缩放比例
      const idealWidth = Math.min(availableWidth, 2000); // 使用可用宽度而不是窗口宽度
      const widthScale = idealWidth / 1200;
      const contentHeight = 600; // 默认内容高度
      const heightScale = availableHeight / contentHeight;
      
      // 根据窗口大小应用不同的缩放策略
      let newScale;
      
      if (windowWidth < 1200 || windowHeight < 700) {
        // 选择合适的缩放比例，确保内容完全显示
        newScale = Math.min(
          Math.max(widthScale, 0.5), // 宽度缩放不小于0.5
          Math.max(heightScale, 0.5)  // 高度缩放不小于0.5
        );
        
        // 极端窗口比例下的额外调整
        if (aspectRatio < 0.6) { // 非常窄的窗口
          newScale = Math.min(newScale, 0.7); // 限制最大缩放，避免内容过大
        } else if (aspectRatio > 2.5) { // 非常宽的窗口
          newScale = Math.max(newScale, 0.6); // 确保内容不会太小
        }
        
        setScale(newScale);
        
        // 应用缩放样式，保持原始边距
        containerRef.current.style.transform = `scale(${newScale})`;
        containerRef.current.style.transformOrigin = 'center center';
        
        // 设置固定宽度而不是百分比，确保边距一致
        containerRef.current.style.width = '1200px';
        containerRef.current.style.maxWidth = '1200px';
        containerRef.current.style.overflow = 'hidden'; // 防止内容溢出
        
        // 完全移除内部内边距，因为我们已经在section级别设置了边距
        contentRef.current.style.paddingLeft = '0';
        contentRef.current.style.paddingRight = '0';
        
        // 调整内部元素高度，确保在缩放后仍然适应视口
        const leftColumn = containerRef.current.querySelector('.left-column') as HTMLElement;
        const rightColumn = containerRef.current.querySelector('.right-column') as HTMLElement;
        
        if (leftColumn && rightColumn) {
          const adjustedHeight = `${availableHeight / newScale}px`;
          leftColumn.style.height = adjustedHeight;
          rightColumn.style.height = adjustedHeight;
          leftColumn.style.minHeight = 'auto';
          rightColumn.style.minHeight = 'auto';
        }
      } else {
        // 重置缩放
        setScale(1);
        containerRef.current.style.transform = '';
        containerRef.current.style.width = '100%';
        containerRef.current.style.maxWidth = '2000px';
        contentRef.current.style.paddingLeft = '0';
        contentRef.current.style.paddingRight = '0';
        
        // 重置内部元素高度
        const leftColumn = containerRef.current.querySelector('.left-column') as HTMLElement;
        const rightColumn = containerRef.current.querySelector('.right-column') as HTMLElement;
        
        if (leftColumn && rightColumn) {
          const paddingInRem = parseFloat(paddingVertical);
          const heightValue = `calc(100vh - ${paddingInRem * 2}rem)`;
          leftColumn.style.height = heightValue;
          rightColumn.style.height = heightValue;
          leftColumn.style.minHeight = '600px';
          rightColumn.style.minHeight = '600px';
        }
      }
    };
    
    // 初始计算
    updateScale();
    
    // 添加窗口大小变化的事件监听器
    window.addEventListener('resize', updateScale);
    
    // 清理函数
    return () => window.removeEventListener('resize', updateScale);
  }, []);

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
    <section 
      ref={sectionRef}
      className="bg-transparent w-full relative overflow-hidden"
      style={{ 
        height: '100vh', 
        margin: 0, 
        padding: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box'
      }}
    >
      <div 
        ref={containerRef}
        className="mx-auto"
        style={{
          transformOrigin: 'center center',
          transition: 'transform 0.3s ease',
          maxWidth: '2000px',
          width: '100%',
          overflow: 'hidden' // 防止内容溢出
        }}
      >
        <div 
          ref={contentRef}
          className="w-full flex flex-row justify-center items-stretch gap-8"
        >
          {/* 左侧文字栏 */}
          <div className="flex flex-col justify-center w-1/3 space-y-4 left-column" style={{ minHeight: "600px", height: "calc(100vh - 8rem)" }}>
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
            
            <div className="text-white/70 space-y-6 max-w-md overflow-y-auto" style={{ maxHeight: "40vh" }}>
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
          <div className="w-2/3 space-y-4 right-column" style={{ minHeight: "600px", height: "calc(100vh - 8rem)" }}>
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
                height: "100%",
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
                      autoplayMode="hover"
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
      </div>
    </section>
  )
}
