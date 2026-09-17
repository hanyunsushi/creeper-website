import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const docsHtml = readFileSync("public/opendesign-landing/docs.html", "utf8");
const docsRuntime = readFileSync("public/opendesign-landing/js/site.js", "utf8");
const siteCss = readFileSync("public/opendesign-landing/css/site.css", "utf8");
const routeClasses = readFileSync("app/components/RouteClassManager.tsx", "utf8");
const staticRuntime = readFileSync("app/components/OpenDesignStaticPageRuntime.tsx", "utf8");
const globals = readFileSync("app/globals.css", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const docsRoute = readFileSync("app/docs/[article]/page.tsx", "utf8");
const staticPage = readFileSync("app/components/OpenDesignStaticPage.tsx", "utf8");
const pageParser = readFileSync("app/lib/openDesignPage.ts", "utf8");
const canonicalDocsHtml = readFileSync("app/static/docs/index.html", "utf8");
const canonicalSiteRuntime = readFileSync("app/static/opendesign-landing/js/site.js", "utf8");
const canonicalAuthChunkName = readdirSync("app/static/_next/static/chunks").find((file) => /^3250-[a-f0-9]+\.js$/.test(file));
const canonicalAuthChunk = canonicalAuthChunkName
  ? readFileSync(`app/static/_next/static/chunks/${canonicalAuthChunkName}`, "utf8")
  : "";
const initDocsRuntime = docsRuntime.slice(
  docsRuntime.indexOf("function initDocs()"),
  docsRuntime.indexOf("/* ---------- Native select enhancement ---------- */"),
);

test("docs uses the third sidebar demo for article routes and the fourth demo for in-page anchors", () => {
  assert.doesNotMatch(docsHtml, /data-od-id="docs-hero"|data-od-id="docs-title"/);
  assert.match(docsHtml, /class="docs-article-rail platform-admin-sidebar"/);
  assert.match(docsHtml, /class="docs-article-nav-toggle[^"]*"[^>]*data-docs-article-rail-toggle[^>]*aria-expanded="false"/);
  assert.doesNotMatch(docsHtml, /platform-admin-mobilebar|data-docs-article-rail-current/);
  assert.match(docsHtml, /<input type="search" class="platform-admin-sidebar__search-input"[^>]*data-docs-article-search/);
  assert.match(docsHtml, /data-testid="docs-article-search"/);
  assert.match(docsHtml, /class="platform-admin-sidebar__scroll"/);
  assert.match(docsHtml, /class="platform-admin-sidebar__group"/);
  assert.match(docsHtml, /class="platform-admin-sidebar__group-title">共创手册<\/p>/);
  assert.match(docsHtml, /data-docs-control-panel/);
  assert.match(docsHtml, /data-testid="docs-control-panel-kreeperai"/);
  assert.match(docsHtml, /data-docs-control-panel-frame[^>]*src="https:\/\/ai\.kreeper\.cc\/admin\/dashboard"/);
  assert.match(docsHtml, /class="platform-admin-sidebar__link" href="\/docs" data-docs-article-route="handbook"/);
  assert.match(docsHtml, /class="platform-admin-sidebar__link" href="\/docs\/personal-ip" data-docs-article-route="personal-ip"/);
  assert.match(docsHtml, /class="platform-admin-sidebar__link" href="\/docs\/medical-content" data-docs-article-route="medical-content"/);
  assert.match(docsHtml, /class="platform-admin-sidebar__link" href="\/docs\/silver-economy" data-docs-article-route="silver-economy"/);
  assert.match(docsHtml, /<nav class="docs-section-rail platform-admin-toc" aria-label="当前文章章节"/);
  assert.match(docsHtml, /class="platform-admin-toc__top" href="#docs-article-top"/);
  assert.match(docsHtml, /class="docs-section-rail__scroll platform-admin-toc__scroll"/);
  assert.match(docsHtml, /<ul data-docs-section-rail="handbook"/);
  assert.match(docsHtml, /class="platform-admin-toc__link active" href="#overview"/);
  assert.match(docsHtml, /\.docs-layout\s*\{[^}]*grid-template-columns:\s*264px minmax\(0, 1fr\) 288px/s);
  assert.match(docsHtml, /\.platform-admin-sidebar\s*\{[^}]*--platform-admin-surface:\s*#f9f9f7;[^}]*width:\s*264px;[^}]*min-width:\s*264px/s);
  assert.match(docsHtml, /\.platform-admin-sidebar__search\s*\{[^}]*background:\s*var\(--platform-admin-search-surface\)/s);
  assert.match(docsHtml, /\.platform-admin-sidebar__link\[hidden\],[\s\S]*\.platform-admin-sidebar__group\[hidden\],[\s\S]*\.platform-admin-sidebar__empty\[hidden\]\s*\{[^}]*display:\s*none/s);
  assert.match(docsHtml, /\.platform-admin-sidebar__scroll\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(docsHtml, /\.platform-admin-toc\s*\{[^}]*position:\s*sticky;[^}]*top:\s*88px;[^}]*width:\s*288px/s);
  assert.match(docsHtml, /\.platform-admin-toc__scroll\s*\{[^}]*max-height:\s*calc\(100vh - 172px\);[^}]*overflow-y:\s*auto/s);
  assert.match(docsHtml, /\.platform-admin-toc li\[data-level="3"\]\s*\{[^}]*margin-left:\s*12px/s);
  assert.match(docsHtml, /\.docs-main p\s*\{[^}]*max-width:\s*none/s);
  assert.match(docsHtml, /\.docs-main ul\s*\{[^}]*max-width:\s*none/s);
  assert.match(docsHtml, /\.docs-lede\s*\{[^}]*max-width:\s*none/s);
  assert.match(docsHtml, /\.docs-table th\s*\{[^}]*background:\s*var\(--page\);[^}]*color:\s*var\(--muted\)/s);
  assert.match(docsRuntime, /data-docs-article-route/);
  assert.match(docsRuntime, /data-docs-article-rail-toggle/);
  assert.match(docsRuntime, /articleRail\.classList\.toggle\("is-mobile-open"/);
  assert.match(docsRuntime, /event\.key === "Escape"/);
  assert.match(docsRuntime, /!articleNavShell\.contains\(event\.target\)/);
  assert.match(docsRuntime, /data-docs-section-rail/);
  assert.match(docsRuntime, /\[data-docs-section-rail-root\]/);
  assert.match(docsRuntime, /sectionNav\.setAttribute\("aria-hidden", "true"\)/);
  assert.match(docsRuntime, /sectionNav\.querySelectorAll\("a\[href\^='#'\]"\)/);
  assert.match(docsRuntime, /od-auth-session-change/);
  assert.match(docsRuntime, /ensureControlPanelFrame/);
  assert.match(docsRuntime, /controlPanelLink\.addEventListener\("click"/);
  assert.match(docsRuntime, /articleSections\.forEach\(function \(section\) \{ section\.hidden = nextActive; \}\)/);
  assert.match(docsRuntime, /if \(group === controlPanelGroup\) return;/);
  assert.match(siteCss, /\.od-static-page--docs\s*\{[^}]*overflow:\s*visible !important/s);
  assert.doesNotMatch(docsRuntime, /rail\.classList\.toggle\("is-collapsed", collapsed\)/);
  assert.doesNotMatch(docsHtml, /transparency-sidebar__rail|transparency-sidebar__headers|data-sidebar-state/);
  assert.doesNotMatch(docsHtml, /platform-admin-sidebar__footer/);
  assert.doesNotMatch(docsHtml, /\.platform-admin-sidebar\s*\{[^}]*border-right:/s);
  assert.match(docsRoute, /generateStaticParams/);
  assert.match(staticPage, /data-docs-article-page/);
  assert.match(pageParser, /href="\/docs#faq"/);
  assert.match(routeClasses, /pathname === "\/docs" \|\| pathname\.startsWith\("\/docs\/"\)/);
  assert.match(staticRuntime, /new Set\(\["pricing", "contact", "docs", "team"\]\)/);
  assert.match(globals, /html:has\(\.od-static-page--docs\)/);
  assert.match(globals, /body:has\(\.od-static-page--docs\) #main-content-wrapper/);
  assert.match(
    pageParser,
    /page === "docs"[\s\S]*addTopbarPageTitle\(topbarMarkup, "文档及后台", "docs-topbar-title"\)/,
  );
  assert.match(pageParser, /topbar-page-title \$\{modifierClass\}/);
  assert.match(siteCss, /\.topbar-page-title\s*\{[^}]*position:\s*absolute;[^}]*left:\s*clamp\(20px, 2\.5vw, 40px\);[^}]*font-size:\s*28px/s);
  assert.match(siteCss, /\.od-static-page--docs \.topbar\s*\{[^}]*border-bottom:\s*1px solid var\(--border-faint\) !important/s);
  assert.match(docsHtml, /@media \(max-width: 960px\)[\s\S]*\.docs-layout\s*\{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(docsHtml, /@media \(max-width: 960px\)[\s\S]*\.platform-admin-sidebar\s*\{[^}]*display:\s*none/s);
  assert.match(docsHtml, /\.platform-admin-sidebar\.is-mobile-open\s*\{[^}]*display:\s*flex/s);
  assert.match(canonicalDocsHtml, /data-docs-control-panel/);
  assert.match(canonicalDocsHtml, /文档及后台/);
  assert.doesNotMatch(canonicalDocsHtml, /auth-sub2-dashboard|Kreeper &amp; AI 后台/);
  assert.match(canonicalSiteRuntime, /od-auth-session-change/);
  assert.ok(canonicalAuthChunkName, "canonical docs auth chunk is present");
  assert.match(canonicalAuthChunk, /od-auth-session-change/);
  assert.doesNotMatch(canonicalAuthChunk, /auth-sub2-dashboard|Kreeper & AI 后台/);

  const canonicalTopbar = pageParser.slice(
    pageParser.indexOf("export const CANONICAL_TOPBAR"),
    pageParser.indexOf("export type CanonicalTopbarUser"),
  );
  assert.doesNotMatch(canonicalTopbar, /docs-topbar-title/);
});

test("docs portrait navigation uses a floating hamburger and hides the section rail", () => {
  assert.match(
    docsHtml,
    /@media \(max-width: 960px\)[\s\S]*\.docs-article-nav-shell\s*\{[^}]*position:\s*fixed;[^}]*top:\s*84px;[^}]*right:\s*clamp\(20px,\s*4vw,\s*44px\);[^}]*width:\s*40px;[^}]*height:\s*40px/s,
  );
  assert.match(
    docsHtml,
    /@media \(max-width: 960px\)[\s\S]*\.docs-article-nav-toggle\s*\{[^}]*display:\s*inline-flex;[^}]*width:\s*40px;[^}]*height:\s*40px;[^}]*background:\s*transparent/s,
  );
  assert.match(
    docsHtml,
    /\.docs-article-nav-toggle:hover,[\s\S]*\.docs-article-nav-toggle:focus-visible\s*\{[^}]*width:\s*40px;[^}]*background:\s*var\(--section\)/s,
  );
  assert.match(
    docsHtml,
    /@media \(max-width: 960px\)[\s\S]*\.platform-admin-sidebar\s*\{[^}]*position:\s*absolute;[^}]*top:\s*40px;[^}]*right:\s*0;[^}]*padding-top:\s*4px;[^}]*background:\s*transparent/s,
  );
  assert.match(docsHtml, /@media \(max-width: 960px\)[\s\S]*\.platform-admin-sidebar::before\s*\{[^}]*top:\s*4px;[^}]*background:\s*var\(--platform-admin-surface\)/s);
  assert.match(docsHtml, /@media \(max-width: 960px\)[\s\S]*\.platform-admin-toc\s*\{[^}]*display:\s*none/s);
  assert.match(initDocsRuntime, /var compactViewport = window\.matchMedia\("\(max-width: 960px\)"\)/);
  assert.match(initDocsRuntime, /articleNavShell\.addEventListener\("mouseenter", openArticleRailForHover\)/);
  assert.match(initDocsRuntime, /articleNavShell\.addEventListener\("mouseleave", closeArticleRailForHover\)/);
  assert.match(initDocsRuntime, /var articleSearchComposing = false/);
  assert.match(initDocsRuntime, /function closeArticleRailForHover\(\)[\s\S]*searchInput === document\.activeElement \|\| articleSearchComposing[\s\S]*setArticleRailOpen\(false\)/s);
  assert.match(initDocsRuntime, /articleNavShell\.addEventListener\("focusout", function \(\) \{[\s\S]*!articleNavShell\.contains\(document\.activeElement\)[\s\S]*closeArticleRailForHover\(\)/);
  assert.match(initDocsRuntime, /articleNavShell\.addEventListener\("focusin", openArticleRailForHover\)/);
  assert.doesNotMatch(initDocsRuntime, /articleRailCloseTimer|scheduleArticleRailClose|setTimeout/);
  assert.match(initDocsRuntime, /searchInput\.addEventListener\("compositionstart"[\s\S]*articleSearchComposing = true/);
  assert.match(initDocsRuntime, /searchInput\.addEventListener\("compositionend"[\s\S]*articleSearchComposing = false/);
  assert.match(initDocsRuntime, /document\.addEventListener\("pointerdown"[\s\S]*!articleNavShell\.contains\(event\.target\)/);
  assert.doesNotMatch(initDocsRuntime, /document\.addEventListener\("click"[\s\S]*!articleNavShell\.contains\(event\.target\)/);
});

test("docs keeps article routing on the left and in-page routing on the right", () => {
  const leftRail = docsHtml.match(/<aside class="docs-article-rail platform-admin-sidebar"[\s\S]*?<\/aside>/)?.[0] ?? "";
  const rightRail = docsHtml.match(/<nav class="docs-section-rail platform-admin-toc"[\s\S]*?<\/nav>/)?.[0] ?? "";
  const articleHrefs = [...leftRail.matchAll(/href="([^"]+)"[^>]*data-docs-article-route/g)].map((match) => match[1]);
  const sectionHrefs = [...rightRail.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);

  assert.deepEqual(articleHrefs, [
    "/docs",
    "/docs/personal-ip",
    "/docs/medical-content",
    "/docs/silver-economy",
    "/docs/xiaohongshu-micro-creators",
  ]);
  assert.ok(sectionHrefs.length > 4);
  assert.ok(sectionHrefs.every((href) => href.startsWith("#")));
  assert.doesNotMatch(rightRail, /href="\/docs/);
});

test("docs switches only the article region while preserving the topbar and left rail", () => {
  const setDocsArticleRuntime = initDocsRuntime.slice(
    initDocsRuntime.indexOf("function setDocsArticle(nextArticle, options)"),
    initDocsRuntime.indexOf("function normalizeSearchValue(value)"),
  );
  assert.match(initDocsRuntime, /function setDocsArticle\(nextArticle, options\)/);
  assert.match(initDocsRuntime, /root\.setAttribute\("data-docs-article-page", nextArticle\)/);
  assert.match(initDocsRuntime, /window\.history\.pushState\(\{ docsArticle: nextArticle \}, "", nextPath\)/);
  assert.match(initDocsRuntime, /link\.addEventListener\("click", function \(event\)/);
  assert.match(initDocsRuntime, /event\.preventDefault\(\)/);
  assert.match(initDocsRuntime, /window\.addEventListener\("popstate"/);
  assert.match(initDocsRuntime, /getDocsArticleFromPath\(window\.location\.pathname\)/);
  assert.match(initDocsRuntime, /articleMain\.setAttribute\("aria-busy", "true"\)/);
  assert.ok(setDocsArticleRuntime.indexOf("scrollArticleToTop();") < setDocsArticleRuntime.indexOf("window.requestAnimationFrame"));
  assert.doesNotMatch(initDocsRuntime, /window\.location\.href\s*=|window\.location\.(?:assign|replace)\s*\(/);
});

test("docs citation links jump to their reference without inheriting smooth page scrolling", () => {
  assert.match(initDocsRuntime, /var citationLinks = articleMain \? Array\.prototype\.slice\.call\(articleMain\.querySelectorAll\("a\.ra-cite\[href\^='#'\]"\)\) : \[\]/);
  assert.match(initDocsRuntime, /function scrollWindowImmediately\(top\)/);
  assert.match(initDocsRuntime, /documentElement\.style\.scrollBehavior = "auto"/);
  assert.match(initDocsRuntime, /function scrollReferenceIntoView\(link\)/);
  assert.match(initDocsRuntime, /citationLinks\.forEach\(function \(link\)/);
  assert.match(initDocsRuntime, /if \(scrollReferenceIntoView\(link\)\) event\.preventDefault\(\)/);
});

test("docs citations are underlined only on hover or keyboard focus", () => {
  assert.match(docsHtml, /\.docs-report-article a\.ra-cite\s*\{[^}]*text-decoration:\s*none/s);
  assert.match(
    docsHtml,
    /\.docs-report-article a\.ra-cite:hover,[\s\S]*\.docs-report-article a\.ra-cite:focus-visible\s*\{[^}]*text-decoration:\s*underline/s,
  );
});

test("docs article search filters route links and opens the first match", () => {
  assert.match(initDocsRuntime, /\[data-docs-article-search\]/);
  assert.match(initDocsRuntime, /var articleSearchIndex = \{\}/);
  assert.match(initDocsRuntime, /root\.querySelectorAll\("\[data-docs-article='" \+ articleId \+ "'\]"\)/);
  assert.match(initDocsRuntime, /articleSearchIndex\[articleId\] = normalizeSearchValue/);
  assert.match(initDocsRuntime, /articleSearchIndex\[articleId\]\.includes\(query\)/);
  assert.match(initDocsRuntime, /searchInput\.addEventListener\("input"/);
  assert.match(initDocsRuntime, /link\.hidden = !matches/);
  assert.match(initDocsRuntime, /group\.hidden = !hasVisibleLinks/);
  assert.match(initDocsRuntime, /event\.key === "Enter"/);
  assert.match(initDocsRuntime, /firstVisibleLink\.click\(\)/);
  assert.match(initDocsRuntime, /event\.key\.toLowerCase\(\) === "k"/);
  assert.match(initDocsRuntime, /searchInput\.focus\(\)/);
});

test("docs rails use symmetric search insets and begin at the sticky threshold", () => {
  assert.match(
    docsHtml,
    /\.od-static-page--docs \[data-od-id="docs-wrapper"\]\s*\{[^}]*padding-left:\s*0;[^}]*padding-right:\s*var\(--docs-edge-inset\)/s,
  );
  assert.match(docsHtml, /--docs-edge-inset:\s*clamp\(12px,\s*1\.5vw,\s*24px\)/);
  assert.match(docsHtml, /\.docs-layout\s*\{[^}]*padding-top:\s*20px/s);
  assert.match(docsHtml, /\.platform-admin-sidebar__search\s*\{[^}]*margin:\s*10px 12px 8px/s);
});

test("docs search focus follows the canonical contact form treatment", () => {
  assert.match(
    docsHtml,
    /\.platform-admin-sidebar__search:focus-within\s*\{[^}]*border-color:\s*var\(--focus\);[^}]*box-shadow:\s*0 0 0 3px color-mix\(in oklch, var\(--focus\) 18%, transparent\);[^}]*outline:\s*none/s,
  );
  assert.doesNotMatch(docsHtml, /\.platform-admin-sidebar__search:has\(\.platform-admin-sidebar__search-input:focus-visible\)/);
});

test("docs right rail routes section links to headings and reserves the top control for page top", () => {
  assert.match(initDocsRuntime, /function scrollSectionHeadingIntoView\(link\)/);
  assert.match(initDocsRuntime, /target\.querySelector\("h1, h2, h3, h4, h5"\) \|\| target/);
  assert.match(initDocsRuntime, /function scrollWindowSmoothly\(top\)/);
  assert.match(initDocsRuntime, /window\.matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches/);
  assert.match(initDocsRuntime, /behavior:\s*reducedMotion \? "auto" : "smooth"/);
  assert.match(initDocsRuntime, /function scrollSectionHeadingIntoView\(link\)[\s\S]*scrollWindowSmoothly\(top\)/s);
  assert.match(initDocsRuntime, /sectionLinks\.forEach\(function \(link\)/);
  assert.match(initDocsRuntime, /window\.history\.pushState\(null, "", "#" \+ target\.id\)/);
  assert.match(initDocsRuntime, /sectionRailTop\.addEventListener\("click"/);
  assert.match(initDocsRuntime, /scrollWindowImmediately\(0\)/);
});

test("docs keeps left article routing immediate while the right section rail is smooth", () => {
  const articleScrollRuntime = initDocsRuntime.slice(
    initDocsRuntime.indexOf("function scrollArticleToTop()"),
    initDocsRuntime.indexOf("function scrollReferenceIntoView(link)"),
  );
  const referenceScrollRuntime = initDocsRuntime.slice(
    initDocsRuntime.indexOf("function scrollReferenceIntoView(link)"),
    initDocsRuntime.indexOf("function scrollSectionHeadingIntoView(link)"),
  );
  const sectionScrollRuntime = initDocsRuntime.slice(
    initDocsRuntime.indexOf("function scrollSectionHeadingIntoView(link)"),
    initDocsRuntime.indexOf("function setDocsArticle(nextArticle, options)"),
  );

  assert.match(articleScrollRuntime, /scrollWindowImmediately\(top\)/);
  assert.doesNotMatch(articleScrollRuntime, /scrollWindowSmoothly/);
  assert.match(referenceScrollRuntime, /scrollWindowImmediately\(top\)/);
  assert.doesNotMatch(referenceScrollRuntime, /scrollWindowSmoothly/);
  assert.match(sectionScrollRuntime, /scrollWindowSmoothly\(top\)/);
  assert.doesNotMatch(sectionScrollRuntime, /scrollWindowImmediately/);
});

test("legacy React header system is physically absent while the canonical Open Design topbar remains", () => {
  for (const file of [
    "app/components/HeaderWrapper.tsx",
    "app/components/Header.tsx",
    "app/components/AnimatedButton.tsx",
    "app/components/ScrollTopButton.tsx",
    "app/components/FullScreenMenu.tsx",
    "app/components/FullScreenMenu.css",
    "app/context/HeaderVisibilityContext.tsx",
    "public/site-logo.svg",
    "public/images/brand/creeper-co-terracotta-logo.png",
    "public/images/brand/logo-only-75-upper-right-transparent.png",
  ]) {
    assert.equal(existsSync(file), false, `${file} should not exist`);
  }

  assert.doesNotMatch(layout, /HeaderWrapper|HeaderVisibilityProvider/);
  assert.doesNotMatch(globals, /premium-header|header-actions--standalone|scroll-top-button|animated-button/);
  assert.match(pageParser, /class="topbar"/);
  assert.match(pageParser, /data-kreeper-brand-lottie/);
});
