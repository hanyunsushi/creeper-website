"use client";

import type { CSSProperties } from "react";
import { RadarPoint, useHomepageContent } from "../lib/homepageContent";

const parseMetricValue = (value: string) => {
  const normalized = value.trim();
  const numeric = Number.parseFloat(normalized.replace(/[^\d.]/g, ""));

  if (!Number.isFinite(numeric)) return 0;
  if (normalized.includes("万")) return numeric * 10000;
  if (normalized.includes("%")) return numeric;
  return numeric;
};

const polarPoint = (index: number, total: number, radius: number) => {
  const angle = -Math.PI / 2 + (index / total) * Math.PI * 2;
  return [210 + Math.cos(angle) * radius, 210 + Math.sin(angle) * radius] as const;
};

const formatPoint = ([x, y]: readonly [number, number]) =>
  `${x.toFixed(1)},${y.toFixed(1)}`;

const percentileFromText = (text: string) => {
  const match = text.match(/高于\s*([\d.]+)%/);
  return match ? Math.min(100, Number.parseFloat(match[1])) : 72;
};

const RadarGraphic = ({ radar }: { radar: RadarPoint[] }) => {
  const total = radar.length;
  const rings = [0.25, 0.5, 0.75, 1];
  const axes = radar.map((item, index) => {
    const mine = parseMetricValue(item.mine);
    const peer = parseMetricValue(item.peer);
    const max = Math.max(mine, peer, 1);
    const mineRadius = 34 + (mine / max) * 118;
    const peerRadius = 34 + (peer / max) * 118;

    return {
      item,
      axis: polarPoint(index, total, 152),
      minePoint: polarPoint(index, total, mineRadius),
      peerPoint: polarPoint(index, total, peerRadius),
      labelPoint: polarPoint(index, total, 184),
    };
  });
  const minePoints = axes.map((axis) => formatPoint(axis.minePoint)).join(" ");
  const peerPoints = axes.map((axis) => formatPoint(axis.peerPoint)).join(" ");

  return (
    <svg className="data-radar" viewBox="0 0 420 420" aria-hidden="true">
      <defs>
        <radialGradient id="radarHeat" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor="var(--sage-primary)" stopOpacity="0.24" />
          <stop offset="100%" stopColor="var(--sage-primary)" stopOpacity="0.03" />
        </radialGradient>
      </defs>
      <g className="radar-rings">
        {rings.map((ring) => (
          <polygon
            key={ring}
            points={radar.map((_, index) => formatPoint(polarPoint(index, total, 152 * ring))).join(" ")}
          />
        ))}
      </g>
      <g className="radar-axis">
        {axes.map((axis) => (
          <line
            key={axis.item.label}
            x1="210"
            y1="210"
            x2={axis.axis[0]}
            y2={axis.axis[1]}
          />
        ))}
      </g>
      <polygon className="radar-peer-shape" points={peerPoints} />
      <polygon className="radar-mine-shape" points={minePoints} />
      <g className="radar-dots">
        {axes.map((axis) => (
          <circle
            key={axis.item.label}
            cx={axis.minePoint[0]}
            cy={axis.minePoint[1]}
            r="6"
          />
        ))}
      </g>
      <g className="radar-labels">
        {axes.map((axis) => (
          <text
            key={axis.item.label}
            x={axis.labelPoint[0]}
            y={axis.labelPoint[1]}
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {axis.item.label}
          </text>
        ))}
      </g>
    </svg>
  );
};

const DataShowcase = () => {
  const { dataShowcase } = useHomepageContent();
  const featuredMetrics = dataShowcase.metrics.slice(0, 4);
  const diagnosisScores = dataShowcase.diagnosis.map((item) => percentileFromText(item.text));
  const healthScore = Math.round(
    diagnosisScores.reduce((sum, value) => sum + value, 0) / Math.max(diagnosisScores.length, 1),
  );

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
              <div className="radar-score">
                <span>Account Health</span>
                <strong>{healthScore}</strong>
              </div>
              <RadarGraphic radar={dataShowcase.radar} />
              <div className="radar-readouts">
                {dataShowcase.radar.map((item) => (
                  <div className="radar-readout" key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.mine}</strong>
                    <small>{dataShowcase.peerLegend} {item.peer}</small>
                  </div>
                ))}
              </div>
            </div>
            <div className="diagnosis-list">
              {dataShowcase.diagnosis.map((item, index) => (
                <div
                  className="diagnosis-item"
                  key={item.title}
                  style={{ "--signal": `${diagnosisScores[index]}%` } as CSSProperties}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>
                      {item.title}
                      <b>{diagnosisScores[index]}%</b>
                    </h3>
                    <p>{item.text}</p>
                    <i />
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
