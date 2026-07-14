"use client";

import { useMemo, useState } from "react";

type RoomCategory = "all" | "systems" | "publishing" | "archive";

const filters: Array<{ id: RoomCategory; label: string }> = [
  { id: "all", label: "All" },
  { id: "systems", label: "Systems" },
  { id: "publishing", label: "Publishing" },
  { id: "archive", label: "Archive" },
];

const rooms = [
  {
    index: "01",
    category: "systems",
    tag: "Systems · 001",
    title: "Operating surface",
    copy: "把品牌叙事、发布节奏和数字触点整理成一个可复用的工作台。",
    slot: "08 / Grid study",
  },
  {
    index: "02",
    category: "publishing",
    tag: "Publishing · 002",
    title: "Issue-led homepage",
    copy: "让首页像一本可进入的期刊：封面、索引、样张、邀请，而不是普通营销堆栈。",
    slot: "09 / Cover system",
  },
  {
    index: "03",
    category: "archive",
    tag: "Archive · 003",
    title: "Memory with edges",
    copy: "把案例、方法、文档和素材沉淀成品牌资产，而不是每次项目后重新开始。",
    slot: "10 / Filing object",
  },
  {
    index: "04",
    category: "systems",
    tag: "Systems · 004",
    title: "Launch ritual",
    copy: "为 7-14 天启动冲刺建立判断阈值、交付节点和复盘入口。",
    slot: "11 / Ledger study",
  },
  {
    index: "05",
    category: "publishing",
    tag: "Publishing · 005",
    title: "Caption-first identity",
    copy: "用精确标签、图像裁切和节制排版制造识别，而不是靠夸张口号。",
    slot: "12 / Caption plate",
  },
] as const;

const glyphPaths = [
  <><circle cx="50" cy="50" r="28" /><path d="M22 50h56" /></>,
  <><path d="M18 72 50 18l32 54H18Z" /></>,
  <><path d="M25 25h50v50H25z" /><path d="M25 50h50" /></>,
  <><path d="M50 15v70M15 50h70" /><circle cx="50" cy="50" r="20" /></>,
  <><path d="M20 65c18-40 42-40 60 0" /><path d="M20 35c18 40 42 40 60 0" /></>,
];

export default function AtelierZeroRooms() {
  const [activeFilter, setActiveFilter] = useState<RoomCategory>("all");
  const activeIndex = filters.findIndex((filter) => filter.id === activeFilter);
  const progress = `${((activeIndex + 1) / filters.length) * 100}%`;

  const visibleRooms = useMemo(
    () =>
      rooms.map((room) => ({
        ...room,
        muted: activeFilter !== "all" && room.category !== activeFilter,
      })),
    [activeFilter],
  );

  return (
    <section className="atelier-zero-rooms section-surface-fill" aria-labelledby="atelier-zero-title">
      <div className="dify-layout-frame atelier-zero-frame">
        <div className="atelier-section-label atelier-zero-label">
          <span>IV</span>
          <span>Atelier Zero Studies</span>
          <small>from zerolanding to live components</small>
        </div>

        <div className="atelier-zero-head">
          <h2 id="atelier-zero-title">
            Work in <em>five</em> registers.
          </h2>
          <div>
            <p>
              将下载文件里的 Atelier Zero 版式语言移植进现有网站：编号、索引、拼贴板、过滤器、字形墙和期刊式节奏都服务于现有组件，而不是替换它们。
            </p>
            <div className="atelier-room-filters" aria-label="Atelier Zero room filters">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={`atelier-room-filter ${activeFilter === filter.id ? "is-active" : ""}`}
                  onClick={() => setActiveFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="atelier-progress" aria-hidden="true">
          <i style={{ width: progress }} />
        </div>

        <div className="atelier-labs-grid">
          {visibleRooms.map((room) => (
            <article
              key={room.index}
              className={`atelier-lab-card ${room.index === "01" ? "is-featured" : ""} ${
                room.muted ? "is-muted" : ""
              }`}
            >
              <span>{room.tag}</span>
              <h3>{room.title}</h3>
              <p>{room.copy}</p>
              <div className="atelier-plate atelier-mini-plate" data-slot={room.slot}>
                <span className="atelier-shape atelier-shape-arch" />
                <span className="atelier-shape atelier-shape-disk" />
                <span className="atelier-shape atelier-shape-strip" />
              </div>
            </article>
          ))}
        </div>

        <aside className="atelier-quote-panel">
          <blockquote>
            “独立不是小，而是重心属于自己。”
          </blockquote>
          <div className="atelier-quote-credit">Editorial signal · Kreeper & Co</div>
          <div className="atelier-glyph-grid" aria-label="Abstract partner glyphs">
            {glyphPaths.map((glyph, index) => (
              <div className="atelier-glyph" key={index}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  {glyph}
                </svg>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
