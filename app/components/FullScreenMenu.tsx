"use client"

import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './FullScreenMenu.css'
import WebStats from "./WebStats"
import WorkdayCountdown from "./WorkdayCountdown"
import { useLoading } from "../context/LoadingContext"
import { useRouter } from 'next/navigation'

interface FullScreenMenuProps {
  isOpen: boolean
  onClose: () => void
}

interface NavLink {
  href: string;
  label: string;
  img: string;
  newTab?: boolean;
}

const FullScreenMenu: React.FC<FullScreenMenuProps> = ({ isOpen, onClose }) => {
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const componentRootRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // This state controls if the component is in the DOM
  const [isMounted, setIsMounted] = useState(false);

  // --- Animation Logic ---
  useEffect(() => {
    // When isMounted becomes true, create and play the timeline
    if (isMounted) {
      const mainContent = document.querySelector('#main-content-wrapper');
      const menuContent = componentRootRef.current?.querySelector('.fullscreen-menu-content');
      const links = gsap.utils.toArray('.fullscreen-menu-link a, .fullscreen-menu-social a');
      const statsElements = gsap.utils.toArray('.fullscreen-menu-stats');

      if (!mainContent || !menuContent || !links.length) return;

      timeline.current = gsap.timeline({
        paused: true,
        onReverseComplete: () => {
          setIsMounted(false); // Unmount after reverse animation is complete
        }
      });

      timeline.current
        .to(componentRootRef.current, {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', // Full screen reveal
          duration: 0.8,
          ease: 'power3.inOut',
        }, 0)
        .to(menuContent, {
          opacity: 1,
          rotation: 0,
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.8,
          ease: 'power3.inOut',
        }, 0)
        .fromTo(links, {
          y: '50%',
          opacity: 0,
        }, {
          y: '0%',
          opacity: 1,
          duration: 0.8,
          stagger: 0.05,
          ease: 'power3.out',
        }, 0.2) // Start slightly after menu reveal
        .fromTo(statsElements, {
          y: '50%',
          opacity: 0
        },{
          y: '0%',
          opacity: 1,
          duration: 0.8,
          stagger: 0.05,
          ease: 'power3.out',
        }, 0.3); // Start slightly after links
      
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
        // 触发自定义事件，通知菜单正在收缩
        const menuClosingEvent = new Event('menu-closing');
        window.dispatchEvent(menuClosingEvent);
        console.log('触发菜单收缩事件');
        
        timeline.current.reverse();
      }
    }
  }, [isOpen]);

  // Define navigation data here
  const internalLinks: NavLink[] = [
    { href: "/", label: "首页", img: "/fullscreen-sidebar/img-1.jpg" },
    { href: "/explore", label: "Database", img: "/fullscreen-sidebar/img-2.jpg" },
    { href: "/contact", label: "联系", img: "/fullscreen-sidebar/img-3.jpg" },
    { href: "/ring", label: "Ring", img: "/fullscreen-sidebar/img-4.jpg" },
    { href: "/elliptical-carousel", label: "视频轮播", img: "/fullscreen-sidebar/img-1.jpg" },
    { href: "/arc-vision", label: "弧面视野拖动", img: "/fullscreen-sidebar/img-5.jpg" },
  ];

  const externalLinks = [
    { href: "http://172.31.192.1/signin", label: "Dify" },
    { href: "https://apass.ftid.com.cn/std/03011401/08dc5cec-6593-4af6-8de4-8bf200fca00a#/custom-page?nav_code=de83215f-ba61-11ee-b8a4-fa163e0f0e33", label: "明源" },
    { href: "https://www.halo.run/", label: "Halo" },
  ];
  
  const { preloadAndNavigate } = useLoading();

  const handleNavClick = (path: string, newTab: boolean = false) => (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (newTab) {
      window.open(path, '_blank');
      onClose(); // 关闭菜单
    } else {
      // 如果是导航到主页，直接跳转到团队页面
      const navigatePath = path === '/' ? '/team' : path;
      
      // 如果是导航到team页面，设置标记避免误判为刷新
      if (navigatePath === '/team') {
        sessionStorage.setItem('team-navigation', 'true');
      }
      
      // 使用预加载和导航方法
      // 先加载新页面，然后在回调中关闭菜单
      preloadAndNavigate(navigatePath, () => {
        // 页面加载后关闭菜单，触发收缩动画
        onClose();
      });
    }
  };

  const handleExternalClick = (url: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    
    // 对于外部链接，先打开新窗口，再关闭菜单
    window.open(url, '_blank', 'noopener noreferrer');
    onClose();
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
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
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div className="fullscreen-menu-stats"><WebStats /></div>
                  <div className="fullscreen-menu-stats"><WorkdayCountdown /></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="fullscreen-menu-footer">
        </div>
      </div>
    </div>
  )
}

export default FullScreenMenu
