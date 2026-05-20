"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const statsData = [
  { value: "3", label: "核心支柱" },
  { value: "5", label: "共创机制" },
  { value: "7-14D", label: "启动冲刺" },
  { value: "12M", label: "年度伙伴" },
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
          <div className="stat-value">
            {stat.value}
          </div>
          <div className="stat-label">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsSection;
