import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { load } from "cheerio";

const pricingHtml = readFileSync("public/opendesign-landing/pricing.html", "utf8");
const siteCss = readFileSync("public/opendesign-landing/css/site.css", "utf8");
const docsHtml = readFileSync("public/opendesign-landing/docs.html", "utf8");
const docsArticles = readFileSync("app/lib/docsArticles.ts", "utf8");
const docsPage = readFileSync("app/docs/page.tsx", "utf8");
const docsArticlePage = readFileSync("app/docs/[article]/page.tsx", "utf8");

test("pricing footer groups stay top-aligned instead of stretching the method heading", () => {
  assert.match(siteCss, /\.footer-group-wrap\s*\{[^}]*align-content:\s*start/s);
  assert.match(siteCss, /\.footer-group-block\s*\{[^}]*align-content:\s*start/s);
});

test("pricing FAQ renders every answer as a permanently expanded row", () => {
  assert.match(pricingHtml, /\.faq-list\s*\{[^}]*gap:\s*0;[^}]*border-radius:\s*0;[^}]*background:\s*transparent/s);
  assert.match(pricingHtml, /\.faq-item\s*\{[^}]*background:\s*transparent;[^}]*border-bottom:\s*1px solid var\(--border\)/s);
  assert.match(pricingHtml, /\.faq-item:first-child\s*\{[^}]*border-top:\s*1px solid var\(--border\)/s);
  assert.equal([...pricingHtml.matchAll(/class="faq-question"/g)].length, 4);
  assert.equal([...pricingHtml.matchAll(/class="faq-body"/g)].length, 4);
  assert.doesNotMatch(pricingHtml, /<details|<summary|faq-item\[open\]|summary \.caret/);
});

test("pricing comparison body rows use the design-system underline hover", () => {
  assert.match(
    pricingHtml,
    /table\.compare tbody td\s*\{[^}]*text-decoration:\s*underline;[^}]*text-decoration-color:\s*transparent;[^}]*text-underline-offset:\s*\.2em/s,
  );
  assert.match(
    pricingHtml,
    /table\.compare tbody tr:hover td,[\s\S]*table\.compare tbody tr:focus-within td\s*\{[^}]*text-decoration-color:\s*currentColor/s,
  );
  assert.doesNotMatch(pricingHtml, /table\.compare thead th:hover|table\.compare tbody tr:hover\s*\{[^}]*background:/s);
});

test("docs presents one handbook and four imported reports", () => {
  assert.match(docsHtml, /<p class="platform-admin-sidebar__group-title">共创手册<\/p>/);
  assert.match(docsHtml, /href="\/docs" data-docs-article-route="handbook"[^>]*>共创手册<\/a>/);
  assert.match(docsHtml, /<p class="platform-admin-sidebar__group-title">研究报告<\/p>/);
  assert.match(docsHtml, /href="\/docs\/personal-ip" data-docs-article-route="personal-ip"/);
  assert.match(docsHtml, /href="\/docs\/medical-content" data-docs-article-route="medical-content"/);
  assert.match(docsHtml, /href="\/docs\/silver-economy" data-docs-article-route="silver-economy"/);
  assert.match(docsHtml, /href="\/docs\/xiaohongshu-micro-creators" data-docs-article-route="xiaohongshu-micro-creators"/);
  assert.match(docsHtml, />个人 IP 行业研究 \(2026\)<\/a>/);
  assert.match(docsHtml, />医疗与医美内容研究 \(2026\)<\/a>/);
  assert.match(docsHtml, />银发经济品牌研究 \(2026\)<\/a>/);
  assert.match(docsHtml, />小红书小体量博主经营研究 \(2026\)<\/a>/);
  assert.match(docsArticles, /label:\s*"个人 IP 行业研究 \(2026\)"/);
  assert.match(docsArticles, /label:\s*"医疗与医美内容研究 \(2026\)"/);
  assert.match(docsArticles, /label:\s*"银发经济品牌研究 \(2026\)"/);
  assert.match(docsArticles, /label:\s*"小红书小体量博主经营研究 \(2026\)"/);
  assert.doesNotMatch(docsHtml, /data-docs-article-route="(?:overview|workflow|assets|operations)"/);

  for (const article of ["handbook", "personal-ip", "medical-content", "silver-economy", "xiaohongshu-micro-creators"]) {
    assert.match(docsHtml, new RegExp(`data-docs-article="${article}"`));
    assert.match(docsHtml, new RegExp(`data-docs-section-rail="${article}"`));
    assert.match(docsArticles, new RegExp(`(?:"${article}"|${article}):`));
  }

  assert.match(docsPage, /docsArticle:\s*"handbook"/);
  assert.doesNotMatch(docsHtml, /class="ra-cover"/);
  assert.match(docsHtml, /2026 中国个人 IP 行业研究/);
  assert.match(docsHtml, /2026 中国医疗与医美内容账号行业研究/);
  assert.match(docsHtml, /2026 中国银发经济品牌 IP 行业研究/);
  assert.match(docsHtml, /2026 小红书小体量博主流量转化与盈利模式研究/);
  assert.doesNotMatch(docsHtml, /class="docs-report-article"[^>]*data-reveal/);
  assert.match(docsArticlePage, /legacyDocsRedirects/);
});

