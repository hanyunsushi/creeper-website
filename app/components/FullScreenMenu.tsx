"use client"

import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './FullScreenMenu.css'
import WebStats from "./WebStats"
import WorkdayCountdown from "./WorkdayCountdown"
import { useLoading } from "../context/LoadingContext"

interface FullScreenMenuProps {
  isOpen: boolean
  onClose: () => void
}

const FullScreenMenu: React.FC<FullScreenMenuProps> = ({ isOpen, onClose }) => {
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const componentRootRef = useRef<HTMLDivElement>(null);

  // This state controls if the component is in the DOM
  const [isMounted, setIsMounted] = useState(false);

  // --- Animation Logic ---
  useEffect(() => {
    // When isMounted becomes true, create and play the timeline
    if (isMounted) {
      const mainContent = document.querySelector('#main-content-wrapper');
      const menuContent = componentRootRef.current?.querySelector('.fullscreen-menu-content');
      const links = gsap.utils.toArray('.fullscreen-menu-link a, .fullscreen-menu-social a');

      if (!mainContent || !menuContent || !links.length) return;

      timeline.current = gsap.timeline({
        paused: true,
        onReverseComplete: () => {
          setIsMounted(false); // Unmount after reverse animation is complete
        }
      });

      timeline.current
        .to(mainContent, {
          rotation: 10,
          x: 300,
          y: 450,
          scale: 1.5,
          duration: 1.25,
          ease: 'power4.inOut',
        }, 0)
        .to(componentRootRef.current, {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 175%, 0% 100%)',
          duration: 1.25,
          ease: 'power4.inOut',
        }, 0)
        .to(menuContent, {
          rotation: 0,
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 1.25,
          ease: 'power4.inOut',
        }, 0)
        .to(links, {
          y: '0%',
          opacity: 1,
          duration: 1,
          stagger: 0.1,
          ease: 'power3.out',
        }, 0.5);
      
      timeline.current.play();
    }
    
    return () => {
      timeline.current?.kill(); // Cleanup on unmount
    };
  }, [isMounted]);

  // --- State Control Logic ---
  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
    } else {
      // If it's already mounted, the reverse will be handled by the timeline's onReverseComplete
      // Otherwise, if timeline exists, reverse it.
      if (timeline.current) {
        timeline.current.reverse();
      }
    }
  }, [isOpen]);

  // Define navigation data here
  const internalLinks = [
    { href: "/", label: "首页", img: "/fullscreen-sidebar/img-1.jpg" },
    { href: "/explore", label: "Database", img: "/fullscreen-sidebar/img-2.jpg" },
    { href: "/contact", label: "联系", img: "/fullscreen-sidebar/img-3.jpg" },
    { href: "/shiny-button", label: "铭牌", img: "/fullscreen-sidebar/img-4.jpg", newTab: true },
    { href: "/elliptical-carousel", label: "视频轮播", img: "/fullscreen-sidebar/img-1.jpg" },
  ];

  const externalLinks = [
    { href: "http://172.31.192.1/signin", label: "Dify" },
    { href: "https://apass.ftid.com.cn/std/03011401/08dc5cec-6593-4af6-8de4-8bf200fca00a#/custom-page?nav_code=de83215f-ba61-11ee-b8a4-fa163e0f0e33", label: "明源" },
    { href: "https://www.halo.run/", label: "Halo" },
  ];
  
  const { navigateWithLoading } = useLoading();

  const handleNavClick = (path: string, newTab: boolean = false) => (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (newTab) {
      window.open(path, '_blank');
      onClose();
    } else {
      // 先预加载目标页面，再执行收缩动画
      // 创建一个隐藏的iframe来预加载页面
      const preloadFrame = document.createElement('iframe');
      preloadFrame.style.display = 'none';
      preloadFrame.src = path;
      document.body.appendChild(preloadFrame);
      
      // 设置加载超时，防止加载过久
      const loadTimeout = setTimeout(() => {
        // 如果超时，直接关闭菜单并导航
        document.body.removeChild(preloadFrame);
        onClose();
        
        // 增加延迟以确保收缩动画完全完成
        setTimeout(() => {
          // 如果是导航到首页，设置强制标记确保不显示动画
          if (path === '/') {
            if (typeof window !== 'undefined') {
              // 设置多个标记确保一定会被识别为从其他页面导航
              sessionStorage.setItem('navigatedToHome', 'true');
              localStorage.setItem('hasVisitedOtherPages', 'true');
              // 设置一个强制标记，表示正在从菜单导航
              sessionStorage.setItem('fromMenu', 'true');
            }
          }
          navigateWithLoading(path);
        }, 2000); // 增加延迟时间为2000毫秒
      }, 2000);
      
      // 监听iframe加载完成事件
      preloadFrame.onload = () => {
        clearTimeout(loadTimeout);
        document.body.removeChild(preloadFrame);
        
        // 页面已预加载，现在关闭菜单
        onClose();
        
        // 等待收缩动画完成后再导航
        setTimeout(() => {
          // 如果是导航到首页，设置强制标记确保不显示动画
          if (path === '/') {
            if (typeof window !== 'undefined') {
              // 设置多个标记确保一定会被识别为从其他页面导航
              sessionStorage.setItem('navigatedToHome', 'true');
              localStorage.setItem('hasVisitedOtherPages', 'true');
              // 设置一个强制标记，表示正在从菜单导航
              sessionStorage.setItem('fromMenu', 'true');
            }
          }
          
          // 使用特殊标记，告诉LoadingContext这是预加载过的页面
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('preloaded', path);
          }
          navigateWithLoading(path);
        }, 2000); // 增加延迟时间为2000毫秒
      };
    }
  };

  const handleExternalClick = (url: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onClose();
    
    // 添加延迟确保动画完成
    setTimeout(() => {
      window.open(url, '_blank', 'noopener noreferrer');
    }, 1300);
  };

  const handleLinkMouseOver = (imgSrc: string) => {
    // Simplified, assumes contentRef exists if mounted
    const menuPreviewImgRef = document.querySelector('.fullscreen-menu-preview-img');
    if (!isOpen || !menuPreviewImgRef) return;
  
    const previewImages = menuPreviewImgRef.querySelectorAll("img");
    if (
      previewImages.length > 0 &&
      previewImages[previewImages.length - 1].src.endsWith(imgSrc)
    )
      return;
  
    const newPreviewImg = document.createElement("img");
    newPreviewImg.src = imgSrc;
    newPreviewImg.className = "fullscreen-menu-img";
    newPreviewImg.style.opacity = "0";
    newPreviewImg.style.transform = "scale(1.25) rotate(10deg)";
  
    menuPreviewImgRef.appendChild(newPreviewImg);
  
    const allImages = menuPreviewImgRef.querySelectorAll("img");
    if (allImages.length > 3) {
      for (let i = 0; i < allImages.length - 3; i++) {
        menuPreviewImgRef.removeChild(allImages[i]);
      }
    }
  
    gsap.to(newPreviewImg, {
      opacity: 1,
      scale: 1,
      rotation: 0,
      duration: 0.75,
      ease: "power2.out",
    });
  };

  const handleContentClick = (e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest('a')) {
      onClose();
    }
  };

  if (!isMounted) return null;

  return (
    <div className="fullscreen-menu-overlay" ref={componentRootRef}>
      <div className="fullscreen-menu-content" onClick={handleContentClick}>
        <div className="fullscreen-menu-items">
          <div className="fullscreen-menu-col-lg">
            <div className="fullscreen-menu-preview-img">
                <img src={internalLinks[0].img} alt="preview" className="fullscreen-menu-img" />
            </div>
          </div>
          <div className="fullscreen-menu-col-sm">
            <div className="fullscreen-menu-links">
              {internalLinks.map(link => (
                <div key={link.href} className="fullscreen-menu-link">
                  <a 
                    href={link.href} 
                    data-img={link.img}
                    onClick={handleNavClick(link.href, link.newTab)}
                    onMouseOver={() => handleLinkMouseOver(link.img)}
                  >
                    {link.label}
                  </a>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
              <div className="fullscreen-menu-socials">
                  {externalLinks.map(link => (
                      <div key={link.href} className="fullscreen-menu-social">
                          <a 
                              href={link.href}
                              onClick={handleExternalClick(link.href)}
                          >
                              {link.label}
                          </a>
                      </div>
                  ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                <WebStats />
                <WorkdayCountdown />
              </div>
            </div>
          </div>
        </div>
        <div className="fullscreen-menu-footer">
          <div className="fullscreen-menu-col-lg">
            <a href="#">Hinaw + Partners</a>
          </div>
          <div className="fullscreen-menu-col-sm" style={{ display: 'flex', justifyContent: 'flex-end', gap: '2rem' }}>
             <a href="#">Origin</a>
             <a href="#">Join Signal</a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FullScreenMenu
