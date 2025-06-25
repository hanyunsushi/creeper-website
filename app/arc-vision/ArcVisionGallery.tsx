"use client";

import React, { useEffect, useRef } from 'react';
// @ts-ignore
import * as THREE from "three";
import { projects } from "./data";
import { vertexShader, fragmentShader } from "./shaders";

const config = {
  cellSize: 0.75,
  zoomLevel: 1.25,
  lerpFactor: 0.075,
  borderColor: "rgba(255, 255, 255, 0.15)",
  backgroundColor: "rgba(0, 0, 0, 1)",
  textColor: "rgba(128, 128, 128, 1)",
  hoverColor: "rgba(255, 255, 255, 0)",
};

const ArcVisionGallery: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const planeRef = useRef<THREE.Mesh | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const styleElementRef = useRef<HTMLStyleElement | null>(null);

  // State variables
  const isDraggingRef = useRef(false);
  const isClickRef = useRef(true);
  const clickStartTimeRef = useRef(0);
  const previousMouseRef = useRef({ x: 0, y: 0 });
  const offsetRef = useRef({ x: 0, y: 0 });
  const targetOffsetRef = useRef({ x: 0, y: 0 });
  const mousePositionRef = useRef({ x: -1, y: -1 });
  const zoomLevelRef = useRef(1.0);
  const targetZoomRef = useRef(1.0);
  const textTexturesRef = useRef<THREE.CanvasTexture[]>([]);
  
  // 图片展开状态
  const [expandedImage, setExpandedImage] = React.useState<{
    image: string;
    title: string;
    year: number;
  } | null>(null);

  // 添加样式到head
  const addStyles = () => {
    if (styleElementRef.current) return; // 避免重复添加
    
    const style = document.createElement('style');
    style.id = 'arc-vision-styles';
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes scaleIn {
        from { transform: scale(0.9); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      .arc-vision-dragging {
        cursor: grabbing !important;
        user-select: none !important;
      }
    `;
    document.head.appendChild(style);
    styleElementRef.current = style;
  };

  // 移除样式
  const removeStyles = () => {
    if (styleElementRef.current) {
      document.head.removeChild(styleElementRef.current);
      styleElementRef.current = null;
    }
    // 额外清理可能存在的同名样式
    const existingStyle = document.getElementById('arc-vision-styles');
    if (existingStyle) {
      existingStyle.remove();
    }
  };

  const rgbaToArray = (rgba: string): number[] => {
    const match = rgba.match(/rgba?\(([^)]+)\)/);
    if (!match) return [1, 1, 1, 1];
    return match[1]
      .split(",")
      .map((v, i) =>
        i < 3 ? parseFloat(v.trim()) / 255 : parseFloat(v.trim() || "1")
      );
  };

  const createTextTexture = (title: string, year: number): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;

    ctx.clearRect(0, 0, 2048, 256);
    ctx.font = "80px IBM Plex Mono";
    ctx.fillStyle = config.textColor;
    ctx.textBaseline = "middle";
    ctx.imageSmoothingEnabled = false;

    ctx.textAlign = "left";
    ctx.fillText(title.toUpperCase(), 30, 128);
    ctx.textAlign = "right";
    ctx.fillText(year.toString().toUpperCase(), 2048 - 30, 128);

    const texture = new THREE.CanvasTexture(canvas);
    Object.assign(texture, {
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      flipY: false,
      generateMipmaps: false,
      format: THREE.RGBAFormat,
    });

    return texture;
  };

  const createTextureAtlas = (textures: THREE.Texture[], isText = false): THREE.CanvasTexture => {
    const atlasSize = Math.ceil(Math.sqrt(textures.length));
    const textureSize = 512;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = atlasSize * textureSize;
    const ctx = canvas.getContext("2d")!;

    if (isText) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    textures.forEach((texture, index) => {
      const x = (index % atlasSize) * textureSize;
      const y = Math.floor(index / atlasSize) * textureSize;

      if (isText && (texture as THREE.CanvasTexture).source?.data) {
        ctx.drawImage((texture as THREE.CanvasTexture).source.data, x, y, textureSize, textureSize);
      } else if (!isText && (texture as THREE.Texture).image?.complete) {
        ctx.drawImage((texture as THREE.Texture).image, x, y, textureSize, textureSize);
      }
    });

    const atlasTexture = new THREE.CanvasTexture(canvas);
    Object.assign(atlasTexture, {
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      flipY: false,
    });

    return atlasTexture;
  };

  const loadTextures = (): Promise<THREE.Texture[]> => {
    const textureLoader = new THREE.TextureLoader();
    const imageTextures: THREE.Texture[] = [];
    let loadedCount = 0;

    return new Promise((resolve) => {
      // 确保按顺序加载图片并创建纹理
      projects.forEach((project, index) => {
        console.log(`加载图片 ${index}: ${project.title} - ${project.image}`);
        
        const texture = textureLoader.load(
          project.image, 
          () => {
            console.log(`图片 ${index} 加载完成: ${project.title}`);
            if (++loadedCount === projects.length) {
              console.log("所有图片加载完成");
              resolve(imageTextures);
            }
          },
          undefined, // onProgress 回调
          (err) => console.error(`图片 ${index} 加载失败:`, err) // onError 回调
        );

        Object.assign(texture, {
          wrapS: THREE.ClampToEdgeWrapping,
          wrapT: THREE.ClampToEdgeWrapping,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
        });

        // 确保按顺序添加到数组中
        imageTextures[index] = texture;
        textTexturesRef.current[index] = createTextTexture(project.title, project.year);
      });
    });
  };

  const updateMousePosition = (event: MouseEvent) => {
    if (!rendererRef.current) return;
    const rect = rendererRef.current.domElement.getBoundingClientRect();
    mousePositionRef.current.x = event.clientX - rect.left;
    mousePositionRef.current.y = event.clientY - rect.top;
    if (planeRef.current?.material && 'uniforms' in planeRef.current.material) {
      (planeRef.current.material as THREE.ShaderMaterial).uniforms.uMousePos.value.set(
        mousePositionRef.current.x,
        mousePositionRef.current.y
      );
    }
  };

  const startDrag = (x: number, y: number) => {
    isDraggingRef.current = true;
    isClickRef.current = true;
    clickStartTimeRef.current = Date.now();
    document.body.classList.add("arc-vision-dragging");
    previousMouseRef.current.x = x;
    previousMouseRef.current.y = y;
    setTimeout(() => isDraggingRef.current && (targetZoomRef.current = config.zoomLevel), 150);
  };

  const onPointerDown = (e: MouseEvent) => startDrag(e.clientX, e.clientY);
  
  const onTouchStart = (e: TouchEvent) => {
    e.preventDefault();
    startDrag(e.touches[0].clientX, e.touches[0].clientY);
  };

  const handleMove = (currentX: number, currentY: number) => {
    if (!isDraggingRef.current || currentX === undefined || currentY === undefined) return;

    const deltaX = currentX - previousMouseRef.current.x;
    const deltaY = currentY - previousMouseRef.current.y;

    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      isClickRef.current = false;
      if (targetZoomRef.current === 1.0) targetZoomRef.current = config.zoomLevel;
    }

    targetOffsetRef.current.x -= deltaX * 0.003;
    targetOffsetRef.current.y += deltaY * 0.003;
    previousMouseRef.current.x = currentX;
    previousMouseRef.current.y = currentY;
  };

  const onPointerMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
  
  const onTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    handleMove(e.touches[0].clientX, e.touches[0].clientY);
  };

  const onPointerUp = (event: MouseEvent | TouchEvent) => {
    isDraggingRef.current = false;
    document.body.classList.remove("arc-vision-dragging");
    targetZoomRef.current = 1.0;

    if (isClickRef.current && Date.now() - clickStartTimeRef.current < 200) {
      const endX = 'clientX' in event ? event.clientX : event.changedTouches?.[0]?.clientX;
      const endY = 'clientY' in event ? event.clientY : event.changedTouches?.[0]?.clientY;

      if (endX !== undefined && endY !== undefined && rendererRef.current) {
        const rect = rendererRef.current.domElement.getBoundingClientRect();
        const screenX = ((endX - rect.left) / rect.width) * 2 - 1;
        const screenY = -(((endY - rect.top) / rect.height) * 2 - 1);

        const radius = Math.sqrt(screenX * screenX + screenY * screenY);
        const distortion = 1.0 - 0.08 * radius * radius;

        let worldX =
          screenX * distortion * (rect.width / rect.height) * zoomLevelRef.current +
          offsetRef.current.x;
        let worldY = screenY * distortion * zoomLevelRef.current + offsetRef.current.y;

        // 检查点击是否在右上角区域（屏幕的右上角1/6区域）
        const isInTopRightCorner = 
          screenX > 0.5 && screenY > 0.5;  // 右上角区域

        // 如果点击在右上角区域，不触发展开
        if (isInTopRightCorner) {
          console.log("点击在右上角区域，不触发展开");
          return;
        }

        const cellX = Math.floor(worldX / config.cellSize);
        const cellY = Math.floor(worldY / config.cellSize);
        
        // 修正索引计算，确保正确获取图片
        // 使用绝对值确保索引总是正数，然后取模
        const rowColIndex = Math.abs(cellX) + Math.abs(cellY) * 5; // 使用5作为每行的图片数
        const texIndex = rowColIndex % projects.length;
        
        console.log("点击位置计算:", { worldX, worldY, cellX, cellY, rowColIndex, texIndex });

        // 展开对应的图片而不是跳转
        if (projects[texIndex]) {
          console.log("展开图片:", texIndex, projects[texIndex].title);
          setExpandedImage({
            image: projects[texIndex].image,
            title: projects[texIndex].title,
            year: projects[texIndex].year
          });
        }
      }
    }
  };

  const onWindowResize = () => {
    if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;

    const { offsetWidth: width, offsetHeight: height } = containerRef.current;
    cameraRef.current.updateProjectionMatrix();
    rendererRef.current.setSize(width, height);
    rendererRef.current.setPixelRatio(window.devicePixelRatio);
    if (planeRef.current?.material && 'uniforms' in planeRef.current.material) {
      (planeRef.current.material as THREE.ShaderMaterial).uniforms.uResolution.value.set(width, height);
    }
  };

  // 为了能正确移除事件监听器，需要保存函数引用
  const contextMenuHandler = (e: Event) => e.preventDefault();
  const canvasMouseLeaveHandler = () => {
    mousePositionRef.current.x = mousePositionRef.current.y = -1;
    if (planeRef.current?.material && 'uniforms' in planeRef.current.material) {
      (planeRef.current.material as THREE.ShaderMaterial).uniforms.uMousePos.value.set(-1, -1);
    }
  };

  const setupEventListeners = () => {
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("mousemove", onPointerMove);
    document.addEventListener("mouseup", onPointerUp);
    document.addEventListener("mouseleave", onPointerUp);

    const passiveOpts = { passive: false };
    document.addEventListener("touchstart", onTouchStart, passiveOpts);
    document.addEventListener("touchmove", onTouchMove, passiveOpts);
    document.addEventListener("touchend", onPointerUp, passiveOpts);

    window.addEventListener("resize", onWindowResize);
    document.addEventListener("contextmenu", contextMenuHandler);

    if (rendererRef.current) {
      rendererRef.current.domElement.addEventListener("mousemove", updateMousePosition);
      rendererRef.current.domElement.addEventListener("mouseleave", canvasMouseLeaveHandler);
    }
  };

  const animate = () => {
    animationIdRef.current = requestAnimationFrame(animate);

    offsetRef.current.x += (targetOffsetRef.current.x - offsetRef.current.x) * config.lerpFactor;
    offsetRef.current.y += (targetOffsetRef.current.y - offsetRef.current.y) * config.lerpFactor;
    zoomLevelRef.current += (targetZoomRef.current - zoomLevelRef.current) * config.lerpFactor;

    if (planeRef.current?.material && 'uniforms' in planeRef.current.material) {
      const material = planeRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uOffset.value.set(offsetRef.current.x, offsetRef.current.y);
      material.uniforms.uZoom.value = zoomLevelRef.current;
    }

    if (rendererRef.current && sceneRef.current && cameraRef.current) {
      rendererRef.current.render(sceneRef.current, cameraRef.current);
    }
  };

  const init = async () => {
    if (!containerRef.current) return;

    // 确保容器有尺寸
    const width = containerRef.current.offsetWidth || window.innerWidth;
    const height = containerRef.current.offsetHeight || window.innerHeight;

    sceneRef.current = new THREE.Scene();
    cameraRef.current = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    cameraRef.current.position.z = 1;

    rendererRef.current = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance"
    });
    rendererRef.current.setSize(width, height);
    rendererRef.current.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 限制像素比，提高性能

    const bgColor = rgbaToArray(config.backgroundColor);
    rendererRef.current.setClearColor(
      new THREE.Color(bgColor[0], bgColor[1], bgColor[2]),
      bgColor[3]
    );
    
    // 确保canvas样式不会影响其他元素
    const canvas = rendererRef.current.domElement;
    canvas.style.display = 'block';
    canvas.style.outline = 'none';
    canvas.style.border = 'none';
    
    containerRef.current.appendChild(canvas);

    try {
      const imageTextures = await loadTextures();
      const imageAtlas = createTextureAtlas(imageTextures, false);
      const textAtlas = createTextureAtlas(textTexturesRef.current, true);

      const uniforms = {
        uOffset: { value: new THREE.Vector2(0, 0) },
        uResolution: {
          value: new THREE.Vector2(width, height),
        },
        uBorderColor: {
          value: new THREE.Vector4(...rgbaToArray(config.borderColor)),
        },
        uHoverColor: {
          value: new THREE.Vector4(...rgbaToArray(config.hoverColor)),
        },
        uBackgroundColor: {
          value: new THREE.Vector4(...rgbaToArray(config.backgroundColor)),
        },
        uMousePos: { value: new THREE.Vector2(-1, -1) },
        uZoom: { value: 1.0 },
        uCellSize: { value: config.cellSize },
        uTextureCount: { value: projects.length },
        uImageAtlas: { value: imageAtlas },
        uTextAtlas: { value: textAtlas },
      };

      const geometry = new THREE.PlaneGeometry(2, 2);
      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
      });

      planeRef.current = new THREE.Mesh(geometry, material);
      sceneRef.current.add(planeRef.current);

      setupEventListeners();
      animate();
    } catch (error) {
      console.error('Error initializing arc vision gallery:', error);
    }
  };

  useEffect(() => {
    // 添加样式
    addStyles();
    
    // 页面可见性变化处理
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 页面隐藏时暂停动画
        if (animationIdRef.current) {
          cancelAnimationFrame(animationIdRef.current);
          animationIdRef.current = null;
        }
      } else {
        // 页面显示时恢复动画
        if (!animationIdRef.current && rendererRef.current) {
          animate();
        }
        // 确保样式仍然存在
        addStyles();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // 延迟初始化，确保容器尺寸正确
    const initTimer = setTimeout(() => {
      init();
    }, 100);

    return () => {
      clearTimeout(initTimer);
      
      // Cleanup
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }

      // Remove event listeners
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("mousemove", onPointerMove);
      document.removeEventListener("mouseup", onPointerUp);
      document.removeEventListener("mouseleave", onPointerUp);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onPointerUp);
      window.removeEventListener("resize", onWindowResize);
      document.removeEventListener("contextmenu", contextMenuHandler);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      // 清理Three.js资源
      if (rendererRef.current) {
        // 移除canvas上的事件监听器
        rendererRef.current.domElement.removeEventListener("mousemove", updateMousePosition);
        rendererRef.current.domElement.removeEventListener("mouseleave", canvasMouseLeaveHandler);
        
        // 清理WebGL上下文
        rendererRef.current.dispose();
        rendererRef.current.forceContextLoss();
        
        // 移除DOM元素
        if (containerRef.current && rendererRef.current.domElement.parentNode) {
          containerRef.current.removeChild(rendererRef.current.domElement);
        }
      }

      // 清理场景中的所有对象
      if (sceneRef.current) {
        sceneRef.current.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            if (object.geometry) object.geometry.dispose();
            if (object.material) {
              if (Array.isArray(object.material)) {
                object.material.forEach(material => {
                  if (material.map) material.map.dispose();
                  material.dispose();
                });
              } else {
                if (object.material.map) object.material.map.dispose();
                object.material.dispose();
              }
            }
          }
        });
        sceneRef.current.clear();
      }

      // 清理纹理
      textTexturesRef.current.forEach(texture => {
        if (texture) texture.dispose();
      });
      textTexturesRef.current = [];

      // 清理所有样式和类名
      document.body.classList.remove("arc-vision-dragging");
      document.body.style.cursor = ''; // 重置光标样式
      document.body.style.backgroundColor = ''; // 重置背景色
      document.documentElement.style.backgroundColor = ''; // 重置html背景色
      
      // 重置容器的样式
      if (containerRef.current) {
        containerRef.current.style.cursor = '';
      }
      
      removeStyles();

      // 重置所有引用
      sceneRef.current = null;
      cameraRef.current = null;
      rendererRef.current = null;
      planeRef.current = null;
      animationIdRef.current = null;
    };
  }, []);

  return (
    <>
      <section 
        ref={containerRef}
        id="gallery"
        style={{
          position: 'relative',
          width: '100vw',
          height: '100svh',
          cursor: 'grab',
          backgroundColor: 'black', // 明确设置容器背景色
          overflow: 'hidden'
        }}
      >
        <div 
          className="vignette-overlay"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            background: `radial-gradient(
              ellipse at center,
              transparent 50%,
              rgba(0, 0, 0, 0.1) 70%,
              rgba(0, 0, 0, 0.75) 90%,
              rgba(0, 0, 0, 1) 100%
            )`
          }}
        />
      </section>
      
      {/* 图片展开模态框 */}
      {expandedImage && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            zIndex: 9999,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: 'pointer',
            backdropFilter: 'blur(5px)',
            animation: 'fadeIn 0.3s ease-out'
          }}
          onClick={() => setExpandedImage(null)}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '20px',
              animation: 'scaleIn 0.3s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '80vw',
                maxHeight: '70vh',
                overflow: 'hidden',
                borderRadius: '8px',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
              }}
            >
              <img
                key={expandedImage.image} // 添加key确保图片更新
                src={expandedImage.image}
                alt={expandedImage.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block'
                }}
                onError={(e) => {
                  console.error('图片加载失败:', expandedImage.image);
                  (e.target as HTMLImageElement).src = '/placeholder-logo.svg'; // 加载失败时显示占位图
                }}
              />
            </div>
            <div
              style={{
                textAlign: 'center',
                color: 'white',
                fontFamily: 'IBM Plex Mono, monospace',
                width: '100%'
              }}
            >
              <h2
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  margin: '0 0 8px 0',
                  letterSpacing: '0.5px'
                }}
              >
                {expandedImage.title.toUpperCase()}
              </h2>
              <p
                style={{
                  fontSize: '16px',
                  margin: 0,
                  opacity: 0.8
                }}
              >
                {expandedImage.year}
              </p>
            </div>
            <button
              onClick={() => setExpandedImage(null)}
              style={{
                position: 'absolute',
                top: '-20px',
                right: '-20px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                fontSize: '24px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                (e.target as HTMLButtonElement).style.transform = 'scale(1.1)';
              }}
              onMouseOut={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                (e.target as HTMLButtonElement).style.transform = 'scale(1)';
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
      

    </>
  );
};

export default ArcVisionGallery; 