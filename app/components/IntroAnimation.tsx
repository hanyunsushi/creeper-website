"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
} from "remotion";
import { defaultHomepageContent, type HomepageContent } from "../lib/homepageContent";
import Grainient from "./Grainient";
import "./IntroAnimation.css";

interface IntroAnimationProps {
  onComplete: () => void;
  shouldPlayAnimation?: boolean;
  homepageContent?: HomepageContent;
  pageReady?: boolean;
}

interface IntroVideoPreviewProps {
  homepageContent?: HomepageContent;
  autoPlay?: boolean;
  forceVisible?: boolean;
  loop?: boolean;
  playbackFps?: number;
  frameOverride?: number | null;
}

const INTRO_COPY = "Creeper & Co";
const INTRO_FPS = 60;
const INTRO_DURATION_SECONDS = 76.42;
const INTRO_DURATION_FRAMES = Math.round(INTRO_DURATION_SECONDS * INTRO_FPS);
const INTRO_TIMELINE_FPS = 30;
const INTRO_TIMELINE_FRAMES = INTRO_DURATION_SECONDS * INTRO_TIMELINE_FPS;
const LOADER_DURATION_SECONDS = 1.8;
const LOADER_DURATION_FRAMES = Math.round(LOADER_DURATION_SECONDS * INTRO_FPS);
const LOADER_COMPLETE_MS = 260;
const LOADER_FADE_MS = 160;
const LOADER_HOLD_PROGRESS = 0.94;
const PLAYER_WIDTH = 1920;
const PLAYER_HEIGHT = 1080;

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.76, 0, 0.24, 1);

const kineticScenes = [
  { start: 0, duration: 44, text: "Quiet", tone: "light", size: "mid", mode: "letter" },
  { start: 38, duration: 46, text: "build", tone: "dark", size: "massive", mode: "impact" },
  { start: 82, duration: 34, text: "for", tone: "light", size: "small", mode: "micro" },
  { start: 112, duration: 52, text: "precise", tone: "light", size: "wide", mode: "track" },
  { start: 154, duration: 58, text: "impact", tone: "dark", size: "massive", mode: "impact" },
  { start: 214, duration: 50, text: "Introducing", tone: "light", size: "mid", mode: "slice" },
  { start: 260, duration: 78, text: INTRO_COPY, tone: "dark", size: "brand", mode: "resolve" },
  { start: 1016, duration: 62, text: "Turn", tone: "light", size: "massive", mode: "impact" },
  { start: 1072, duration: 66, text: "scroll", tone: "dark", size: "wide", mode: "track" },
  { start: 1140, duration: 64, text: "into", tone: "light", size: "small", mode: "micro" },
  { start: 1210, duration: 92, text: "impact", tone: "dark", size: "massive", mode: "slice" },
  { start: 1330, duration: 102, text: INTRO_COPY, tone: "light", size: "brand", mode: "resolve" },
] as const;

const partnerNames = ["CULTURAL", "TECH", "CREATIVE", "CO-BRIEF", "CO-BUILD", "CO-LAUNCH", "CO-GROW"];
const teamImages = [
  "images/generated/brand-workbench.jpg",
  "images/generated/interface-layers.jpg",
  "images/generated/culture-data.jpg",
  "images/generated/spatial-model.jpg",
  "images/generated/content-studio.jpg",
];
const processImages = [
  "images/generated/digital-installation.jpg",
  "images/generated/data-radar.jpg",
  "images/generated/workshop-table.jpg",
];
const presentationBeats = [
  {
    start: 1460,
    end: 1588,
    label: "01",
    title: "Find the root",
    text: "先进入文化语境、业务问题和用户心理。",
    metric: "C",
    mode: "hook",
    bars: [0.42, 0.72, 0.54],
  },
  {
    start: 1588,
    end: 1732,
    label: "02",
    title: "Build the system",
    text: "把品牌、网页、内容和技术触点同步推进。",
    metric: "5 steps",
    mode: "flow",
    bars: [0.34, 0.58, 0.84],
  },
  {
    start: 1732,
    end: 1926,
    label: "03",
    title: "Launch with signal",
    text: "让上线、传播和数据复盘进入同一条节奏。",
    metric: "14D",
    mode: "proof",
    bars: [0.86, 0.64, 0.76],
  },
  {
    start: 1926,
    end: 2116,
    label: "04",
    title: "Keep co-growing",
    text: "从交付回到复盘，再进入下一轮共创增长。",
    metric: "loop",
    mode: "loop",
    bars: [0.52, 0.82, 0.66],
  },
] as const;

const localProgress = (frame: number, start: number, duration: number) =>
  interpolate(frame, [start, start + duration], [0, 1], clamp);

const fadeWindow = (
  frame: number,
  start: number,
  end: number,
  fadeIn = 12,
  fadeOut = 14,
) =>
  interpolate(
    frame,
    [start, start + fadeIn, end - fadeOut, end],
    [0, 1, 1, 0],
    { ...clamp, easing: easeOut },
  );

const cameraValue = (
  frame: number,
  input: number[],
  output: number[],
) => interpolate(frame, input, output, { ...clamp, easing: easeInOut });

