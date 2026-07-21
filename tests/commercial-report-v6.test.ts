import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "cheerio";

const html = readFileSync("public/opendesign-landing/docs.html", "utf8");
const $ = load(html);
const slugs = [
  "personal-ip",
  "medical-content",
  "silver-economy",
  "xiaohongshu-micro-creators",
] as const;

test("V6 reports use cohesive chapter arguments instead of four-item page fragments", () => {
  for (const slug of slugs) {
    const report = $(`#${slug}-report`);
    const chapters = report.children(".rv6-chapter");
    const appendices = report.children(".rv6-appendix");

    assert.equal(report.attr("data-commercial-report-version"), "2026-07-20-commercial-v6");
    assert.equal(report.attr("data-report-quality"), undefined);
    assert.equal(report.attr("data-print-pages"), undefined);
    assert.equal(report.children(".rv6-contents").length, 0);
    assert.equal(report.children(".rv6-lists").length, 0);
    assert.equal(chapters.length, 11);
    assert.equal(appendices.length, 4);
    assert.ok(report.text().replace(/\s+/g, "").length >= 14_000);
    assert.equal(report.find("figure.rv6-table").length, 25);
    assert.equal(report.find(".ra-reference[id]").length, 24);
    assert.equal(report.find("[data-page-in-chapter]").length, 0);
    assert.equal(report.find(".rv6-page[data-page-role='chapter']").length, 0);

    chapters.each((_, chapter) => {
      assert.equal($(chapter).attr("data-docs-article"), slug);
      assert.equal($(chapter).children(".rv6-chapter__marker").length, 1);
      assert.equal($(chapter).children(".rv6-chapter-body").length, 1);
      const argumentsList = $(chapter).find(":scope > .rv6-chapter-body > .rv6-chapter-argument > p");
      assert.equal(argumentsList.length, 2);
      argumentsList.each((_, paragraph) => {
        assert.ok($(paragraph).text().replace(/\s+/g, "").length >= 220);
      });
      assert.equal($(chapter).children(".rv6-chapter-evidence").children("figure.rv6-table:not(.rv6-benchmark-table)").length, 1);
      assert.ok($(chapter).text().replace(/\s+/g, "").length >= 700);
    });
    appendices.each((_, appendix) => assert.equal($(appendix).attr("data-docs-article"), slug));
    assert.equal(report.find(`#${slug}-appendix-b > .rv6-page`).length, 11);
  }
});

test("V6 reports contain all required analytical visuals", () => {
  const required = [
    "growth",
    "tam-sam-som",
    "five-forces",
    "positioning",
    "risk-heatmap",
    "roadmap",
    "financial-scenarios",
  ];

  for (const slug of slugs) {
    const report = $(`#${slug}-report`);
    assert.ok(report.find("figure.rv6-visual").length >= 7);
    for (const type of required) {
      assert.equal(report.find(`figure.rv6-visual[data-visual-type='${type}']`).length, 1);
    }
    report.find("figure.rv6-visual").each((_, figure) => {
      assert.ok($(figure).find("figcaption").text().trim().length >= 12);
      assert.ok($(figure).find(".rv6-source-line a.ra-cite").length >= 1);
    });
  }
});

test("V6 market sizing, forecasts and unit economics are reproducible", () => {
  for (const slug of slugs) {
    const report = $(`#${slug}-report`);
    assert.ok(report.find("[data-kind='fact']").length >= 8);
    assert.ok(report.find("[data-kind='derived']").length >= 8);
    assert.ok(report.find("[data-kind='assumption']").length >= 8);
    assert.ok(report.find(".rv6-historical-series [data-year]").length >= 5);
    assert.ok(report.find(".rv6-forecast-series [data-year]").length >= 5);

    const unitRows = report.find(".rv6-unit-economics tbody > tr[data-scale]");
    assert.deepEqual(unitRows.map((_, row) => $(row).attr("data-scale")).get(), ["1x", "3x", "10x"]);
    unitRows.each((_, row) => {
      const revenue = Number($(row).attr("data-revenue"));
      const variable = Number($(row).attr("data-variable"));
      assert.equal(Number($(row).attr("data-contribution")), revenue - variable);
    });

    const costRows = report.find(".rv6-cost-bridge tbody > tr");
    assert.equal(costRows.length, 5);
    const costTotals = [1, 2, 3].map((column) => costRows.toArray().reduce((sum, row) => sum + Number($(row).find("td").eq(column).text()), 0));
    assert.deepEqual(costTotals, unitRows.toArray().map((row) => Number($(row).attr("data-variable"))));
    assert.match(report.find(".rv6-cost-bridge__summary").text(), /固定成本基准.*基准经营单元贡献.*覆盖固定成本至少需要/s);
  }
});

test("V6 reports include evidence-bounded cross-entity comparisons", () => {
  for (const slug of slugs) {
    const report = $(`#${slug}-report`);
    const benchmark = report.find(".rv6-benchmark-table");
    assert.equal(benchmark.length, 1);
    assert.ok(benchmark.find("tbody > tr").length >= 5);
    assert.ok(benchmark.find(".rv6-source-line a.ra-cite").length >= 3);
    assert.doesNotMatch(benchmark.text(), /行业平均转化率|统一收入中位数/);
  }
});

