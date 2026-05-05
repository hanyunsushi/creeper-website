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

    const section = sectionRef.current;
    const ctx = gsap.context(() => {
      const items = section.querySelectorAll(".stat-item");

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
            trigger: section,
            start: "top 80%",
          },
        }
      );
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={sectionRef}
      className="dify-layout-frame stats-grid"
    >
      {statsData.map((stat, i) => (
        <div
          key={i}
          className="stat-item dify-layout-cell"
        >
          <div
            style={{
              fontSize: 56,
              fontWeight: 700,
              color: "var(--sage-primary-deep)",
              lineHeight: 1,
              letterSpacing: 0,
            }}
          >
            {stat.value}
          </div>
          <div style={{ fontSize: 14, color: "var(--sage-muted)", marginTop: 0 }}>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsSection;
