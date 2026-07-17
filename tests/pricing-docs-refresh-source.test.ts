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

test("docs presents one handbook and three imported reports", () => {
  assert.match(docsHtml, /<p class="platform-admin-sidebar__group-title">共创手册<\/p>/);
  assert.match(docsHtml, /href="\/docs" data-docs-article-route="handbook"[^>]*>共创手册<\/a>/);
  assert.match(docsHtml, /<p class="platform-admin-sidebar__group-title">研究报告<\/p>/);
  assert.match(docsHtml, /href="\/docs\/personal-ip" data-docs-article-route="personal-ip"/);
  assert.match(docsHtml, /href="\/docs\/medical-content" data-docs-article-route="medical-content"/);
  assert.match(docsHtml, /href="\/docs\/silver-economy" data-docs-article-route="silver-economy"/);
  assert.match(docsHtml, />个人 IP 行业研究 \(2026\)<\/a>/);
  assert.match(docsHtml, />医疗与医美内容研究 \(2026\)<\/a>/);
  assert.match(docsHtml, />银发经济品牌研究 \(2026\)<\/a>/);
  assert.match(docsArticles, /label:\s*"个人 IP 行业研究 \(2026\)"/);
  assert.match(docsArticles, /label:\s*"医疗与医美内容研究 \(2026\)"/);
  assert.match(docsArticles, /label:\s*"银发经济品牌研究 \(2026\)"/);
  assert.doesNotMatch(docsHtml, /data-docs-article-route="(?:overview|workflow|assets|operations)"/);

  for (const article of ["handbook", "personal-ip", "medical-content", "silver-economy"]) {
    assert.match(docsHtml, new RegExp(`data-docs-article="${article}"`));
    assert.match(docsHtml, new RegExp(`data-docs-section-rail="${article}"`));
    assert.match(docsArticles, new RegExp(`(?:"${article}"|${article}):`));
  }

  assert.match(docsPage, /docsArticle:\s*"handbook"/);
  assert.doesNotMatch(docsHtml, /class="ra-cover"/);
  assert.match(docsHtml, /2026 中国个人 IP 行业研究/);
  assert.match(docsHtml, /2026 中国医疗与医美内容账号行业研究/);
  assert.match(docsHtml, /2026 中国银发经济品牌 IP 行业研究/);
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
    ["personal-ip", "personal-ip-section-01", "市场阶段：流量红利收窄，经营能力分化"],
    ["medical-content", "medical-content-section-01", "行业判断：从身份流量转向可验证信任"],
    ["silver-economy", "silver-economy-section-01", "行业判断：人口增长之外，需求正在分化"],
  ] as const;

  for (const [article, firstId, firstTitle] of reportContracts) {
    assert.match(
      docsHtml,
      new RegExp(`<section[^>]*id="${firstId}"[^>]*data-docs-article="${article}"`),
    );
    assert.match(docsHtml, new RegExp(`<a[^>]*href="#${firstId}"[^>]*>${firstTitle}<\\/a>`));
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

test("medical and silver reports include numbered screenshots from authoritative external sources", () => {
  const $ = load(docsHtml);
  const contracts = [
    ["medical-content-report", "medical-content", 2],
    ["silver-economy-report", "silver-economy", 3],
  ] as const;

  for (const [reportId, directory, expected] of contracts) {
    const figures = $(`#${reportId} figure.ra-image[data-external-evidence]`);
    assert.equal(figures.length, expected);
    figures.each((index, figure) => {
      const image = $(figure).find("img.ra-image__img");
      const src = image.attr("src") ?? "";
      assert.match(src, new RegExp(`^/opendesign-landing/assets/reports/${directory}/figure-\\d{2}\\.png$`));
      assert.match($(figure).find(".ra-image__text").text(), new RegExp(`^来源图 ${String(index + 1).padStart(2, "0")} · `));
      assert.match($(figure).find(".ra-image__credit a").attr("href") ?? "", /^https:\/\//);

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
});

test("report figure captions are numbered and bibliography headings are concise", () => {
  assert.equal((docsHtml.match(/class="ra-raw__caption">图 \d{2} · /g) || []).length, 32);
  assert.match(docsHtml, /class="ra-raw__caption">图 02 · 统计层级：从人到账号，再到机构<\/div>/);
  assert.equal((docsHtml.match(/<h3>参考文献<\/h3>/g) || []).length, 3);
  assert.doesNotMatch(docsHtml, /参考文献（GB\/T 7714-2015 近似格式）/);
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
