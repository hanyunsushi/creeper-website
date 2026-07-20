"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useHomepageContent } from "../lib/homepageContent";

const AUTO_ROTATE_MS = 10000;
const LOOP_CROSSFADE_SECONDS = 0.65;
const LOOP_CROSSFADE_MS = LOOP_CROSSFADE_SECONDS * 1000;

const SHOWCASE_TABS = [
  {
    num: "01",
    label: "文化判断",
    title: "找到真正该\n被看见的信号",
    desc: "先把品牌真实相信什么、用户反复看见什么，以及项目最终要落在哪个场景里，收束成一条可判断的主线。",
  },
  {
    num: "02",
    label: "系统搭建",
    title: "把交付做成\n可运行界面",
    desc: "不把技术留到最后补。官网、文档、表单、账号入口和交付节奏一起进入同一套系统。",
  },
  {
    num: "03",
    label: "上线节奏",
    title: "让内容、页面与\n发布同步推进",
    desc: "视频、文案、路径和动作围绕同一个清晰的工作现场，让用户看到的不是一块面板，而是一整套系统。",
  },
  {
    num: "04",
    label: "持续共创",
    title: "把复盘结果送回\n下一轮增长",
    desc: "上线不是终点。把数据、反馈和新的判断送回系统里，让每一轮协作都变成下一轮共创的起点。",
  },
] as const;

const OpenDesignVideoShowcase = () => {
  const homepageContent = useHomepageContent();
  const [activeTab, setActiveTab] = useState(0);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const firstVideoRef = useRef<HTMLVideoElement>(null);
  const secondVideoRef = useRef<HTMLVideoElement>(null);
  const activeVideoIndexRef = useRef(0);
  const crossfadeTimerRef = useRef<number | null>(null);
  const isCrossfadingRef = useRef(false);

  const enforceSilent = useCallback((video: HTMLVideoElement) => {
    video.defaultMuted = true;
    video.muted = true;
    video.volume = 0;
  }, []);

  const syncVideoPlayback = useCallback((video: HTMLVideoElement) => {
    enforceSilent(video);
    if (video.paused) {
      void video.play().catch(() => undefined);
    }
  }, [enforceSilent]);

  const beginCrossfade = useCallback((video: HTMLVideoElement) => {
    const videos = [firstVideoRef.current, secondVideoRef.current];
    const currentIndex = videos.indexOf(video);
    if (
      currentIndex < 0 ||
      currentIndex !== activeVideoIndexRef.current ||
      isCrossfadingRef.current
    ) {
      return;
    }

    const nextIndex = currentIndex === 0 ? 1 : 0;
    const nextVideo = videos[nextIndex];
    if (!nextVideo) return;

    isCrossfadingRef.current = true;
    nextVideo.currentTime = 0;
    syncVideoPlayback(nextVideo);
    activeVideoIndexRef.current = nextIndex;
    setActiveVideoIndex(nextIndex);

    crossfadeTimerRef.current = window.setTimeout(() => {
      video.pause();
      video.currentTime = 0;
      isCrossfadingRef.current = false;
      crossfadeTimerRef.current = null;
    }, LOOP_CROSSFADE_MS);
  }, [syncVideoPlayback]);

  const handleTimeUpdate = useCallback((video: HTMLVideoElement) => {
    if (
      Number.isFinite(video.duration) &&
      video.duration > LOOP_CROSSFADE_SECONDS &&
      video.currentTime >= video.duration - LOOP_CROSSFADE_SECONDS
    ) {
      beginCrossfade(video);
    }
  }, [beginCrossfade]);

  useEffect(() => {
    const firstVideo = firstVideoRef.current;
    const secondVideo = secondVideoRef.current;
    if (!firstVideo || !secondVideo) return;

    enforceSilent(firstVideo);
    enforceSilent(secondVideo);
    syncVideoPlayback(firstVideo);

    return () => {
      if (crossfadeTimerRef.current !== null) {
        window.clearTimeout(crossfadeTimerRef.current);
      }
    };
  }, [enforceSilent, syncVideoPlayback]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveTab((current) => (current + 1) % SHOWCASE_TABS.length);
    }, AUTO_ROTATE_MS);

    return () => window.clearInterval(interval);
  }, []);

  const renderTitle = (title: string) =>
    title.split("\n").map((line) => (
      <span key={line}>{line}</span>
    ));

  return (
    <section
      className="lead-showcase od-video-showcase"
      aria-label="Kreeper & Co 品牌方法视频"
    >
      <span id="technology" className="lead-showcase__anchor" aria-hidden="true" />
      <div className="od-video-showcase__launch-stage">
        <div className="od-video-showcase__launch-copy">
          <div
            className="lead-showcase__panels"
            aria-live="polite"
            data-auto-rotate-ms={AUTO_ROTATE_MS}
          >
            {SHOWCASE_TABS.map((tab, index) => (
              <div
                key={tab.num}
                className={`lead-showcase__panel${index === activeTab ? " is-active" : ""}`}
                aria-hidden={index !== activeTab}
              >
                <div className="lead-showcase__panel-head">
                  <span className="lead-showcase__panel-num">{tab.num}</span>
                  <h2 className="lead-showcase__panel-title">
                    {renderTitle(tab.title)}
                  </h2>
                </div>
                <p className="lead-showcase__panel-desc">{tab.desc}</p>
              </div>
            ))}
          </div>

          <nav className="lead-showcase__tabs-nav" aria-label="文案轮播进度">
            {SHOWCASE_TABS.map((tab, index) => (
              <button
                key={tab.num}
                className={`lead-showcase__tab${index === activeTab ? " is-active" : ""}`}
                type="button"
                data-tab-index={index}
                aria-selected={index === activeTab}
                onMouseEnter={() => setActiveTab(index)}
              >
                <span className="lead-showcase__tab-bar" aria-hidden="true" />
                <span className="lead-showcase__tab-num">{tab.num}</span>
                <span className="lead-showcase__tab-name">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div
          className="od-video-showcase__launch-shell"
          aria-label="Kreeper & Co 视频预览容器"
        >
          <div className="od-video-showcase__launch-shell-bar" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="od-video-showcase__player">
            <video
              ref={firstVideoRef}
              className={`od-video-showcase__film${activeVideoIndex === 0 ? " od-video-showcase__film--active" : ""}`}
              src={homepageContent.video.src}
              poster={homepageContent.video.poster || undefined}
              aria-label={homepageContent.video.label}
              autoPlay
              muted
              playsInline
              preload="auto"
              onCanPlay={(event) => {
                enforceSilent(event.currentTarget);
                if (activeVideoIndexRef.current === 0) syncVideoPlayback(event.currentTarget);
              }}
              onTimeUpdate={(event) => handleTimeUpdate(event.currentTarget)}
              onEnded={(event) => beginCrossfade(event.currentTarget)}
              onVolumeChange={(event) => enforceSilent(event.currentTarget)}
            />
            <video
              ref={secondVideoRef}
              className={`od-video-showcase__film${activeVideoIndex === 1 ? " od-video-showcase__film--active" : ""}`}
              src={homepageContent.video.src}
              aria-hidden="true"
              muted
              playsInline
              preload="auto"
              onCanPlay={(event) => enforceSilent(event.currentTarget)}
              onTimeUpdate={(event) => handleTimeUpdate(event.currentTarget)}
              onEnded={(event) => beginCrossfade(event.currentTarget)}
              onVolumeChange={(event) => enforceSilent(event.currentTarget)}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default OpenDesignVideoShowcase;