test("V6 PESTLE, risk, roadmap and scenario appendices are decision-complete", () => {
  for (const slug of slugs) {
    const report = $(`#${slug}-report`);
    assert.equal(report.find("figure.rv6-table").filter((_, figure) => $(figure).text().includes("PESTLE 六维")).find("tbody > tr").length, 6);
    const riskRows = report.find("figure.rv6-table").filter((_, figure) => $(figure).text().includes("风险登记")).find("tbody > tr");
    assert.equal(riskRows.length, 6);
    riskRows.each((_, row) => {
      assert.ok($(row).find("td").eq(2).text().trim().length >= 2);
      assert.ok($(row).find("td").eq(3).text().trim().length >= 8);
      assert.ok($(row).find("td").eq(4).text().trim().length >= 8);
    });
    assert.equal(report.find("figure.rv6-table").filter((_, figure) => $(figure).text().includes("24 个月实施责任")).find("tbody > tr").length, 5);
    assert.equal(report.find("figure.rv6-table").filter((_, figure) => $(figure).text().includes("前置投入情景")).find("tbody > tr").length, 3);
  }
});

test("V6 citations resolve and bibliography entries preserve source dates", () => {
  for (const slug of slugs) {
    const report = $(`#${slug}-report`);
    report.find("a.ra-cite[href^='#']").each((_, link) => {
      const target = $(link).attr("href")?.slice(1) ?? "";
      assert.equal($(`#${target}`).length, 1, `${slug}: missing citation ${target}`);
    });
    report.find(".ra-reference").each((_, reference) => {
      assert.match($(reference).text(), /访问日期：2026-07-(17|20)/);
      assert.match($(reference).find("a.ra-reference__link").attr("href") ?? "", /^https?:\/\//);
    });
  }
});

test("V6 print CSS creates stable A4 report pages", () => {
  const style = html.match(/<style id="commercial-report-v6">[\s\S]*?<\/style>/)?.[0] ?? "";
  assert.match(style, /@page\s*\{[^}]*size:\s*A4/s);
  assert.match(style, /@media print[\s\S]*\.rv6-page\s*\{[^}]*break-after:\s*page/s);
  assert.match(style, /@media print[\s\S]*\.topbar,[\s\S]*\.docs-article-nav-shell,[\s\S]*\.docs-section-rail,[\s\S]*\.site-footer\{display:none!important\}/s);
  assert.match(style, /@media print[\s\S]*\[data-od-id="docs-wrapper"\]\{max-width:none!important;margin:0!important;padding:0!important\}/s);
  assert.match(style, /@media print[\s\S]*\.docs-layout,\.od-static-page--docs \.docs-layout\{display:block!important;padding:0!important\}/s);
  assert.match(style, /@media print[\s\S]*\.docs-main,\.od-static-page--docs \.docs-main\{width:auto!important;max-width:none!important\}/s);
  assert.match(style, /@media print[\s\S]*\.docs-main>\.docs-report-article\{padding:0!important;border:0!important\}/s);
  assert.doesNotMatch(style, /\.docs-report-article \.rv6-page\{[^}]*border-top:1px/s);
  assert.match(style, /\.docs-report-article \.rv6-chapter__marker\{[^}]*border-top:0/s);
  assert.doesNotMatch(style, /box-shadow:|linear-gradient|radial-gradient/);
});

test("V6 tables and charts use the design-system semantic palette", () => {
  const style = html.match(/<style id="commercial-report-v6">[\s\S]*?<\/style>/)?.[0] ?? "";
  for (const color of ["#2c84db", "#6ea100", "#d1a24a", "#bf4d43", "#c96442"]) {
    assert.match(style, new RegExp(color));
  }
  assert.match(style, /\.rv6-bar i\{[^}]*var\(--rv6-focus\)/s);
  assert.match(style, /\.rv6-bar\[data-kind=derived\] i\{[^}]*var\(--rv6-success\)/s);
  assert.match(style, /\.rv6-bar\[data-kind=assumption\] i\{[^}]*var\(--rv6-warning\)/s);
  assert.doesNotMatch(style, /tr\[data-kind(?:=\w+)?\] td:first-child/);
  assert.match(style, /data-negative=true.*var\(--rv6-error\)/s);
  assert.match(style, /a\.ra-cite:hover.*var\(--rv6-clay\)/s);
});

test("V6 report frames are rounded, neutral and lightly ruled", () => {
  const style = html.match(/<style id="commercial-report-v6">[\s\S]*?<\/style>/)?.[0] ?? "";
  assert.match(style, /--rv6-rule:rgba\(20,19,19,\.08\)/);
  assert.match(style, /--rv6-radius:16px/);
  assert.match(style, /\.rv6-table,\.docs-report-article \.rv6-visual\{[^}]*border:1px solid var\(--rv6-rule\)[^}]*border-radius:var\(--rv6-radius\)[^}]*overflow:hidden/s);
  assert.match(style, /\.rv6-table th\{[^}]*background:transparent/s);
  assert.doesNotMatch(style, /tr\[data-kind(?:=\w+)?\] td:first-child/);
  assert.doesNotMatch(style, /border-left-width:3px|border-left-color:var\(--rv6-(?:focus|success|warning|error)\)/);
  assert.doesNotMatch(style, /\.rv6-growth\{[^}]*border-(?:left|bottom):/s);
  assert.doesNotMatch(style, /border-radius:8px/);
  assert.match(style, /\.rv6-risk-map>div\{[^}]*border-radius:var\(--rv6-radius\)[^}]*overflow:hidden/s);
  assert.match(style, /\.rv6-exhibits \.ra-image\{[^}]*border:1px solid var\(--rv6-rule\)[^}]*border-radius:var\(--rv6-radius\)/s);
  for (const selector of ["rv6-cover dl", "rv6-metrics", "rv6-cost-bridge__summary"]) {
    assert.match(style, new RegExp(`\\.${selector}\\{[^}]*border-radius:var\\(--rv6-radius\\)`));
  }
  assert.match(style, /\.rv6-action-grid,\.docs-report-article \.rv6-roadmap\{[^}]*border-radius:var\(--rv6-radius\)/s);
});
