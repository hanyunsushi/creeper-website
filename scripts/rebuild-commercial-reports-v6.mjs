import { readFileSync, writeFileSync } from "node:fs";
import { load } from "cheerio";
import { reportsV6 } from "./commercial-report-v6-data.mjs";
import { argumentExpansions, chapterSyntheses } from "./commercial-report-v6-analysis.mjs";

const file = new URL("../public/opendesign-landing/docs.html", import.meta.url);
const version = "2026-07-20-commercial-v6";
const source = readFileSync(file, "utf8");

const esc = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

const citation = (slug, numbers) => [...new Set(numbers)]
  .map((number) => `<a class="ra-cite numeric" href="#${slug}-ref-${String(number).padStart(2, "0")}" aria-label="参考文献 ${number}">[${number}]</a>`)
  .join("");

const flattenRefs = (...collections) => [...new Set(collections.flat(Infinity).filter(Number.isFinite))];

const table = ({ slug, index, title, headers, rows, refs, className = "", attrs = "" }) => `<figure class="rv6-table ${className}" ${attrs}>
  <figcaption><span class="numeric">表 ${String(index).padStart(2, "0")}</span><strong>· ${esc(title)}</strong></figcaption>
  <div class="ra-table__scroll"><table><thead><tr>${headers.map((header) => `<th>${esc(header)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>
  <div class="rv6-source-line"><span>来源与口径</span>${citation(slug, refs)}</div>
</figure>`;

const visualNumbers = new Map([
  ["growth", "01"],
  ["tam-sam-som", "02"],
  ["five-forces", "03"],
  ["positioning", "04"],
  ["risk-heatmap", "05"],
  ["roadmap", "06"],
  ["financial-scenarios", "07"],
]);

const visual = ({ slug, type, title, body, refs }) => `<figure class="rv6-visual" data-visual-type="${type}">
  <figcaption><span class="numeric">图 ${visualNumbers.get(type)}</span><strong>· ${esc(title)}</strong></figcaption>
  ${body}
  <div class="rv6-source-line" data-kind="fact"><span>来源与口径</span>${citation(slug, refs)}</div>
</figure>`;

const renderGrowth = (slug, config) => {
  const all = [...config.history, ...config.forecast];
  const max = Math.max(...all.map(([, value]) => value));
  const bars = all.map(([year, value, kind]) => `<div class="rv6-bar" data-year="${year}" data-kind="${kind}"><span class="rv6-bar__value numeric">${value}</span><i style="height:${Math.max(8, value / max * 100).toFixed(2)}%"></i><small class="numeric">${year}</small></div>`).join("");
  const historicalSeries = config.history.map(([year, value, kind]) => `<span data-year="${year}" data-kind="${kind}" data-value="${value}"></span>`).join("");
  const forecastSeries = config.forecast.map(([year, value, kind]) => `<span data-year="${year}" data-kind="${kind}" data-value="${value}"></span>`).join("");
  return visual({slug,type:"growth",title:`历史与预测：${config.growthLabel}`,refs:config.growthRefs,body:`<div class="rv6-growth"><div class="rv6-historical-series">${historicalSeries}</div><div class="rv6-growth__bars">${bars}</div><div class="rv6-forecast-series">${forecastSeries}</div></div>`});
};

const renderSizing = (slug, config) => visual({
  slug,
  type: "tam-sam-som",
  title: "TAM / SAM / SOM：从事实背景收窄到主体容量（不同单位，不按比例）",
  refs: flattenRefs(config.sizing.map((row) => row[4])),
  body: `<div class="rv6-sizing">${config.sizing.map(([level,,label,kind])=>`<div class="rv6-sizing__row" data-kind="${kind}"><strong>${level}</strong><i aria-hidden="true"></i><p>${esc(label)}</p></div>`).join("")}<p class="rv6-sizing__note">三层分别描述外部背景、可服务需求与主体产能；单位不一致，因此不以条长暗示可相除的市场份额。</p></div>`,
});

const renderForces = (slug, config) => visual({
  slug,
  type: "five-forces",
  title: "波特五力：结构强度与利润压力",
  refs: flattenRefs(config.chapters[3].pages.map((page) => page.refs)),
  body: `<div class="rv6-forces">${config.forces.map(([name,score])=>`<div><span>${esc(name)}</span><i><b style="width:${score*20}%"></b></i><strong class="numeric">${score}/5</strong></div>`).join("")}</div>`,
});

const renderPositioning = (slug, config) => visual({
  slug,
  type: "positioning",
  title: "竞争定位：覆盖广度 × 关系或服务深度",
  refs: flattenRefs(config.chapters[3].pages.map((page) => page.refs)),
  body: `<div class="rv6-position"><span class="rv6-axis rv6-axis--x">覆盖与交易广度 →</span><span class="rv6-axis rv6-axis--y">关系与服务深度 →</span>${config.positions.map(([name,x,y,size])=>`<span class="rv6-position__point" style="left:${x*9}%;bottom:${y*9}%;--point:${size}px"><i></i><b>${esc(name)}</b></span>`).join("")}</div>`,
});

const renderRisk = (slug, config) => {
  const cells = Array.from({length:25},(_,index)=>{const p=Math.floor(index/5)+1; const impact=index%5+1; const items=config.risks.filter(([,rp,ri])=>rp===p&&ri===impact); return `<div class="rv6-risk-cell rv6-risk-cell--${Math.ceil(p*impact/5)}"><span>${p}×${impact}</span>${items.map(([name])=>`<b>${esc(name)}</b>`).join("")}</div>`;}).join("");
  return visual({slug,type:"risk-heatmap",title:"风险热力图：发生可能性 × 商业影响",refs:flattenRefs(config.chapters[7].pages.map((page)=>page.refs)),body:`<div class="rv6-risk-map"><span class="rv6-axis rv6-axis--x">影响 →</span><span class="rv6-axis rv6-axis--y">可能性 →</span><div>${cells}</div></div>`});
};

const renderRoadmap = (slug, config) => visual({
  slug,
  type: "roadmap",
  title: "24 个月实施路线图与进入门槛",
  refs: flattenRefs(config.chapters[9].pages.map((page) => page.refs)),
  body: `<div class="rv6-roadmap">${config.roadmap.map(([period,label],index)=>`<div><span class="numeric">0${index+1}</span><strong>${esc(period)}</strong><p>${esc(label)}</p></div>`).join("")}</div>`,
});

const renderFinancial = (slug, config) => {
  const max = Math.max(...config.scenarios.map(([,revenue])=>revenue));
  return visual({slug,type:"financial-scenarios",title:"三情景收入与经营利润（万元，管理假设）",refs:flattenRefs(config.chapters[10].pages.map((page)=>page.refs)),body:`<div class="rv6-financial">${config.scenarios.map(([name,revenue,profit])=>`<div><strong>${esc(name)}</strong><span><i style="width:${Math.max(3,revenue/max*100)}%"></i><b class="numeric">收入 ${revenue}</b></span><span data-negative="${profit<0}"><i class="rv6-financial__profit" style="width:${Math.max(3,Math.abs(profit)/max*100)}%"></i><b class="numeric">利润 ${profit}</b></span></div>`).join("")}</div>`});
};

const renderPestleTable = (slug, config, index) => table({
  slug,
  index,
  title: "PESTLE 六维外部环境与经营响应",
  headers: ["维度", "关键信号", "经营影响", "响应"],
  rows: config.pestle.map((row) => `<tr data-kind="derived">${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`),
  refs: flattenRefs(config.chapters[2].pages.map((page) => page.refs)),
});

const renderRiskRegister = (slug, config, index) => table({
  slug,
  index,
  title: "风险登记：责任人、触发器与缓释动作",
  headers: ["风险", "评分", "责任人", "触发器", "缓释动作"],
  rows: config.risks.map(([name,probability,impact,owner,trigger,mitigation]) => `<tr data-kind="derived"><td>${esc(name)}</td><td class="numeric">${probability}×${impact}=${probability*impact}</td><td>${esc(owner)}</td><td>${esc(trigger)}</td><td>${esc(mitigation)}</td></tr>`),
  refs: flattenRefs(config.chapters[7].pages.map((page) => page.refs)),
});

const renderRoadmapTable = (slug, config, index) => table({
  slug,
  index,
  title: "24 个月实施责任与阶段里程碑",
  headers: ["阶段", "工作重点", "责任人", "通过里程碑"],
  rows: config.roadmap.map(([period,label,owner,milestone]) => `<tr data-kind="assumption"><td class="numeric">${esc(period)}</td><td>${esc(label)}</td><td>${esc(owner)}</td><td>${esc(milestone)}</td></tr>`),
  refs: flattenRefs(config.chapters[9].pages.map((page) => page.refs)),
});

const renderScenarioTable = (slug, config, index) => table({
  slug,
  index,
  title: "收入、经营利润与前置投入情景（万元）",
  headers: ["情景", "收入", "经营利润", "前置投入", "成立条件"],
  rows: config.scenarios.map(([name,revenue,profit,investment,condition]) => `<tr data-kind="assumption"><td>${esc(name)}</td><td class="numeric">${revenue}</td><td class="numeric">${profit}</td><td class="numeric">${investment}</td><td>${esc(condition)}</td></tr>`),
  refs: flattenRefs(config.chapters[10].pages.map((page) => page.refs)),
});

const renderBenchmarkTable = (slug, config, index) => table({
  slug,
  index,
  title: config.benchmarkTitle,
  headers: ["比较对象", "可观察证据", "分析含义"],
  rows: config.benchmarkRows.map(([subject, evidence, implication, refs]) => `<tr data-kind="fact"><td>${esc(subject)}</td><td>${esc(evidence)}</td><td>${esc(implication)}</td></tr>`),
  refs: flattenRefs(config.benchmarkRows.map((row) => row[3])),
  className: "rv6-benchmark-table",
});

const renderCostBridgeTable = (slug, config, index) => {
  const columns = ["成本项", "1× 基准", "3× 情景", "10× 情景"];
  const rows = config.costBridge.map(([label, one, three, ten]) => `<tr data-kind="derived"><td>${esc(label)}</td><td class="numeric">${one}</td><td class="numeric">${three}</td><td class="numeric">${ten}</td></tr>`).join("");
  const contribution = config.unitEconomics.map(([scale, revenue, variable]) => [scale, revenue - variable]);
  const breakEven = Math.ceil(config.fixedCost / contribution[0][1]);
  return `<figure class="rv6-table rv6-cost-bridge">
  <figcaption><span class="numeric">表 ${String(index).padStart(2, "0")}</span><strong>· ${esc(config.costBridgeTitle)}</strong></figcaption>
  <div class="ra-table__scroll"><table><thead><tr>${columns.map((header) => `<th>${esc(header)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
  <div class="rv6-cost-bridge__summary"><span>固定成本基准：<strong class="numeric">${config.fixedCost}</strong></span><span>基准经营单元贡献：<strong class="numeric">${contribution[0][1]}</strong></span><span>覆盖固定成本至少需要：<strong class="numeric">${breakEven} 个经营单元</strong></span></div>
  <div class="rv6-source-line"><span>来源与口径</span>${citation(slug, config.costBridgeRefs)}</div>
</figure>`;
};

const renderSizingBridgeTable = (slug, config, index) => table({
  slug,
  index,
  title: "TAM / SAM / SOM 计算桥与不可跨越边界",
  headers: ["层级", "示例值", "证据性质", "经营解释"],
  rows: config.sizing.map(([level, value, label, kind]) => `<tr data-kind="${kind}"><td>${level}</td><td class="numeric">${value}</td><td>${kind}</td><td>${esc(label)}</td></tr>`),
  refs: flattenRefs(config.sizing.map((row) => row[4])),
});

const renderForcesDetailTable = (slug, config, index) => table({
  slug,
  index,
  title: "波特五力评分、利润压力与应对边界",
  headers: ["结构力量", "评分", "利润压力", "决策响应"],
  rows: config.forces.map(([name, score]) => {
    const pressure = score === 5 ? "高" : score === 4 ? "较高" : score === 3 ? "中" : "较低";
    const response = score >= 5
      ? "缺少替代控制点时限制规模投入，并设置退出条件"
      : score === 4
        ? "通过差异化、长期关系或多渠道降低单点依赖"
        : "持续跟踪集中度、价格与替代变化，不提前增加固定成本";
    return `<tr data-kind="derived"><td>${esc(name)}</td><td class="numeric">${score}/5</td><td>${pressure}</td><td>${response}</td></tr>`;
  }),
  refs: flattenRefs(config.chapters[3].pages.map((page) => page.refs)),
});

const chapterUpdateTriggers = [
  "主体、交易责任或市场排除项改变",
  "官方统计基期、预测假设或经营容量更新",
  "政策、技术、需求或成本驱动发生结构变化",
  "平台规则、竞争主体或渠道控制权改变",
  "购买角色、任务分层或后续行为数据改变",
  "工具能力、采用成本或责任边界改变",
  "监管、税务、授权或数据规则更新",
  "风险概率、影响、责任人或触发器改变",
  "机会规模、能力匹配或否决条件改变",
  "阶段里程碑、资源依赖或治理责任改变",
  "到账、完整成本、贡献或固定成本改变",
];

const renderEvidenceCoverageTable = (slug, config, index, start, end) => table({
  slug,
  index,
  title: `章节 ${String(start + 1).padStart(2, "0")}–${String(end).padStart(2, "0")} 证据覆盖与强制复核触发器`,
  headers: ["章节", "覆盖来源", "必须复核的变化"],
  rows: config.chapters.slice(start, end).map((chapter, offset) => {
    const chapterIndex = start + offset;
    const refs = flattenRefs(chapter.pages.map((page) => page.refs));
    return `<tr data-kind="derived"><td>${String(chapterIndex + 1).padStart(2, "0")} · ${esc(chapter.title)}</td><td>${citation(slug, refs)}</td><td>${chapterUpdateTriggers[chapterIndex]}</td></tr>`;
  }),
  refs: flattenRefs(config.chapters.slice(start, end).flatMap((chapter) => chapter.pages.map((page) => page.refs))),
  className: "rv6-evidence-coverage",
});

const splitAnalysis = (body) => {
  const sentences = body.match(/[^。！？；]+[。！？；]?/g)?.map((sentence) => sentence.trim()).filter(Boolean) ?? [body];
  const splitAt = Math.max(1, Math.ceil(sentences.length / 2));
  return [sentences.slice(0, splitAt).join(""), sentences.slice(splitAt).join("")].filter(Boolean);
};

const renderFindingTable = (slug, chapter, tableIndex) => table({
  slug,
  index: tableIndex,
  title: `${chapter.title}：证据、机制与决策含义`,
  headers: ["研究发现", "证据性质", "商业机制", "决策含义"],
  refs: flattenRefs(chapter.pages.map((page)=>page.refs)),
  rows: chapter.pages.map((page) => {
    const [mechanism, implication = mechanism] = splitAnalysis(page.body);
    return `<tr data-kind="derived"><td>${esc(page.title)}</td><td>${page.kind === "analysis" ? "分析判断" : esc(page.kind)}</td><td>${esc(mechanism)}</td><td>${esc(implication)}</td></tr>`;
  }),
});

const renderArgumentParagraph = (slug, pages, expansion) => `<p data-kind="derived">${pages
  .map((page) => `${esc(page.body)}${citation(slug, page.refs)}`)
  .join(" ")} ${esc(expansion)}${citation(slug, flattenRefs(pages.map((page) => page.refs)))}</p>`;

const renderReferences = (slug, references) => `<ol class="ra-references">${references.map((source,index)=>`<li class="ra-reference" id="${slug}-ref-${String(index+1).padStart(2,"0")}"><span class="ra-reference__number numeric">[${String(index+1).padStart(2,"0")}]</span><span class="ra-reference__entry">${esc(source.entry)} 访问日期：${source.accessDate}. <a class="ra-reference__link" href="${esc(source.url)}" target="_blank" rel="noreferrer">原文</a></span></li>`).join("")}</ol>`;

const makeFrontMatter = (slug,config) => {
  return `<section class="rv6-page rv6-cover" data-page-role="cover"><p class="rv6-eyebrow">${esc(config.eyebrow)}</p><h1>${esc(config.title)}</h1><p class="rv6-cover__subtitle">${esc(config.subtitle)}</p><div class="rv6-cover__signal"><span>Research report</span><strong class="numeric">V6 · 2026.07</strong></div><dl><div><dt>研究范围</dt><dd>${esc(config.scope)}</dd></div><div><dt>资料截止</dt><dd class="numeric">2026-07-20</dd></div><div><dt>报告属性</dt><dd>公开资料研究 · 管理假设明确标注</dd></div></dl></section>
  <section class="rv6-page rv6-executive" data-page-role="executive"><header><span>Executive summary</span><h2>执行摘要：投资判断</h2></header><blockquote>${esc(config.decision)}</blockquote><p>${esc(config.rationale)}</p><div class="rv6-metrics">${config.metrics.map(([value,label,kind,refs],index)=>`<div data-kind="${kind}"><span class="numeric">0${index+1}</span><strong class="numeric">${value}</strong><p>${esc(label)}</p>${citation(slug,refs)}</div>`).join("")}</div></section>
  <section class="rv6-page rv6-executive" data-page-role="executive"><header><span>Executive summary</span><h2>关键发现</h2></header><ol class="rv6-findings">${config.chapters.slice(0,6).map((chapter,index)=>`<li><span class="numeric">0${index+1}</span><div><strong>${esc(chapter.title)}</strong><p>${esc(chapter.thesis)}</p></div></li>`).join("")}</ol></section>
  <section class="rv6-page rv6-executive" data-page-role="executive"><header><span>Executive summary</span><h2>优先行动与否决条件</h2></header><div class="rv6-action-grid">${config.roadmap.map(([period,label],index)=>`<div><span class="numeric">0${index+1}</span><strong>${esc(period)}</strong><p>${esc(label)}</p></div>`).join("")}</div><aside><strong>共同否决条件</strong><p>完整成本后贡献为负、服务容量不足、来源失效或主体无法承担监管与交付责任时，不以增加流量修复模型。</p></aside></section>`;
};

function renderReport(slug, config, references, exhibitsHtml) {
  let tableIndex=1;
  const specialByChapter={
    0:["", "", "", ""],
    1:[renderGrowth(slug,config),renderSizing(slug,config),"", ""],
    2:["", "", "", ""],
    3:[renderForces(slug,config),renderPositioning(slug,config),"", ""],
    4:["", "", "", ""],
    5:["", "", "", ""],
    6:["", "", "", ""],
    7:[renderRisk(slug,config),"", "", ""],
    8:["", "", "", ""],
    9:[renderRoadmap(slug,config),"", "", ""],
    10:[renderFinancial(slug,config),"", "", ""],
  };
  const chapters=config.chapters.map((chapterData,chapterIndex)=>{
    const synthesisParts=splitAnalysis(chapterSyntheses[slug][chapterIndex]);
    const argumentsHtml=[chapterData.pages.slice(0,2),chapterData.pages.slice(2,4)]
      .map((pages,index)=>renderArgumentParagraph(slug,pages,`${argumentExpansions[slug][chapterIndex][index]} ${synthesisParts[index]}`))
      .join("");
    const visuals=specialByChapter[chapterIndex].filter(Boolean).join("");
    const evidence=renderFindingTable(slug,chapterData,tableIndex++);
    const benchmark=chapterIndex===3 ? renderBenchmarkTable(slug,config,tableIndex++) : "";
    return `<section class="rv6-chapter" id="${slug}-chapter-${String(chapterIndex+1).padStart(2,"0")}" data-docs-article="${slug}" data-ra-level="1" data-ra-index="${String(chapterIndex+1).padStart(2,"0")}" data-ra-title="${esc(chapterData.title)}"><header class="rv6-chapter__marker"><span class="numeric">${String(chapterIndex+1).padStart(2,"0")}</span><h2>${esc(chapterData.title)}</h2><p>${esc(chapterData.thesis)}</p></header><div class="rv6-chapter-body"><div class="rv6-chapter-argument">${argumentsHtml}</div>${visuals}</div><section class="rv6-chapter-evidence">${evidence}${benchmark}</section></section>`;
  }).join("");

  const unitRows=config.unitEconomics.map(([scale,revenue,variable,note])=>`<tr data-scale="${scale}" data-kind="assumption" data-revenue="${revenue}" data-variable="${variable}" data-contribution="${revenue-variable}"><td class="numeric">${scale}</td><td class="numeric">${revenue}</td><td class="numeric">${variable}</td><td class="numeric">${revenue-variable}</td><td>${esc(note)}</td></tr>`);
  const methodologyRefs=flattenRefs(config.chapters.flatMap((chapterData)=>chapterData.pages.map((page)=>page.refs)));
  const exhibitPages=Array.from({length:Math.ceil(exhibitsHtml.length/2)},(_,pageIndex)=>{const exhibits=exhibitsHtml.slice(pageIndex*2,pageIndex*2+2);return `<section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>A.${pageIndex+2}</span><div><p>Source exhibits</p><h3>原始来源截图与口径复核</h3></div></header><div class="rv6-exhibits" data-count="${exhibits.length}">${exhibits.join("")}</div></section>`;}).join("");
  const appendices=`<section class="rv6-appendix" id="${slug}-appendix-a" data-docs-article="${slug}" data-ra-title="附录 A · 方法与证据"><section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>A.1</span><div><p>Methodology</p><h3>研究方法、证据等级与限制</h3></div></header><div class="rv6-prose"><p>本报告采用政府与监管文件、上市公司披露、平台官方页面、国际组织资料和同行评议研究。事实只复述原始口径；推导展示计算关系；缺乏公开数据的价格、转化、容量和预测保留为管理假设，不以第三方报价表或搜索摘要替代。</p><p>研究没有进行代表性问卷、付费数据库采购或小红书站内登录态抓样，因此不能提供创作者收入中位数、平台全量市场份额或因果转化系数。经营结论必须由主体 cohort、到账、完整工时、退款和复购数据更新。</p></div>${table({slug,index:tableIndex++,title:"证据等级与使用规则",headers:["等级","来源类型","可支持结论","不可支持结论"],rows:[["A","政府/监管/审计财报","事实口径与制度要求","个体转化"],["B","平台官方/行业组织","平台机制与披露数据","跨平台市场份额"],["C","同行评议研究","机制与边界","中国平台统一系数"],["D","管理假设","情景与敏感性","行业平均"]].map(row=>`<tr data-kind="derived">${row.map(cell=>`<td>${cell}</td>`).join("")}</tr>`),refs:methodologyRefs.slice(0,8)})}</section>${exhibitPages}</section>
  <section class="rv6-appendix" id="${slug}-appendix-b" data-docs-article="${slug}" data-ra-title="附录 B · 详细数据"><section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.1</span><div><p>Detailed data</p><h3>历史与预测数据</h3></div></header>${table({slug,index:tableIndex++,title:config.growthLabel,headers:["年份","数值","性质"],rows:[...config.history,...config.forecast].map(([year,value,kind])=>`<tr data-kind="${kind}" data-year="${year}"><td class="numeric">${year}</td><td class="numeric">${value}</td><td>${kind}</td></tr>`),refs:[1,2]})}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.2</span><div><p>Unit economics</p><h3>规模变化与贡献利润</h3></div></header>${table({slug,index:tableIndex++,title:"1× / 3× / 10× 单位经济",headers:["规模","收入","全部可变成本","贡献利润","判断"],rows:unitRows,refs:methodologyRefs.slice(0,10),className:"rv6-unit-economics"})}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.3</span><div><p>Cost bridge</p><h3>可变成本桥与盈亏平衡</h3></div></header>${renderCostBridgeTable(slug,config,tableIndex++)}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.4</span><div><p>External environment</p><h3>PESTLE 六维外部环境</h3></div></header>${renderPestleTable(slug,config,tableIndex++)}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.5</span><div><p>Risk register</p><h3>责任、触发器与缓释动作</h3></div></header>${renderRiskRegister(slug,config,tableIndex++)}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.6</span><div><p>Implementation</p><h3>负责人和阶段里程碑</h3></div></header>${renderRoadmapTable(slug,config,tableIndex++)}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.7</span><div><p>Scenario model</p><h3>情景、投入与成立条件</h3></div></header>${renderScenarioTable(slug,config,tableIndex++)}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.8</span><div><p>Market sizing bridge</p><h3>规模口径与计算边界</h3></div></header>${renderSizingBridgeTable(slug,config,tableIndex++)}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.9</span><div><p>Industry structure</p><h3>五力评分与利润压力</h3></div></header>${renderForcesDetailTable(slug,config,tableIndex++)}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.10</span><div><p>Evidence coverage</p><h3>前六章证据覆盖与复核触发器</h3></div></header>${renderEvidenceCoverageTable(slug,config,tableIndex++,0,6)}</section>
  <section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>B.11</span><div><p>Evidence coverage</p><h3>后五章证据覆盖与复核触发器</h3></div></header>${renderEvidenceCoverageTable(slug,config,tableIndex++,6,11)}</section></section>
  <section class="rv6-appendix" id="${slug}-appendix-c" data-docs-article="${slug}" data-ra-title="附录 C · 主体档案"><section class="rv6-page" data-page-role="appendix"><header class="rv6-page__head"><span>C</span><div><p>Profiles</p><h3>主要主体与战略组档案</h3></div></header>${table({slug,index:tableIndex++,title:"主要主体、控制点与约束",headers:["主体","控制点/优势","核心约束"],rows:config.profiles.map(row=>`<tr data-kind="derived">${row.map(cell=>`<td>${esc(cell)}</td>`).join("")}</tr>`),refs:methodologyRefs.slice(0,12)})}</section></section>
  <section class="rv6-appendix" id="${slug}-appendix-d" data-docs-article="${slug}" data-ra-title="附录 D · 参考文献"><section class="rv6-page rv6-reference-page" data-page-role="references"><header class="rv6-page__head"><span>D</span><div><p>Bibliography</p><h3>参考文献</h3></div></header>${renderReferences(slug,references)}</section></section>`;

  return `<section class="docs-report-article" id="${slug}-report" data-docs-article="${slug}" data-commercial-report-version="${version}">${makeFrontMatter(slug,config)}${chapters}${appendices}</section>`;
}

const reportStyle=`<style id="commercial-report-v6">
.docs-report-article[data-commercial-report-version="${version}"]{--rv6-rule:rgba(20,19,19,.08);--rv6-rule-strong:rgba(20,19,19,.12);--rv6-radius:16px;--rv6-paper:var(--page);--rv6-soft:var(--section);--rv6-focus:#2c84db;--rv6-success:#6ea100;--rv6-warning:#d1a24a;--rv6-error:#bf4d43;--rv6-clay:#c96442;color:var(--fg)}
.docs-report-article .rv6-page{position:relative;min-width:0;padding:3.5rem 0;border-top:0}
.docs-report-article .rv6-cover{min-height:72vh;display:grid;align-content:space-between;gap:2rem;border-top:0;padding-top:5rem}
.docs-report-article .rv6-eyebrow,.docs-report-article .rv6-page__head>span,.docs-report-article .rv6-page__head p,.docs-report-article .rv6-cover__signal,.docs-report-article .rv6-contents header span,.docs-report-article .rv6-lists header span,.docs-report-article .rv6-executive header span{font-family:var(--font-mono);font-size:.69rem;color:var(--quiet);letter-spacing:0}
.docs-report-article .rv6-cover h1{max-width:54rem;margin:0;font-family:var(--font-display);font-size:clamp(2.5rem,5vw,4.2rem);font-weight:400;line-height:1.06;letter-spacing:0;text-wrap:balance}
.docs-report-article .rv6-cover__subtitle{max-width:46rem;margin:0;font-family:var(--font-display);font-size:1.35rem;line-height:1.6}
.docs-report-article .rv6-cover__signal{display:flex;justify-content:space-between;border-top:0;padding-top:1rem}
.docs-report-article .rv6-cover dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0;border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius);overflow:hidden}
.docs-report-article .rv6-cover dl>div{padding:1rem;border-right:1px solid var(--rv6-rule)}.docs-report-article .rv6-cover dl>div:last-child{border-right:0}
.docs-report-article .rv6-cover dt{font-size:.7rem;color:var(--quiet)}.docs-report-article .rv6-cover dd{margin:.5rem 0 0;line-height:1.55}
.docs-report-article .rv6-contents header h2,.docs-report-article .rv6-lists header h2,.docs-report-article .rv6-executive header h2{margin:.4rem 0 2rem;font-family:var(--font-display);font-size:2rem;font-weight:500}
.docs-report-article .rv6-contents ol,.docs-report-article .rv6-findings{list-style:none;margin:0;padding:0;border-top:1px solid var(--rv6-rule)}
.docs-report-article .rv6-contents li,.docs-report-article .rv6-findings li{display:grid;grid-template-columns:3rem minmax(0,1fr);gap:1rem;padding:.85rem 0;border-bottom:1px solid var(--rv6-rule)}
.docs-report-article .rv6-lists>div{display:grid;grid-template-columns:1fr 1fr;gap:2rem}.docs-report-article .rv6-lists ol{padding-left:1.2rem;line-height:2}.docs-report-article .rv6-lists dl>div{padding:.8rem 0;border-bottom:1px solid var(--rv6-rule)}
.docs-report-article .rv6-executive blockquote{max-width:52rem;margin:0 0 1.5rem;font-family:var(--font-display);font-size:1.65rem;line-height:1.5}.docs-report-article .rv6-executive>p{max-width:50rem;line-height:1.82}
.docs-report-article .rv6-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:2rem;border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius);overflow:hidden}.docs-report-article .rv6-metrics>div{min-height:10rem;padding:1rem;border-right:1px solid var(--rv6-rule)}.docs-report-article .rv6-metrics>div:last-child{border-right:0}.docs-report-article .rv6-metrics strong{display:block;margin:1.2rem 0 .5rem;font-family:var(--font-display);font-size:1.55rem;font-weight:400}
.docs-report-article .rv6-findings li{grid-template-columns:3rem minmax(0,1fr)}.docs-report-article .rv6-findings p{margin:.35rem 0 0;line-height:1.65}
.docs-report-article .rv6-action-grid,.docs-report-article .rv6-roadmap{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius);overflow:hidden}.docs-report-article .rv6-action-grid>div,.docs-report-article .rv6-roadmap>div{padding:1rem;border-right:1px solid var(--rv6-rule)}.docs-report-article .rv6-action-grid>div:last-child,.docs-report-article .rv6-roadmap>div:last-child{border-right:0}.docs-report-article .rv6-action-grid p,.docs-report-article .rv6-roadmap p{font-size:.78rem;line-height:1.55}.docs-report-article .rv6-executive aside{margin-top:2rem;padding:1.25rem;border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius)}
.docs-report-article .rv6-chapter{margin:0;padding-bottom:5rem}.docs-report-article .rv6-chapter__marker{padding:5rem 0 2.25rem;border-top:0}.docs-report-article .rv6-chapter__marker>span{color:var(--quiet)}.docs-report-article .rv6-chapter__marker h2{max-width:52rem;margin:.7rem 0;font-family:var(--font-display);font-size:2.25rem;font-weight:500}.docs-report-article .rv6-chapter__marker p{max-width:50rem;margin:0;font-family:var(--font-display);font-size:1.12rem;line-height:1.65}.docs-report-article .rv6-chapter-body{min-width:0}.docs-report-article .rv6-chapter-argument{display:grid;gap:1.75rem;max-width:52rem}.docs-report-article .rv6-chapter-argument>p{margin:0;font-size:1rem;line-height:1.95}.docs-report-article .rv6-chapter-evidence{margin-top:3rem}
.docs-report-article .rv6-page__head{display:grid;grid-template-columns:3rem minmax(0,1fr);gap:1rem;margin-bottom:2rem}.docs-report-article .rv6-page__head p{margin:0 0 .4rem}.docs-report-article .rv6-page__head h3{margin:0;font-family:var(--font-display);font-size:1.65rem;font-weight:500}
.docs-report-article .rv6-prose{max-width:52rem;display:grid;gap:1rem}.docs-report-article .rv6-prose p{margin:0;line-height:1.86}.docs-report-article .rv6-decision{margin-top:.5rem;padding:1rem;border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius);font-size:.86rem}.docs-report-article .rv6-decision strong{display:block;margin-bottom:.35rem;font-family:var(--font-mono);font-size:.68rem;color:var(--quiet)}
.docs-report-article .rv6-table,.docs-report-article .rv6-visual{margin:2rem 0 0;border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius);overflow:hidden;background:transparent}.docs-report-article .rv6-table figcaption,.docs-report-article .rv6-visual figcaption{display:flex;justify-content:flex-start;gap:.55rem;padding:.8rem 1rem;border:0;border-bottom:1px solid var(--rv6-rule);background:transparent}.docs-report-article .rv6-visual figcaption span{font-size:.7rem;color:var(--quiet)}.docs-report-article .rv6-table .ra-table__scroll{overflow-x:auto;border:0;border-radius:0}.docs-report-article .rv6-table table{width:100%;min-width:42rem;border-collapse:collapse;font-size:.78rem}.docs-report-article .rv6-table th,.docs-report-article .rv6-table td{padding:.75rem;text-align:left;vertical-align:top;border:0;border-right:1px solid var(--rv6-rule);border-bottom:1px solid var(--rv6-rule);line-height:1.55;background:transparent}.docs-report-article .rv6-table tr>*:last-child{border-right:0}.docs-report-article .rv6-table tbody tr:last-child td{border-bottom:0}.docs-report-article .rv6-table th{font-weight:500;background:transparent}
.docs-report-article .rv6-evidence-coverage table{font-size:.7rem}.docs-report-article .rv6-evidence-coverage th,.docs-report-article .rv6-evidence-coverage td{padding:.5rem;line-height:1.4}
.docs-report-article .rv6-source-line{display:flex;align-items:flex-start;gap:.35rem;padding:.7rem 1rem;border-top:1px solid var(--rv6-rule);color:var(--quiet);font-size:.68rem;line-height:1.5}.docs-report-article .rv6-source-line>span{margin-right:.35rem}.docs-report-article a.ra-cite{color:var(--rv6-focus);text-decoration:none}.docs-report-article a.ra-cite:hover,.docs-report-article a.ra-cite:focus-visible{color:var(--rv6-clay);text-decoration:underline;text-underline-offset:.18em}
.docs-report-article .rv6-growth{position:relative;height:19rem;padding:2rem 1rem}.docs-report-article .rv6-growth__bars{height:100%;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:.5rem;align-items:end}.docs-report-article .rv6-bar{height:100%;display:grid;grid-template-rows:1rem 1fr 1rem;align-items:end;text-align:center}.docs-report-article .rv6-bar i{display:block;width:60%;min-height:8px;margin:0 auto;border-radius:4px 4px 0 0;background:var(--rv6-focus)}.docs-report-article .rv6-bar[data-kind=derived] i{background:var(--rv6-success)}.docs-report-article .rv6-bar[data-kind=assumption] i{background:var(--rv6-warning)}.docs-report-article .rv6-bar__value,.docs-report-article .rv6-bar small{font-size:.62rem}.docs-report-article .rv6-historical-series,.docs-report-article .rv6-forecast-series{display:none}
.docs-report-article .rv6-sizing{display:grid;gap:1rem;padding:1rem}.docs-report-article .rv6-sizing__row{display:grid;grid-template-columns:3rem 1.5rem minmax(0,1fr);gap:1rem;align-items:center}.docs-report-article .rv6-sizing__row i{width:.8rem;height:.8rem;border-radius:3px;background:var(--rv6-focus)}.docs-report-article .rv6-sizing__row[data-kind=derived] i{background:var(--rv6-success)}.docs-report-article .rv6-sizing__row[data-kind=assumption] i{background:var(--rv6-warning)}.docs-report-article .rv6-sizing__row p,.docs-report-article .rv6-sizing__note{margin:0;font-size:.78rem;line-height:1.5}.docs-report-article .rv6-sizing__note{padding-top:.75rem;border-top:1px solid var(--rv6-rule);color:var(--quiet)}
.docs-report-article .rv6-forces{display:grid;gap:.8rem;padding:1rem}.docs-report-article .rv6-forces>div{display:grid;grid-template-columns:9rem 1fr 3rem;gap:1rem;align-items:center}.docs-report-article .rv6-forces i{height:.7rem;border-radius:4px;overflow:hidden;background:var(--rv6-soft)}.docs-report-article .rv6-forces b{display:block;height:100%;border-radius:4px;background:var(--rv6-focus)}
.docs-report-article .rv6-position{position:relative;height:22rem;margin:1rem 1rem 2rem;border-left:1px solid var(--rv6-rule-strong);border-bottom:1px solid var(--rv6-rule-strong)}.docs-report-article .rv6-axis{font-family:var(--font-mono);font-size:.62rem;color:var(--quiet)}.docs-report-article .rv6-axis--x{position:absolute;right:0;bottom:-1.5rem}.docs-report-article .rv6-axis--y{position:absolute;left:-1.5rem;top:0;writing-mode:vertical-rl;transform:rotate(180deg)}.docs-report-article .rv6-position__point{position:absolute;display:grid;justify-items:center;transform:translate(-50%,50%)}.docs-report-article .rv6-position__point i{width:var(--point);height:var(--point);border-radius:50%;background:var(--rv6-focus)}.docs-report-article .rv6-position__point:nth-of-type(even) i{background:var(--rv6-success)}.docs-report-article .rv6-position__point b{margin-top:.25rem;font-size:.65rem;white-space:nowrap}
.docs-report-article .rv6-risk-map{position:relative;padding:1rem 1rem 2.5rem 2.5rem}.docs-report-article .rv6-risk-map>div{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius);overflow:hidden}.docs-report-article .rv6-risk-cell{min-height:5.5rem;padding:.5rem;border:0;border-right:1px solid var(--rv6-rule);border-bottom:1px solid var(--rv6-rule);font-size:.62rem}.docs-report-article .rv6-risk-cell:nth-child(5n){border-right:0}.docs-report-article .rv6-risk-cell:nth-last-child(-n+5){border-bottom:0}.docs-report-article .rv6-risk-cell b{display:block;margin-top:.35rem;font-size:.7rem}.docs-report-article .rv6-risk-cell--1{background:color-mix(in srgb,var(--rv6-success) 8%,var(--rv6-paper))}.docs-report-article .rv6-risk-cell--2{background:color-mix(in srgb,var(--rv6-success) 15%,var(--rv6-paper))}.docs-report-article .rv6-risk-cell--3{background:color-mix(in srgb,var(--rv6-warning) 18%,var(--rv6-paper))}.docs-report-article .rv6-risk-cell--4{background:color-mix(in srgb,var(--rv6-error) 12%,var(--rv6-paper))}.docs-report-article .rv6-risk-cell--5{background:color-mix(in srgb,var(--rv6-error) 22%,var(--rv6-paper))}
.docs-report-article .rv6-financial{display:grid;gap:1rem;padding:1rem}.docs-report-article .rv6-financial>div{display:grid;grid-template-columns:5rem 1fr 1fr;gap:1rem;align-items:center}.docs-report-article .rv6-financial span{position:relative;min-height:1.5rem;border-radius:4px;overflow:hidden;background:var(--rv6-soft)}.docs-report-article .rv6-financial i{position:absolute;inset:0 auto 0 0;border-radius:4px;background:var(--rv6-focus)}.docs-report-article .rv6-financial__profit{background:var(--rv6-success)!important}.docs-report-article .rv6-financial b{position:relative;display:block;padding:.25rem .4rem;font-size:.65rem}
.docs-report-article .rv6-financial span[data-negative=true]{background:color-mix(in srgb,var(--rv6-error) 12%,var(--rv6-paper))}.docs-report-article .rv6-financial span[data-negative=true] .rv6-financial__profit{background:var(--rv6-error)!important}
.docs-report-article .rv6-cost-bridge__summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:1rem;border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius);overflow:hidden}.docs-report-article .rv6-cost-bridge__summary span{padding:.8rem;border-right:1px solid var(--rv6-rule);font-size:.72rem;line-height:1.5}.docs-report-article .rv6-cost-bridge__summary span:last-child{border-right:0}.docs-report-article .rv6-cost-bridge__summary strong{color:var(--rv6-success);font-weight:600}
.docs-report-article .rv6-exhibits{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.docs-report-article .rv6-exhibits[data-count="1"]{grid-template-columns:minmax(0,1fr)}.docs-report-article .rv6-exhibits .ra-image{margin:0;border:1px solid var(--rv6-rule);border-radius:var(--rv6-radius);overflow:hidden}.docs-report-article .rv6-reference-page .ra-references{columns:2;column-gap:2rem}.docs-report-article .rv6-reference-page .ra-reference{break-inside:avoid;margin-bottom:.7rem;font-size:.68rem;line-height:1.5}
@media(max-width:720px){.docs-report-article .rv6-cover dl,.docs-report-article .rv6-metrics,.docs-report-article .rv6-action-grid,.docs-report-article .rv6-roadmap,.docs-report-article .rv6-lists>div,.docs-report-article .rv6-exhibits,.docs-report-article .rv6-cost-bridge__summary{grid-template-columns:minmax(0,1fr)}.docs-report-article .rv6-contents li{grid-template-columns:2.5rem minmax(0,1fr)}.docs-report-article .rv6-forces>div{grid-template-columns:7rem 1fr 2.5rem}.docs-report-article .rv6-sizing__row{grid-template-columns:3rem minmax(0,1fr)}.docs-report-article .rv6-sizing__row p{grid-column:1/-1}.docs-report-article .rv6-financial>div{grid-template-columns:4rem 1fr}.docs-report-article .rv6-financial>div span:last-child{grid-column:2}.docs-report-article .rv6-position .rv6-axis--y,.docs-report-article .rv6-risk-map>.rv6-axis--y{left:0}.docs-report-article .rv6-reference-page .ra-references{columns:1}}
@page{size:A4;margin:16mm 22mm 22mm}
@media print{.topbar,.docs-article-nav-shell,.docs-section-rail,.site-footer{display:none!important}[data-od-id="docs-wrapper"]{max-width:none!important;margin:0!important;padding:0!important}.docs-layout,.od-static-page--docs .docs-layout{display:block!important;padding:0!important}.docs-layout::before{display:none!important}.docs-main,.od-static-page--docs .docs-main{width:auto!important;max-width:none!important}.docs-main>.docs-report-article{padding:0!important;border:0!important}.docs-report-article .rv6-page{min-height:258mm;box-sizing:border-box;break-after:page;border-top:0;padding:8mm 0}.docs-report-article .rv6-page:last-child{break-after:auto}.docs-report-article .rv6-chapter{break-before:page;padding:8mm 0 0}.docs-report-article .rv6-chapter__marker{padding:0 0 7mm;border-top:0;break-after:avoid}.docs-report-article .rv6-chapter-argument{gap:5mm}.docs-report-article .rv6-chapter-argument>p{font-size:12.2pt;line-height:2}.docs-report-article .rv6-chapter .rv6-visual{break-before:page;break-after:page;min-height:248mm;box-sizing:border-box;padding-top:8mm}.docs-report-article .rv6-chapter-evidence{break-before:page;min-height:258mm;box-sizing:border-box;padding:8mm 0;margin:0}.docs-report-article .rv6-cover{height:auto;min-height:230mm;align-content:start;gap:6mm;padding:6mm 0;break-inside:avoid}.docs-report-article .rv6-cover h1{font-size:32pt}.docs-report-article .rv6-cover__subtitle{font-size:14pt}.docs-report-article .rv6-table table{min-width:0}.docs-report-article .rv6-reference-page .ra-references{columns:2}.docs-report-article .rv6-table,.docs-report-article .rv6-visual,.docs-report-article .rv6-exhibits .ra-image{break-inside:avoid}}
</style>`;

const $source=load(source,{sourceCodeLocationInfo:true});
const replacements=[];
for(const [slug,config] of Object.entries(reportsV6)){
  const node=$source(`#${slug}-report`)[0];
  if(!node?.sourceCodeLocation)throw new Error(`${slug}: report missing`);
  const report=$source(node);
  const additionUrls=new Set(config.additions.map(([,url])=>url));
  const additionEntries=new Set(config.additions.map(([entry])=>entry));
  const references=report.find(".ra-reference").map((_,element)=>{const entry=$source(element).find(".ra-reference__entry").clone();const link=entry.find("a.ra-reference__link");const url=link.attr("href");link.remove();return{entry:entry.text().replace(/访问日期：\d{4}-\d{2}-\d{2}\.?/g,"").trim(),url,accessDate:"2026-07-17"};}).get().filter((item)=>!additionUrls.has(item.url)&&!additionEntries.has(item.entry));
  config.additions.forEach(([entry,url])=>references.push({entry,url,accessDate:"2026-07-20"}));
  if(references.length<24)throw new Error(`${slug}: fewer than 24 sources`);
  const exhibits=report.find("figure.ra-image[data-external-evidence]").map((_,element)=>$source.html(element)).get();
  replacements.push({start:node.sourceCodeLocation.startOffset,end:node.sourceCodeLocation.endOffset,text:renderReport(slug,config,references,exhibits)});
  const railNode=$source(`[data-docs-section-rail="${slug}"]`)[0];
  if(!railNode?.sourceCodeLocation)throw new Error(`${slug}: rail missing`);
  const chapterLinks=config.chapters.map((chapterData,index)=>`<li><a class="platform-admin-toc__link${index===0?" active":""}" href="#${slug}-chapter-${String(index+1).padStart(2,"0")}"${index===0?' aria-current="location"':""}>${String(index+1).padStart(2,"0")} · ${esc(chapterData.title)}</a></li>`);
  const appendixLinks=[["a","附录 A · 方法与证据"],["b","附录 B · 详细数据"],["c","附录 C · 主体档案"],["d","附录 D · 参考文献"]].map(([letter,title])=>`<li><a class="platform-admin-toc__link" href="#${slug}-appendix-${letter}">${title}</a></li>`);
  replacements.push({start:railNode.sourceCodeLocation.startOffset,end:railNode.sourceCodeLocation.endOffset,text:`<ul data-docs-section-rail="${slug}" aria-label="${esc(config.title)}章节">${[...chapterLinks,...appendixLinks].join("")}</ul>`});
}

const oldStyle=$source("#commercial-report-v6, #commercial-report-v4, #commercial-report-narrative").first()[0];
if(oldStyle?.sourceCodeLocation)replacements.push({start:oldStyle.sourceCodeLocation.startOffset,end:oldStyle.sourceCodeLocation.endOffset,text:reportStyle});
else{const head=$source("head")[0];replacements.push({start:head.sourceCodeLocation.endTag.startOffset,end:head.sourceCodeLocation.endTag.startOffset,text:`${reportStyle}\n`});}

let output=source;
for(const replacement of replacements.sort((a,b)=>b.start-a.start))output=`${output.slice(0,replacement.start)}${replacement.text}${output.slice(replacement.end)}`;

const audit=load(output);
for(const slug of Object.keys(reportsV6)){
  const report=audit(`#${slug}-report`);
  if(report.children(".rv6-chapter").length!==11)throw new Error(`${slug}: chapter audit failed`);
  if(report.find(".rv6-chapter-argument>p").length!==22)throw new Error(`${slug}: cohesive argument audit failed`);
  if(report.find(".rv6-page[data-page-role=chapter]").length!==0)throw new Error(`${slug}: fragmented chapter audit failed`);
  if(report.children(".rv6-appendix").length!==4)throw new Error(`${slug}: appendix audit failed`);
  if(report.find(".ra-reference").length<24)throw new Error(`${slug}: source audit failed`);
}

if(process.argv.includes("--check"))console.log(JSON.stringify({version,reports:Object.keys(reportsV6),bytes:Buffer.byteLength(output)},null,2));
else{writeFileSync(file,output.replace(/[ \t]+$/gm,""));console.log(`Rebuilt four cohesive commercial reports in ${file.pathname}`);}