const KineticWord = ({
  scene,
  frame,
}: {
  scene: (typeof kineticScenes)[number];
  frame: number;
}) => {
  const localFrame = frame - scene.start;
  const opacity = fadeWindow(frame, scene.start, scene.start + scene.duration);
  const enter = interpolate(localFrame, [0, Math.min(18, scene.duration * 0.34)], [0, 1], {
    ...clamp,
    easing: easeOut,
  });
  const exit = interpolate(
    localFrame,
    [scene.duration - 18, scene.duration],
    [0, 1],
    { ...clamp, easing: easeInOut },
  );
  const blur = interpolate(enter, [0, 1], [28, 0], clamp) + exit * 16;

  if (scene.mode === "letter") {
    return (
      <div className={`motion-word motion-word-${scene.size}`}>
        {scene.text.split("").map((letter, index) => {
          const letterFrame = localFrame - index * 2.1;
          const letterOpacity = interpolate(letterFrame, [0, 10, scene.duration - 8], [0, 1, 1], clamp);
          const letterX = interpolate(letterFrame, [0, 12], [80, 0], { ...clamp, easing: easeOut });
          const letterBlur = interpolate(letterFrame, [0, 12], [24, 0], clamp);

          return (
            <span
              key={`${letter}-${index}`}
              style={{
                opacity: opacity * letterOpacity,
                filter: `blur(${letterBlur + exit * 12}px)`,
                transform: `translate3d(${letterX - exit * 52}px, 0, 0)`,
              }}
            >
              {letter === " " ? "\u00a0" : letter}
            </span>
          );
        })}
      </div>
    );
  }

  if (scene.mode === "micro") {
    const line = interpolate(localFrame, [8, scene.duration - 12], [0, 1], {
      ...clamp,
      easing: easeOut,
    });

    return (
      <div className="motion-micro">
        <div
          className="motion-accent motion-accent-square"
          style={{
            opacity: opacity * 0.6,
            transform: `translate3d(-310px, 120px, 0) rotate(${localFrame * 5}deg) scale(${0.72 + enter * 0.34})`,
          }}
        />
        <div
          className="motion-accent motion-accent-ring"
          style={{
            opacity: opacity * 0.66,
            transform: `translate3d(318px, -108px, 0) scale(${0.5 + enter * 0.62})`,
          }}
        />
        <div
          className={`motion-word motion-word-${scene.size}`}
          style={{
            opacity,
            filter: `blur(${blur}px)`,
            transform: `translate3d(0, ${interpolate(enter, [0, 1], [36, 0], clamp) - exit * 28}px, 0) scale(${0.72 + enter * 0.28 - exit * 0.12})`,
          }}
        >
          {scene.text}
        </div>
        <div className="motion-line">
          <span style={{ transform: `scaleX(${line * opacity})` }} />
        </div>
      </div>
    );
  }

  if (scene.mode === "track") {
    const tracking = interpolate(enter, [0, 1], [0.22, 0.02], clamp) + exit * 0.08;

    return (
      <div
        className={`motion-word motion-word-${scene.size}`}
        style={{
          opacity,
          filter: `blur(${blur * 0.7}px)`,
          letterSpacing: `${tracking}em`,
          transform: `translate3d(${interpolate(enter, [0, 1], [120, 0], clamp) - exit * 100}px, 0, 0) scale(${0.92 + enter * 0.08 + exit * 0.08})`,
        }}
      >
        {scene.text}
      </div>
    );
  }

  if (scene.mode === "slice") {
    const clip = interpolate(enter, [0, 1], [48, 0], clamp);

    return (
      <div className="motion-slice-wrap">
        <div
          className={`motion-word motion-word-${scene.size}`}
          style={{
            opacity,
            clipPath: `inset(${clip}% 0 ${clip}% 0)`,
            filter: `blur(${blur * 0.54}px)`,
            transform: `translate3d(0, ${interpolate(enter, [0, 1], [56, 0], clamp) - exit * 56}px, 0) scale(${1.12 - enter * 0.12 + exit * 0.08})`,
          }}
        >
          {scene.text}
        </div>
        <span
          className="motion-slice-rule"
          style={{ opacity: opacity * 0.72, transform: `scaleX(${enter * (1 - exit)})` }}
        />
      </div>
    );
  }

  if (scene.mode === "resolve") {
    const subtitle = interpolate(localFrame, [18, 38], [0, 1], clamp);
    const rule = interpolate(localFrame, [26, scene.duration - 18], [0, 1], {
      ...clamp,
      easing: easeOut,
    });

    return (
      <div className="motion-brand-resolve">
        <div
          className={`motion-word motion-word-${scene.size}`}
          style={{
            opacity,
            filter: `blur(${blur * 0.45}px)`,
            transform: `translate3d(0, ${interpolate(enter, [0, 1], [32, 0], clamp) - exit * 18}px, 0) scale(${1.08 - enter * 0.08})`,
          }}
        >
          {scene.text}
        </div>
        <div
          className="motion-brand-subline"
          style={{
            opacity: opacity * subtitle,
            transform: `translate3d(0, ${interpolate(subtitle, [0, 1], [18, 0], clamp)}px, 0)`,
          }}
        >
          Cultural insight / tech delivery / creative impact
        </div>
        <div className="motion-brand-rule">
          <span style={{ transform: `scaleX(${rule * opacity})` }} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`motion-word motion-word-${scene.size}`}
      style={{
        opacity,
        filter: `blur(${blur}px)`,
        transform: `translate3d(0, 0, 0) scale(${1.56 - enter * 0.56 - exit * 0.16})`,
      }}
    >
      {scene.text}
    </div>
  );
};

