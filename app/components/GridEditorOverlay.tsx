"use client";

import { PointerEvent, useEffect, useMemo, useState } from "react";
import {
  HomepageContent,
  readHomepageContent,
  saveHomepageContent,
} from "../lib/homepageContent";

type DragTarget = "gutter" | "account" | null;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const GridEditorOverlay = () => {
  const [enabled, setEnabled] = useState(false);
  const [content, setContent] = useState<HomepageContent | null>(null);
  const [dragTarget, setDragTarget] = useState<DragTarget>(null);
  const [status, setStatus] = useState("拖动格栅线后自动保存");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shouldEnable = params.get("grid") === "edit";
    setEnabled(shouldEnable);
    if (shouldEnable) {
      document.documentElement.classList.add("grid-edit-mode");
      document.querySelectorAll(".dify-grid-surface, .dify-blue-grid-surface").forEach((node) => {
        node.classList.add("grid-editing");
      });
      setContent(readHomepageContent());
    }

    return () => {
      document.documentElement.classList.remove("grid-edit-mode");
      document.querySelectorAll(".dify-grid-surface, .dify-blue-grid-surface").forEach((node) => {
        node.classList.remove("grid-editing");
      });
    };
  }, []);

  const grid = content?.grid;
  const guideColumns = clamp(Number(grid?.guideColumns) || 12, 4, 24);
  const pageGutter = clamp(Number(grid?.pageGutter) || 24, 0, 240);
  const frameMaxWidth = clamp(Number(grid?.frameMaxWidth) || 1720, 720, 2200);
  const accountColumns = clamp(
    Number(grid?.dataAccountColumns) || 5,
    1,
    guideColumns - 1
  );

  const frameWidth = useMemo(() => {
    if (typeof window === "undefined") return 0;
    return Math.min(window.innerWidth - pageGutter, frameMaxWidth);
  }, [frameMaxWidth, pageGutter]);

  if (!enabled || !content || !grid) return null;

  const commitGrid = (nextGrid: HomepageContent["grid"], nextStatus: string) => {
    const nextContent = {
      ...content,
      grid: nextGrid,
    };
    setContent(nextContent);
    saveHomepageContent(nextContent);
    setStatus(nextStatus);
  };

  const updateGrid = (
    key: keyof HomepageContent["grid"],
    value: string,
    nextStatus = "已保存格栅修改"
  ) => {
    commitGrid(
      {
        ...grid,
        [key]: value,
      },
      nextStatus
    );
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragTarget) return;

    if (dragTarget === "gutter") {
      const symmetricGutter = Math.round(
        clamp(Math.min(event.clientX, window.innerWidth - event.clientX) * 2, 0, 240)
      );
      updateGrid("pageGutter", String(symmetricGutter), `两侧留白 ${symmetricGutter}px`);
    }

    if (dragTarget === "account") {
      const left = (window.innerWidth - frameWidth) / 2;
      const x = clamp(event.clientX - left, 0, frameWidth);
      const nextColumns = clamp(Math.round((x / frameWidth) * guideColumns), 1, guideColumns - 1);
      updateGrid(
        "dataAccountColumns",
        String(nextColumns),
        `账号诊断占列 ${nextColumns} / ${guideColumns}`
      );
    }
  };

  const stopDrag = () => setDragTarget(null);

  return (
    <div
      className="grid-editor-layer"
      onPointerMove={handlePointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
    >
      <div
        className="grid-editor-guides"
        style={
          {
            "--editor-frame-width": `${frameWidth}px`,
            "--editor-columns": guideColumns,
            "--editor-account-columns": accountColumns,
          } as React.CSSProperties
        }
      >
        {Array.from({ length: guideColumns + 1 }).map((_, index) => (
          <span key={index} />
        ))}
        <button
          className="grid-editor-edge is-left"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragTarget("gutter");
          }}
          aria-label="拖动左侧格栅边界"
        />
        <button
          className="grid-editor-edge is-right"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragTarget("gutter");
          }}
          aria-label="拖动右侧格栅边界"
        />
        <button
          className="grid-editor-split"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragTarget("account");
          }}
          aria-label="拖动数据模块分割线"
        />
      </div>

      <aside className="grid-editor-panel">
        <strong>主页格栅编辑</strong>
        <p>{status}</p>
        <div className="grid-editor-actions">
          <button
            onClick={() =>
              updateGrid(
                "guideColumns",
                String(clamp(guideColumns - 1, 4, 24)),
                `减少到 ${clamp(guideColumns - 1, 4, 24)} 列`
              )
            }
          >
            删一列
          </button>
          <button
            onClick={() =>
              updateGrid(
                "guideColumns",
                String(clamp(guideColumns + 1, 4, 24)),
                `增加到 ${clamp(guideColumns + 1, 4, 24)} 列`
              )
            }
          >
            加一列
          </button>
        </div>
        <label>
          最大宽度 {frameMaxWidth}px
          <input
            type="range"
            min="720"
            max="2200"
            step="20"
            value={frameMaxWidth}
            onChange={(event) =>
              updateGrid("frameMaxWidth", event.target.value, `最大宽度 ${event.target.value}px`)
            }
          />
        </label>
        <label>
          行高 {grid.rowSize}px
          <input
            type="range"
            min="48"
            max="160"
            step="4"
            value={grid.rowSize}
            onChange={(event) =>
              updateGrid("rowSize", event.target.value, `格栅行高 ${event.target.value}px`)
            }
          />
        </label>
        <a href="/">退出编辑</a>
      </aside>
    </div>
  );
};

export default GridEditorOverlay;
