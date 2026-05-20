"use client";

import { useEffect, useMemo, useState } from "react";

type ColorToken = {
  id: string;
  name: string;
  cn: string;
  role: string;
  hex: string;
  rgb: string;
  oklch: string;
  use: string;
};

const colorTokens: ColorToken[] = [
  {
    id: "paper",
    name: "Warm Paper",
    cn: "暖纸",
    role: "Canvas / Background",
    hex: "#f3efe5",
    rgb: "243 · 239 · 229",
    oklch: "95% / 0.012 / 85",
    use: "60-65% page coverage",
  },
  {
    id: "paper-2",
    name: "Paper Tone",
    cn: "次纸面",
    role: "Surface / Card Plane",
    hex: "#e9e1d2",
    rgb: "233 · 225 · 210",
    oklch: "91% / 0.022 / 85",
    use: "8-10% cards and planes",
  },
  {
    id: "ink",
    name: "Editorial Ink",
    cn: "编辑墨",
    role: "Type / Rule",
    hex: "#171512",
    rgb: "23 · 21 · 18",
    oklch: "16% / 0.005 / 65",
    use: "18-22% headings, text, rules",
  },
  {
    id: "muted",
    name: "Muted Stone",
    cn: "石灰",
    role: "Meta / Caption Voice",
    hex: "#70685c",
    rgb: "112 · 104 · 92",
    oklch: "50% / 0.012 / 80",
    use: "5-7% captions only",
  },
  {
    id: "ikb",
    name: "International Klein Blue",
    cn: "国际克莱因蓝",
    role: "Protagonist / Accent",
    hex: "#002FA7",
    rgb: "0 · 47 · 167",
    oklch: "33% / 0.22 / 268",
    use: "6-8% semantic events",
  },
  {
    id: "ikb-dark",
    name: "Klein Deep",
    cn: "深克莱因",
    role: "Hover / Pressed",
    hex: "#001E6E",
    rgb: "0 · 30 · 110",
    oklch: "24% / 0.18 / 268",
    use: "1-2% interactive states",
  },
  {
    id: "butter",
    name: "Butter Ochre",
    cn: "黄油赭石",
    role: "Counterweight / Collage",
    hex: "#c79a3a",
    rgb: "199 · 154 · 58",
    oklch: "71% / 0.13 / 85",
    use: "3-4% plate accents",
  },
  {
    id: "dust",
    name: "Dusty Blue",
    cn: "落尘蓝",
    role: "Secondary Cool / Echo",
    hex: "#4f6a8c",
    rgb: "79 · 106 · 140",
    oklch: "52% / 0.06 / 248",
    use: "2-3% plate forms",
  },
];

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

const pairings = [
  ["Paper + Ink + IKB", "暖纸 + 墨色 + 克莱因蓝", "#f3efe5", "#171512", "#002FA7"],
  ["IKB slab + Warm White", "克莱因蓝大色块 + 暖白文字", "#002FA7", "#fffaf0", "#c79a3a"],
  ["Paper + Butter + Ink", "暖纸 + 赭石 + 墨色", "#f3efe5", "#c79a3a", "#171512"],
  ["IKB + Dusty Blue", "克莱因蓝 + 落尘蓝", "#002FA7", "#4f6a8c", "#e9e1d2"],
];

