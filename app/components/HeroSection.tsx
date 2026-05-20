"use client";

import { useHomepageContent } from "../lib/homepageContent";
import { useLoading } from "../context/LoadingContext";

const HeroSection = () => {
  const { hero } = useHomepageContent();
  const { navigateWithLoading } = useLoading();

  return (
    <section className="dify-layout-frame hero-grid">
      <div className="dify-layout-cell hero-title-cell">
        <div className="hero-title-stack">
          <div className="atelier-section-label hero-ateliers-label">
            <span>I</span>
            <span>Opening Index</span>
            <small>Creeper & Co / Issue 01</small>
          </div>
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
        onClick={() => navigateWithLoading("/contact")}
      >
        {hero.primaryCta}
      </button>

      <button
        className="dify-layout-cell hero-secondary-cell"
        onClick={() => navigateWithLoading("/contact")}
      >
        {hero.secondaryCta}
      </button>

      <aside className="dify-layout-cell hero-atelier-panel" aria-label="Atelier Zero editorial index">
        <div className="atelier-plate hero-atelier-plate" data-slot="01 / Culture-tech apparatus">
          <span className="atelier-shape atelier-shape-arch" />
          <span className="atelier-shape atelier-shape-disk" />
          <span className="atelier-shape atelier-shape-strip" />
          <span className="atelier-shape atelier-shape-stem" />
          <span className="atelier-shape atelier-shape-leaf" />
        </div>

        <div className="atelier-rings" aria-label="Creeper & Co operating signals">
          <div>
            <strong>03</strong>
            <span>Core pillars</span>
          </div>
          <div>
            <strong>14D</strong>
            <span>Launch sprint</span>
          </div>
          <div>
            <strong>& co</strong>
            <span>Partner mode</span>
          </div>
        </div>

        <div className="atelier-index-card">
          <div><b>01</b><span>Premise</span><small>Culture as root</small></div>
          <div><b>02</b><span>Practice</span><small>Tech as vessel</small></div>
          <div><b>03</b><span>Memory</span><small>Creative as edge</small></div>
          <div><b>04</b><span>Invitation</span><small>Start a brief</small></div>
        </div>
      </aside>
    </section>
  );
};

export default HeroSection;
