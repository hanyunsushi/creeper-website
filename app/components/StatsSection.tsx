"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const statsData = [
  { value: "10K+", label: "团队" },
  { value: "60+", label: "行业" },
  { value: "150+", label: "国家" },
  { value: "1M+", label: "应用" },
];

const StatsSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const items = sectionRef.current.querySelectorAll(".stat-item");

    gsap.fromTo(
      items,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div
      ref={sectionRef}
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        borderTop: "1px solid #e8e8e8",
      }}
    >
      {statsData.map((stat, i) => (
        <div
          key={i}
          className="stat-item"
          style={{
            padding: "48px 32px",
            borderRight: i < 3 ? "1px solid #e8e8e8" : "none",
          }}
        >
          <div
            style={{
              fontSize: 56,
              fontWeight: 700,
              color: "#000",
              lineHeight: 1,
              letterSpacing: -0.02,
            }}
          >
            {stat.value}
          </div>
          <div style={{ fontSize: 14, color: "#666", marginTop: 8 }}>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsSection;