export default function DocsPage() {
  const [activeDocumentId, setActiveDocumentId] = useState(documents[0].id);
  const activeDocument = useMemo(
    () => documents.find((document) => document.id === activeDocumentId) ?? documents[0],
    [activeDocumentId],
  );

  useEffect(() => {
    document.body.classList.add("docs-route");
    window.dispatchEvent(new Event("page-component-ready"));

    return () => {
      document.body.classList.remove("docs-route");
    };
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
  return (
    <article className="color-guide-doc" aria-labelledby="color-guide-title">
      <header className="color-guide-masthead">
        <div className="color-guide-lockup">
          <span>Ø</span>
          <strong>Creeper & Co</strong>
        </div>
        <p>
          Specimen Sheet · 样张 — <b>2026 / 05</b> — IKB · Butter · Dust
        </p>
      </header>

      <section className="color-guide-section color-guide-cover">
        <div className="color-guide-label"><span>I — Cover · 封面</span></div>
        <div className="color-guide-title-block">
          <h1 id="color-guide-title">
            Color in <em>three</em> registers<span>.</span>
          </h1>
          <div>
            <p className="color-guide-lead">
              A specimen sheet for the <em>Klein Blue</em> edition of the Creeper & Co editorial system.
            </p>
            <p className="color-guide-lead muted">
              Creeper & Co 编辑系统的克莱因蓝特辑：一张暖纸为底，一抹冷蓝主角，一笔赭石回响。
            </p>
            <div className="color-guide-index">
              {["Specimen — 八个 token", "Hierarchy — 四层克制", "Pairings — 允许与禁止", "Semantics — 作为语言的色彩"].map((item, index) => (
                <div key={item}>
                  <b>{String(index + 1).padStart(2, "0")}</b>
                  <span>{item}</span>
                  <small>§ {index + 2}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="color-guide-section">
        <div className="color-guide-label"><span>II — Specimen · 样张</span><span>Eight tokens · 八个 token</span></div>
        <div className="color-guide-feature">
          <div>
            <span>I — Protagonist · 6-8% page coverage</span>
            <strong>Klein</strong>
            <small>International Klein Blue · IKB · #002FA7</small>
          </div>
          <aside>
            <p>主角色 · 强调</p>
            <h2>International <em>Klein</em> Blue</h2>
            <h3>国际克莱因蓝</h3>
            <dl>
              <dt>HEX</dt><dd>#002FA7</dd>
              <dt>RGB</dt><dd>0 · 47 · 167</dd>
              <dt>OKLch</dt><dd>33% / 0.22 / 268</dd>
              <dt>CMYK</dt><dd>100 / 88 / 0 / 5</dd>
              <dt>Token</dt><dd>--ikb</dd>
            </dl>
          </aside>
        </div>
        <div className="color-token-grid">
          {colorTokens.map((token) => (
            <article key={token.id} className="color-token-card" data-token={token.id}>
              <div className="color-token-swatch" style={{ backgroundColor: token.hex }}>
                <span>{token.id}</span>
                <small>{token.hex}</small>
              </div>
              <div>
                <p>{token.role}</p>
                <h2>{token.name}</h2>
                <h3>{token.cn}</h3>
                <dl>
                  <dt>RGB</dt><dd>{token.rgb}</dd>
                  <dt>OKLch</dt><dd>{token.oklch}</dd>
                  <dt>Use</dt><dd>{token.use}</dd>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="color-guide-section">
        <div className="color-guide-label"><span>III — Hierarchy · 层级</span><span>Four layers of restraint · 四层克制</span></div>
        <div className="color-hierarchy-grid">
          {[
            ["01", "Skeleton", "骨架", "Warm paper + ink. The newspaper itself.", ["#f3efe5", "#171512"]],
            ["02", "Protagonist", "主角", "IKB. Three semantic moments per page maximum.", ["#002FA7"]],
            ["03", "Counterweight", "暖性对位", "Butter ochre lives inside collage plates.", ["#c79a3a"]],
            ["04", "Echo", "回响", "Dusty blue prevents the system from becoming one-blue.", ["#4f6a8c"]],
          ].map(([num, title, cn, text, swatches]) => (
            <article key={String(num)}>
              <b>{num}</b>
              <div>{(swatches as string[]).map((color) => <i key={color} style={{ backgroundColor: color }} />)}</div>
              <h2>{title}<span>{cn}</span></h2>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="color-guide-section">
        <div className="color-guide-label"><span>IV — Pairings · 配对</span><span>The grammar of the system · 系统的语法</span></div>
        <div className="color-pairing-grid">
          {pairings.map(([title, cn, ...colors]) => (
            <article key={title}>
              <div>{colors.map((color) => <i key={color} style={{ backgroundColor: color }} />)}</div>
              <p>{title}<span>{cn}</span></p>
            </article>
          ))}
        </div>
      </section>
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
          ["Homepage", "首屏和页脚保留图案，但图案颜色来自暖纸、暖白、墨色和 IKB，不再固定蓝白。"],
          ["Middle Sections", "中间模块使用暖纸和次纸面，不再使用波点背景，依靠细线、排版和少量 IKB 建立层级。"],
          ["Navigation", "Dify 入口已替换为 Docs；菜单和顶栏都进入站内文档系统。"],
          ["Typography", "中英文正文使用 Inter Tight / Helvetica Neue / PingFang SC，展示强调使用 Playfair Display 系列，标签使用等宽字体。"],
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
