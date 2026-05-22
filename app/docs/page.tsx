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

type ColorPairing = {
  title: string;
  cn: string;
  note: string;
  noteCn: string;
  colors: string[];
};

type SemanticRow = {
  meaning: string;
  cn: string;
  token: string;
  color: string;
  coverage: string;
  coverageCn: string;
  example: string;
  exampleCn: string;
};

type DisciplineRule = {
  id: string;
  title: string;
  cn: string;
  text: string;
  textCn: string;
};

type OutputRow = {
  medium: string;
  cn: string;
  value: string;
  note: string;
  noteCn: string;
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
    use: "60-65% page · 占版 60-65%",
  },
  {
    id: "paper-2",
    name: "Paper Tone",
    cn: "次纸面",
    role: "Surface / Card Plane",
    hex: "#e9e1d2",
    rgb: "233 · 225 · 210",
    oklch: "91% / 0.022 / 85",
    use: "8-10% cards · 卡片层",
  },
  {
    id: "ink",
    name: "Editorial Ink",
    cn: "编辑墨",
    role: "Type / Rule",
    hex: "#171512",
    rgb: "23 · 21 · 18",
    oklch: "16% / 0.005 / 65",
    use: "18-22% headings, text, rules · 标题正文分隔线",
  },
  {
    id: "muted",
    name: "Muted Stone",
    cn: "石灰",
    role: "Meta / Caption Voice",
    hex: "#70685c",
    rgb: "112 · 104 · 92",
    oklch: "50% / 0.012 / 80",
    use: "5-7% captions only · 仅说明文字",
  },
  {
    id: "ikb",
    name: "International Klein Blue",
    cn: "国际克莱因蓝",
    role: "Protagonist / Accent",
    hex: "#002FA7",
    rgb: "0 · 47 · 167",
    oklch: "33% / 0.22 / 268",
    use: "6-8% semantic events · 主角色",
  },
  {
    id: "ikb-dark",
    name: "Klein Deep",
    cn: "深克莱因",
    role: "Hover / Pressed",
    hex: "#001E6E",
    rgb: "0 · 30 · 110",
    oklch: "24% / 0.18 / 268",
    use: "1-2% interactive only · 仅交互态",
  },
  {
    id: "butter",
    name: "Butter Ochre",
    cn: "黄油赭石",
    role: "Counterweight / Collage",
    hex: "#c79a3a",
    rgb: "199 · 154 · 58",
    oklch: "71% / 0.13 / 85",
    use: "3-4% plates only · 仅拼贴",
  },
  {
    id: "dust",
    name: "Dusty Blue",
    cn: "落尘蓝",
    role: "Secondary Cool / Echo",
    hex: "#4f6a8c",
    rgb: "79 · 106 · 140",
    oklch: "52% / 0.06 / 248",
    use: "2-3% leaf forms · 仅叶片/回响",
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

const allowedPairings: ColorPairing[] = [
  {
    title: "Paper + ink + IKB",
    cn: "暖纸 + 墨色 + 克莱因蓝",
    note: "The standard chord. Use everywhere.",
    noteCn: "标准三和弦，全场通用。",
    colors: ["#f3efe5", "#171512", "#002FA7"],
  },
  {
    title: "IKB slab + warm white + butter accent",
    cn: "IKB 大色块 + 暖白文字 + 黄油赭石点缀",
    note: "The featured dark-room lab card.",
    noteCn: "用于 featured 暗房卡片那种重量级时刻。",
    colors: ["#002FA7", "#fffaf0", "#c79a3a"],
  },
  {
    title: "Paper + butter disk + ink stem",
    cn: "暖纸 + 赭石圆盘 + 墨色线茎",
    note: "The collage standard. Plates only.",
    noteCn: "拼贴的标准式，仅限 plate 内。",
    colors: ["#f3efe5", "#c79a3a", "#171512"],
  },
  {
    title: "IKB + dusty blue",
    cn: "克莱因蓝 + 落尘蓝",
    note: "Same family, two depths. Plate interiors.",
    noteCn: "同色系两种深度，仅用于 plate 内部。",
    colors: ["#002FA7", "#4f6a8c", "#e9e1d2"],
  },
];

const forbiddenPairings: ColorPairing[] = [
  {
    title: "IKB on pure black",
    cn: "克莱因蓝配纯黑",
    note: "Reads as cheap navigation blue. Always pair with warm paper.",
    noteCn: "会变成廉价导航蓝。永远要配暖纸。",
    colors: ["#002FA7", "#000000"],
  },
  {
    title: "Butter ochre as background field",
    cn: "黄油赭石做大背景",
    note: "Drifts into 1970s nostalgia. Keep it inside plates.",
    noteCn: "会跑成 1970s 复古怀旧。只能在 plate 内活动。",
    colors: ["#c79a3a", "#c79a3a"],
  },
  {
    title: "Dusty blue as body text",
    cn: "落尘蓝做正文",
    note: "Contrast is too low and steals attention from IKB.",
    noteCn: "对比度不够，且会抢 IKB 的戏。",
    colors: ["#4f6a8c", "#f3efe5"],
  },
  {
    title: "IKB beside coral / red",
    cn: "克莱因蓝旁配珊瑚红 / 红色",
    note: "French-flag effect. Instantly looks generic.",
    noteCn: "法国国旗效应，立刻变俗。",
    colors: ["#002FA7", "#d9634f", "#fffaf0"],
  },
];

const semanticRows: SemanticRow[] = [
  {
    meaning: "Primary action",
    cn: "主操作",
    token: "--ikb · #002FA7",
    color: "#002FA7",
    coverage: "≤ 3 moments",
    coverageCn: "每页 ≤ 3 处",
    example: "CTA button · ribbon · feature slab",
    exampleCn: "CTA 按钮 · 丝带 · 重点色块",
  },
  {
    meaning: "Body text",
    cn: "正文",
    token: "--ink · #171512",
    color: "#171512",
    coverage: "All paragraphs",
    coverageCn: "所有段落",
    example: "Headings, paragraphs, rules",
    exampleCn: "标题、段落、分隔线",
  },
  {
    meaning: "Meta / labels",
    cn: "元数据 / 标签",
    token: "--muted · #70685c",
    color: "#70685c",
    coverage: "Captions only",
    coverageCn: "仅说明文字",
    example: "Mono caps eyebrows, page numbers",
    exampleCn: "等宽小字、页码",
  },
  {
    meaning: "Hover / pressed",
    cn: "悬停 / 按下",
    token: "--ikb-dark · #001E6E",
    color: "#001E6E",
    coverage: "Interactive only",
    coverageCn: "仅交互",
    example: "Link hover, pressed button states",
    exampleCn: "链接悬停、按钮按下态",
  },
  {
    meaning: "Accent dot",
    cn: "终止圆点",
    token: "--ikb · #002FA7",
    color: "#002FA7",
    coverage: "End of headline",
    coverageCn: "标题尾",
    example: "Terminating period after every display",
    exampleCn: "每个 display 标题尾的那一颗点",
  },
  {
    meaning: "Surface",
    cn: "表面 / 卡片",
    token: "--paper-2 · #e9e1d2",
    color: "#e9e1d2",
    coverage: "Cards / plates",
    coverageCn: "卡片 / 拼贴底",
    example: "Nav mark, plate base, info card",
    exampleCn: "导航 mark、plate 底、信息卡",
  },
  {
    meaning: "Inverse surface",
    cn: "反色色块",
    token: "--slab · #002FA7",
    color: "#002FA7",
    coverage: "One per section",
    coverageCn: "每个大段一处",
    example: "Selected Work block",
    exampleCn: "Selected Work 大色块",
  },
  {
    meaning: "Inverse text",
    cn: "反色文字",
    token: "--white · #fffaf0",
    color: "#fffaf0",
    coverage: "Inside slab",
    coverageCn: "仅 slab 内部",
    example: "Type set on IKB block",
    exampleCn: "IKB 大色块上的反白文字",
  },
];

const disciplineRules: DisciplineRule[] = [
  {
    id: "I.",
    title: "Three IKB moments per page. No more.",
    cn: "每页 IKB 不超过三处。",
    text: "Not three pixels, but three semantic events: one slab, one ribbon, the terminating-dot system.",
    textCn: "不是三个像素，是三个语义事件：一个大色块、一条丝带、终止圆点系列。",
  },
  {
    id: "II.",
    title: "Always warm paper. Never cold white.",
    cn: "永远配暖纸，绝不配冷白。",
    text: "The warmth in #f3efe5 gives IKB its painterly tension. Pure #ffffff collapses it into hyperlink blue.",
    textCn: "#f3efe5 的暖度给 IKB 画布张力；纯 #ffffff 会让它塌成超链接蓝。",
  },
  {
    id: "III.",
    title: "Butter is IKB's shadow. They never touch.",
    cn: "赭石是 IKB 的影子，两者永不接触。",
    text: "Ochre lives only in collage plates. IKB lives in text, slabs, and dots. They speak across the paper.",
    textCn: "赭石只在拼贴 plate 内活动；IKB 只在文字、大色块和圆点里出现。它们隔着纸张对话。",
  },
];

const outputRows: OutputRow[] = [
  {
    medium: "Web — sRGB",
    cn: "网页",
    value: "#002FA7",
    note: "CSS / digital baseline",
    noteCn: "CSS / 数字基准",
  },
  {
    medium: "OKLch — modern CSS",
    cn: "现代 CSS",
    value: "oklch(33% 0.22 268)",
    note: "Wide-gamut displays",
    noteCn: "广色域屏幕",
  },
  {
    medium: "RGB — 8-bit",
    cn: "数字源文件",
    value: "0 · 47 · 167",
    note: "Adobe / Figma",
    noteCn: "设计软件取色",
  },
  {
    medium: "CMYK — ISO Coated v2",
    cn: "印刷四色",
    value: "100 / 88 / 0 / 5",
    note: "Press-side; less violet than 100/100/0/0",
    noteCn: "印厂端；比 100/100/0/0 少一点紫",
  },
  {
    medium: "Pantone — coated",
    cn: "潘通专色",
    value: "Reflex Blue C (近似)",
    note: "Spot-color approximation",
    noteCn: "专色近似匹配",
  },
  {
    medium: "Foil / vinyl",
    cn: "贴膜 / 标识",
    value: "3M 7725-87 Sapphire",
    note: "Signage, packaging",
    noteCn: "标识系统、包装",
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
              {[
                "Specimen — 八个 token",
                "Hierarchy — 四层克制",
                "Pairings — 允许与禁止",
                "Semantics — 作为语言的色彩",
                "Discipline — 三条铁律",
                "Output — 印刷与屏幕一致性",
              ].map((item, index) => (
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
              <dt>Pantone</dt><dd>Reflex Blue C (近似)</dd>
              <dt>Token</dt><dd>--ikb</dd>
            </dl>
            <p className="color-guide-feature-note">
              It speaks once per moment, never per pixel. Use it for the terminating dot,
              italic emphasis word, load-bearing slab, or main CTA. Never use it as
              generic navigation chrome.
              <span>每页只发声三次：终止圆点、斜体强调字、承重大色块或主 CTA。绝不把它当成普通导航蓝。</span>
            </p>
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
        <p className="color-guide-section-lead">
          Each layer earns its presence by what the previous layer leaves unsaid.
          <span>每一层的存在感，都来自上一层的留白。</span>
        </p>
        <div className="color-hierarchy-grid">
          {[
            ["01", "Skeleton", "骨架", "Warm paper + ink. The newspaper itself. Always present, never up for debate.", "暖纸 + 墨色。这就是报纸本身，永远在场，不容讨论。", ["#f3efe5", "#171512"]],
            ["02", "Protagonist", "主角", "IKB. Three moments per page maximum: terminating dot, italic emphasis, the slab.", "IKB。每页最多三处：终止圆点、斜体强调、大色块。", ["#002FA7"]],
            ["03", "Counterweight", "暖性对位", "Butter ochre lives strictly inside collage plates. Never on UI, never on text.", "黄油赭石严格只在拼贴 plate 内部。绝不用于 UI，绝不用于文字。", ["#c79a3a"]],
            ["04", "Echo", "回响", "Dusty blue is a diluted IKB so the page is never one-blue. Plate forms only.", "落尘蓝是稀释版 IKB，避免画面只有一种蓝。仅限拼贴形状。", ["#4f6a8c"]],
          ].map(([num, title, cn, text, textCn, swatches]) => (
            <article key={String(num)}>
              <b>{num}</b>
              <div>{(swatches as string[]).map((color) => <i key={color} style={{ backgroundColor: color }} />)}</div>
              <h2>{title}<span>{cn}</span></h2>
              <p>{text}</p>
              <p className="cn">{textCn}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="color-guide-section">
        <div className="color-guide-label"><span>IV — Pairings · 配对</span><span>The grammar of the system · 系统的语法</span></div>
        <div className="color-pairing-columns">
          <section className="color-pairing-column is-allowed" aria-label="Allowed color pairings">
            <h2><span>●</span> Allowed combinations <small>允许的组合</small></h2>
            {allowedPairings.map((pairing) => (
              <article key={pairing.title}>
                <div>{pairing.colors.map((color) => <i key={color} style={{ backgroundColor: color }} />)}</div>
                <p>
                  {pairing.title}
                  <span>{pairing.cn}</span>
                  <em>{pairing.note}<small>{pairing.noteCn}</small></em>
                </p>
              </article>
            ))}
          </section>
          <section className="color-pairing-column is-forbidden" aria-label="Forbidden color pairings">
            <h2><span>×</span> Forbidden combinations <small>禁止的组合</small></h2>
            {forbiddenPairings.map((pairing) => (
              <article key={pairing.title}>
                <div>{pairing.colors.map((color) => <i key={color} style={{ backgroundColor: color }} />)}</div>
                <p>
                  {pairing.title}
                  <span>{pairing.cn}</span>
                  <em>{pairing.note}<small>{pairing.noteCn}</small></em>
                </p>
              </article>
            ))}
          </section>
        </div>
      </section>

      <section className="color-guide-section">
        <div className="color-guide-label"><span>V — Semantics · 语义</span><span>Color as language · 作为语言的色彩</span></div>
        <div className="color-semantic-table">
          <div className="color-semantic-row head">
            <span>Meaning · 含义</span>
            <span>Token / Color · 颜色</span>
            <span>Coverage · 用量</span>
            <span>Example · 实例</span>
          </div>
          {semanticRows.map((row) => (
            <div className="color-semantic-row" key={`${row.meaning}-${row.token}`}>
              <span className="name">{row.meaning}<small>{row.cn}</small></span>
              <span className="swatch-mini"><i style={{ backgroundColor: row.color }} />{row.token}</span>
              <span className="token">{row.coverage}<small>{row.coverageCn}</small></span>
              <span className="example">{row.example}<small>{row.exampleCn}</small></span>
            </div>
          ))}
        </div>
      </section>

      <section className="color-guide-section">
        <div className="color-guide-label"><span>VI — Discipline · 纪律</span><span>Three rules, no exceptions · 三条铁律，无例外</span></div>
        <div className="color-discipline-grid">
          <div>
            <p className="color-discipline-pull">
              Yves Klein's IKB is not a <em>color</em>. It is a declaration of purity. Its strength comes from <em>isolation</em>, not saturation.
            </p>
            <p className="color-discipline-pull cn">
              伊夫·克莱因的 IKB 不是一种<em>颜色</em>，而是一份纯度宣言。它的力量来自<em>孤立</em>，不是饱和度。
            </p>
          </div>
          <div className="color-rule-list">
            {disciplineRules.map((rule) => (
              <article key={rule.id}>
                <b>{rule.id}</b>
                <div>
                  <h2>{rule.title}<span>{rule.cn}</span></h2>
                  <p>{rule.text}</p>
                  <p className="cn">{rule.textCn}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="color-guide-section">
        <div className="color-guide-label"><span>VII — Output · 输出</span><span>Print & screen consistency · 印刷与屏幕一致性</span></div>
        <div className="color-output-table">
          <div className="color-output-row head">
            <span>Medium · 媒介</span>
            <span>Standard value (IKB) · 标准值</span>
            <span>Note · 备注</span>
          </div>
          {outputRows.map((row) => (
            <div className="color-output-row" key={row.medium}>
              <span className="medium">{row.medium}<small>{row.cn}</small></span>
              <span className="value">{row.value}</span>
              <span className="note">{row.note}<small>{row.noteCn}</small></span>
            </div>
          ))}
        </div>
      </section>

      <footer className="color-guide-colophon">
        <h2>One <em>blue</em>, two <em>warmths</em>, no <em>compromise</em><span>.</span></h2>
        <p>一抹蓝，两层暖，不妥协。</p>
        <div>
          <span><b>Issued by · 出版</b>Creeper & Co Studio</span>
          <span><b>Edition · 版本</b>Vol. I · No. 02 — IKB</span>
          <span><b>Domain · 网址</b>home.creeperxco.cn</span>
          <span><b>Updated · 更新</b>2026 / 05 — Specimen Sheet</span>
        </div>
      </footer>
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
