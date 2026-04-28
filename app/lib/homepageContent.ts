"use client";

import { useEffect, useState } from "react";

export const HOMEPAGE_CONTENT_KEY = "hinaw_homepage_content_v1";
export const HOMEPAGE_CONTENT_EVENT = "hinaw-homepage-content-change";

export type RadarPoint = {
  label: string;
  mine: string;
  peer: string;
};

export type DiagnosisItem = {
  title: string;
  text: string;
};

export type MetricItem = {
  label: string;
  value: string;
};

export type HomepageContent = {
  grid: {
    frameMaxWidth: string;
    pageGutter: string;
    rowSize: string;
    guideColumns: string;
    dataAccountColumns: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    metricCn: string;
    metricEn: string;
    copyCn: string;
    copyEn: string;
    primaryCta: string;
    secondaryCta: string;
  };
  video: {
    label: string;
    src: string;
    poster: string;
  };
  dataShowcase: {
    heading: string;
    headingEn: string;
    accountTitle: string;
    accountPeriod: string;
    mineLegend: string;
    peerLegend: string;
    radar: RadarPoint[];
    diagnosis: DiagnosisItem[];
    centerTitle: string;
    centerPeriod: string;
    latestTitle: string;
    workTitle: string;
    workImage: string;
    workPlayLabel: string;
    workPlayValue: string;
    workLikeLabel: string;
    workLikeValue: string;
    overviewTitle: string;
    metrics: MetricItem[];
  };
};

export const defaultHomepageContent: HomepageContent = {
  grid: {
    frameMaxWidth: "1720",
    pageGutter: "24",
    rowSize: "96",
    guideColumns: "12",
    dataAccountColumns: "5",
  },
  hero: {
    badge: "v1.9.2 发布 双向集成: 连接外部 MCP Server ↗",
    title: "与我们共同体验全新的文化推广模式",
    subtitle: "Experience a new cultural promotion model with us.",
    metricCn: "志所在，事竟成。",
    metricEn: "WILL makes it happen.",
    copyCn: "即刻加入我们，享受高性价比的服务及“网红”体验。流量及转化，信手拈来。",
    copyEn:
      "Join us now for cost-effective service and creator-style experiences. Traffic and conversion, right within reach.",
    primaryCta: "即刻出发",
    secondaryCta: "联系我们",
  },
  video: {
    label: "[ 视频播放器 ]",
    src: "",
    poster: "",
  },
  dataShowcase: {
    heading: "数据展示模块",
    headingEn: "Data Showcase",
    accountTitle: "账号诊断",
    accountPeriod: "统计周期：2026-04-21 至 2026-04-27",
    mineLegend: "我的指标",
    peerLegend: "同类作者",
    radar: [
      { label: "投稿量", mine: "5", peer: "3" },
      { label: "互动指数", mine: "1%", peer: "3%" },
      { label: "新增粉丝数", mine: "247", peer: "4" },
      { label: "完播率", mine: "39%", peer: "13%" },
      { label: "播放量", mine: "34.82万", peer: "282" },
    ],
    diagnosis: [
      {
        title: "投稿活跃度",
        text: "您的投稿数为 5，高于 70.77% 的同类创作者",
      },
      {
        title: "视频播放量",
        text: "您的视频播放量为 34.82万，高于 99.44% 的同类创作者",
      },
      {
        title: "视频完播率",
        text: "您的完播率为 39.07%，高于 92.67% 的同类创作者",
      },
      {
        title: "互动指数",
        text: "您的互动指数为 0.68%，高于 97.35% 的同类创作者",
      },
      {
        title: "粉丝净增量",
        text: "您的新增粉丝数为 247，高于 96.44% 的同类创作者",
      },
    ],
    centerTitle: "数据中心",
    centerPeriod: "统计周期：2026.03.29-2026.04.27（每天12点更新）",
    latestTitle: "最新作品",
    workTitle: "无论身处什么岗位\n中途投入心态专家...",
    workImage: "/images/who-we-are/team-1.jpg",
    workPlayLabel: "播放量",
    workPlayValue: "1.05万",
    workLikeLabel: "点赞量",
    workLikeValue: "90",
    overviewTitle: "数据总览",
    metrics: [
      { label: "播放量", value: "169.49万" },
      { label: "主页访问量", value: "1.8万" },
      { label: "作品点赞", value: "1.21万" },
      { label: "作品分享", value: "1320" },
      { label: "作品评论", value: "1873" },
      { label: "净增粉丝", value: "2563" },
    ],
  },
};

const mergeContent = (content: Partial<HomepageContent>): HomepageContent => ({
  ...defaultHomepageContent,
  ...content,
  hero: {
    ...defaultHomepageContent.hero,
    ...content.hero,
  },
  grid: {
    ...defaultHomepageContent.grid,
    ...content.grid,
  },
  video: {
    ...defaultHomepageContent.video,
    ...content.video,
  },
  dataShowcase: {
    ...defaultHomepageContent.dataShowcase,
    ...content.dataShowcase,
    radar: content.dataShowcase?.radar ?? defaultHomepageContent.dataShowcase.radar,
    diagnosis:
      content.dataShowcase?.diagnosis ?? defaultHomepageContent.dataShowcase.diagnosis,
    metrics:
      content.dataShowcase?.metrics ?? defaultHomepageContent.dataShowcase.metrics,
  },
});

export const readHomepageContent = (): HomepageContent => {
  if (typeof window === "undefined") return defaultHomepageContent;

  try {
    const stored = window.localStorage.getItem(HOMEPAGE_CONTENT_KEY);
    if (!stored) return defaultHomepageContent;
    return mergeContent(JSON.parse(stored));
  } catch {
    return defaultHomepageContent;
  }
};

export const saveHomepageContent = (content: HomepageContent) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(HOMEPAGE_CONTENT_KEY, JSON.stringify(content));
  window.dispatchEvent(new Event(HOMEPAGE_CONTENT_EVENT));
};

export const resetHomepageContent = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(HOMEPAGE_CONTENT_KEY);
  window.dispatchEvent(new Event(HOMEPAGE_CONTENT_EVENT));
};

export const useHomepageContent = () => {
  const [content, setContent] = useState<HomepageContent>(defaultHomepageContent);

  useEffect(() => {
    const syncContent = () => setContent(readHomepageContent());
    syncContent();
    window.addEventListener("storage", syncContent);
    window.addEventListener(HOMEPAGE_CONTENT_EVENT, syncContent);

    return () => {
      window.removeEventListener("storage", syncContent);
      window.removeEventListener(HOMEPAGE_CONTENT_EVENT, syncContent);
    };
  }, []);

  return content;
};
