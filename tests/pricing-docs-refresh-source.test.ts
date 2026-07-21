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
const reportSlugs = ["personal-ip", "medical-content", "silver-economy", "xiaohongshu-micro-creators"] as const;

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
  assert.match(pricingHtml, /table\.compare tbody td\s*\{[^}]*text-decoration:\s*underline;[^}]*text-decoration-color:\s*transparent;[^}]*text-underline-offset:\s*\.2em/s);
  assert.match(pricingHtml, /table\.compare tbody tr:hover td,[\s\S]*table\.compare tbody tr:focus-within td\s*\{[^}]*text-decoration-color:\s*currentColor/s);
  assert.doesNotMatch(pricingHtml, /table\.compare thead th:hover|table\.compare tbody tr:hover\s*\{[^}]*background:/s);
});

test("docs presents one handbook and four imported reports", () => {
  assert.match(docsHtml, /<p class="platform-admin-sidebar__group-title">共创手册<\/p>/);
  assert.match(docsHtml, /href="\/docs" data-docs-article-route="handbook"[^>]*>共创手册<\/a>/);
  assert.match(docsHtml, /<p class="platform-admin-sidebar__group-title">研究报告<\/p>/);
  for (const article of reportSlugs) {
    assert.match(docsHtml, new RegExp(`href="/docs/${article}" data-docs-article-route="${article}"`));
    assert.match(docsHtml, new RegExp(`data-docs-article="${article}"`));
    assert.match(docsHtml, new RegExp(`data-docs-section-rail="${article}"`));
    assert.match(docsArticles, new RegExp(`(?:"${article}"|${article}):`));
  }
  assert.match(docsArticles, /label:\s*"小红书小体量博主经营研究 \(2026\)"/);
  assert.match(docsPage, /docsArticle:\s*"handbook"/);
  assert.match(docsArticlePage, /legacyDocsRedirects/);
  assert.doesNotMatch(docsHtml, /class="docs-report-article"[^>]*data-reveal/);
});

test("the consolidated handbook owns every existing handbook section", () => {
  for (const id of ["overview", "principles", "diagnosis", "cocreate", "delivery", "launch", "faq"]) {
    assert.match(docsHtml, new RegExp(`<section id="${id}" data-docs-article="handbook"`));
  }
});

test("V6 reports expose eleven chapters and four appendices to the right rail", () => {
  const $ = load(docsHtml);
  for (const article of reportSlugs) {
    const report = $(`#${article}-report`);
    const chapters = report.children(`.rv6-chapter[data-docs-article='${article}']`);
    const appendices = report.children(`.rv6-appendix[data-docs-article='${article}']`);
    const railLinks = $(`[data-docs-section-rail='${article}'] > li > a`);

    assert.equal(report.attr("data-commercial-report-version"), "2026-07-20-commercial-v6");
    assert.equal(chapters.length, 11);
    assert.equal(appendices.length, 4);
    assert.equal(railLinks.length, 15);
    assert.equal(report.find("[data-page-in-chapter]").length, 0);
    assert.equal(report.find(".rv6-chapter-argument > p").length, 22);
    assert.equal(report.find("figure.rv6-table").length, 25);
    assert.equal(report.find("figure.rv6-visual").length, 7);
    assert.equal(report.find(".ra-reference[id]").length, 24);

    railLinks.each((_, link) => {
      const target = $(link).attr("href")?.slice(1) ?? "";
      assert.equal($(`#${target}`).length, 1, `${article}: missing rail target ${target}`);
    });
  }
});

test("V6 report visuals use restrained ruled editorial styling", () => {
  const style = docsHtml.match(/<style id="commercial-report-v6">[\s\S]*?<\/style>/)?.[0] ?? "";
  assert.ok(style);
  assert.doesNotMatch(style, /box-shadow:|linear-gradient|radial-gradient/);
  assert.match(style, /--rv6-rule:rgba\(20,19,19,\.08\)/);
  assert.match(style, /\.rv6-exhibits\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(style, /@media\(max-width:720px\)[\s\S]*\.rv6-exhibits,[\s\S]*\.rv6-cost-bridge__summary\{grid-template-columns:minmax\(0,1fr\)/);
  assert.doesNotMatch(style, /border(?:-top|-right|-bottom|-left)?:\s*[2-9]px/);
  assert.match(style, /\.rv6-table th\{font-weight:500;background:transparent\}/);
  assert.doesNotMatch(style, /tr\[data-kind(?:=\w+)?\] td:first-child/);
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
      const src = $(figure).find("img.ra-image__img").attr("src") ?? "";
      assert.match(src, new RegExp(`^/opendesign-landing/assets/reports/${directory}/figure-\\d{2}\\.(?:png|jpg)$`));
      assert.match($(figure).find(".ra-image__text").text(), new RegExp(`^来源图 ${String(index + 1).padStart(2, "0")} · `));
      assert.match($(figure).find(".ra-image__credit a[target='_blank']").attr("href") ?? "", /^https?:\/\//);
      assert.match($(figure).find(".ra-image__credit").text(), /来源：.+访问日期 2026-07-17。原文\[\d+\]/);
      assert.ok(existsSync(`public${src}`));
      assert.ok(statSync(`public${src}`).size > 20_000);
    });
  }
});

test("report tables and citations remain numbered and semantically linked", () => {
  const $ = load(docsHtml);
  assert.equal($("figure.rv6-table > figcaption").length, 100);
  for (const article of reportSlugs) {
    const report = $(`#${article}-report`);
    const captions = report.find("figure.rv6-table > figcaption").map((_, caption) => $(caption).text().trim()).get();
    assert.deepEqual(
      report.find("figure.rv6-table > figcaption > .numeric").map((_, label) => $(label).text().replace("表 ", "").trim()).get(),
      captions.map((_, index) => String(index + 1).padStart(2, "0")),
    );
    report.find(".rv6-source-line").each((_, source) => assert.ok($(source).find("a.ra-cite[href^='#']").length >= 1));
  }
  assert.doesNotMatch(docsHtml, /参考文献（GB\/T 7714-2015 近似格式）/);
});

test("silver economy keeps all family decision roles and report boilerplate stays removed", () => {
  const $ = load(docsHtml);
  const silver = $("#silver-economy-report").text();
  for (const role of ["使用者", "付款者", "照护者", "专业推荐者"]) assert.match(silver, new RegExp(role));
  const reports = reportSlugs.map((slug) => $(`#${slug}-report`).html() ?? "").join("\n");
  assert.doesNotMatch(reports, /图表保留原始统计时间、来源编号与适用边界|本文根据公开资料与对应编号注释整理|本报告据此整理与分析/);
  assert.doesNotMatch(reports, /data-report-quality|data-print-pages|rv4-/);
});
