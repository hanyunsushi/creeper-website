"use client";

import { useHomepageContent } from "../lib/homepageContent";

const HeroSection = () => {
  const { hero } = useHomepageContent();

  return (
    <section className="dify-layout-frame hero-grid">
      <div className="dify-layout-cell hero-title-cell">
        <div className="hero-title-stack">
          <h1 className="hero-title">
            {hero.title}
            <span className="hero-subline">{hero.subtitle}</span>
          </h1>
        </div>
      </div>

      <div className="dify-layout-cell hero-copy-cell">
        <p>
          {hero.copyCn}
          <span className="hero-copy-subline">{hero.copyEn}</span>
        </p>
      </div>

      <button
        className="dify-layout-cell hero-primary-cell"
      >
        {hero.primaryCta}
      </button>

      <button
        className="dify-layout-cell hero-secondary-cell"
      >
        {hero.secondaryCta}
      </button>
    </section>
  );
};

export default HeroSection;
