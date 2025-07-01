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
        width: "100vw",
        padding: "1.5rem 1.5rem 1.5rem 1.5rem",
        backgroundColor: "#000",
        color: "#e4e7df",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: "4.5rem",
        marginBottom: "-10px" // 修复底部白条空隙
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
            <a href="mailto:contact@codegrid.com" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>Email</h2>
                </div>
              </div>
            </a>
          </div>
          <div className="footer-social">
            <a href="https://www.youtube.com/@codegrid" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>LinkedIn</h2>
                </div>
              </div>
            </a>
          </div>
          <div className="footer-social">
            <a href="https://www.youtube.com/@codegrid" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>Behance</h2>
                </div>
              </div>
            </a>
          </div>
          <div className="footer-social">
            <a href="https://www.youtube.com/@codegrid" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>Instagram</h2>
                </div>
              </div>
            </a>
          </div>
          <div className="footer-social">
            <a href="https://vimeo.com/codegrid" style={{ color: "#e4e7df", textDecoration: "none" }}>
              <div className="footer-text" style={{ overflow: "hidden" }}>
                <div className="footer-text-content" style={{ display: "inline-block" }}>
                  <h2>Vimeo</h2>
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
              <p className="sm caps">Developed by Codegrid</p>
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