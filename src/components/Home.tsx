import React, { useEffect, useRef } from 'react';
import './Home.css';

const Home: React.FC = () => {
  const welcomeRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.1 }
    );

    if (welcomeRef.current) observer.observe(welcomeRef.current);
    if (aboutRef.current) observer.observe(aboutRef.current);

    return () => observer.disconnect();
  }, []);

  // 确保hero组件在任何设备上都占满整个视窗并居中
  useEffect(() => {
    const setViewHeight = () => {
      // 获取视窗高度和宽度
      const vh = window.innerHeight * 0.01;
      const vw = window.innerWidth * 0.01;
      // 设置CSS变量，以便在CSS中使用
      document.documentElement.style.setProperty('--vh', `${vh}px`);
      document.documentElement.style.setProperty('--vw', `${vw}px`);
      
      // 处理顶级容器的样式
      if (homeRef.current) {
        homeRef.current.style.paddingTop = '0';
        homeRef.current.style.paddingBottom = '0';
      }

      // 直接设置welcome元素的高度和居中定位
      if (welcomeRef.current) {
        // 完全占满视窗高度
        welcomeRef.current.style.height = `${window.innerHeight}px`;
        welcomeRef.current.style.minHeight = `${window.innerHeight}px`;
        
        // 确保垂直居中
        welcomeRef.current.style.display = 'flex';
        welcomeRef.current.style.alignItems = 'center';
        welcomeRef.current.style.justifyContent = 'center';
        
        // 移除所有可能影响定位的margin
        welcomeRef.current.style.marginTop = '0';
        welcomeRef.current.style.marginBottom = '0';
      }

      // 对于各种窗口比例的特殊处理
      const aspectRatio = window.innerWidth / window.innerHeight;
      
      if (aspectRatio < 0.5 || aspectRatio > 2.5 || window.innerHeight < 600) {
        // 对于极端窗口比例，强制保证hero的视觉效果和位置
        if (welcomeRef.current) {
          welcomeRef.current.style.height = `${window.innerHeight}px`;
          welcomeRef.current.style.minHeight = `${window.innerHeight}px`;
          
          // 额外添加transform以确保精确居中
          welcomeRef.current.style.position = 'relative';
          welcomeRef.current.style.top = '0';
        }
      }
    };
    
    // 初始设置
    setViewHeight();
    
    // 延迟再次设置，确保所有元素加载完成后样式正确应用
    const timeoutId = setTimeout(setViewHeight, 100);
    
    // 添加窗口大小变化事件监听器
    window.addEventListener('resize', setViewHeight);
    window.addEventListener('orientationchange', setViewHeight);
    
    // 清理函数
    return () => {
      window.removeEventListener('resize', setViewHeight);
      window.removeEventListener('orientationchange', setViewHeight);
      clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div id="home" ref={homeRef}>
      {/* Welcome Section */}
      <div className="home_welcome" ref={welcomeRef}>
        <div className="home_welcome_background">
          <div className="hwb_blurball1"></div>
          <div className="hwb_blurball2"></div>
        </div>
        
        <div className="home_welcome_lines">
          <div></div>
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>

        <div className="home_welcome_logo">
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
            <circle cx="50" cy="50" r="35" fill="none" stroke="var(--theme_green)" strokeWidth="2" />
            <text x="50" y="55" textAnchor="middle" fill="var(--theme_green)" fontSize="20" fontFamily="eng">JJ</text>
          </svg>
        </div>

        <div className="home_welcome_main">
          <div className="hwm_title">
            <div><p>VISUAL</p></div>
            <div><p>DESIGNER</p></div>
            <div><p>JIEJ<span>O</span>E</p></div>
          </div>
        </div>

        <div className="home_welcome_nobody">
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
            <circle className="hwv_circle" cx="50" cy="50" r="40" fill="none" stroke="var(--theme_green)" strokeWidth="2" />
            <circle className="hwv_eye" cx="40" cy="40" r="3" />
            <circle className="hwv_eye" cx="60" cy="40" r="3" />
            <path className="hwv_mouse" d="M 40 60 Q 50 70 60 60" fill="none" strokeWidth="2" />
          </svg>
        </div>

        <div className="home_welcome_scrolltip">
          <div className="hws_brand">
            <svg viewBox="0 0 400 800">
              <path className="hws_brand_left" d="M100 200 L200 100 L200 700 L100 600 Z" />
              <path className="hws_brand_right" d="M300 200 L200 100 L200 700 L300 600 Z" />
              <path className="hws_brand_arrow" d="M200 400 L240 360 M200 400 L160 360" strokeWidth="8" />
            </svg>
          </div>
          <p>
            向下滚动<br />
            <span>SCROLL DOWN</span>
          </p>
        </div>
      </div>

      {/* About Section */}
      <div className="home_about" ref={aboutRef}>
        <div className="home_about_content">
          <div className="hac_title" text="ABOUT">ABOUT</div>
          <p className="hac_introduce">
            我是JIEJOE，一名专注于视觉设计的创意工作者。<br />
            擅长品牌视觉、网页设计、动态图形等领域，<br />
            致力于通过设计传达独特的视觉语言和用户体验。<br />
            <br />
            每一个项目都是对美学和功能的完美平衡追求，<br />
            希望通过设计为用户带来惊喜和愉悦的体验。
          </p>
          <div className="hac_line">
            <svg viewBox="0 0 400 200">
              <path d="M0 100 Q100 50 200 100 T400 100" />
            </svg>
          </div>
        </div>
      </div>

      {/* Portrait Section */}
      <div className="home_portrait">
        <div className="home_portrait_textline">
          <div></div>
          <p>VISUAL</p>
          <div></div>
          <p>DESIGNER</p>
          <div></div>
        </div>
        
        <div className="home_portrait_main">
          <div className="hpm_imgbox">
            <img src="/images/portrait.jpg" alt="JIEJOE Portrait" />
          </div>
          <div className="home_portrait_line">
            <div></div>
          </div>
        </div>

        <div className="home_portrait_textline">
          <div></div>
          <p>CREATIVE</p>
          <div></div>
          <p>ARTIST</p>
          <div></div>
        </div>
      </div>

      {/* Works Section */}
      <div className="home_works">
        <div className="home_works_title">
          <p>SELECTED WORKS</p>
          <div className="home_works_line"></div>
        </div>
        <p className="home_works_zh">精选作品</p>
        <p className="home_works_eng">CREATIVE PORTFOLIO SHOWCASE</p>
      </div>

      {/* Videos Section */}
      <div className="home_videotitle">
        <div className="home_videotitle_text">VIDEOS</div>
        <div className="home_videotitle_textline">VIDEOS</div>
        <div className="home_videotitle_frames">
          <div className="hvf_frame">
            <div className="hvf_frame_img">
              <img src="/images/video1.jpg" alt="Video 1" />
            </div>
            <div className="hvf_frame_img">
              <img src="/images/video2.jpg" alt="Video 2" />
            </div>
            <div className="hvf_frame_img">
              <img src="/images/video3.jpg" alt="Video 3" />
            </div>
          </div>
        </div>
      </div>

      {/* Photos Section */}
      <div className="home_photos">
        <div className="home_photos_box">
          <div className="hpb_title">PHOTOS</div>
          <div className="home_photos_plates">
            <div className="hpp_plate hpp_plate1">
              <img src="/images/photo1.jpg" alt="Photo 1" />
            </div>
            <div className="hpp_plate hpp_plate2">
              <img src="/images/photo2.jpg" alt="Photo 2" />
            </div>
            <div className="hpp_plate hpp_plate3">
              <img src="/images/photo3.jpg" alt="Photo 3" />
            </div>
            <div className="hpp_top">
              <div className="hpp_top_arm">
                <svg viewBox="0 0 200 400">
                  <g>
                    <path d="M100 0 L100 300" strokeWidth="8" stroke="var(--theme_black)" />
                    <g className="hpp_top_arm_hand">
                      <circle cx="100" cy="300" r="20" fill="var(--theme_black)" />
                    </g>
                  </g>
                </svg>
              </div>
            </div>
          </div>
          <p className="home_photos_tip">DRAG TO VIEW MORE</p>
          <p className="home_photos_time">
            2020 - <span>2024</span>
          </p>
        </div>
      </div>

      {/* Contact Section */}
      <div className="home_contact">
        <div className="home_contact_text">
          <div className="hct_title">
            LET'S<br />
            WORK<br />
            TOGETHER
          </div>
          <img src="/images/star1.svg" alt="" />
          <img src="/images/star2.svg" alt="" />
          <img src="/images/star3.svg" alt="" />
          <img src="/images/star4.svg" alt="" />
        </div>
        
        <div className="home_contact_phone">
          <svg viewBox="0 0 300 200" style={{ width: '100%', height: '100%' }}>
            <rect x="50" y="50" width="200" height="100" rx="20" fill="var(--theme_green)" />
            <text x="150" y="105" textAnchor="middle" fill="var(--theme_black)" fontSize="16" fontFamily="eng">CONTACT</text>
          </svg>
        </div>
        
        <div className="home_contact_bottom"></div>
      </div>

      {/* Bottom Section */}
      <div className="home_bottom">
        <div className="home_bottom_messages">
          <div className="hbm_message">
            <img src="/images/email.svg" alt="Email" />
            <p>
              <span>EMAIL</span>
              hello@jiejoe.com
            </p>
          </div>
        </div>
        
        <div className="home_bottom_bottom">
          <div className="hbb_menu">
            <p>HOME</p>
            <p>VIDEOS</p>
            <p>PHOTOS</p>
            <p>CONTACT</p>
          </div>
          <a href="#" className="hbb_link">© 2024 JIEJOE. ALL RIGHTS RESERVED.</a>
        </div>
      </div>
    </div>
  );
};

export default Home; 