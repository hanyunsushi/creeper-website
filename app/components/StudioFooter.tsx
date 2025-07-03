"use client";
import { useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const StudioFooter = () => {
  const footerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!footerRef.current) return;

      const textElements = footerRef.current.querySelectorAll(".footer-text");

      textElements.forEach((element) => {
        const textContent = element.querySelector(".footer-text-content");
        if (textContent) {
          gsap.set(textContent, {
            y: "100%",
          });
        }
      });

      ScrollTrigger.create({
        trigger: footerRef.current,
        start: "top 80%",
        onEnter: () => {
          textElements.forEach((element, index) => {
            const textContent = element.querySelector(".footer-text-content");
            if (textContent) {
              gsap.to(textContent, {
                y: "0%",
                duration: 0.8,
                delay: index * 0.1,
                ease: "power3.out",
              });
            }
          });
        },
      });
    },
    { scope: footerRef }
  );

  return (
    <div 
      className="footer" 
      ref={footerRef}
      style={{
        position: "relative",
        width: "100%",
        padding: "1.5rem 1.5rem 1.5rem 1.5rem",
        backgroundColor: "#000",
        color: "#e4e7df",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: "4.5rem",
        marginBottom: "-20px",
        boxSizing: "border-box"
      }}
    >
      <div 
        className="footer-socials"
        style={{
          display: "flex",
          gap: "3rem",
          alignItems: "flex-end"
        }}
      >
        <div 
          className="fs-col-lg"
          style={{ flex: 2 }}
        ></div>
        <div 
          className="fs-col-sm"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column"
          }}
        >
          <div 
            className="fs-header"
            style={{
              marginBottom: "1.5rem",
              color: "#666666"
            }}
          >
            <div className="footer-text" style={{ overflow: "hidden" }}>
              <div className="footer-text-content" style={{ display: "inline-block" }}>
                <p className="sm caps">( Socials )</p>
              </div>
            </div>
          </div>
          <div className="footer-social">
            <a href="https://space.bilibili.com/317189248?spm_id_from=888.127338.0.0" target="_blank" rel="noopener noreferrer" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>Bilibili</h2>
                </div>
              </div>
            </a>
          </div>
          <div className="footer-social">
            <a href="https://weibo.com" target="_blank" rel="noopener noreferrer" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>Weibo</h2>
                </div>
              </div>
            </a>
          </div>
          <div className="footer-social">
            <a href="https://www.tiktok.com" target="_blank" rel="noopener noreferrer" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>Tiktok</h2>
                </div>
              </div>
            </a>
          </div>
          <div className="footer-social">
            <a href="https://www.instagram.com/pseudo_c.d/" target="_blank" rel="noopener noreferrer" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>Instagram</h2>
                </div>
              </div>
            </a>
          </div>
          <div className="footer-social">
            <a href="https://weixin.qq.com" target="_blank" rel="noopener noreferrer" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>WeChat</h2>
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>

      <div 
        className="footer-copy"
        style={{
          display: "flex",
          gap: "3rem",
          alignItems: "flex-end"
        }}
      >
        <div 
          className="fc-col-lg"
          style={{ flex: 2 }}
        >
          <div className="footer-text" style={{ overflow: "hidden" }}>
            <div className="footer-text-content" style={{ display: "inline-block" }}>
              <p className="sm caps">Developed by Hinaw</p>
            </div>
          </div>
        </div>
        <div 
          className="fc-col-sm"
          style={{ flex: 1 }}
        >
          <div className="footer-text" style={{ overflow: "hidden" }}>
            <div className="footer-text-content" style={{ display: "inline-block" }}>
              <p className="sm caps">&copy; 2025 All Rights Reserved</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudioFooter; 