test("the consolidated handbook owns every existing handbook section", () => {
  for (const id of ["overview", "principles", "diagnosis", "cocreate", "delivery", "launch", "faq"]) {
    assert.match(
      docsHtml,
      new RegExp(`<section id="${id}" data-docs-article="handbook"`),
    );
  }
});

test("each report exposes its section headings to the right chapter rail", () => {
  const reportContracts = [
    ["personal-ip", "personal-ip-chapter-01", "执行摘要与研究边界"],
    ["medical-content", "medical-content-chapter-01", "执行摘要、市场边界与需求"],
    ["silver-economy", "silver-economy-chapter-01", "执行摘要、边界与需求分化"],
    ["xiaohongshu-micro-creators", "xiaohongshu-micro-creators-chapter-01", "执行摘要与研究边界"],
  ] as const;

  for (const [article, firstId, firstTitle] of reportContracts) {
    assert.match(
      docsHtml,
      new RegExp(`<section[^>]*id="${firstId}"[^>]*data-docs-article="${article}"`),
    );
    assert.match(docsHtml, new RegExp(`<a[^>]*href="#${firstId}"[^>]*>01 · ${firstTitle}<\\/a>`));
  }
});

test("all commercial reports use seven dense chapters and an integrated narrative contract", () => {
  const $ = load(docsHtml);

  for (const article of ["personal-ip", "medical-content", "silver-economy", "xiaohongshu-micro-creators"]) {
    const report = $(`#${article}-report`);
    const chapters = report.find(`:scope > .ra-section[data-docs-article="${article}"]`);
    const railLinks = $(`[data-docs-section-rail="${article}"] > li > a`);

    assert.equal(report.attr("data-commercial-report-version"), "2026-07-17-commercial-v2");
    assert.equal(report.attr("data-commercial-report-narrative"), "2026-07-18-editorial-cleanup-v3");
    assert.equal(chapters.length, 7);
    assert.equal(railLinks.length, 7);
    assert.equal(report.find(".ra-chapter-narrative[data-report-depth='integrated-analysis']").length, 7);
    assert.equal(report.find(".ra-evidence-sequence[data-report-depth='evidence-sequence']").length, 7);
    assert.equal(report.find(".ra-chapter-decision[data-report-depth='commercial-implication']").length, 7);
    assert.equal(report.find(".ra-chapter-synthesis, .ra-analysis-chain, .ra-chapter-brief").length, 0);
    assert.equal(report.find(".ra-unit-economics[data-analysis-framework='unit-economics']").length, 1);
    assert.ok(report.find("a.ra-cite[href^='#']").length >= 35);
    assert.ok(report.find(".ra-reference[id]").length >= 14);
    const bibliographyLinks = report.find(".ra-reference__entry > a");
    assert.equal(bibliographyLinks.length, report.find(".ra-reference[id]").length);
    bibliographyLinks.each((_, link) => {
      assert.equal($(link).attr("class"), "ra-reference__link");
      assert.equal($(link).attr("target"), "_blank");
      assert.equal($(link).attr("rel"), "noreferrer");
      assert.equal($(link).text().trim(), "原文");
      assert.match($(link).attr("href") ?? "", /^https?:\/\//);
    });
    assert.equal(report.find(".ra-section__body a[href^='http']").not(".ra-reference__link,.ra-image__credit a").length, 0);
  }
});

test("all commercial reports rewrite original prose around evidence, decisions, and scalable unit economics", () => {
  const $ = load(docsHtml);

  for (const article of ["personal-ip", "medical-content", "silver-economy", "xiaohongshu-micro-creators"]) {
    const report = $(`#${article}-report`);
    const chapters = report.find(`:scope > .ra-section[data-docs-article="${article}"]`);
    const narratives = report.find(".ra-chapter-narrative[data-report-depth='integrated-analysis']");
    const decisions = report.find(".ra-chapter-decision[data-report-depth='commercial-implication']");
    const framework = report.find(".ra-framework[data-analysis-framework]");
    const unitModel = report.find(".ra-unit-economics__model[data-unit-scale='current-3x-10x']");

    assert.equal(report.attr("data-commercial-report-enrichment"), "2026-07-17-depth-v1");
    assert.equal(narratives.length, 7);
    narratives.each((_, narrative) => {
      assert.equal($(narrative).find(".ra-chapter-narrative__prose > p").length, 2);
      assert.ok($(narrative).text().replace(/\s+/g, "").length >= 300);
    });
    assert.equal(decisions.length, 7);
    decisions.each((_, decision) => {
      assert.equal($(decision).find(".ra-chapter-decision__prose > p").length, 2);
      assert.equal($(decision).find(".ra-decision-gates > div").length, 3);
      assert.ok($(decision).text().replace(/\s+/g, "").length >= 290);
    });
    assert.equal(report.find(".ra-evidence-sequence .ra-subsection > .ra-section__head").length, 0);
    assert.equal(report.find(".ra-evidence-sequence .ra-section__body > p").length, 0);

    assert.equal(framework.length, 1);
    assert.ok(framework.find("tbody > tr").length >= 4);
    assert.ok(framework.find(".ra-table__source a.ra-cite[href^='#']").length >= 1);
    assert.match(framework.find(".ra-table__source").text(), /本报告据此整理与分析/);

    assert.equal(unitModel.length, 1);
    assert.match(unitModel.find(".ra-unit-economics__formula").text(), /贡献|Crisk/);
    assert.match(unitModel.find(".ra-unit-economics__formula").text(), /N\*\s*=/);
    assert.deepEqual(
      unitModel.find(".ra-unit-economics__scale-row > strong").map((_, row) => $(row).text().trim()).get(),
      ["当前", "3×", "10×"],
    );

    chapters.each((_, chapter) => {
      assert.ok($(chapter).text().replace(/\s+/g, "").length >= 1_000);
    });
  }
});

test("report diagrams use the shared data-first editorial chart system", () => {
  assert.match(docsHtml, /Editorial report charts: ruled, unframed, data-first/);
  assert.match(docsHtml, /\.docs-report-article \.ra-raw__body\s*\{\s*overflow-x:\s*clip;/);
  assert.match(
    docsHtml,
    /\.docs-report-article \.ra-raw__body > svg\s*\{[^}]*border:\s*0;[^}]*background:\s*transparent;[^}]*filter:\s*none;/s,
  );
  const chartSystem = docsHtml.match(
    /\/\* Editorial report charts: ruled, unframed, data-first\. \*\/[\s\S]*?(?=\.platform-admin-toc \{)/,
  )?.[0];
  assert.ok(chartSystem);
  assert.doesNotMatch(chartSystem, /box-shadow:/);
  assert.match(chartSystem, /--chart-olive:\s*#788c5d;/);
  assert.match(chartSystem, /--chart-sky:\s*#6a9bcc;/);
  assert.match(chartSystem, /--chart-node-neutral:\s*color-mix\(in oklch, var\(--fg\) 62%, var\(--page\)\);/);
  assert.doesNotMatch(chartSystem, /--chart-node-neutral:[^;]*transparent/);
  assert.match(chartSystem, /> svg circle\s*\{[^}]*fill:\s*var\(--chart-node-neutral\);[^}]*stroke:\s*none;[^}]*stroke-width:\s*0;/s);
  assert.match(docsHtml, /<circle[^>]*r="10"[^>]*fill="var\(--ra-color-bg\)"/);
  assert.doesNotMatch(docsHtml, /<circle[^>]*r="(?:16|17|18)"[^>]*fill="var\(--ra-color-bg\)"/);
});

test("report metric bands use responsive grids, readable numerics, and quiet hairlines", () => {
  const chartSystem = docsHtml.match(
    /\/\* Editorial report charts: ruled, unframed, data-first\. \*\/[\s\S]*?(?=\.platform-admin-toc \{)/,
  )?.[0];
  assert.ok(chartSystem);
  assert.match(
    chartSystem,
    /:is\(\.ra-summary-stats, \.health-ip-stats, \.silver-stats\)\s*\{[^}]*display:\s*grid;[^}]*border-top:\s*1px solid var\(--chart-rule\)/s,
  );
  assert.match(
    chartSystem,
    /:is\(\.health-ip-stats, \.silver-stats\) > div > strong\s*\{[^}]*font-size:\s*24px/s,
  );
  assert.doesNotMatch(chartSystem, /border-top:\s*1px solid var\(--chart-rule-strong\)/);
  assert.doesNotMatch(docsHtml, /border-top:\s*[2-9]px solid var\(--ra-color-[^)]+\)/);
});