const TypographySequence = ({ frame }: { frame: number }) => {
  const activeScene =
    kineticScenes.find((scene) => frame >= scene.start && frame < scene.start + scene.duration) ??
    kineticScenes[kineticScenes.length - 1];
  const invert = activeScene.tone === "dark";
  const globalFade = Math.max(
    fadeWindow(frame, 0, 338, 8, 26),
    fadeWindow(frame, 1004, 1448, 10, 26),
  );
  const scan = interpolate(frame % 90, [0, 90], [-36, 108], clamp);

  return (
    <AbsoluteFill
      className={`motion-typography ${invert ? "is-dark" : "is-light"}`}
      style={{
        opacity: globalFade,
        backgroundColor: invert ? "#050505" : "#f5f5f0",
        color: invert ? "#f7f7f1" : "#050505",
      }}
    >
      <div className="motion-grid-overlay" />
      <div
        className="motion-scanline"
        style={{ transform: `translate3d(0, ${scan}vh, 0)` }}
      />
      {kineticScenes.map((scene) => (
        <KineticWord key={`${scene.text}-${scene.start}`} scene={scene} frame={frame} />
      ))}
    </AbsoluteFill>
  );
};

const WebsiteScreen = ({
  frame,
  homepageContent,
}: {
  frame: number;
  homepageContent: HomepageContent;
}) => {
  const { hero, dataShowcase } = homepageContent;
  const scrollY = interpolate(
    frame,
    [374, 432, 510, 602, 720, 846],
    [0, -430, -910, -1260, -1660, -1900],
    { ...clamp, easing: easeInOut },
  );
  const heroPulse = interpolate(frame, [356, 374, 398], [0, 1, 0], clamp);
  const mediaReveal = localProgress(frame, 486, 52);
  const radarDraw = localProgress(frame, 568, 72);
  const metricReveal = localProgress(frame, 632, 70);
  const teamShift = interpolate(frame, [720, 846], [0, -410], { ...clamp, easing: easeInOut });
  const processShift = interpolate(frame, [815, 940], [0, -260], { ...clamp, easing: easeOut });

  return (
    <div className="intro-site-screen">
      <div
        className="intro-site-page"
        style={{ transform: `translate3d(0, ${scrollY}px, 0)` }}
      >
        <section className="intro-site-hero">
          <header className="intro-site-nav">
            <strong>creeper & co</strong>
            <nav>
              <span>首页</span>
              <span>方法</span>
              <span>联系</span>
            </nav>
          </header>
          <div className="intro-site-hero-grid">
            <p className="intro-site-kicker">Cultural × Tech × Creative</p>
            <h1>
              {hero.title}
              <span>{hero.subtitle}</span>
            </h1>
            <p className="intro-site-copy">
              {hero.copyCn}
              <span>{hero.copyEn}</span>
            </p>
            <div className="intro-site-actions">
              <button className={heroPulse > 0 ? "is-pressed" : ""}>{hero.primaryCta}</button>
              <button>{hero.secondaryCta}</button>
            </div>
          </div>
        </section>

        <section className="intro-site-partners">
          <div
            className="intro-site-partner-track"
            style={{ transform: `translate3d(${interpolate(frame, [418, 486], [0, -360], clamp)}px, 0, 0)` }}
          >
            {[...partnerNames, ...partnerNames].map((partner, index) => (
              <span key={`${partner}-${index}`}>{partner}</span>
            ))}
          </div>
        </section>

        <section className="intro-site-video-section">
          <div
            className="intro-site-video"
            style={{
              transform: `scale(${interpolate(mediaReveal, [0, 1], [0.86, 1], clamp)})`,
            }}
          >
              <span>[ WILL LAB PREVIEW ]</span>
            <div className="intro-site-playhead">
              <i style={{ transform: `scaleX(${interpolate(frame, [500, 568], [0.1, 0.86], clamp)})` }} />
            </div>
          </div>
        </section>

        <section className="intro-site-data">
          <p className="intro-site-kicker">{dataShowcase.headingEn}</p>
          <h2>{dataShowcase.heading}</h2>
          <div className="intro-site-data-grid">
            <article className="intro-site-radar-card">
              <div className="intro-site-card-title">
                <span>Brand Signal</span>
                <strong>{dataShowcase.accountTitle}</strong>
              </div>
              <svg viewBox="0 0 360 310" aria-hidden="true">
                <g fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5">
                  <polygon points="180,35 312,120 264,270 96,270 48,120" />
                  <polygon points="180,78 276,140 242,248 118,248 84,140" />
                  <polygon points="180,122 238,162 220,224 140,224 122,162" />
                </g>
                <polygon
                  points="180,35 204,206 264,270 96,270 86,150"
                  fill="rgba(255,255,255,0.14)"
                  stroke="#f7f7f1"
                  strokeWidth="5"
                  strokeLinejoin="round"
                  style={{ strokeDasharray: 920, strokeDashoffset: 920 - radarDraw * 920 }}
                />
                <polygon
                  points="180,120 278,148 180,205 134,226 180,194"
                  fill="rgba(180,180,180,0.2)"
                  stroke="#a8a8a2"
                  strokeWidth="5"
                  strokeLinejoin="round"
                  style={{ opacity: radarDraw }}
                />
                {[180, 204, 264, 96, 86].map((x, index) => {
                  const points = [
                    [180, 35],
                    [204, 206],
                    [264, 270],
                    [96, 270],
                    [86, 150],
                  ];
                  return (
                    <circle
                      key={`${x}-${index}`}
                      cx={points[index][0]}
                      cy={points[index][1]}
                      r="7"
                      fill="#fff"
                      stroke="#050505"
                      strokeWidth="4"
                      style={{ opacity: interpolate(radarDraw, [0.3, 1], [0, 1], clamp) }}
                    />
                  );
                })}
              </svg>
            </article>
            <div className="intro-site-diagnosis">
              {dataShowcase.diagnosis.slice(0, 5).map((item, index) => (
                <article
                  key={item.title}
                  style={{
                    opacity: interpolate(metricReveal, [index * 0.1, index * 0.1 + 0.4], [0, 1], clamp),
                    transform: `translate3d(${interpolate(metricReveal, [index * 0.1, index * 0.1 + 0.4], [40, 0], clamp)}px, 0, 0)`,
                  }}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="intro-site-metrics">
              {dataShowcase.metrics.slice(0, 6).map((metric, index) => (
                <article key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="intro-site-team">
          <p className="intro-site-kicker">How we build</p>
          <h2>Quiet presence. Deep build. Precise impact.</h2>
          <div className="intro-site-team-track" style={{ transform: `translate3d(${teamShift}px, 0, 0)` }}>
            {teamImages.map((src, index) => (
              <img key={src} src={staticFile(src)} alt="" />
            ))}
          </div>
        </section>

        <section className="intro-site-process">
          <div className="intro-site-process-copy">
            <p className="intro-site-kicker">Process</p>
            <h2>Co-brief. Co-build. Co-grow.</h2>
            <p>把文化洞察、技术落地和创意执行放在同一个系统里推进。</p>
          </div>
          <div className="intro-site-process-images" style={{ transform: `translate3d(${processShift}px, 0, 0)` }}>
            {processImages.map((src) => (
              <img key={src} src={staticFile(src)} alt="" />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const DeviceDemo = ({
  frame,
  homepageContent,
}: {
  frame: number;
  homepageContent: HomepageContent;
}) => {
  const stageOpacity = fadeWindow(frame, 242, 1000, 18, 24);
  const intro = fadeWindow(frame, 252, 376, 18, 12);
  const demoOpacity = fadeWindow(frame, 292, 1000, 16, 22);
  const deviceScale = interpolate(frame, [258, 350, 486, 632, 760, 910, 1000], [0.48, 0.78, 0.88, 0.94, 0.9, 0.95, 0.98], {
    ...clamp,
    easing: easeOut,
  });
  const deviceRotateX = interpolate(frame, [258, 360, 632, 1000], [24, 0, -4, -1], clamp);
  const deviceRotateZ = interpolate(frame, [258, 486, 632, 820, 1000], [0, -1.4, 1.6, -1, 0], clamp);
  const deviceX = interpolate(frame, [258, 486, 632, 820, 1000], [0, -46, 56, -34, 0], clamp);
  const deviceY = interpolate(frame, [258, 360, 740, 1000], [112, 0, -10, -22], clamp);
  const glow = interpolate(frame, [258, 360, 900, 1000], [0, 1, 1, 0], clamp);
  const cursorX = interpolate(
    frame,
    [315, 356, 386, 486, 568, 632, 732, 846, 930],
    [900, 650, 650, 780, 850, 910, 590, 930, 780],
    clamp,
  );
  const cursorY = interpolate(
    frame,
    [315, 356, 386, 486, 568, 632, 732, 846, 930],
    [278, 420, 420, 492, 406, 548, 412, 560, 356],
    clamp,
  );
  const clickOne = fadeWindow(frame, 350, 384, 4, 10);
  const clickTwo = fadeWindow(frame, 560, 596, 4, 12);
  const clickThree = fadeWindow(frame, 838, 886, 4, 14);
  const callout = fadeWindow(frame, 590, 790, 12, 14);
  const imageBurst = fadeWindow(frame, 735, 936, 12, 16);
  const metricBurst = fadeWindow(frame, 638, 846, 8, 16);
  const cameraX = cameraValue(frame, [242, 344, 486, 632, 760, 884, 1000], [0, -18, -4, 28, -24, 20, 0]);
  const cameraY = cameraValue(frame, [242, 344, 486, 632, 760, 884, 1000], [28, -8, -2, 14, -12, -22, -10]);
  const cameraScale = cameraValue(frame, [242, 344, 486, 632, 760, 884, 1000], [1.04, 0.97, 1.01, 1.04, 1, 1.05, 1.02]);
  const cameraRoll = cameraValue(frame, [242, 374, 560, 760, 1000], [-0.38, 0.12, -0.22, 0.16, 0]);
  const focusPulse = Math.min(1, clickOne + clickTwo + clickThree + callout * 0.28 + metricBurst * 0.16);

  return (
    <AbsoluteFill className="device-stage" style={{ opacity: stageOpacity }}>
      <div
        className="device-glow"
        style={{
          opacity: glow,
          transform: `translate3d(${cameraX * -0.12}px, ${cameraY * -0.12}px, 0) scale(${1 + (cameraScale - 1) * 0.28})`,
        }}
      />
      <div
        className="device-camera"
        style={{
          transform: `perspective(1800px) translate3d(${cameraX}px, ${cameraY}px, 0) rotateZ(${cameraRoll}deg) scale(${cameraScale})`,
        }}
      >
        <div
          className="device-depth-title"
          style={{
            opacity: intro,
            transform: `translate3d(${cameraX * -0.42}px, ${interpolate(intro, [0, 1], [28, 0], clamp) + cameraY * -0.34}px, 0)`,
          }}
        >
          Brand operations, compressed into signal.
        </div>
        <div
          className="device-shell"
          style={{
            opacity: demoOpacity,
            transform: `translate3d(${deviceX}px, ${deviceY}px, 0) rotateX(${deviceRotateX}deg) rotateZ(${deviceRotateZ}deg) scale(${deviceScale})`,
          }}
        >
          <WebsiteScreen frame={frame} homepageContent={homepageContent} />
          {[clickOne, clickTwo, clickThree].map((value, index) => (
            <div
              key={index}
              className="demo-click-ring"
              style={{
                left: cursorX,
                top: cursorY,
                opacity: value,
                transform: `translate(-50%, -50%) scale(${interpolate(value, [0, 1], [0.35, 1.65], clamp)})`,
              }}
            />
          ))}
          <div
            className="demo-cursor"
            style={{
              left: cursorX,
              top: cursorY,
            }}
          />
          <div
            className="demo-focus-frame"
            style={{
              left: cursorX,
              top: cursorY,
              opacity: focusPulse,
              transform: `translate(-50%, -50%) scale(${interpolate(focusPulse, [0, 1], [0.72, 1], clamp)})`,
            }}
          />
        </div>
        <div
          className="demo-callout"
          style={{
            opacity: callout,
            transform: `translate3d(${interpolate(callout, [0, 1], [70, 0], clamp) + cameraX * -0.16}px, ${cameraY * -0.18}px, 0)`,
          }}
        >
          <span>BRAND SIGNAL</span>
          <strong>14D</strong>
          <small>启动冲刺上线节奏</small>
        </div>
        <div
          className="demo-metric-stack"
          style={{
            opacity: metricBurst,
            transform: `translate3d(${interpolate(metricBurst, [0, 1], [-72, 0], clamp) + cameraX * -0.2}px, ${cameraY * -0.14}px, 0)`,
          }}
        >
          {homepageContent.dataShowcase.metrics.slice(1, 4).map((metric, index) => (
            <article key={metric.label}>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
            </article>
          ))}
        </div>
        <div
          className="demo-image-stack"
          style={{
            opacity: imageBurst,
            transform: `translate3d(${interpolate(imageBurst, [0, 1], [88, 0], clamp) + cameraX * -0.34}px, ${interpolate(imageBurst, [0, 1], [22, 0], clamp) + cameraY * -0.24}px, 0)`,
          }}
        >
          {teamImages.slice(0, 3).map((src, index) => (
            <img
              key={src}
              src={staticFile(src)}
              alt=""
              style={{
                transform: `translate3d(${index * 42}px, ${index * -28}px, ${index * 18}px) rotate(${index * -4 + 5}deg)`,
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SignalMontage = ({
  frame,
  homepageContent,
}: {
  frame: number;
  homepageContent: HomepageContent;
}) => {
  const { dataShowcase } = homepageContent;
  const opacity = fadeWindow(frame, 1452, 2116, 16, 24);
  const enter = localProgress(frame, 1452, 74);
  const title = fadeWindow(frame, 1482, 1786, 12, 18);
  const dashboard = fadeWindow(frame, 1572, 2048, 14, 22);
  const filmstrip = fadeWindow(frame, 1666, 2102, 14, 20);
  const scan = interpolate(frame, [1452, 2116], [-340, 340], clamp);
  const cameraX = cameraValue(frame, [1452, 1588, 1732, 1848, 1980, 2116], [36, -42, 30, 8, -26, 0]);
  const cameraY = cameraValue(frame, [1452, 1588, 1732, 1848, 1980, 2116], [26, -22, -8, 24, 12, 0]);
  const cameraScale = cameraValue(frame, [1452, 1588, 1732, 1848, 1980, 2116], [1.02, 1.14, 1.08, 1.18, 1.1, 1.02]);
  const cameraRoll = cameraValue(frame, [1452, 1666, 1848, 2116], [-0.24, 0.22, -0.18, 0]);
  const rackFocus = fadeWindow(frame, 1600, 1884, 24, 28);

  return (
    <AbsoluteFill className="signal-montage" style={{ opacity }}>
      <div className="signal-montage-grid" />
      <div
        className="signal-scan"
        style={{ transform: `translate3d(${scan}px, 0, 0) rotate(-10deg)` }}
      />
      <div
        className="signal-camera"
        style={{
          transform: `perspective(1700px) translate3d(${cameraX}px, ${cameraY}px, 0) rotateZ(${cameraRoll}deg) scale(${cameraScale})`,
        }}
      >
        <div
          className="signal-depth-plane signal-depth-plane-a"
          style={{
            transform: `translate3d(${cameraX * -0.42}px, ${cameraY * -0.32}px, -180px) rotateZ(${cameraRoll * -1.8}deg)`,
          }}
        />
        <div
          className="signal-depth-plane signal-depth-plane-b"
          style={{
            transform: `translate3d(${cameraX * -0.72}px, ${cameraY * -0.48}px, 120px) rotateZ(${cameraRoll * 2.2}deg)`,
          }}
        />
        <div
          className="signal-kicker"
          style={{
            opacity: enter,
            transform: `translate3d(${cameraX * -0.2}px, ${interpolate(enter, [0, 1], [24, 0], clamp) + cameraY * -0.24}px, 0)`,
          }}
        >
          CULTURE-TECH BRAND SYSTEM
        </div>
        <div
          className="signal-title"
          style={{
            opacity: title,
            filter: `blur(${interpolate(title, [0, 1], [18, 0], clamp) + rackFocus * 1.8}px)`,
            transform: `translate3d(${interpolate(title, [0, 1], [-72, 0], clamp) + cameraX * -0.16}px, ${cameraY * -0.12}px, 0)`,
          }}
        >
          Quiet work becomes visible impact.
        </div>
        <div className="signal-beat-stage">
          {presentationBeats.map((beat) => {
            const beatOpacity = fadeWindow(frame, beat.start, beat.end, 10, 14);
            const beatEnter = localProgress(frame, beat.start, 34);
            const beatDraw = localProgress(frame, beat.start + 14, beat.end - beat.start - 28);

            return (
              <article
                key={beat.label}
                className={`signal-beat signal-beat-${beat.mode}`}
                style={{
                  opacity: beatOpacity,
                  filter: `blur(${(1 - beatOpacity) * 8}px)`,
                  transform: `translate3d(${interpolate(beatEnter, [0, 1], [60, 0], clamp) + cameraX * -0.08}px, ${interpolate(beatEnter, [0, 1], [18, 0], clamp) + cameraY * -0.1}px, ${beat.mode === "proof" ? 42 : 0}px)`,
                }}
              >
                <div className="signal-beat-copy">
                  <span>{beat.label}</span>
                  <h3>{beat.title}</h3>
                  <p>{beat.text}</p>
                </div>
                <div className="signal-beat-visual" aria-hidden="true">
                  {beat.mode === "hook" ? (
                    <div className="signal-hook-visual">
                      <i style={{ transform: `scale(${0.7 + beatDraw * 0.72})`, opacity: beatDraw }} />
                      <strong>{beat.metric}</strong>
                      <small>cultural anchor</small>
                    </div>
                  ) : null}
                  {beat.mode === "flow" ? (
                    <div className="signal-flow-visual">
                      {[0, 1, 2, 3].map((node) => (
                        <span
                          key={node}
                          style={{
                            opacity: interpolate(beatDraw, [node * 0.18, node * 0.18 + 0.24], [0.28, 1], clamp),
                            transform: `scale(${interpolate(beatDraw, [node * 0.18, node * 0.18 + 0.24], [0.72, 1], clamp)})`,
                          }}
                        />
                      ))}
                      <i style={{ transform: `scaleX(${beatDraw})` }} />
                    </div>
                  ) : null}
                  {beat.mode === "proof" ? (
                    <div className="signal-proof-visual">
                      {dataShowcase.metrics.slice(0, 3).map((metric, index) => (
                        <div key={metric.label}>
                          <span>{metric.label}</span>
                          <i style={{ transform: `scaleX(${beat.bars[index] * beatDraw})` }} />
                          <strong>{metric.value}</strong>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {beat.mode === "loop" ? (
                    <div className="signal-loop-visual">
                      <i style={{ transform: `rotate(${beatDraw * 282}deg)` }} />
                      <span style={{ transform: `translate3d(${Math.cos(beatDraw * Math.PI * 2) * 84}px, ${Math.sin(beatDraw * Math.PI * 2) * 84}px, 0)` }} />
                      <strong>{beat.metric}</strong>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
        <div
          className="signal-dashboard"
          style={{
            opacity: dashboard,
            filter: `blur(${interpolate(rackFocus, [0, 1], [2.6, 0], clamp)}px)`,
            transform: `rotateX(${interpolate(dashboard, [0, 1], [12, 0], clamp)}deg) rotateZ(${interpolate(frame, [1572, 2048], [-1.6, 1.1], clamp)}deg) translate3d(${cameraX * -0.28}px, ${interpolate(dashboard, [0, 1], [58, 0], clamp) + cameraY * -0.18}px, -60px)`,
          }}
        >
          <div className="signal-dashboard-head">
            <span>{dataShowcase.centerTitle}</span>
            <strong>{dataShowcase.centerPeriod}</strong>
          </div>
          <div className="signal-dashboard-grid">
            {dataShowcase.metrics.slice(0, 6).map((metric, index) => {
              const item = interpolate(
                dashboard,
                [index * 0.08, index * 0.08 + 0.44],
                [0, 1],
                clamp,
              );

              return (
                <article
                  key={metric.label}
                  style={{
                    opacity: item,
                    transform: `translate3d(0, ${interpolate(item, [0, 1], [30, 0], clamp)}px, 0)`,
                  }}
                >
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </article>
              );
            })}
          </div>
        </div>
        <div
          className="signal-filmstrip"
          style={{
            opacity: filmstrip,
            transform: `translate3d(${interpolate(frame, [1666, 2102], [190, -120], clamp) + cameraX * -0.36}px, ${interpolate(filmstrip, [0, 1], [72, 0], clamp) + cameraY * -0.22}px, 80px)`,
          }}
        >
          {[...teamImages.slice(0, 4), ...processImages].map((src, index) => (
            <img
              key={`${src}-${index}`}
              src={staticFile(src)}
              alt=""
              style={{ transform: `rotate(${index % 2 === 0 ? -2.2 : 2.2}deg)` }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const FinalResolve = ({ frame }: { frame: number }) => {
  const opacity = fadeWindow(frame, 2128, INTRO_TIMELINE_FRAMES, 18, 28);
  const title = interpolate(frame, [2142, 2190], [0, 1], { ...clamp, easing: easeOut });
  const details = interpolate(frame, [2198, 2260], [0, 1], clamp);

  return (
    <AbsoluteFill className="final-resolve" style={{ opacity }}>
      <div
        className="final-title"
        style={{
          opacity: title,
          filter: `blur(${interpolate(title, [0, 1], [18, 0], clamp)}px)`,
          transform: `translate3d(0, ${interpolate(title, [0, 1], [34, 0], clamp)}px, 0)`,
        }}
      >
        {INTRO_COPY}
      </div>
      <div
        className="final-meta"
        style={{
          opacity: details,
          transform: `translate3d(0, ${interpolate(details, [0, 1], [20, 0], clamp)}px, 0)`,
        }}
      >
        <span>Cultural insight</span>
        <span>Tech delivery</span>
        <span>Creative impact</span>
      </div>
    </AbsoluteFill>
  );
};

const CreeperIntroVisual = ({
  frame,
  homepageContent = defaultHomepageContent,
}: {
  frame: number;
  homepageContent?: HomepageContent;
}) => {
  const timelineFrame = frame * (INTRO_TIMELINE_FPS / INTRO_FPS);
  const exitOpacity = interpolate(
    frame,
    [INTRO_DURATION_FRAMES - 24, INTRO_DURATION_FRAMES],
    [1, 0],
    clamp,
  );

  return (
    <AbsoluteFill className="remotion-intro-frame" style={{ opacity: exitOpacity }}>
      <TypographySequence frame={timelineFrame} />
      <DeviceDemo frame={timelineFrame} homepageContent={homepageContent} />
      <SignalMontage frame={timelineFrame} homepageContent={homepageContent} />
      <FinalResolve frame={timelineFrame} />
    </AbsoluteFill>
  );
};

export const IntroVideoPreview: React.FC<IntroVideoPreviewProps> = ({
  homepageContent = defaultHomepageContent,
  autoPlay = true,
  forceVisible = false,
  loop = true,
  playbackFps = INTRO_FPS,
  frameOverride = null,
}) => {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [previewScale, setPreviewScale] = useState<number | null>(null);
  const frameRef = useRef(0);
  const shellRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef(0);

  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const syncScale = () => {
      const width = shell.clientWidth;
      const height = shell.clientHeight;
      if (!width || !height) return;
      setPreviewScale(Math.max(width / PLAYER_WIDTH, height / PLAYER_HEIGHT));
    };

    syncScale();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", syncScale);
      return () => window.removeEventListener("resize", syncScale);
    }

    const observer = new ResizeObserver(syncScale);
    observer.observe(shell);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    frameRef.current = currentFrame;
  }, [currentFrame]);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    if (forceVisible) {
      setIsPreviewVisible(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setIsPreviewVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPreviewVisible(entry.isIntersecting);
      },
      { rootMargin: "160px 0px" },
    );

    observer.observe(shell);

    return () => observer.disconnect();
  }, [forceVisible]);

  useEffect(() => {
    if (frameOverride !== null || !autoPlay || !isPreviewVisible) return;

    const frameRate = Math.max(12, Math.min(INTRO_FPS, playbackFps));
    let startTime = performance.now() - (frameRef.current / INTRO_FPS) * 1000;
    let lastRenderedFrame = -1;

    const tick = () => {
      const elapsedSeconds = (performance.now() - startTime) / 1000;
      const sampledFrame = Math.floor(elapsedSeconds * frameRate);
      const nextFrame = Math.floor((sampledFrame / frameRate) * INTRO_FPS);

      if (nextFrame >= INTRO_DURATION_FRAMES) {
        if (!loop) {
          setCurrentFrame(INTRO_DURATION_FRAMES - 1);
          return;
        }

        startTime = performance.now();
        lastRenderedFrame = -1;
        setCurrentFrame(0);
        frameRef.current = 0;
      } else {
        if (sampledFrame !== lastRenderedFrame && nextFrame !== frameRef.current) {
          lastRenderedFrame = sampledFrame;
          setCurrentFrame(nextFrame);
          frameRef.current = nextFrame;
        }
      }

      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    animationFrameRef.current = window.requestAnimationFrame(tick);

    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [autoPlay, frameOverride, isPreviewVisible, loop, playbackFps]);

  const resolvedFrame =
    frameOverride === null
      ? currentFrame
      : Math.max(0, Math.min(INTRO_DURATION_FRAMES - 1, Math.round(frameOverride)));

  return (
    <div className="intro-video-preview" ref={shellRef}>
      {previewScale !== null ? (
        <div
          className="intro-video-canvas"
          style={{
            width: PLAYER_WIDTH,
            height: PLAYER_HEIGHT,
            transform: `translate(-50%, -50%) scale(${previewScale})`,
          }}
        >
          <CreeperIntroVisual
            frame={resolvedFrame}
            homepageContent={homepageContent}
          />
        </div>
      ) : null}
    </div>
  );
};

const VaulkStyleLoader = ({
  frame,
  pageReady,
  completionProgress,
}: {
  frame: number;
  pageReady: boolean;
  completionProgress: number;
}) => {
  const timedProgress = interpolate(
    frame,
    [
      0,
      LOADER_DURATION_FRAMES * 0.08,
      LOADER_DURATION_FRAMES * 0.52,
      LOADER_DURATION_FRAMES * 0.86,
      LOADER_DURATION_FRAMES - 3,
    ],
    [0, 0.03, 0.52, 0.86, LOADER_HOLD_PROGRESS],
    { ...clamp, easing: easeInOut },
  );
  const heldProgress = Math.min(timedProgress, LOADER_HOLD_PROGRESS);
  const displayedProgress = pageReady
    ? interpolate(
        completionProgress,
        [0, 1],
        [heldProgress, 1],
        { ...clamp, easing: easeOut },
      )
    : heldProgress;
  const percent = Math.min(100, Math.round(displayedProgress * 100));
  const progressClip = `${Math.max(0, 100 - displayedProgress * 100).toFixed(3)}%`;

  return (
    <div className="vaulk-loader" aria-hidden="true">
      <Grainient
        className="vaulk-loader-bg"
        color1="#c96442"
        color2="#e9e1d2"
        color3="#f0b89f"
        timeSpeed={1}
        warpFrequency={0.9}
        warpSpeed={0.9}
        grainAnimated={false}
      />
      <div className="vaulk-loader-panel">
        <div className="vaulk-progress-frame">
          <i style={{ clipPath: `inset(0 ${progressClip} 0 0)` }} />
        </div>
        <div className="vaulk-loader-meta">
          <span>LOADING</span>
          <b>{percent} / 100</b>
        </div>
      </div>
    </div>
  );
};

const IntroAnimation: React.FC<IntroAnimationProps> = ({
  onComplete,
  shouldPlayAnimation = true,
  pageReady = true,
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [completionProgress, setCompletionProgress] = useState(0);
  const completionStartedRef = useRef(false);
  const fadeStartedRef = useRef(false);
  const loaderFinishedRef = useRef(false);
  const pageReadyRef = useRef(pageReady);
  const currentFrameRef = useRef(0);
  const animationFrameRef = useRef(0);
  const completionFrameRef = useRef(0);

  const completeIntro = useCallback(() => {
    if (fadeStartedRef.current) {
      return;
    }

    fadeStartedRef.current = true;
    setIsFadingOut(true);

    window.setTimeout(() => {
      setIsVisible(false);
      onComplete();
    }, LOADER_FADE_MS);
  }, [onComplete]);

  const startCompletion = useCallback(() => {
    if (completionStartedRef.current) {
      return;
    }

    completionStartedRef.current = true;
    const startTime = performance.now();

    const tickCompletion = (now: number) => {
      const rawProgress = Math.min(1, (now - startTime) / LOADER_COMPLETE_MS);
      const easedProgress = easeOut(rawProgress);

      setCompletionProgress(easedProgress);

      if (rawProgress >= 1) {
        setCompletionProgress(1);
        completeIntro();
        return;
      }

      completionFrameRef.current = window.requestAnimationFrame(tickCompletion);
    };

    completionFrameRef.current = window.requestAnimationFrame(tickCompletion);
  }, [completeIntro]);

  useEffect(() => {
    pageReadyRef.current = pageReady;

    if (pageReady && loaderFinishedRef.current) {
      startCompletion();
    }
  }, [pageReady, startCompletion]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!shouldPlayAnimation) {
      loaderFinishedRef.current = true;
      if (pageReadyRef.current) {
        startCompletion();
      }
      return;
    }

    const startTime = performance.now();
    const tick = () => {
      const elapsedSeconds = (performance.now() - startTime) / 1000;
      const nextFrame = reduceMotion
        ? LOADER_DURATION_FRAMES - 2
        : Math.min(
            LOADER_DURATION_FRAMES - 1,
            Math.floor(elapsedSeconds * INTRO_FPS),
          );

      if (nextFrame !== currentFrameRef.current) {
        setCurrentFrame(nextFrame);
        currentFrameRef.current = nextFrame;
      }

      if (nextFrame >= LOADER_DURATION_FRAMES - 2) {
        loaderFinishedRef.current = true;
        if (pageReadyRef.current) {
          startCompletion();
          return;
        }

        animationFrameRef.current = window.requestAnimationFrame(tick);
        return;
      }

      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    setCurrentFrame(0);
    currentFrameRef.current = 0;
    setCompletionProgress(0);
    animationFrameRef.current = window.requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      cancelAnimationFrame(completionFrameRef.current);
    };
  }, [shouldPlayAnimation, startCompletion]);

  if (!isVisible) return null;

  return (
    <div className={`intro-overlay ${isFadingOut ? "fade-out" : ""}`}>
      <VaulkStyleLoader
        frame={currentFrame}
        pageReady={pageReady}
        completionProgress={completionProgress}
      />
    </div>
  );
};

export default IntroAnimation;
