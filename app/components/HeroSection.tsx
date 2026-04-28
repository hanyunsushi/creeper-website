"use client";

import { useHomepageContent } from "../lib/homepageContent";

const HeroSection = () => {
  const { hero } = useHomepageContent();

  return (
    <section className="dify-layout-frame hero-grid">
      <div className="dify-layout-cell hero-badge-cell">
        <span
          style={{
            color: "#0052d9",
            fontSize: 13,
            whiteSpace: "nowrap",
          }}
        >
          {hero.badge}
        </span>
      </div>

      <div className="dify-layout-cell hero-title-cell">
        <h1
          style={{
            fontSize: "clamp(34px, 5vw, 76px)",
            fontWeight: 700,
            color: "#000",
            lineHeight: 1.02,
            letterSpacing: 0,
            maxWidth: 920,
          }}
        >
          {hero.title}
          <span className="hero-subline">{hero.subtitle}</span>
        </h1>
      </div>
      <div className="dify-layout-cell hero-title-side-cell" />

      <div className="dify-layout-cell hero-meta-cell">
        <div
          style={{
            fontSize: 14,
            color: "#666",
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          <span style={{ color: "#0052d9" }}>●</span>
          <span className="hero-meta-copy">
            <span>{hero.metricCn}</span>
            <small>{hero.metricEn}</small>
          </span>
        </div>
      </div>
      <div className="dify-layout-cell hero-meta-side-cell" />

      <div className="dify-layout-cell hero-copy-cell">
        <p
          style={{
            fontSize: 15,
            color: "#666",
            lineHeight: 1.7,
            maxWidth: 720,
          }}
        >
          {hero.copyCn}
          <span className="hero-copy-subline">{hero.copyEn}</span>
        </p>
      </div>
      <div className="dify-layout-cell hero-copy-side-cell" />

      <button
        className="dify-layout-cell hero-primary-cell"
        style={{
          background: "#0052d9",
          color: "#fff",
          border: "none",
          fontSize: 14,
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        {hero.primaryCta}
      </button>

      <button
        className="dify-layout-cell hero-secondary-cell"
        style={{
          background: "rgba(255,255,255,0.54)",
          color: "#0052d9",
          border: "none",
          fontSize: 14,
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        {hero.secondaryCta}
      </button>
      <div className="dify-layout-cell hero-actions-side-cell" />
    </section>
  );
};

export default HeroSection;
