"use client";

import React, { useEffect, useRef, useState } from 'react';
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import SplitType from "split-type";
import './LoginPage.css';
import { useHeaderVisibility } from '../context/HeaderVisibilityContext';

// Data from projects.js, integrated directly into the component
const projectsData = [
  { name: "Lunar Eclipse", director: "Amelia Crawford", location: "Toronto, ON" },
  { name: "Visitor Quarters", director: "Marcus Reynolds", location: "Vancouver Studio, BC" },
  { name: "Celestial", director: "Nina Liu // Weston", location: "Austin, TX" },
  { name: "Streamwave Original", director: "Dylan Pierce", location: "Sunset Studios - Miami" },
  { name: "Viewfinder", director: "Javier // Rodriguez", location: "BLANK Studios - Chicago" },
  { name: "Rhythm Collective", director: "Sophia // Chen", location: "London, UK" },
  { name: "Urban Odyssey", director: "Leo Thompson", location: "Pioneer Studios - Seattle" },
  { name: "Prism No. 1", director: "Taylor // McKnight", location: "Private Estate - Sedona" },
  { name: "Vision Quest", director: "Spencer // Hudson", location: "Elevation - Denver" },
  { name: "Wavelength", director: "Kai Nakamura", location: "San Francisco, CA" },
  { name: "Desert Horizon", director: "Olivia", location: "New Mexico" },
  { name: "Spectrum", director: "Ellis // Moss", location: "Harmony Studio - Montreal" },
  { name: "Vision Quest II", director: "Hudson // Wright", location: "Elevation Studios - Denver" },
  { name: "Auteur", director: "Leo Thompson", location: "Berlin, DE" },
  { name: "Capsule X Design", director: "Sophia // Chen", location: "Neon House - Brooklyn" },
  { name: "Pulse", director: "Callum // Winters", location: "Echo Pavilion - Portland" },
];


