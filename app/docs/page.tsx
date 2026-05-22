"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const documents = [
  {
    id: "color-system",
    label: "01",
    title: "Color System",
    cn: "配色规格表",
    summary: "Klein Blue edition specimen sheet for the Creeper & Co editorial system.",
  },
  {
    id: "site-application",
    label: "02",
    title: "Site Application",
    cn: "站点应用规范",
    summary: "How the color guide maps onto the production website after this release.",
  },
];

export default function DocsPage() {
  const [activeDocumentId, setActiveDocumentId] = useState(documents[0].id);
  const activeDocument = useMemo(
    () => documents.find((document) => document.id === activeDocumentId) ?? documents[0],
    [activeDocumentId],
  );

  useEffect(() => {
    window.dispatchEvent(new Event("page-component-ready"));
  }, []);

  return (
    <section className="docs-page" aria-label="Creeper & Co documents">
      <aside className="docs-sidebar">
        <div className="docs-sidebar-inner">
          <nav aria-label="文档列表">
            {documents.map((document) => (
              <button
                key={document.id}
                type="button"
                className={document.id === activeDocument.id ? "is-active" : ""}
                onClick={() => setActiveDocumentId(document.id)}
              >
                <span>{document.label}</span>
                <strong>{document.title}</strong>
                <small>{document.cn}</small>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <main className="docs-main">
        <div className="docs-topbar">
          <span>Vol. I · No. 02 — Documents · 文档</span>
          <span>{activeDocument.title}</span>
          <span>{activeDocument.cn}</span>
        </div>

        {activeDocument.id === "color-system" ? <ColorSystemDocument /> : <SiteApplicationDocument />}
      </main>
    </section>
  );
}

function ColorSystemDocument() {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    let resizeObserver: ResizeObserver | undefined;

    const syncFrameHeight = () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      const height = Math.max(
        doc.documentElement.scrollHeight,
        doc.body?.scrollHeight ?? 0,
        window.innerHeight - 70,
      );
      frame.style.height = `${height}px`;
    };

    const handleLoad = () => {
      syncFrameHeight();
      const doc = frame.contentDocument;
      if (doc?.body && typeof ResizeObserver !== "undefined") {
        resizeObserver?.disconnect();
        resizeObserver = new ResizeObserver(syncFrameHeight);
        resizeObserver.observe(doc.body);
      }
    };

    frame.addEventListener("load", handleLoad);
    window.addEventListener("resize", syncFrameHeight);
    handleLoad();

    return () => {
      frame.removeEventListener("load", handleLoad);
      window.removeEventListener("resize", syncFrameHeight);
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <article className="color-guide-doc" aria-labelledby="color-guide-title">
      <iframe
        ref={frameRef}
        id="color-guide-title"
        className="color-guide-source-frame"
        title="Creeper & Co color system source document"
        src="/docs/creeper-co-color-system.html"
        loading="eager"
      />
    </article>
  );
}

function SiteApplicationDocument() {
  return (
    <article className="docs-application-doc">
      <div className="color-guide-label"><span>II — Application · 应用</span><span>Production Website · 正式站点</span></div>
      <h1>
        One editorial system across every page<span>.</span>
      </h1>
      <p>
        本次正式版把首页、方法页、联系页、菜单、文档页和共享组件全部收束到同一套颜色语言：暖纸为底，墨色为骨架，IKB 只承担真正的主操作与强调。
      </p>
      <div className="docs-application-grid">
        {[
          ["Homepage", "首屏和页脚保留归藏/点阵：视觉强度、自动播放和性能节流都不能被削弱；点阵颜色跟随暖纸、暖白、墨色、IKB、赭石和落尘蓝。"],
          ["Middle Sections", "中间模块不使用波点背景。用暖纸、次纸面、墨色细线、索引行、样张板和少量 IKB 建立层级，gutter 与 section 底色必须一致。"],
          ["Navigation", "Header 和全屏菜单进入 /docs；全屏菜单使用 IKB 反色场、暖白文字、赭石悬停和纸色预览，不回到旧黑色遮罩。"],
          ["Typography", "中英文正文使用 Inter Tight / Helvetica Neue / PingFang SC，展示强调使用 Playfair Display，标签和规格表使用 IBM Plex Mono / SFMono。"],
          ["Buttons", "主 CTA 可用 IKB 底 + 暖白字，蓝色背景上必须反转为暖白底 + IKB 字，避免按钮融入背景。"],
          ["Performance", "性能优化优先减少每帧计算、样式重算和无效 React render；不要通过降低点阵密度、取消 autoplay 或删除模块换性能。"],
        ].map(([title, text]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </article>
  );
}
