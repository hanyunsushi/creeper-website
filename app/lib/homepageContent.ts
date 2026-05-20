"use client";

import { useEffect, useState } from "react";

const HOMEPAGE_CONTENT_KEY = "creeper_homepage_content_v2";
const HOMEPAGE_CONTENT_EVENT = "hinaw-homepage-content-change";

export type RadarPoint = {
  label: string;
  mine: string;
  peer: string;
};

type DiagnosisItem = {
  title: string;
  text: string;
};

type MetricItem = {
  label: string;
  value: string;
};

export type HomepageContent = {
  grid: {
    frameMaxWidth: string;
    pageGutter: string;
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
    dataAccountColumns: "5",
  },
  hero: {
    badge: "Cultural × Tech × Creative / WILL makes it happen",
    title: "WILL makes it happen",
    subtitle: "志所在，事竟成。",
    metricCn: "志所在，事竟成。",
    metricEn: "WILL makes it happen.",
    copyCn: "文化为根，科技为器，创意为刃。creeper & co 与有志向的品牌、空间、内容和创业项目共创可落地的品牌爆发力。",
    copyEn:
      "A culture-tech creative company turning quiet ambition into visible brand impact.",
    primaryCta: "启动潜伏计划",
    secondaryCta: "共创 brief",
  },
  video: {
    label: "[ 视频播放器 ]",
    src: "",
    poster: "",
  },
  dataShowcase: {
    heading: "品牌信号系统",
    headingEn: "Brand Signal System",
    accountTitle: "品牌体检",
    accountPeriod: "共创诊断周期：第 0 天至第 14 天",
    mineLegend: "当前品牌",
    peerLegend: "目标状态",
    radar: [
      { label: "文化根系", mine: "82", peer: "56" },
      { label: "技术落地", mine: "76", peer: "48" },
      { label: "创意记忆", mine: "91", peer: "52" },
      { label: "共创密度", mine: "88", peer: "44" },
      { label: "上线速度", mine: "14天", peer: "45天" },
    ],
    diagnosis: [
      {
        title: "文化叙事",
        text: "品牌叙事进入真实语境，高于 91% 的同类项目",
      },
      {
        title: "数字触点",
        text: "官网、表单与内容触点可同步上线，高于 86% 的同类项目",
      },
      {
        title: "视觉记忆",
        text: "主视觉与内容模板具备连续识别，高于 94% 的同类项目",
      },
      {
        title: "共创效率",
        text: "关键节点可由伙伴共同判断，高于 89% 的同类项目",
      },
      {
        title: "发布爆发",
        text: "上线与传播被设计成同一套节奏，高于 92% 的同类项目",
      },
    ],
    centerTitle: "共创数据中心",
    centerPeriod: "从 Co-brief 到 Co-grow 的项目节奏视图",
    latestTitle: "共创样片",
    workTitle: "潜伏计划共创样片\n从问题进入到上线",
    workImage: "/images/generated/brand-workbench.jpg",
    workPlayLabel: "上线周期",
    workPlayValue: "14天",
    workLikeLabel: "复盘节点",
    workLikeValue: "5个",
    overviewTitle: "品牌资产总览",
    metrics: [
      { label: "品牌诊断项", value: "20" },
      { label: "共创机制", value: "5" },
      { label: "核心支柱", value: "3" },
      { label: "上线冲刺", value: "7-14D" },
      { label: "可复用资产", value: "12+" },
      { label: "季度复盘", value: "4" },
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