const LoginPage: React.FC = () => {
  const componentRef = useRef<HTMLDivElement>(null);
  const { setHeaderVisible } = useHeaderVisibility();
  const [isNavigatedFrom, setIsNavigatedFrom] = useState(false);
  const [isMenuClosing, setIsMenuClosing] = useState(false);

  // 添加滚动控制
  useEffect(() => {
    // 禁用页面滚动
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.height = '100vh';
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';
    
    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.height = 'auto';
      document.documentElement.style.overflow = 'unset';
      document.documentElement.style.height = 'auto';
    };
  }, []);

  // 检测菜单收缩状态
  useEffect(() => {
    // 使用自定义事件来监听菜单状态
    const handleMenuClosing = () => {
      console.log('菜单正在收缩，暂时阻止主页动画');
      setIsMenuClosing(true);
      
      // 菜单收缩动画大约需要1.3秒完成
      setTimeout(() => {
        setIsMenuClosing(false);
        console.log('菜单收缩完成，允许主页动画');
      }, 1500); // 设置稍长一点的时间，确保菜单完全收缩
    };
    
    // 监听自定义事件
    window.addEventListener('menu-closing', handleMenuClosing);
    
    return () => {
      window.removeEventListener('menu-closing', handleMenuClosing);
    };
  }, []);

  // 检测是否是从其他页面导航过来的
  useEffect(() => {
    // 使用 performance API 检查导航类型
    if (typeof window !== 'undefined') {
      // 首先检查sessionStorage中是否有标记
      const navigatedToHome = sessionStorage.getItem('navigatedToHome');
      if (navigatedToHome === 'true') {
        setIsNavigatedFrom(true);
        console.log('检测到从其他页面导航到主页的标记，不播放动画');
        // 清除标记
        sessionStorage.removeItem('navigatedToHome');
        return;
      }
      
      // 如果没有标记，使用performance API检查
      if (window.performance) {
        const navigationEntries = performance.getEntriesByType('navigation');
        if (navigationEntries.length > 0) {
          const navType = (navigationEntries[0] as PerformanceNavigationTiming).type;
          // 如果是通过导航而来（而非刷新或直接访问）
          if (navType === 'navigate') {
            // 检查 referrer 是否来自同一域名
            if (document.referrer && document.referrer.includes(window.location.hostname)) {
              setIsNavigatedFrom(true);
              console.log('从其他页面导航而来，不播放动画');
            }
          }
        }
      }
    }
  }, []);

  useEffect(() => {
    gsap.registerPlugin(CustomEase);
    
    const context = gsap.context(() => {
        // 检查是否应该播放动画
        let hasIntroPlayed = false;
        
        // 检查是否有强制跳过动画的标记
        if (typeof window !== 'undefined' && sessionStorage.getItem('forceSkipAnimation') === 'true') {
          hasIntroPlayed = true;
          console.log('检测到强制跳过动画标记，不播放动画');
        }
        // 如果菜单正在收缩，视为已播放过动画
        else if (isMenuClosing) {
          hasIntroPlayed = true;
          console.log('菜单正在收缩，跳过主页动画');
        }
        // 如果是从其他页面导航过来的，视为已播放过动画
        else if (isNavigatedFrom) {
          hasIntroPlayed = true;
          console.log('从其他页面导航而来，跳过动画');
        } else if (typeof window !== 'undefined') {
          // 否则检查 sessionStorage
          const introPlayedTimestamp = sessionStorage.getItem('introPlayedTimestamp');
          if (introPlayedTimestamp) {
            if (Number(introPlayedTimestamp) > performance.timeOrigin) {
                hasIntroPlayed = true;
            }
          }
        }

        if (hasIntroPlayed) {
            setHeaderVisible(true);
            gsap.set(".overlay", { display: "none" });
            gsap.set(".image-grid .img:not(.hero-img)", { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" });
            gsap.set(".hero-img", { 
                y: -50, 
                scale: 4, 
                clipPath: "polygon(20% 10%, 80% 10%, 80% 90%, 20% 90%)"
            });
            gsap.set(".hero-img img", { scale: 1 });
            gsap.set(".banner-img", { scale: 1, opacity: 1 });
            gsap.set(".banner-img-1", { left: "40%", rotate: -20 });
            gsap.set(".banner-img-2", { left: "60%", rotate: 20 });
            gsap.set("nav", { y: "0%" });
            const titleHeading = new SplitType(".title h1", { 
                types: "words",
                wordClass: "word word-no-clip"
            });
            gsap.set(titleHeading.words, { y: "0%" });
            return;
        }

        setHeaderVisible(false);
        CustomEase.create("hop", "0.9, 0, 0.1, 1");

        const projectsContainer = document.querySelector(".projects");
        const locationsContainer = document.querySelector(".locations");
        const gridImages = gsap.utils.toArray(".img");
        const heroImage = document.querySelector(".img.hero-img");
        const images = gridImages.filter((img) => img !== heroImage);

        const titleHeading = new SplitType(".title h1", { 
            types: "words",
            wordClass: "word word-no-clip"
        });

        const allImageSources = Array.from({ length: 35 }, (_, i) => `/img${i + 1}.jpeg`);

        const getRandomImageSet = () => {
            const shuffled = [...allImageSources].sort(() => 0.5 - Math.random());
            return shuffled.slice(0, 9);
        };

        function initializeDynamicContent() {
            if (!projectsContainer || !locationsContainer) return;
            
            document.querySelectorAll('.project-item, .location-item').forEach(el => el.remove());

            projectsData.forEach((project) => {
                const projectItem = document.createElement("div");
                projectItem.className = "project-item";
                projectItem.innerHTML = `<p>${project.name}</p><p>${project.director}</p>`;
                projectsContainer.appendChild(projectItem);
            });

            projectsData.forEach((project) => {
                const locationItem = document.createElement("div");
                locationItem.className = "location-item";
                locationItem.innerHTML = `<p>${project.location}</p>`;
                locationsContainer.appendChild(locationItem);
            });
        }

        function startImageRotation() {
            const totalCycles = 20;
            for (let cycle = 0; cycle < totalCycles; cycle++) {
                const randomImages = getRandomImageSet();
                gsap.to({}, {
                    duration: 0,
                    delay: cycle * 0.15,
                    onComplete: () => {
                        gridImages.forEach((img, index) => {
                            const imgElement = (img as Element).querySelector("img");
                            if (!imgElement) return;

                            if (cycle === totalCycles - 1 && img === heroImage) {
                                imgElement.src = `/img5.jpeg`;
                                gsap.set(".hero-img img", { scale: 2 });
                            } else {
                                imgElement.src = randomImages[index];
                            }
                        });
                    },
                });
            }
        }

        function setupInitialStates() {
            gsap.set("nav", { y: "-125%" });
            gsap.set(titleHeading.words, { y: "110%" });
        }
        
        function createAnimationTimelines() {
            const overlayTimeline = gsap.timeline();
            const imagesTimeline = gsap.timeline();

            // 确保动画开始前文本元素已经准备好
            gsap.set(".logo-line-1, .logo-line-2", { 
                padding: "0.1em 0.2em", 
                overflow: "visible",
                width: "auto"
            });
            
            // 确保标题文本可见
            gsap.set(".title h1", {
                padding: "0.2em",
                margin: "-0.2em",
                overflow: "visible",
                width: "auto"
            });

            overlayTimeline.to(".logo-line-1", { backgroundPosition: "0% 0%", color: "#fff", duration: 1, ease: "none", delay: 0.5 })
                .to(".logo-line-2", { backgroundPosition: "0% 0%", color: "#fff", duration: 1, ease: "none" }, "-=0.5")
                .to([".projects-header", ".project-item"], { opacity: 1, duration: 0.15, stagger: 0.075, delay: 1 })
                .to([".locations-header", ".location-item"], { opacity: 1, duration: 0.15, stagger: 0.075 }, "<")
                .to(".project-item", { color: "#fff", duration: 0.15, stagger: 0.075 })
                .to(".location-item", { color: "#fff", duration: 0.15, stagger: 0.075 }, "<")
                .to([".projects-header", ".project-item"], { opacity: 0, duration: 0.15, stagger: 0.075 })
                .to([".locations-header", ".location-item"], { opacity: 0, duration: 0.15, stagger: 0.075 }, "<")
                .to(".overlay", { opacity: 0, duration: 0.5, delay: 1.5, onComplete: () => {
                    gsap.set(".overlay", { display: "none" });
                }});

            imagesTimeline.to(".img", { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 1, delay: 2.5, stagger: 0.05, ease: "hop",
                onStart: () => {
                    setTimeout(() => {
                        startImageRotation();
                        gsap.to(".loader", { opacity: 0, duration: 0.3 });
                    }, 1000);
                },
            })
            .to(images, { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)", duration: 1, delay: 2.5, stagger: 0.05, ease: "hop" })
            .to(".hero-img", { y: -50, duration: 1, ease: "hop" })
            .to(".hero-img", { scale: 4, clipPath: "polygon(20% 10%, 80% 10%, 80% 90%, 20% 90%)", duration: 1.5, ease: "hop",
                onStart: () => {
                    gsap.to(".hero-img img", { scale: 1, duration: 1.5, ease: "hop" });
                    gsap.to(".banner-img", { scale: 1, delay: 0.5, duration: 0.5 });
                    gsap.to("nav", { y: "0%", duration: 1, ease: "hop", delay: 0.25 });
                },
                onComplete: () => {
                  try {
                    sessionStorage.setItem('introPlayedTimestamp', String(Date.now()));
                  } catch (e) {
                    console.error("Failed to set sessionStorage item.", e);
                  }
                  setHeaderVisible(true);
                }
            })
            .to(".banner-img-1", { left: "40%", rotate: -20, duration: 1.5, delay: 0.5, ease: "hop" }, "<")
            .to(".banner-img-2", { left: "60%", rotate: 20, duration: 1.5, ease: "hop" }, "<")
            .to(titleHeading.words, { y: "0%", duration: 1, stagger: 0.02, ease: "hop" }, "-=1");
        }

        initializeDynamicContent();
        setupInitialStates();
        createAnimationTimelines();

    }, componentRef);

    return () => {
      context.revert();
      setHeaderVisible(true);
    };
  }, [setHeaderVisible]);

  // JSX structure from index.html
  return (
    <div ref={componentRef} className="login-page-container">
      <div className="overlay">
        <div className="projects">
          <div className="projects-header">
            <p>Project</p>
            <p>Director</p>
          </div>
        </div>
        <div className="loader">
          <h1 className="logo-line-1">Hinaw</h1>
          <h1 className="logo-line-2">Partners</h1>
        </div>
        <div className="locations">
          <div className="locations-header">
            <p>Location</p>
          </div>
        </div>
      </div>

      <div className="image-grid">
        <div className="grid-row">
          <div className="img"><img src="/img1.jpeg" alt="" /></div>
          <div className="img"><img src="/img2.jpeg" alt="" /></div>
          <div className="img"><img src="/img3.jpeg" alt="" /></div>
        </div>
        <div className="grid-row">
          <div className="img"><img src="/img4.jpeg" alt="" /></div>
          <div className="img hero-img"><img src="/img5.jpeg" alt="" /></div>
          <div className="img"><img src="/img6.jpeg" alt="" /></div>
        </div>
        <div className="grid-row">
          <div className="img"><img src="/img7.jpeg" alt="" /></div>
          <div className="img"><img src="/img8.jpeg" alt="" /></div>
          <div className="img"><img src="/img9.jpeg" alt="" /></div>
        </div>
      </div>

      <nav>
        <div className="links">
          {/* Index and Work links removed as per request */}
        </div>
        <div className="nav-logo">
          {/* Logo removed as per request */}
        </div>
        <div className="links">
        </div>
      </nav>

      <div className="banner-img banner-img-1"><img src="/img7.jpeg" alt="" /></div>
      <div className="banner-img banner-img-2"><img src="/img16.jpeg" alt="" /></div>

      <div className="intro-copy">
        {/* Intro copy removed as per request */}
      </div>

      <div className="title">
        <h1>Hinaw + Partners</h1>
      </div>
    </div>
  );
};

export default LoginPage;
