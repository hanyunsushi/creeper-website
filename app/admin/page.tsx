"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  defaultHomepageContent,
  HomepageContent,
  readHomepageContent,
  resetHomepageContent,
  saveHomepageContent,
} from "../lib/homepageContent";

const cloneContent = (content: HomepageContent): HomepageContent =>
  JSON.parse(JSON.stringify(content));

export default function AdminPage() {
  const [content, setContent] = useState<HomepageContent>(
    cloneContent(defaultHomepageContent)
  );
  const [status, setStatus] = useState("未保存");

  useEffect(() => {
    setContent(readHomepageContent());
  }, []);

  const jsonPreview = useMemo(
    () => JSON.stringify(content, null, 2),
    [content]
  );

  const updateHero = <K extends keyof HomepageContent["hero"]>(
    key: K,
    value: HomepageContent["hero"][K]
  ) => {
    setContent((current) => ({
      ...current,
      hero: {
        ...current.hero,
        [key]: value,
      },
    }));
    setStatus("有未保存修改");
  };

  const updateGrid = <K extends keyof HomepageContent["grid"]>(
    key: K,
    value: HomepageContent["grid"][K]
  ) => {
    setContent((current) => ({
      ...current,
      grid: {
        ...current.grid,
        [key]: value,
      },
    }));
    setStatus("有未保存修改");
  };

  const updateVideo = <K extends keyof HomepageContent["video"]>(
    key: K,
    value: HomepageContent["video"][K]
  ) => {
    setContent((current) => ({
      ...current,
      video: {
        ...current.video,
        [key]: value,
      },
    }));
    setStatus("有未保存修改");
  };

  const updateData = <K extends keyof HomepageContent["dataShowcase"]>(
    key: K,
    value: HomepageContent["dataShowcase"][K]
  ) => {
    setContent((current) => ({
      ...current,
      dataShowcase: {
        ...current.dataShowcase,
        [key]: value,
      },
    }));
    setStatus("有未保存修改");
  };

  const updateRadar = (
    index: number,
    key: keyof HomepageContent["dataShowcase"]["radar"][number],
    value: string
  ) => {
    const radar = content.dataShowcase.radar.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [key]: value } : item
    );
    updateData("radar", radar);
  };

  const updateDiagnosis = (
    index: number,
    key: keyof HomepageContent["dataShowcase"]["diagnosis"][number],
    value: string
  ) => {
    const diagnosis = content.dataShowcase.diagnosis.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [key]: value } : item
    );
    updateData("diagnosis", diagnosis);
  };

  const updateMetric = (
    index: number,
    key: keyof HomepageContent["dataShowcase"]["metrics"][number],
    value: string
  ) => {
    const metrics = content.dataShowcase.metrics.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [key]: value } : item
    );
    updateData("metrics", metrics);
  };

  const handleSave = () => {
    saveHomepageContent(content);
    setStatus(`已保存 ${new Date().toLocaleTimeString()}`);
  };

  const handleReset = () => {
    resetHomepageContent();
    setContent(cloneContent(defaultHomepageContent));
    setStatus("已恢复默认内容");
  };

  const handleImport = (value: string) => {
    try {
      setContent(JSON.parse(value));
      setStatus("JSON 已载入，保存后生效");
    } catch {
      setStatus("JSON 格式有误");
    }
  };

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <div>
          <p>Hinaw Admin</p>
          <h1>首页快捷编辑</h1>
        </div>
        <nav>
          <span>{status}</span>
          <Link href="/">返回首页</Link>
          <Link href="/?grid=edit">主页拖动格栅</Link>
          <button onClick={handleReset}>恢复默认</button>
          <button className="admin-primary" onClick={handleSave}>
            保存修改
          </button>
        </nav>
      </header>

      <section className="admin-grid">
        <article className="admin-card admin-span-2">
          <div className="admin-card-title">
            <h2>格栅与模块位置</h2>
            <p>先用滑杆拖动关键格栅参数。保存后返回首页查看效果。</p>
          </div>
          <div className="admin-slider-grid">
            <label>
              页面最大宽度：{content.grid.frameMaxWidth}px
              <input
                type="range"
                min="960"
                max="1920"
                step="20"
                value={content.grid.frameMaxWidth}
                onChange={(event) =>
                  updateGrid("frameMaxWidth", event.target.value)
                }
              />
            </label>
            <label>
              两侧留白：{content.grid.pageGutter}px
              <input
                type="range"
                min="0"
                max="160"
                step="4"
                value={content.grid.pageGutter}
                onChange={(event) =>
                  updateGrid("pageGutter", event.target.value)
                }
              />
            </label>
            <label>
              格栅行高：{content.grid.rowSize}px
              <input
                type="range"
                min="56"
                max="144"
                step="4"
                value={content.grid.rowSize}
                onChange={(event) => updateGrid("rowSize", event.target.value)}
              />
            </label>
            <label>
              显示格栅列数：{content.grid.guideColumns}
              <input
                type="range"
                min="4"
                max="24"
                step="1"
                value={content.grid.guideColumns}
                onChange={(event) =>
                  updateGrid("guideColumns", event.target.value)
                }
              />
            </label>
            <label>
              账号诊断占列：{content.grid.dataAccountColumns} / {content.grid.guideColumns}
              <input
                type="range"
                min="4"
                max={Math.max(4, Number(content.grid.guideColumns) - 1)}
                step="1"
                value={content.grid.dataAccountColumns}
                onChange={(event) =>
                  updateGrid("dataAccountColumns", event.target.value)
                }
              />
            </label>
          </div>
          <div
            className="admin-grid-preview"
            style={
              {
                gridTemplateColumns: `repeat(${content.grid.guideColumns}, minmax(0, 1fr))`,
              } as React.CSSProperties
            }
          >
            {Array.from({ length: Number(content.grid.guideColumns) }).map((_, index) => (
              <span
                key={index}
                className={
                  index < Number(content.grid.dataAccountColumns)
                    ? "is-account"
                    : "is-center"
                }
              />
            ))}
          </div>
        </article>

        <article className="admin-card admin-span-2">
          <div className="admin-card-title">
            <h2>首屏文本</h2>
            <p>首页第一屏标题、说明和按钮文案。</p>
          </div>
          <label>
            顶部标签
            <input
              value={content.hero.badge}
              onChange={(event) => updateHero("badge", event.target.value)}
            />
          </label>
          <div className="admin-two-col">
            <label>
              中文标题
              <textarea
                value={content.hero.title}
                onChange={(event) => updateHero("title", event.target.value)}
              />
            </label>
            <label>
              英文副标题
              <textarea
                value={content.hero.subtitle}
                onChange={(event) => updateHero("subtitle", event.target.value)}
              />
            </label>
          </div>
          <div className="admin-two-col">
            <label>
              指标中文
              <input
                value={content.hero.metricCn}
                onChange={(event) => updateHero("metricCn", event.target.value)}
              />
            </label>
            <label>
              指标英文
              <input
                value={content.hero.metricEn}
                onChange={(event) => updateHero("metricEn", event.target.value)}
              />
            </label>
          </div>
          <div className="admin-two-col">
            <label>
              中文介绍
              <textarea
                value={content.hero.copyCn}
                onChange={(event) => updateHero("copyCn", event.target.value)}
              />
            </label>
            <label>
              英文介绍
              <textarea
                value={content.hero.copyEn}
                onChange={(event) => updateHero("copyEn", event.target.value)}
              />
            </label>
          </div>
          <div className="admin-two-col">
            <label>
              主按钮
              <input
                value={content.hero.primaryCta}
                onChange={(event) =>
                  updateHero("primaryCta", event.target.value)
                }
              />
            </label>
            <label>
              次按钮
              <input
                value={content.hero.secondaryCta}
                onChange={(event) =>
                  updateHero("secondaryCta", event.target.value)
                }
              />
            </label>
          </div>
        </article>

        <article className="admin-card">
          <div className="admin-card-title">
            <h2>视频模块</h2>
            <p>可填站内路径或外部视频地址。</p>
          </div>
          <label>
            占位文案
            <input
              value={content.video.label}
              onChange={(event) => updateVideo("label", event.target.value)}
            />
          </label>
          <label>
            视频 URL
            <input
              placeholder="/videos/demo.mp4"
              value={content.video.src}
              onChange={(event) => updateVideo("src", event.target.value)}
            />
          </label>
          <label>
            封面图 URL
            <input
              placeholder="/images/poster.jpg"
              value={content.video.poster}
              onChange={(event) => updateVideo("poster", event.target.value)}
            />
          </label>
        </article>

        <article className="admin-card">
          <div className="admin-card-title">
            <h2>数据模块标题</h2>
            <p>新增数据展示模块的顶层标题。</p>
          </div>
          <label>
            中文标题
            <input
              value={content.dataShowcase.heading}
              onChange={(event) => updateData("heading", event.target.value)}
            />
          </label>
          <label>
            英文标题
            <input
              value={content.dataShowcase.headingEn}
              onChange={(event) => updateData("headingEn", event.target.value)}
            />
          </label>
        </article>

        <article className="admin-card admin-span-2">
          <div className="admin-card-title">
            <h2>账号诊断</h2>
            <p>雷达图文字、数值和右侧诊断文案。</p>
          </div>
          <div className="admin-two-col">
            <label>
              模块标题
              <input
                value={content.dataShowcase.accountTitle}
                onChange={(event) =>
                  updateData("accountTitle", event.target.value)
                }
              />
            </label>
            <label>
              统计周期
              <input
                value={content.dataShowcase.accountPeriod}
                onChange={(event) =>
                  updateData("accountPeriod", event.target.value)
                }
              />
            </label>
          </div>
          <div className="admin-two-col">
            <label>
              蓝色图例
              <input
                value={content.dataShowcase.mineLegend}
                onChange={(event) =>
                  updateData("mineLegend", event.target.value)
                }
              />
            </label>
            <label>
              红色图例
              <input
                value={content.dataShowcase.peerLegend}
                onChange={(event) =>
                  updateData("peerLegend", event.target.value)
                }
              />
            </label>
          </div>
          <div className="admin-array-grid">
            {content.dataShowcase.radar.map((item, index) => (
              <div className="admin-array-row" key={`${item.label}-${index}`}>
                <input
                  value={item.label}
                  onChange={(event) =>
                    updateRadar(index, "label", event.target.value)
                  }
                />
                <input
                  value={item.mine}
                  onChange={(event) =>
                    updateRadar(index, "mine", event.target.value)
                  }
                />
                <input
                  value={item.peer}
                  onChange={(event) =>
                    updateRadar(index, "peer", event.target.value)
                  }
                />
              </div>
            ))}
          </div>
          {content.dataShowcase.diagnosis.map((item, index) => (
            <div className="admin-two-col" key={`${item.title}-${index}`}>
              <label>
                诊断标题 {index + 1}
                <input
                  value={item.title}
                  onChange={(event) =>
                    updateDiagnosis(index, "title", event.target.value)
                  }
                />
              </label>
              <label>
                诊断内容 {index + 1}
                <textarea
                  value={item.text}
                  onChange={(event) =>
                    updateDiagnosis(index, "text", event.target.value)
                  }
                />
              </label>
            </div>
          ))}
        </article>

        <article className="admin-card admin-span-2">
          <div className="admin-card-title">
            <h2>数据中心</h2>
            <p>作品卡片、图片、播放量和指标卡。</p>
          </div>
          <div className="admin-two-col">
            <label>
              模块标题
              <input
                value={content.dataShowcase.centerTitle}
                onChange={(event) =>
                  updateData("centerTitle", event.target.value)
                }
              />
            </label>
            <label>
              统计周期
              <input
                value={content.dataShowcase.centerPeriod}
                onChange={(event) =>
                  updateData("centerPeriod", event.target.value)
                }
              />
            </label>
          </div>
          <div className="admin-two-col">
            <label>
              作品区标题
              <input
                value={content.dataShowcase.latestTitle}
                onChange={(event) =>
                  updateData("latestTitle", event.target.value)
                }
              />
            </label>
            <label>
              图片 URL
              <input
                value={content.dataShowcase.workImage}
                onChange={(event) => updateData("workImage", event.target.value)}
              />
            </label>
          </div>
          <label>
            作品标题
            <textarea
              value={content.dataShowcase.workTitle}
              onChange={(event) => updateData("workTitle", event.target.value)}
            />
          </label>
          <div className="admin-two-col">
            <label>
              播放标签
              <input
                value={content.dataShowcase.workPlayLabel}
                onChange={(event) =>
                  updateData("workPlayLabel", event.target.value)
                }
              />
            </label>
            <label>
              播放数值
              <input
                value={content.dataShowcase.workPlayValue}
                onChange={(event) =>
                  updateData("workPlayValue", event.target.value)
                }
              />
            </label>
            <label>
              点赞标签
              <input
                value={content.dataShowcase.workLikeLabel}
                onChange={(event) =>
                  updateData("workLikeLabel", event.target.value)
                }
              />
            </label>
            <label>
              点赞数值
              <input
                value={content.dataShowcase.workLikeValue}
                onChange={(event) =>
                  updateData("workLikeValue", event.target.value)
                }
              />
            </label>
          </div>
          <label>
            数据总览标题
            <input
              value={content.dataShowcase.overviewTitle}
              onChange={(event) => updateData("overviewTitle", event.target.value)}
            />
          </label>
          <div className="admin-array-grid metrics">
            {content.dataShowcase.metrics.map((item, index) => (
              <div className="admin-array-row" key={`${item.label}-${index}`}>
                <input
                  value={item.label}
                  onChange={(event) =>
                    updateMetric(index, "label", event.target.value)
                  }
                />
                <input
                  value={item.value}
                  onChange={(event) =>
                    updateMetric(index, "value", event.target.value)
                  }
                />
              </div>
            ))}
          </div>
        </article>

        <article className="admin-card admin-span-2">
          <div className="admin-card-title">
            <h2>JSON 备份</h2>
            <p>可以复制保存，也可以粘贴已有 JSON 后载入。</p>
          </div>
          <textarea
            className="admin-json"
            value={jsonPreview}
            onChange={(event) => handleImport(event.target.value)}
          />
        </article>
      </section>
    </main>
  );
}
