"use client"

import { useRef, useEffect, useState } from "react";
import './styles.css';

export default function ShinyButtonPage() {
  const cameraWidth = 360;
  const cameraHeight = 108;
  const reflectionRef = useRef<HTMLVideoElement>(null);
  const detailsContainerRef = useRef<HTMLDivElement>(null);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [buttonFocus, setButtonFocus] = useState(false);
  const [buttonPressed, setButtonPressed] = useState(false);
  const [fingerprints, setFingerprints] = useState<{ x: number; y: number; id: number }[]>([]);
  const [fpId, setFpId] = useState(0);

  // 管理body的overflow样式
  useEffect(() => {
    // 进入页面时隐藏滚动条
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    // 离开页面时恢复滚动条
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  useEffect(() => {
    if (!reflectionRef.current) return;
    navigator.mediaDevices.getUserMedia({ video: { width: { ideal: cameraWidth }, height: { ideal: cameraHeight }, facingMode: "user" }, audio: false })
      .then(stream => {
        if (reflectionRef.current) {
          reflectionRef.current.srcObject = stream;
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!detailsContainerRef.current) return;
    const handleMouseMove = (event: MouseEvent) => {
      const rect = detailsContainerRef.current!.getBoundingClientRect();
      setCursorPosition({
        x: event.clientX - rect.x,
        y: event.clientY - rect.y,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    if (fingerprints.length === 0) return;
    const timer = setTimeout(() => {
      setFingerprints(fps => fps.slice(1));
    }, 1200);
    return () => clearTimeout(timer);
  }, [fingerprints]);

  function handlePointerDown(e: React.PointerEvent) {
    if (!detailsContainerRef.current) return;
    const rect = detailsContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setFingerprints(fps => [...fps, { x, y, id: fpId }]);
    setFpId(id => id + 1);
    setButtonPressed(true);
  }
  function handlePointerUp() {
    setButtonPressed(false);
  }

  return (
    <div className="shiny-bg" style={{ backgroundColor: 'white' }}>
      <div
        className={`button-container${buttonPressed ? " pressed" : ""}`}
        style={{ width: cameraWidth, height: cameraHeight }}
      >
        <div
          className="details-container"
          ref={detailsContainerRef}
          style={{ borderRadius: '54px' }}
        >
          <div className="hacky-cursor-inner-div">
            <div
              className="cursor"
              style={{
                transform: `translate(${cursorPosition.x}px, ${cursorPosition.y}px) translate(-50%, -50%)`,
                opacity: buttonFocus ? 1 : 0,
              }}
            />
          </div>
          {fingerprints.map(fp => (
            <div
              className="fingerprint"
              key={fp.id}
              style={{ left: fp.x, top: fp.y }}
            />
          ))}
        </div>
        <div
          className={`button${buttonPressed ? " pressed" : ""}`}
          style={{ borderRadius: '54px' }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onMouseEnter={() => setButtonFocus(true)}
          onMouseLeave={() => setButtonFocus(false)}
        >
          <video
            className="button-reflection"
            ref={reflectionRef}
            autoPlay
            muted
            playsInline
            style={{ borderRadius: '54px' }}
          />
          <div className="brushed-overlay" />
          <div className="shadow" />
          <div className="button-text">Hinaw + Partners</div>
        </div>
      </div>
    </div>
  );
} 