import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "cheerio";

const teamPage = readFileSync("app/team/page.tsx", "utf8");
const teamHtml = readFileSync("public/opendesign-landing/team.html", "utf8");
const pageParser = readFileSync("app/lib/openDesignPage.ts", "utf8");
const staticRuntime = readFileSync("app/components/OpenDesignStaticPageRuntime.tsx", "utf8");
const contactHtml = readFileSync("public/opendesign-landing/contact.html", "utf8");
const $ = load(teamHtml);

test("team is a real Open Design route reached from contact", () => {
  assert.match(teamPage, /OpenDesignStaticPage\(\{ page: "team" \}\)/);
  assert.doesNotMatch(teamPage, /redirect\(/);
  assert.match(pageParser, /team:\s*"team\.html"/);
  assert.match(pageParser, /"team\.html":\s*"\/team"/);
  assert.match(staticRuntime, /new Set\(\["pricing", "contact", "docs", "team"\]\)/);
  assert.match(contactHtml, /href="\/team"[^>]*>更多沟通方式<\/a>/);
});

test("team page uses the design-system career composition without invented identities", () => {
  assert.match(teamHtml, /<title>Kreeper &amp; Co \| 团队<\/title>/);
  assert.match(teamHtml, /data-od-id="topbar"/);
  assert.match(teamHtml, /data-od-id="footer"/);
  assert.equal($("main.career-team-page").length, 1);
  assert.equal($(".page-wrapper > .page-hero[data-od-id='team-hero']").length, 1);
  assert.equal($(".page-hero .breadcrumb").length, 1);
  assert.equal($(".page-hero .kicker").length, 1);
  assert.equal($(".page-hero h1#team-page-title").length, 1);
  assert.equal($(".page-hero .lead").length, 1);
  assert.equal($(".career-team-header").length, 0);
  assert.equal($(".career-team-row").length, 4);
  $(".career-team-row").each((_, row) => {
    assert.equal($(row).children(".career-person-card").length, 4);
  });
  assert.equal($(".career-person-card").length, 16);
  assert.equal($(".career-person-card[tabindex='0']").length, 16);
  assert.equal($(".career-person-modules, .career-person-module").length, 0);
  assert.equal($(".career-person-card--photo").length, 8);
  assert.equal($(".career-person-image").length, 8);
  assert.equal(new Set($(".career-person-image").map((_, image) => $(image).attr("src")).get()).size, 8);
  for (let person = 1; person <= 8; person += 1) {
    const id = String(person).padStart(2, "0");
    const modules = $(`[data-career-person='${id}']`);
    assert.equal(modules.length, 2);
    assert.equal(modules.filter(".career-person-card--photo").length, 1);
  }
  assert.match(teamHtml, /负责判断的人/);
  assert.deepEqual($("[data-career-person='01'] .career-person-name").map((_, node) => $(node).text()).get(), ["策略", "研究"]);
  assert.deepEqual($("[data-career-person='02'] .career-person-name").map((_, node) => $(node).text()).get(), ["品牌", "IP"]);
  assert.deepEqual($("[data-career-person='07'] .career-person-name").map((_, node) => $(node).text()).get(), ["内容", "运营"]);
  assert.match(teamHtml, /\/images\/generated\/content-studio\.jpg/);
  assert.match(teamHtml, /\/images\/generated\/office-cocreation\.jpg/);
  assert.doesNotMatch(teamHtml, /team-corp-hero|team-flow-row|team-impact|team-cta/);
  assert.doesNotMatch(teamHtml, /John Doe|Jane Doe|Lorem ipsum|虚构|占位/);
});

test("career grid preserves the reference hover, focus, and portrait contracts", () => {
  assert.match(teamHtml, /\.career-team-row\s*\{[^}]*grid-template-columns:\s*repeat\(4, minmax\(0, 1fr\)\)/s);
  assert.doesNotMatch(teamHtml, /grid-column:\s*span 2|\.career-person-modules/);
  assert.match(teamHtml, /\.career-person-media\s*\{[^}]*aspect-ratio:\s*1\.25/s);
  assert.match(teamHtml, /\.career-team-grid:has\(\.career-person-card:focus-visible\)[^}]*opacity:\s*\.4/s);
  assert.match(teamHtml, /@media \(hover:\s*hover\)[\s\S]*\.career-team-grid:has\(\.career-person-card:hover\)[^}]*opacity:\s*\.4/s);
  assert.match(teamHtml, /\.career-person-card--photo:hover \.career-person-image\s*\{\s*opacity:\s*1/s);
  assert.match(teamHtml, /@media \(max-width:\s*560px\)[\s\S]*\.career-team-section\s*\{[^}]*padding-top:\s*48px/s);
  assert.match(teamHtml, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]*transition:\s*none/s);
});

