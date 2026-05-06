"use client";

import type { CSSProperties } from "react";
import { RadarPoint, useHomepageContent } from "../lib/homepageContent";

const RadarGraphic = ({ radar }: { radar: RadarPoint[] }) => {
  const [post, interaction, followers, completion, views] = radar;

  return (
  <svg className="data-radar" viewBox="0 0 420 360" aria-hidden="true">
    <g fill="none" stroke="rgba(0,51,255,0.16)" strokeWidth="1.5">
      <polygon points="210,40 350,140 295,305 125,305 70,140" />
      <polygon points="210,82 316,158 274,282 146,282 104,158" />
      <polygon points="210,124 282,176 253,259 167,259 138,176" />
      <polygon points="210,166 248,194 232,236 188,236 172,194" />
    </g>
    <g stroke="rgba(0,51,255,0.1)" strokeWidth="1">
      <line x1="210" y1="40" x2="210" y2="220" />
      <line x1="350" y1="140" x2="210" y2="220" />
      <line x1="295" y1="305" x2="210" y2="220" />
      <line x1="125" y1="305" x2="210" y2="220" />
      <line x1="70" y1="140" x2="210" y2="220" />
    </g>
    <polygon
      points="210,40 228,214 295,305 125,305 110,170"
      fill="rgba(0,51,255,0.12)"
      stroke="var(--sage-primary)"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <polygon
      points="210,124 305,166 210,220 166,246 210,206"
      fill="rgba(138,161,255,0.16)"
      stroke="var(--sage-accent)"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    {[
      [210, 40],
      [228, 214],
      [295, 305],
      [125, 305],
      [110, 170],
      [210, 124],
      [305, 166],
      [166, 246],
    ].map(([cx, cy]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" fill="#fff" stroke="currentColor" strokeWidth="4" />
    ))}
    <text x="210" y="22" textAnchor="middle">{post.label}</text>
    <text x="210" y="44" textAnchor="middle" className="radar-blue">{post.mine}</text>
    <text x="230" y="44" textAnchor="middle" className="radar-red">/ {post.peer}</text>
    <text x="350" y="132">{interaction.label}</text>
    <text x="350" y="154" className="radar-blue">{interaction.mine}</text>
    <text x="378" y="154" className="radar-red">/ {interaction.peer}</text>
    <text x="302" y="338">{followers.label}</text>
    <text x="302" y="360" className="radar-blue">{followers.mine}</text>
    <text x="348" y="360" className="radar-red">/ {followers.peer}</text>
    <text x="86" y="338" textAnchor="end">{completion.label}</text>
    <text x="86" y="360" textAnchor="end" className="radar-blue">{completion.mine}</text>
    <text x="94" y="360" className="radar-red">/ {completion.peer}</text>
    <text x="52" y="132" textAnchor="end">{views.label}</text>
    <text x="52" y="154" textAnchor="end" className="radar-blue">{views.mine}</text>
    <text x="60" y="154" className="radar-red">/ {views.peer}</text>
  </svg>
  );
};

const DataShowcase = () => {
  const { dataShowcase } = useHomepageContent();
  const featuredMetrics = dataShowcase.metrics.slice(0, 4);

  return (
    <section className="data-showcase dify-layout-frame">
      <div className="data-showcase-shell dify-layout-cell">
        <div className="data-showcase-heading">
          <p className="data-kicker">{dataShowcase.headingEn}</p>
          <h2>{dataShowcase.heading}</h2>
          <p className="data-showcase-summary">
            把内容表现、账号健康度和作品反馈放在同一个视图里，用可复盘的数据校准每一次文化推广。
          </p>
        </div>

        <article className="account-panel">
          <div className="panel-title-row">
            <div>
              <p className="data-kicker">Account Signal</p>
              <h2>{dataShowcase.accountTitle}</h2>
              <p>{dataShowcase.accountPeriod}</p>
            </div>
            <div className="panel-legend">
              <span><i className="legend-blue" />{dataShowcase.mineLegend}</span>
              <span><i className="legend-red" />{dataShowcase.peerLegend}</span>
            </div>
          </div>
          <div className="account-panel-body">
            <div className="radar-stage">
              <RadarGraphic radar={dataShowcase.radar} />
            </div>
            <div className="diagnosis-list">
              {dataShowcase.diagnosis.map((item, index) => (
                <div className="diagnosis-item" key={item.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="center-panel">
          <div className="panel-title-row">
            <div>
              <p className="data-kicker">Content Loop</p>
              <h2>{dataShowcase.centerTitle}</h2>
              <p>{dataShowcase.centerPeriod}</p>
            </div>
          </div>
          <div className="center-panel-body">
            <div className="latest-work">
              <p className="mini-title">{dataShowcase.latestTitle}</p>
              <div
                className="work-thumb"
                style={{ "--work-image": `url("${dataShowcase.workImage}")` } as CSSProperties}
              >
                <span>{dataShowcase.workTitle}</span>
                <div>
                  <b>{dataShowcase.workPlayLabel}</b><strong>{dataShowcase.workPlayValue}</strong>
                  <b>{dataShowcase.workLikeLabel}</b><strong>{dataShowcase.workLikeValue}</strong>
                </div>
              </div>
            </div>
            <div className="chart-panel">
              <div className="chart-tabs">
                <span className="is-active">{dataShowcase.overviewTitle}</span>
              </div>
              <div className="metric-grid">
                {featuredMetrics.map((metric, index) => (
                  <div className="metric-item" key={metric.label}>
                    <span className={index === 0 ? "metric-accent" : ""}>{metric.label}</span>
                    <strong>{metric.value}</strong>
                  </div>
                ))}
              </div>
              <div className="data-total-row">
                <span>{dataShowcase.metrics[4]?.label}</span>
                <strong>{dataShowcase.metrics[4]?.value}</strong>
                <span>{dataShowcase.metrics[5]?.label}</span>
                <strong>{dataShowcase.metrics[5]?.value}</strong>
              </div>
            </div>
            <div className="data-primary-metric">
              <span>{dataShowcase.metrics[0]?.label}</span>
              <strong>{dataShowcase.metrics[0]?.value}</strong>
              <small>近 30 天内容触达主指标</small>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};

export default DataShowcase;