test("all reports include numbered screenshots from authoritative external sources", () => {
  const $ = load(docsHtml);
  const contracts = [
    ["personal-ip-report", "personal-ip", 5],
    ["medical-content-report", "medical-content", 2],
    ["silver-economy-report", "silver-economy", 3],
    ["xiaohongshu-micro-creators-report", "xiaohongshu-micro-creators", 3],
  ] as const;

  for (const [reportId, directory, expected] of contracts) {
    const figures = $(`#${reportId} figure.ra-image[data-external-evidence]`);
    assert.equal(figures.length, expected);
    figures.each((index, figure) => {
      const image = $(figure).find("img.ra-image__img");
      const src = image.attr("src") ?? "";
      assert.match(src, new RegExp(`^/opendesign-landing/assets/reports/${directory}/figure-\\d{2}\\.(?:png|jpg)$`));
      assert.match($(figure).find(".ra-image__text").text(), new RegExp(`^来源图 ${String(index + 1).padStart(2, "0")} · `));
      assert.match($(figure).find(".ra-image__credit a[target='_blank']").attr("href") ?? "", /^https?:\/\//);
      assert.match($(figure).find(".ra-image__credit").text(), /来源：.+访问日期 2026-07-17。原文\[\d+\]/);

      const localPath = `public${src}`;
      assert.ok(existsSync(localPath));
      assert.ok(statSync(localPath).size > 20_000);
    });
  }
});

test("silver economy decision-role connectors begin outside the center node", () => {
  const $ = load(docsHtml);
  const diagram = $("#silver-economy-section-03 .ra-raw svg").first();
  const centerNode = diagram.children("circle").first();
  const connectors = diagram.find("g > line");

  assert.equal(centerNode.attr("cx"), "400");
  assert.equal(centerNode.attr("cy"), "115");
  assert.equal(centerNode.attr("r"), "34");
  assert.equal(connectors.length, 3);
  connectors.each((_, line) => {
    assert.equal($(line).attr("x1"), "400");
    assert.equal($(line).attr("y1"), "115");
  });
  assert.match(
    docsHtml,
    /#silver-economy-section-03 \.ra-raw__body > svg g > line\s*\{[^}]*stroke-dasharray:\s*0 36 1000;/s,
  );
  const recommender = diagram.find("g").last();
  assert.equal(recommender.find("line").attr("y2"), "200");
  assert.equal(recommender.find("circle").attr("cy"), "200");
  assert.equal(recommender.find("text").attr("y"), "206");
});

test("commercial reports remove repeated editorial boilerplate and keep only useful labels", () => {
  const $ = load(docsHtml);
  const reports = $(".docs-report-article[data-commercial-report-narrative]");
  const labels = reports.find(".ra-chapter-narrative__label, .ra-evidence-sequence__label, .ra-chapter-decision__label, .ra-decision-gates dt")
    .map((_, element) => $(element).text().trim()).get();

  assert.equal(reports.find(".ra-chapter-narrative__label").length, 28);
  assert.equal(reports.find(".ra-evidence-sequence__label, .ra-evidence-sequence__intro").length, 0);
  assert.equal(reports.find(".ra-chapter-decision__label").length, 0);
  assert.equal(reports.find(".ra-decision-gates dt").length, 84);
  for (const forbidden of ["本章判断", "证据、图表与原始来源", "经营判断", "需回答", "验证信号", "停止条件"]) {
    assert.equal(labels.includes(forbidden), false);
  }
  assert.deepEqual([...new Set(reports.find(".ra-decision-gates dt").map((_, element) => $(element).text().trim()).get())], ["决策变量", "领先指标", "触发动作"]);
  assert.doesNotMatch(docsHtml, /图表保留原始统计时间、来源编号与适用边界/);
  assert.doesNotMatch(docsHtml, /本文根据公开资料与对应编号注释整理/);
});

test("qualitative trends and contribution formulas preserve their analytical structure", () => {
  const $ = load(docsHtml);
  const trend = $("#personal-ip-section-03 .ra-trend-ledger");
  assert.equal(trend.find(".ra-trend-ledger__item").length, 3);
  assert.equal(trend.find("[style*='width']").length, 0);
  assert.deepEqual(trend.find(".ra-trend-ledger__direction").map((_, element) => $(element).text().trim()).get(), ["下降", "上升", "上升"]);

  for (const sectionId of ["medical-content-section-10", "silver-economy-section-11", "xiaohongshu-micro-creators-section-06"]) {
    const terms = $(`#${sectionId} .ra-formula-strip > .ra-formula-term`);
    assert.equal(terms.length, 5);
    assert.deepEqual(terms.map((_, term) => $(term).attr("data-operator") ?? "").get(), ["", "−", "−", "−", "="]);
    assert.equal(terms.last().hasClass("ra-formula-term--result"), true);
    assert.match(terms.last().text(), /贡献/);
  }
});

test("report figure captions are numbered and bibliography headings are concise", () => {
  const $ = load(docsHtml);
  assert.equal((docsHtml.match(/class="ra-raw__caption">图 \d{2} · /g) || []).length, 40);
  assert.match(docsHtml, /class="ra-raw__caption">图 02 · 统计层级：从人到账号，再到机构<\/div>/);
  assert.equal($("h3.ra-references-title").filter((_, heading) => $(heading).text().trim() === "参考文献").length, 4);
  assert.ok($("figure.ra-table > .ra-table__caption").toArray().every((caption) => /^表 \d{2} · /.test($(caption).text().trim())));
  for (const article of ["personal-ip", "medical-content", "silver-economy", "xiaohongshu-micro-creators"]) {
    const captions = $(`#${article}-report figure.ra-table > .ra-table__caption`).map((_, caption) => $(caption).text().trim()).get();
    assert.deepEqual(
      captions.map((caption) => caption.match(/^表 (\d{2}) · /)?.[1]),
      captions.map((_, index) => String(index + 1).padStart(2, "0")),
    );
  }
  assert.ok($("figure.ra-table > .ra-table__source").length >= 50);
  const tableSources = $("figure.ra-table > .ra-table__source");
  const sourceTexts = tableSources.map((_, source) => $(source).text().trim()).get();
  assert.equal(new Set(sourceTexts).size, sourceTexts.length);
  tableSources.each((_, source) => {
    assert.ok($(source).find("a.ra-cite[href^='#']").length >= 1);
    assert.match($(source).text(), /本报告据此整理与分析/);
  });
  assert.equal($("#medical-content-report .ra-table__caption").filter((_, caption) => $(caption).text().includes("医疗内容趋势的证据确定性")).length, 1);
  assert.equal($("#silver-economy-report .ra-table__caption").filter((_, caption) => $(caption).text().includes("银发经济趋势的证据确定性")).length, 1);
  assert.doesNotMatch(docsHtml, /参考文献（GB\/T 7714-2015 近似格式）/);
});

test("xiaohongshu micro-creator charts number every small legend and keep hairline rules", () => {
  const $ = load(docsHtml);
  const report = $("#xiaohongshu-micro-creators-report");
  const legends = report.find(".xhs-chart-kicker");

  assert.ok(legends.length > 20);
  legends.each((_, legend) => {
    assert.match($(legend).text().trim(), /^\d{2} · /);
  });
  assert.equal(report.find(".ra-raw__caption").length, 8);
  assert.equal(report.find("figure.ra-image[data-external-evidence]").length, 3);
  assert.doesNotMatch(report.html() ?? "", /border(?:-top|-right|-bottom|-left)?:\s*[2-9]px/);
});

test("complex report diagrams keep their semantics and responsive layouts", () => {
  assert.match(
    docsHtml,
    /#personal-ip-section-08 \.ra-raw__body > div\s*\{[^}]*background:\s*transparent;[^}]*background-image:\s*none;/s,
  );
  assert.match(
    docsHtml,
    /#medical-content-section-10 \.ra-raw__body > div > div,[\s\S]*#silver-economy-section-11 \.ra-raw__body > div > div\s*\{[^}]*border-top:\s*1px solid var\(--chart-rule\) !important;[^}]*background:\s*transparent;/s,
  );
  assert.match(
    docsHtml,
    /#personal-ip-section-11 \.ra-raw__body > div,[\s\S]*#silver-economy-section-13 \.ra-raw__body > div\s*\{[^}]*gap:\s*0 !important;[^}]*border-top:\s*1px solid var\(--chart-rule\) !important;/s,
  );
  assert.match(
    docsHtml,
    /@media \(max-width: 960px\)[\s\S]*#medical-content-section-10 \.ra-raw__body > div,[\s\S]*#silver-economy-section-11 \.ra-raw__body > div\s*\{[^}]*grid-template-columns:\s*22px minmax\(0, 1fr\) !important;/,
  );
});