test("career page continues with the Cloudflare-inspired middle-section sequence", () => {
  const sectionIds = $("main > section[data-career-reference]")
    .map((_, section) => $(section).attr("data-od-id"))
    .get();

  assert.deepEqual(sectionIds, [
    "career-principles",
    "career-openings",
    "career-capabilities",
    "career-process",
    "career-work-modes",
    "career-life",
    "career-support",
  ]);
  assert.equal($("[data-od-id='career-principles'] .career-principle").length, 3);
  assert.equal($("[data-od-id='career-openings'] .career-opening-row").length, 4);
  assert.equal($("[data-od-id='career-capabilities'] .career-capability").length, 6);
  assert.equal($("[data-od-id='career-process'] .career-process-step").length, 5);
  assert.equal($("[data-od-id='career-work-modes'] .career-work-mode").length, 3);
  assert.equal($("[data-od-id='career-support'] .career-support-item").length, 6);
  assert.equal($("[data-od-id='career-life'] img[src='/opendesign-landing/assets/about.png']").length, 1);
  assert.equal($("[data-od-id='career-openings'] a[href='./contact.html']").length, 4);
  assert.doesNotMatch(teamHtml, /career-globe|career-orange-cta|Build without boundaries|Cloudflare Capabilities/);
});

test("career reference sections share one paper background and use distinct editorial compositions", () => {
  assert.match(teamHtml, /\.career-reference-section\s*\{[^}]*border-top:\s*1px solid var\(--border-soft\)/s);
  assert.match(teamHtml, /\.career-reference-section\s*\{[^}]*background:\s*var\(--page\)/s);
  assert.equal($(".career-reference-section--soft, .career-reference-section--life").length, 0);
  assert.doesNotMatch(teamHtml, /\.career-reference-section--(?:soft|life)\s*\{[^}]*background:/s);
  assert.match(teamHtml, /\.career-principles-grid\s*\{[^}]*grid-template-columns:\s*repeat\(12, minmax\(0, 1fr\)\)/s);
  assert.match(teamHtml, /\.career-capability-grid\s*\{[^}]*grid-template-columns:\s*repeat\(12, minmax\(0, 1fr\)\)/s);
  assert.match(teamHtml, /\.career-capability:nth-child\(3n \+ 1\)\s*\{[^}]*grid-column:\s*span 7/s);
  assert.match(teamHtml, /\.career-work-mode-grid\s*\{[^}]*border-top:\s*1px solid var\(--border\)/s);
  assert.match(teamHtml, /\.career-work-mode\s*\{[^}]*grid-template-columns:\s*64px minmax\(180px, \.55fr\) minmax\(0, 1fr\)/s);
  assert.match(teamHtml, /\.career-support-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s);
  assert.match(teamHtml, /\.career-support-item\s*\{[^}]*grid-template-columns:\s*48px minmax\(0, 1fr\)/s);
  assert.match(teamHtml, /\.career-life-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0, \.86fr\) minmax\(0, 1\.14fr\)/s);
  assert.match(teamHtml, /\.career-life-media\s*\{[^}]*display:\s*grid;[^}]*grid-template-rows:\s*minmax\(0, 1fr\) auto/s);
  assert.match(teamHtml, /@media \(max-width:\s*760px\)[\s\S]*\.career-principles-grid,[\s\S]*\.career-capability-grid,[\s\S]*\.career-support-grid\s*\{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(teamHtml, /@media \(max-width:\s*760px\)[\s\S]*\.career-capability:nth-child\(3n \+ 1\),[\s\S]*\.career-capability:nth-child\(5\)\s*\{[^}]*grid-column:\s*auto/s);
  assert.match(teamHtml, /@media \(max-width:\s*760px\)[\s\S]*\.career-life-layout\s*\{[^}]*grid-template-columns:\s*1fr/s);
  assert.doesNotMatch(teamHtml, /#f48120|#faad3d|linear-gradient|radial-gradient/);
});
