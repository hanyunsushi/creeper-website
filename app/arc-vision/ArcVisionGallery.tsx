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
      projects.forEach((project) => {
        const texture = textureLoader.load(project.image, () => {
          if (++loadedCount === projects.length) resolve(imageTextures);
        });

        Object.assign(texture, {
          wrapS: THREE.ClampToEdgeWrapping,
          wrapT: THREE.ClampToEdgeWrapping,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
        });

        imageTextures.push(texture);
        textTexturesRef.current.push(createTextTexture(project.title, project.year));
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
    document.body.classList.add("dragging");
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
    document.body.classList.remove("dragging");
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

        const cellX = Math.floor(worldX / config.cellSize);
        const cellY = Math.floor(worldY / config.cellSize);
        const texIndex = Math.floor((cellX + cellY * 3.0) % projects.length);
        const actualIndex = texIndex < 0 ? projects.length + texIndex : texIndex;

        if (projects[actualIndex]?.href) {
          window.location.href = projects[actualIndex].href;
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
    document.addEventListener("contextmenu", (e) => e.preventDefault());

    if (rendererRef.current) {
      rendererRef.current.domElement.addEventListener("mousemove", updateMousePosition);
      rendererRef.current.domElement.addEventListener("mouseleave", () => {
        mousePositionRef.current.x = mousePositionRef.current.y = -1;
        if (planeRef.current?.material && 'uniforms' in planeRef.current.material) {
          (planeRef.current.material as THREE.ShaderMaterial).uniforms.uMousePos.value.set(-1, -1);
        }
      });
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

    rendererRef.current = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    rendererRef.current.setSize(width, height);
    rendererRef.current.setPixelRatio(window.devicePixelRatio);

    const bgColor = rgbaToArray(config.backgroundColor);
    rendererRef.current.setClearColor(
      new THREE.Color(bgColor[0], bgColor[1], bgColor[2]),
      bgColor[3]
    );
    containerRef.current.appendChild(rendererRef.current.domElement);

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

      if (rendererRef.current) {
        rendererRef.current.dispose();
      }

      document.body.classList.remove("dragging");
    };
  }, []);

  return (
    <section 
      ref={containerRef}
      id="gallery"
      style={{
        position: 'relative',
        width: '100vw',
        height: '100svh',
        cursor: 'grab'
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
  );
};

export default ArcVisionGallery; 