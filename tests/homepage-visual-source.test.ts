import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const homepage = readFileSync("public/opendesign-landing/index.html", "utf8");
const siteCss = readFileSync("public/opendesign-landing/css/site.css", "utf8");
const siteRuntime = readFileSync("public/opendesign-landing/js/site.js", "utf8");
const mobileMenuRuntime = siteRuntime.slice(
  siteRuntime.indexOf("function initMobileMenu()"),
  siteRuntime.indexOf("/* ---------- Route tabs (services, docs, etc.) ---------- */"),
);
const heroInkRuntime = siteRuntime.slice(
  siteRuntime.indexOf("function initHeroInkTitle()"),
  siteRuntime.indexOf("/* ---------- Kreeper compact wordmark ---------- */"),
);
const globals = readFileSync("app/globals.css", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const topbar = readFileSync("app/lib/openDesignPage.ts", "utf8");
const baseLanding = readFileSync("app/components/OpenDesignBaseLanding.tsx", "utf8");
const audioContext = readFileSync("app/context/AudioContext.tsx", "utf8");
const cardReveal = readFileSync("app/components/CardRevealController.tsx", "utf8");
const globeBridge = readFileSync("app/components/OpenDesignGlobeScrollBridge.tsx", "utf8");
const smoothScroll = readFileSync("app/components/OpenDesignSmoothScroll.tsx", "utf8");
const whoWeAre = readFileSync("app/components/WhoWeAre.tsx", "utf8");
const faultyTerminal = readFileSync("app/components/FaultyTerminal.tsx", "utf8");
const videoShowcase = readFileSync("app/components/OpenDesignVideoShowcase.tsx", "utf8");
const homepageContent = readFileSync("app/lib/homepageContent.ts", "utf8");
const globeDocument = readFileSync("public/opendesign-landing/anthropic-globe/index.html", "utf8");
const globeAssetMatch = globeDocument.match(/\.\/assets\/([^"']+\.js)/);
const globeAsset = globeAssetMatch
  ? readFileSync(`public/opendesign-landing/anthropic-globe/assets/${globeAssetMatch[1]}`, "utf8")
  : "";
const globeStylesheetMatch = globeDocument.match(/\.\/assets\/([^"']+\.css)/);
const globeStyles = globeStylesheetMatch
  ? readFileSync(`public/opendesign-landing/anthropic-globe/assets/${globeStylesheetMatch[1]}`, "utf8")
  : "";
const staticPage = readFileSync("app/components/OpenDesignStaticPage.tsx", "utf8");
const lottieAssetPath = "public/opendesign-landing/assets/kreeper-logo-lottie.json";
const lottiePlayerPath = "public/opendesign-landing/js/lottie.min.js";
const koTvAssetPath = "public/opendesign-landing/assets/ko-tv-mnemonic.json";
const stanceImagePath = "public/opendesign-landing/assets/about.png";
const silentVideoPath = "public/opendesign-landing/assets/kimi-k3-intelligent-frontier-1080p-silent.mp4";
const silentVideoPosterPath = "public/opendesign-landing/assets/kimi-k3-intelligent-frontier-poster-41485e61e507b196.jpg";
const methodMotionPath = "app/components/OpenDesignMethodMotion.tsx";
const methodMotion = existsSync(methodMotionPath) ? readFileSync(methodMotionPath, "utf8") : "";
const handRefinementPath = "scripts/refine-co-creation-hand-masks.py";
const handRefinement = existsSync(handRefinementPath) ? readFileSync(handRefinementPath, "utf8") : "";

test("global mutation observers ignore stale transition roots", () => {
  assert.match(audioContext, /if \(observationRoot instanceof Node\)/);
  assert.match(cardReveal, /if \(observationRoot instanceof Node\)/);
  assert.doesNotMatch(audioContext, /if \(observationRoot\) \{/);
  assert.doesNotMatch(cardReveal, /if \(observationRoot\) \{/);
});

test("homepage hero types the approved bilingual titles character by character", () => {
  assert.match(
    homepage,
    /<h1 class="hero-ink-title"[^>]*data-hero-ink-title[^>]*aria-labelledby="hero-title-en hero-title-zh"[^>]*>[\s\S]*?<span id="hero-title-en"[^>]*data-od-id="hero-title-en"[^>]*>WILL Makes\nIt Happen\.<\/span>[\s\S]*?<span id="hero-title-zh"[^>]*data-od-id="hero-title-zh"[^>]*>志所在，\n事竟成。<\/span>[\s\S]*?<\/h1>/,
  );
  assert.doesNotMatch(homepage, /<h1[^>]*>WILL makes<br>it happen\.<\/h1>|WILL MAKES<br>IT HAPPEN/);
  assert.match(homepage, /\.hero-ink-title\s*\{[^}]*display:\s*grid;[^}]*min-height:\s*1\.96em/s);
  assert.match(homepage, /\.hero-ink-title__phrase\s*\{[^}]*grid-area:\s*1 \/ 1;[^}]*white-space:\s*pre;/s);
  assert.match(homepage, /\.hero-ink-title__phrase--en\s*\{[^}]*font-size:\s*\.82em;[^}]*line-height:\s*1\.08/s);
  assert.match(homepage, /\.hero-ink-title__char\s*\{[^}]*animation:\s*hero-typewriter-char 24s/s);
  assert.match(homepage, /animation-delay:\s*calc\(var\(--phrase-delay\) \+ var\(--char-index\) \* 85ms\)/s);
  assert.match(homepage, /\.hero-ink-title__phrase--zh\s*\{[^}]*--phrase-delay:\s*12s/s);
  assert.match(homepage, /@keyframes hero-typewriter-char\s*\{[\s\S]*?opacity:\s*1/s);
  assert.doesNotMatch(homepage, /hero-ink-line-(?:one|two)|clip-path:\s*polygon/);
  assert.match(
    homepage,
    /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.hero-ink-title__char\s*\{[^}]*animation:\s*none[^}]*\}[\s\S]*?\.hero-ink-title__phrase--en \.hero-ink-title__char\s*\{[^}]*opacity:\s*1/s,
  );
  assert.match(heroInkRuntime, /var title = document\.querySelector\("\[data-hero-ink-title\]"\)/);
  assert.match(heroInkRuntime, /phrase\.textContent\.replace\(\/\\r\\n\?\/g, "\\n"\)\.split\("\\n"\)/);
  assert.match(heroInkRuntime, /line\.className = "hero-ink-title__line hero-ink-title__line--" \+ \(index === 0 \? "one" : "two"\)/);
  assert.match(heroInkRuntime, /Array\.from\(lineText\)\.forEach\(function \(character\)/);
  assert.match(heroInkRuntime, /characterSpan\.className = "hero-ink-title__char"/);
  assert.match(heroInkRuntime, /characterSpan\.style\.setProperty\("--char-index", String\(characterIndex\)\)/);
  assert.match(heroInkRuntime, /document\.addEventListener\("visibilitychange", syncPlayback\)/);
  assert.match(heroInkRuntime, /reducedMotion\.addEventListener\("change", syncPlayback\)/);
  assert.match(heroInkRuntime, /document\.removeEventListener\("visibilitychange", syncPlayback\)/);
  assert.match(heroInkRuntime, /reducedMotion\.removeEventListener\("change", syncPlayback\)/);
  assert.match(siteRuntime, /initReveal\(\); initHeroInkTitle\(\); initTopbar\(\)/);
});

test("work-method heading spacing keeps the body gap at half the kicker gap", () => {
  assert.match(globals, /--stance-title-gap:\s*clamp\([^;]+\);/);
  assert.match(globals, /\.od-base-page \.editorial-copy > \.kicker\s*{[^}]*margin-bottom:\s*var\(--stance-title-gap\)/s);
  assert.match(globals, /\.od-base-page \.editorial-copy > h2\s*{[^}]*margin:\s*0 0 calc\(var\(--stance-title-gap\) \/ 2\)/s);
});

test("work-method image uses the approved one-to-one documentary photograph", () => {
  const stanceImageHash = createHash("sha256").update(readFileSync(stanceImagePath)).digest("hex");

  assert.equal(stanceImageHash, "9299d6638b6938ba943bd7474576bdcf033ec7f14553d13ad02d93214c3f7b5c");
  assert.match(homepage, /<img src="\.\/assets\/about\.png" alt="客户与创意团队一对一讨论内容方案">/);
  assert.doesNotMatch(homepage, /品牌思考与系统构建的编辑式拼贴/);
});

test("Three Pillars copy has a restrained horizontal inset", () => {
  assert.match(globals, /\.od-base-page \.pillar-row,[\s\S]*padding:\s*clamp\([^;]+\) clamp\(12px, 1\.4vw, 18px\) !important/s);
});

test("Three Pillars hover underlines both the title and supporting copy", () => {
  assert.match(
    globals,
    /\.od-base-page \.pillar-row h3,[\s\S]*\.od-base-page \.pillar-row p\s*\{[^}]*text-decoration:\s*underline;[^}]*text-decoration-color:\s*transparent;[^}]*text-underline-offset:\s*\.2em/s,
  );
  assert.match(
    globals,
    /\.od-base-page \.pillar-row:hover h3,[\s\S]*\.od-base-page \.pillar-row\.is-active p\s*\{[^}]*text-decoration-color:\s*currentColor/s,
  );
  assert.doesNotMatch(
    globals,
    /\.od-base-page \.pillar-row:hover,[\s\S]*?\.od-base-page \.pillar-row\.is-active\s*\{[^}]*(?:background|color):/s,
  );
});

test("Three Pillars shows the three documentary photographs without evidence-board decoration", () => {
  assert.match(homepage, /<img class="pillar-camera__image" data-pillar-image="cultural" src="\.\/assets\/lab-1\.png"/);
  assert.match(homepage, /<img class="pillar-camera__image" data-pillar-image="tech" src="\.\/assets\/lab-2\.png"/);
  assert.match(homepage, /<img class="pillar-camera__image" data-pillar-image="creative" src="\.\/assets\/lab-3\.png"/);
  assert.doesNotMatch(homepage, /three-pillars-complete-board|data-pillar-board|pillar-camera__threads|pillar-camera__pin|data-pillar-thread-network/);
});

test("Three Pillars center-crops ten percent from the top and bottom in a horizontal sliding track", () => {
  assert.match(globals, /\.od-base-page \.pillar-camera\s*\{[^}]*background:\s*transparent/s);
  assert.match(globals, /\.od-base-page \.pillar-camera\s*\{[^}]*aspect-ratio:\s*15 \/ 16;[^}]*overflow:\s*hidden/s);
  assert.match(globals, /\.od-base-page \.pillar-camera__scene\s*\{[^}]*display:\s*flex;[^}]*width:\s*300%;[^}]*height:\s*100%;[^}]*transition:\s*transform 700ms var\(--ease-out\)/s);
  assert.match(globals, /\.od-base-page \.pillar-camera__image\s*\{[^}]*flex:\s*0 0 33\.333333%;[^}]*width:\s*33\.333333%;[^}]*height:\s*100%;[^}]*object-fit:\s*cover;[^}]*object-position:\s*center;[^}]*border:\s*0;[^}]*box-shadow:\s*none/s);
  assert.match(globals, /data-active-pillar="cultural"\] \.pillar-camera__scene\s*\{[^}]*transform:\s*translateX\(0\)/s);
  assert.match(globals, /data-active-pillar="tech"\] \.pillar-camera__scene\s*\{[^}]*transform:\s*translateX\(-33\.333333%\)/s);
  assert.match(globals, /data-active-pillar="creative"\] \.pillar-camera__scene\s*\{[^}]*transform:\s*translateX\(-66\.666667%\)/s);
  assert.match(globals, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]*\.od-base-page \.pillar-camera__scene[\s\S]*transition:\s*none !important/s);
});

test("service scope keeps nine display-only modules in one fixed morphing mosaic", () => {
  assert.match(homepage, /<div class="service-mosaic" data-service-mosaic data-active-route="b2b">/);
  assert.equal((homepage.match(/class="service-mosaic__group" data-service-group=/g) || []).length, 3);
  assert.equal((homepage.match(/<article class="service-module"/g) || []).length, 9);
  assert.doesNotMatch(homepage, /<a class="service-module"/);
  [
    "service-sprint",
    "service-system",
    "service-annual",
    "service-local-culture",
    "service-space",
    "service-launch",
    "service-creator-kit",
    "service-store",
    "service-diagnosis",
  ].forEach((id) => assert.match(homepage, new RegExp(`class="service-module"[^>]*data-od-id="${id}"`)));

  assert.match(siteRuntime, /var mosaic = document\.querySelector\("\[data-service-mosaic\]"\)/);
  assert.match(siteRuntime, /mosaic\.setAttribute\("data-active-route", id\)/);
  assert.match(globals, /\.od-base-page #services \.section-head\s*\{[^}]*text-align:\s*center/s);
  assert.match(globals, /\.od-base-page #services\s*\{[^}]*--service-route-rest:\s*var\(--raised\);[^}]*--service-route-active:\s*var\(--page\)/s);
  assert.match(globals, /\.od-base-page #services \.route-tabs\s*\{[^}]*margin-inline:\s*auto;[^}]*background:\s*var\(--service-route-rest\)/s);
  assert.match(globals, /\.od-base-page #services \.route-tabs::before\s*\{[^}]*background:\s*var\(--service-route-active\)/s);
  assert.match(globals, /\.od-base-page \.service-mosaic\s*\{[^}]*display:\s*grid;[^}]*height:\s*clamp\([^}]*overflow:\s*hidden/s);
  assert.match(globals, /--service-column-active:\s*1\.3fr/);
  assert.match(globals, /@media \(max-width:\s*720px\)[\s\S]*--service-column-active:\s*1\.2fr/s);
  assert.match(globals, /data-active-route="b2b"\]\s*\{[^}]*grid-template-columns:\s*var\(--service-column-active\) var\(--service-column-rest\) var\(--service-column-rest\)/s);
  assert.match(globals, /data-active-route="culture"\]\s*\{[^}]*grid-template-columns:\s*var\(--service-column-rest\) var\(--service-column-active\) var\(--service-column-rest\)/s);
  assert.match(globals, /data-active-route="creator"\]\s*\{[^}]*grid-template-columns:\s*var\(--service-column-rest\) var\(--service-column-rest\) var\(--service-column-active\)/s);
  assert.match(globals, /\.service-mosaic__group\s*\{[^}]*grid-template-rows:\s*repeat\(3, minmax\(0, 1fr\)\)/s);
  assert.match(globals, /\.service-module\s*\{[^}]*grid-template-rows:\s*auto auto auto;[^}]*align-content:\s*center;[^}]*justify-items:\s*center;[^}]*text-align:\s*center/s);
  assert.match(globals, /\.service-module strong\s*\{[^}]*min-width:\s*0;[^}]*min-height:\s*0;[^}]*font-weight:\s*700;[^}]*overflow-wrap:\s*anywhere/s);
  assert.match(globals, /data-service-group\]:not\(\[data-service-group="b2b"\]\)[\s\S]*\.service-module\s*\{[^}]*grid-template-rows:\s*minmax\(0, 1fr\)/s);
  assert.match(globals, /data-service-group\]:not\(\[data-service-group="culture"\]\)[\s\S]*\.service-module time,[\s\S]*\.service-module > span\s*\{[^}]*display:\s*none/s);
  assert.match(globals, /service-module\s*\{[^}]*background:\s*var\(--service-route-rest\)/s);
  assert.match(globals, /data-active-route="b2b"\][\s\S]*data-service-group="b2b"\][\s\S]*data-active-route="culture"\][\s\S]*data-service-group="culture"\][\s\S]*data-active-route="creator"\][\s\S]*data-service-group="creator"\][\s\S]*background:\s*var\(--service-route-active\)/s);
  assert.match(globals, /\.service-module time\s*\{[^}]*font-weight:\s*700/s);
  assert.match(globals, /\.service-module > span\s*\{[^}]*font-weight:\s*700/s);
  assert.doesNotMatch(globals, /data-active-route="b2b"\][\s\S]*service-module time,[\s\S]*service-module strong,[\s\S]*service-module > span\s*\{[^}]*text-decoration:\s*underline/s);
  assert.doesNotMatch(globals, /\.service-mosaic__group\[data-service-group=[^\]]+\]\s*\{[^}]*grid-template-rows:/s);
  assert.match(globals, /@media \(max-width:\s*720px\)[\s\S]*\.od-base-page \.service-mosaic\s*\{[^}]*height:\s*clamp\(/s);
  assert.match(globals, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]*\.od-base-page \.service-mosaic[\s\S]*transition:\s*none !important/s);
});

test("WhoWeAre horizontal travel runs thirty percent faster", () => {
  assert.match(whoWeAre, /const horizontalScrollSpeed = 1\.3;/);
  assert.match(whoWeAre, /return Math\.max\([\s\S]*\) \/ horizontalScrollSpeed;/);
});

test("featured work title keeps a small gap before its paragraph", () => {
  assert.match(globals, /\.od-base-page \.featured-work__body > div\s*{[^}]*display:\s*grid;[^}]*gap:\s*12px/s);
});

test("KO TV artwork stays clipped to the exact animation container", () => {
  assert.match(globals, /\.od-base-page \.cta-band__ko-tv \.cta-ko-tv__animation > svg\s*{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*overflow:\s*hidden !important;[^}]*transform:\s*none !important/s);
  assert.doesNotMatch(globals, /\.cta-ko-tv__animation > svg\s*{[^}]*translateY\(|\.cta-ko-tv__animation > svg\s*{[^}]*scale\(/s);
});

test("KO TV keeps a visible frame after the CTA stacks in portrait layouts", () => {
  assert.match(
    homepage,
    /@media \(max-width: 900px\)[\s\S]*\.cta-band__ko-tv\s*\{[^}]*min-height:\s*clamp\(240px, 75vw, 420px\)/s,
  );
  assert.match(
    globals,
    /@media \(max-width: 900px\)[\s\S]*\.od-base-page \.cta-band__ko-tv\s*\{[^}]*min-height:\s*clamp\(240px, 75vw, 420px\);[^}]*border-radius:\s*0 0 12px 12px !important/s,
  );
});

test("Chinese typography uses self-hosted Source Han Serif and Sans without platform font fallbacks", () => {
  assert.match(layout, /SourceHanSerifCN-VF\.woff2/);
  assert.match(layout, /SourceHanSansCN-VF\.woff2/);
  assert.match(layout, /rel="preload"[^>]*SourceHanSerifCN-VF\.woff2/);
  assert.match(layout, /rel="preload"[^>]*SourceHanSansCN-VF\.woff2/);
  assert.match(siteCss, /--font-display:\s*"Anthropic Serif", "Source Han Serif SC", serif/);
  assert.match(siteCss, /--font-body:\s*"Anthropic Sans", "Source Han Sans SC", sans-serif/);
  assert.match(siteCss, /font-family:\s*"Source Han Serif SC"[\s\S]*font-display:\s*block/s);
  assert.match(siteCss, /font-family:\s*"Source Han Sans SC"[\s\S]*font-display:\s*block/s);
  assert.doesNotMatch(`${layout}\n${siteCss}\n${globals}`, /Noto (?:Sans|Serif) SC|PingFang SC|Microsoft YaHei|Songti SC|SimSun/);
  assert.equal(existsSync("public/fonts/source-han/SourceHanSerifCN-VF.woff2"), true);
  assert.equal(existsSync("public/fonts/source-han/SourceHanSansCN-VF.woff2"), true);
});

test("pillar camera clears the last active row for pointer and focus exits without sticky click state", () => {
  assert.match(siteRuntime, /row\.addEventListener\("pointerenter", function \(\) \{ activate\(row\); \}\);/);
  assert.match(siteRuntime, /row\.addEventListener\("pointerleave", reset\);/);
  assert.match(siteRuntime, /row\.addEventListener\("focusin", function \(\) \{ activate\(row\); \}\);/);
  assert.match(siteRuntime, /row\.addEventListener\("focusout", function \(\) \{[\s\S]*!row\.contains\(document\.activeElement\)[\s\S]*reset\(\);/);
  assert.doesNotMatch(siteRuntime, /row\.addEventListener\("click", function \(\) \{ activate\(row\); \}\);/);
});

test("canonical service dropdown is title-only and account actions use a right-aligned underline menu", () => {
  const topbarStart = topbar.indexOf("export const CANONICAL_TOPBAR");
  const topbarEnd = topbar.indexOf("export const CANONICAL_FOOTER");
  const canonicalTopbar = topbar.slice(topbarStart, topbarEnd);

  const serviceTopbar = canonicalTopbar.slice(0, canonicalTopbar.indexOf("split-menu"));
  assert.doesNotMatch(serviceTopbar, /<small|nav-service-(?:sprint|system|partner)-copy/);
  assert.match(canonicalTopbar, /class="brand brand-motion"/);
  assert.match(canonicalTopbar, /class="brand brand-motion" href="\/"/);
  assert.match(canonicalTopbar, /data-kreeper-brand/);
  assert.match(canonicalTopbar, /Kreeper &amp; Co/);
  assert.match(canonicalTopbar, /data-kreeper-brand-lottie/);
  assert.doesNotMatch(canonicalTopbar, /brand-motion__viewport/);
  assert.match(siteRuntime, /setServiceOpen/);
  assert.match(siteCss, /\.brand-motion\.is-collapsed/);
  assert.match(siteCss, /height:\s*40px/);
  assert.match(siteCss, /--expanded-width:\s*151px/);
  assert.match(siteCss, /--collapsed-width:\s*32px/);
  assert.match(siteCss, /\.brand-motion\s*{[^}]*overflow:\s*visible/s);
  assert.doesNotMatch(siteCss, /\.brand-motion\s*{[^}]*transition:\s*width/s);
  assert.match(siteCss, /\.brand-motion__lottie\s*{[^}]*pointer-events:\s*none/s);
  assert.match(siteCss, /\.nav\s*{[^}]*margin-left:\s*auto/s);
  assert.match(siteCss, /\.nav\s*{[^}]*justify-content:\s*flex-end/s);
  assert.match(siteCss, /\.brand-motion\.is-collapsed\s*{[^}]*width:\s*var\(--collapsed-width\)/s);
  assert.match(siteCss, /\.brand-motion\.is-collapsed:hover\s*,[\s\S]*width:\s*var\(--expanded-width\)/);
  assert.match(siteCss, /\.auth-account-panel\s*{[^}]*right:\s*0/s);
  assert.match(siteCss, /\.auth-account-panel\s*{[^}]*left:\s*auto/s);
  assert.match(siteCss, /\.auth-account-menu\s*{[^}]*height:\s*68px/s);
  assert.match(siteCss, /\.auth-account-panel\s*{[^}]*top:\s*56px/s);
  assert.match(siteCss, /\.auth-account-panel \.mega\s*{[^}]*width:\s*max-content/s);
  assert.match(siteCss, /\.nav-demo-panel\s*{[^}]*top:\s*56px/s);
  assert.match(siteCss, /\.nav-demo-panel\s*{[^}]*padding-top:\s*4px/s);
  assert.match(siteCss, /\.nav-demo-panel\s*{[^}]*transform:\s*translate\(-20%, 6px\)/s);
  assert.match(siteCss, /\.nav-demo-panel::before\s*{[^}]*height:\s*12px/s);
  assert.match(siteCss, /\.nav-demo-panel \.mega\s*{[^}]*padding:\s*20px/s);
  assert.match(siteCss, /\.nav-demo-panel \.mega\s*{[^}]*margin-top:\s*0/s);
  assert.match(siteCss, /\.nav-demo-panel \.mega-single \.mega-list\s*{[^}]*padding:\s*0/s);
  assert.match(siteCss, /\.nav-demo-panel \.mega-card\s*{[^}]*padding:\s*2px 0/s);
  assert.match(siteCss, /\.auth-account-panel\s*{[^}]*padding-top:\s*4px/s);
  assert.match(siteCss, /\.auth-account-panel::before\s*{[^}]*height:\s*12px/s);
  assert.match(siteCss, /\.auth-account-panel \.mega\s*{[^}]*margin-top:\s*0/s);
  assert.match(siteCss, /\.auth-account-panel \.mega\s*{[^}]*padding:\s*20px/s);
  assert.match(siteCss, /\.auth-account-panel \.mega-card\s*{[^}]*padding:\s*2px 0/s);
  assert.match(topbar, /auth-account-paper/);
  assert.match(topbar, /<a class="nav-item"(?=[^>]*data-od-id="nav-services-trigger")(?=[^>]*aria-expanded="false")[^>]*>/);
  assert.match(topbar, /<span class="footer-logo-mark" aria-hidden="true"><img src="\/footer-logo\.png\?v=1" alt=""><\/span>/);
  assert.match(siteCss, /\.footer-logo-mark img\s*{[^}]*filter:\s*none/s);
  assert.match(siteCss, /@media \(max-width: 900px\)[\s\S]*\.auth-session-actions\s*{[^}]*margin-left:\s*auto/s);
  assert.match(siteCss, /@media \(max-width: 900px\)[\s\S]*\.nav-toggle\s*{[^}]*border:\s*0/s);
  assert.match(siteCss, /@media \(max-width: 900px\)[\s\S]*\.nav-toggle\s*{[^}]*width:\s*40px;[^}]*height:\s*40px;[^}]*transition:\s*background-color \.2s ease/s);
  assert.match(siteCss, /@media \(max-width: 900px\)[\s\S]*\.nav-toggle:hover, \.nav-toggle:focus-visible\s*{[^}]*width:\s*40px;[^}]*background:\s*var\(--section\)/s);
  assert.match(siteCss, /\.topbar\.nav-open \.nav \.nav-demo\.is-open \.nav-demo-panel/);
  assert.match(siteCss, /\.topbar\.nav-open \.nav \.nav-demo:hover \.nav-demo-panel/);
  assert.match(siteCss, /width:\s*min\(216px, calc\(100vw - 40px\)\)/);
  assert.match(siteCss, /@media \(max-width: 900px\)[\s\S]*\.topbar\.nav-open \.nav\s*{[^}]*top:\s*54px;[^}]*padding:\s*30px 16px 12px;[^}]*background:\s*transparent !important/s);
  assert.match(siteCss, /\.topbar\.nav-open \.nav::before\s*{[^}]*top:\s*18px;[^}]*background:\s*var\(--page\)/s);
  assert.match(mobileMenuRuntime, /var nav = bar\.querySelector\("\.nav"\)/);
  assert.match(mobileMenuRuntime, /toggle\.addEventListener\("mouseenter", openForHover\)/);
  assert.match(mobileMenuRuntime, /toggle\.addEventListener\("mouseleave", closeForHover\)/);
  assert.match(mobileMenuRuntime, /nav\.addEventListener\("mouseenter", openForHover\)/);
  assert.match(mobileMenuRuntime, /nav\.addEventListener\("mouseleave", closeForHover\)/);
  assert.match(mobileMenuRuntime, /isWithinMenuControl\(event\.relatedTarget\)/);
  assert.doesNotMatch(mobileMenuRuntime, /closeTimer|scheduleClose|setTimeout/);
  assert.match(siteRuntime, /document\.addEventListener\("pointerdown", function \(event\) \{\s*if \(compactViewport\.matches && !bar\.contains\(event\.target\)\) setOpen\(false\);/s);
  assert.match(siteRuntime, /document\.addEventListener\("keydown", function \(event\) \{\s*if \(event\.key === "Escape" && bar\.classList\.contains\("nav-open"\)\)/s);
  assert.match(siteRuntime, /function initCustomSelects/);
  assert.match(siteCss, /\.custom-select__menu/);
  assert.match(siteCss, /\.footer-grid-logo\s*{[^}]*grid-template-rows:\s*auto minmax\(0, 1fr\)/s);
  assert.match(siteCss, /\.footer-bottom-contain\s*{[^}]*align-self:\s*end/s);
  assert.match(siteCss, /@media \(max-width: 900px\)[\s\S]*\.footer-grid-content\s*{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s);
  assert.doesNotMatch(siteCss, /@media \(max-width: 560px\)[\s\S]*\.footer-grid-content\s*{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(siteCss, /\.auth-account-panel \.mega-card:hover[\s\S]*text-decoration:\s*underline/s);
  assert.doesNotMatch(siteCss, /\.auth-account-panel \.mega-card:hover[\s\S]{0,240}background:\s*var\(--section\)/s);
  assert.match(siteCss, /\.nav-demo-panel \.mega-card,[\s\S]*font-size:\s*13px/s);
  assert.match(siteCss, /\.auth-account-panel \.mega-card[\s\S]*font-size:\s*13px/s);
  assert.match(siteCss, /\.auth-account-panel \.mega-card\s*{[^}]*font-family:\s*var\(--font-body\)/s);
  assert.match(siteCss, /\.auth-account-panel \.mega-card\s*{[^}]*font-size:\s*13px/s);
  assert.match(siteCss, /\.auth-account-panel \.mega-card\s*{[^}]*line-height:\s*20px/s);
  assert.match(siteCss, /\.mega-card strong\s*{[^}]*font-weight:\s*400/s);
});

test("canonical Kreeper brand renders from the local Lottie asset without changing its trigger runtime", () => {
  assert.equal(existsSync(lottieAssetPath), true);
  assert.equal(existsSync(lottiePlayerPath), true);

  if (!existsSync(lottieAssetPath)) return;
  const lottie = JSON.parse(readFileSync(lottieAssetPath, "utf8"));

  assert.equal(lottie.fr, 30);
  assert.equal(lottie.ip, 0);
  assert.equal(lottie.op, 19);
  assert.deepEqual(lottie.fonts.list, []);
  assert.deepEqual(lottie.layers.map((layer: { nm: string }) => layer.nm), [
    "Logotype → Logomark_copy-maskComposition",
    "Scene-background",
  ]);
  assert.equal(lottie.assets.length, 11);
  const precompositionLayers = [
    ...lottie.layers,
    ...lottie.assets.flatMap((asset: { layers?: Array<{ ty: number; w?: number; h?: number }> }) => asset.layers || []),
  ].filter((layer: { ty: number }) => layer.ty === 0);
  assert.ok(precompositionLayers.every((layer: { w: number; h: number }) => layer.w === 151 && layer.h === 40));

  const logoComposition = lottie.assets.find((asset: { id: string }) => asset.id.startsWith("comp_Logotype"));
  assert.ok(logoComposition);
  assert.deepEqual(
    logoComposition.layers.map((layer: { nm: string }) => layer.nm),
    [
      "Logotype → Logomark_copy-null",
      "A-composition",
      "Slash-composition",
      "C-composition",
      "P-composition",
      "O-composition",
      "R-composition",
      "H-composition",
      "T-composition",
      "N-composition",
    ],
  );

  const contentLayers = lottie.assets.flatMap((asset: { layers?: Array<{ nm: string; ty: number; shapes?: Array<{ it?: Array<{ ty: string; nm?: string }> }> }> }) => asset.layers || [])
    .filter((layer: { nm: string }) => layer.nm.endsWith("-content"));
  const allAssetLayers = lottie.assets.flatMap((asset: { layers?: Array<{ ty: number }> }) => asset.layers || []);
  assert.equal(contentLayers.length, 9);
  assert.equal(allAssetLayers.filter((layer: { ty: number }) => layer.ty === 5).length, 0);
  assert.ok(contentLayers.every((layer: { ty: number }) => layer.ty === 4));
  assert.ok(contentLayers.every((layer: { shapes?: Array<{ it?: Array<{ ty: string }> }> }) =>
    layer.shapes?.some((group) => group.it?.some((shape) => shape.ty === "sh")),
  ));
  const customPathNames = contentLayers.flatMap((layer: { shapes?: Array<{ it?: Array<{ ty: string; nm?: string }> }> }) =>
    layer.shapes?.flatMap((group) => group.it?.filter((shape) => shape.ty === "sh").map((shape) => shape.nm) || []) || [],
  );
  for (const name of ["Kreeper-r-path", "Kreeper-e-path", "Kreeper-p-path", "Kreeper-ampersand-path", "Kreeper-C-path", "Kreeper-solid-o-path", "Kreeper-K-path"]) {
    assert.ok(customPathNames.includes(name));
  }
  assert.equal(customPathNames.filter((name: string) => name === "Kreeper-solid-o-path").length, 1);
  assert.ok(customPathNames.every((name: string) => name.startsWith("Kreeper-")));
  const solidOLayer = contentLayers.find((layer: { nm: string }) => layer.nm === "Slash-content");
  assert.equal(solidOLayer?.ty, 4);
  assert.equal(solidOLayer?.parent, 95);
  const solidOPath = solidOLayer?.shapes[0].it.find((shape: { ty: string }) => shape.ty === "sh");
  const solidOFill = solidOLayer?.shapes[0].it.find((shape: { ty: string }) => shape.ty === "fl");
  assert.equal(solidOPath?.ks.k.c, true);
  assert.equal(solidOPath?.ks.k.v.length, 8);
  assert.deepEqual(solidOFill?.c.k, [217 / 255, 119 / 255, 87 / 255, 1]);

  const shapeBounds = (shapes: Array<{ nm?: string; ks?: { k?: { v?: number[][] } } }>, name: string) => {
    const vertices = shapes
      .filter((shape) => shape.nm === name)
      .flatMap((shape) => shape.ks?.k?.v || []);
    return {
      minX: Math.min(...vertices.map(([x]) => x)),
      maxX: Math.max(...vertices.map(([x]) => x)),
      minY: Math.min(...vertices.map(([, y]) => y)),
      maxY: Math.max(...vertices.map(([, y]) => y)),
    };
  };
  const findContentShapes = (layerName: string) => {
    const layer = contentLayers.find((candidate: { nm: string }) => candidate.nm === layerName);
    return layer?.shapes?.flatMap((group: { it?: Array<{ nm?: string; ks?: { k?: { v?: number[][] } } }> }) => group.it || []) || [];
  };
  assert.deepEqual(shapeBounds(findContentShapes("A-content"), "Kreeper-K-path"), {
    minX: 0.562375,
    maxX: 16.41475,
    minY: 12.03625,
    maxY: 28,
  });
  assert.deepEqual(shapeBounds(findContentShapes("C-content"), "Kreeper-C-path"), {
    minX: 27.623688,
    maxX: 42.466125,
    minY: 11.7805,
    maxY: 28.25575,
  });
  assert.deepEqual(shapeBounds(findContentShapes("Slash-content"), "Kreeper-solid-o-path"), {
    minX: -6,
    maxX: 6,
    minY: 15.5,
    maxY: 27.5,
  });

  const expectedMotionEnds = new Map([
    ["N-null", 4.3100000000000005],
    ["T-null", 4.45],
    ["H-null", 4.3100000000000005],
    ["R-null", 4.3100000000000005],
    ["O-null", 3.62],
    ["P-null", 4.59],
    ["C-null", 4.03],
    ["Slash-null", 24],
  ]);
  const expectedMotionStarts = new Map([
    ["N-null", 16],
    ["T-null", 24.984375],
    ["H-null", 36.8984375],
    ["R-null", 48.8046875],
    ["O-null", 62.796875],
    ["P-null", 74.7109375],
    ["C-null", 93.1640625],
    ["Slash-null", 143.5],
  ]);
  const foundMotionEnds = new Set<string>();
  for (const asset of lottie.assets) {
    for (const layer of asset.layers || []) {
      if (!expectedMotionEnds.has(layer.nm)) continue;
      foundMotionEnds.add(layer.nm);
      assert.equal(layer.ks.p.x.k[1].s[0], expectedMotionEnds.get(layer.nm));
      if (expectedMotionStarts.has(layer.nm)) {
        assert.equal(layer.ks.p.x.k[0].s[0], expectedMotionStarts.get(layer.nm));
      }
      assert.deepEqual(layer.ks.p.x.k[0].i.x, [0.175]);
      assert.deepEqual(layer.ks.p.x.k[0].o.x, [0.77]);
      assert.deepEqual(layer.ks.p.x.k[1].i.x, [0.5799999833106995]);
      assert.deepEqual(layer.ks.p.x.k[1].o.x, [0.41999998688697815]);
    }
  }
  assert.equal(foundMotionEnds.size, expectedMotionEnds.size);

  for (const layer of logoComposition.layers.slice(3)) {
    assert.deepEqual(layer.ks.o.k[0].i.x, [0.175]);
    assert.deepEqual(layer.ks.o.k[0].o.x, [0.77]);
    assert.equal(layer.ks.o.k[1].t, 9);
    assert.deepEqual(layer.ks.o.k[1].i.x, [0.5799999833106995]);
    assert.deepEqual(layer.ks.o.k[1].o.x, [0.41999998688697815]);
    assert.deepEqual(layer.ks.o.k[2].i.x, [1]);
    assert.deepEqual(layer.ks.o.k[2].o.x, [0]);
  }
  assert.match(topbar, /data-kreeper-brand-lottie/);
  assert.doesNotMatch(topbar, /brand-motion__(?:fallback|k|tail|wordmark|ampersand|o)/);
  assert.equal((topbar.match(/data-kreeper-brand-lottie/g) || []).length, 1);
  assert.equal((topbar.match(/brand-motion__label/g) || []).length, 1);
  assert.match(baseLanding, /\/opendesign-landing\/js\/lottie\.min\.js/);
  assert.match(staticPage, /\/opendesign-landing\/js\/lottie\.min\.js/);
  assert.match(siteRuntime, /window\.bodymovin\.loadAnimation/);
  assert.match(siteRuntime, /renderer:\s*"svg"/);
  assert.match(siteCss, /\.brand-motion__lottie\s+svg\s*{[^}]*shape-rendering:\s*geometricPrecision/s);
  assert.match(siteRuntime, /data-kreeper-lottie-attempts/);
  assert.match(siteRuntime, /is-lottie-ready/);
  assert.match(siteRuntime, /animation\.playSegments\(\[animation\.currentFrame, targetFrame\], true\)/);
  assert.doesNotMatch(siteRuntime, /animation\.setDirection/);
  assert.match(siteRuntime, /function setCollapsed\(collapsed\)\s*{\s*if \(targetCollapsed === collapsed\) return;/);
  assert.match(siteRuntime, /reducedMotion\.addEventListener\("change", syncAnimation\)/);
  assert.doesNotMatch(siteCss, /brand-motion__(?:fallback|k|tail|wordmark|ampersand|o)/);
  assert.doesNotMatch(siteCss, /\.brand-motion\.is-lottie-ready/);
  assert.match(siteRuntime, /window\.scrollY > 0/);
  assert.match(siteRuntime, /mouseenter/);
  assert.match(siteRuntime, /focusin/);
  assert.match(siteRuntime, /matchMedia\("\(hover: none\)"\)/);
});

test("homepage CTA keeps its layout while the KO TV mnemonic replaces the three text rows", () => {
  assert.equal(existsSync(koTvAssetPath), true);
  const koTv = JSON.parse(readFileSync(koTvAssetPath, "utf8"));
  assert.equal(koTv.fr, 30);
  assert.equal(koTv.w, 800);
  assert.equal(koTv.h, 600);
  type KoFill = {
    ty: string;
    c?: {
      a: number;
      k: number[] | Array<{
        h?: number;
        s: number[];
        t: number;
        i?: { x: number; y: number };
        o?: { x: number; y: number };
      }>;
    };
  };
  const koOFillItems = koTv.layers.slice(0, 10).map(
    (layer: { shapes: Array<{ it: KoFill[] }> }) =>
      layer.shapes.flatMap((shape) => shape.it.filter((item) => item.ty === "fl")),
  );
  const staticOColorKeyframes = [
    { h: 1, s: [1, 1, 1], t: 0 },
    {
      s: [1, 1, 1],
      t: 54,
      i: { x: 0.667, y: 1 },
      o: { x: 0.333, y: 0 },
    },
    {
      h: 1,
      s: [217 / 255, 119 / 255, 87 / 255],
      t: 63,
    },
    {
      s: [217 / 255, 119 / 255, 87 / 255],
      t: 122,
      i: { x: 0.667, y: 1 },
      o: { x: 0.333, y: 0 },
    },
    { h: 1, s: [1, 1, 1], t: 131 },
  ];
  assert.equal(koOFillItems[0].length, 2);
  for (const fill of koOFillItems[0]) {
    assert.equal(fill.c?.a, 1);
    assert.deepEqual(fill.c?.k, staticOColorKeyframes);
  }
  const expectedKoTransitionColors = [
    [1, 0, 0],
    [1, 0.698, 0],
    [0.953, 1, 0],
    [0, 1, 0.2],
    [0, 0.937, 1],
    [0, 0.396, 1],
    [0.51, 0, 1],
    [0.937, 0, 1],
    [1, 1, 1],
  ];
  assert.equal(koOFillItems.length - 1, expectedKoTransitionColors.length);
  for (const [index, fills] of koOFillItems.slice(1).entries()) {
    assert.equal(fills.length, 2);
    for (const fill of fills) {
      assert.equal(fill.c?.a, 0);
      assert.deepEqual(fill.c?.k, expectedKoTransitionColors[index]);
    }
  }
  assert.match(homepage, /class="cta-band__meta cta-band__ko-tv"/);
  assert.match(homepage, /data-ko-tv-animation/);
  assert.doesNotMatch(homepage, /cta-band__meta[\s\S]{0,500}<span class="numeric">0[1-3]<\/span>/);
  assert.match(homepage, /\.cta-band__ko-tv\s*\{[^}]*padding:\s*0;[^}]*overflow:\s*hidden;[^}]*border-radius:\s*0 16px 16px 0/s);
  assert.match(homepage, /\.cta-band__ko-tv\s*\{[^}]*position:\s*relative;[^}]*display:\s*block/s);
  assert.match(homepage, /\.cta-ko-tv__frame\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*border-radius:\s*inherit;[^}]*overflow:\s*hidden/s);
  assert.match(homepage, /\.cta-ko-tv__animation > svg\s*\{[^}]*display:\s*block;[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*overflow:\s*hidden !important;[^}]*transform:\s*none !important/s);
  assert.match(globals, /\.od-base-page \.cta-band__ko-tv\s*\{[^}]*padding:\s*0 !important;[^}]*overflow:\s*hidden;[^}]*border-radius:\s*0 12px 12px 0 !important/s);
  assert.match(globals, /\.od-base-page \.cta-band__ko-tv \.cta-ko-tv__frame\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*border-radius:\s*inherit;[^}]*overflow:\s*hidden/s);
  assert.match(globals, /\.od-base-page \.cta-band__ko-tv \.cta-ko-tv__animation > svg\s*\{[^}]*display:\s*block;[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*overflow:\s*hidden !important;[^}]*transform:\s*none !important/s);
  assert.match(siteRuntime, /function initKoTvMnemonic\(\)/);
  assert.match(siteRuntime, /path:\s*"\/opendesign-landing\/assets\/ko-tv-mnemonic\.json"/);
  assert.match(siteRuntime, /loop:\s*!reduceMotion/);
  assert.match(siteRuntime, /preserveAspectRatio:\s*"xMidYMid slice"/);
  assert.match(siteRuntime, /function syncKoTvViewport\(\)/);
  assert.match(siteRuntime, /svg\.style\.setProperty\("width", container\.clientWidth \+ "px", "important"\)/);
  assert.match(siteRuntime, /new ResizeObserver\(syncKoTvViewport\)\.observe\(container\)/);
});

test("homepage workbench and proof cards follow the unboxed paper treatment", () => {
  assert.match(homepage, /<a class="btn brand" href="\.\/contact\.html" data-od-id="hero-primary">开始沟通<\/a>/);
  assert.match(siteCss, /\.btn\.brand\s*\{[^}]*font-family:\s*var\(--font-body\)[^}]*font-weight:\s*600/s);
  assert.doesNotMatch(homepage, /<a class="btn primary" href="\.\/contact\.html" data-od-id="hero-primary">开始沟通<\/a>/);
  assert.doesNotMatch(homepage, /class="status-pill"|诊断中/);
  assert.match(homepage, /\.panel-list\s*{[^}]*background:\s*transparent/s);
  assert.match(homepage, /\.panel-row\s*{[^}]*background:\s*transparent/s);
  assert.match(homepage, /\.product-panel\s*{[^}]*padding:\s*0 20px 0/s);
  assert.match(homepage, /\.panel-list\s*{[^}]*margin-top:\s*20px/s);
  assert.match(homepage, /\.panel-row:last-child\s*{[^}]*border-bottom:\s*0/s);
  assert.match(homepage, /\.panel-row:last-child\s*{[^}]*padding-bottom:\s*20\.8px/s);
  assert.match(homepage, /\.proof-strip\s*{[^}]*gap:\s*clamp\(/s);
  assert.match(homepage, /\.proof-strip\s*{[^}]*background:\s*transparent/s);
  assert.match(homepage, /\.proof-item\s*{[^}]*border:\s*1px solid var\(--border-subtle\)/s);
  assert.match(homepage, /\.proof-item:hover[^{]*{[^}]*box-shadow:/s);
});

test("homepage method cards stay in two portrait columns", () => {
  assert.match(
    homepage,
    /@media \(max-width: 900px\)[\s\S]*\.method-board\s*{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s,
  );
  assert.doesNotMatch(
    homepage,
    /@media \(max-width: 900px\)[\s\S]*\.hero,[^{}]*\.method-board[^{}]*\{\s*grid-template-columns:\s*1fr/s,
  );
});

test("homepage work scene keeps the featured card full width and pairs the remaining cards in portrait", () => {
  assert.match(
    homepage,
    /@media \(max-width: 900px\)[\s\S]*\.work-showcase[^{}]*\{\s*grid-template-columns:\s*1fr/s,
  );
  assert.match(
    homepage,
    /@media \(max-width: 900px\)[\s\S]*\.work-stack\s*{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s,
  );
});

test("homepage spacing and video tab indicators stay aligned with the reference", () => {
  assert.match(siteCss, /\.shell\s*{[^}]*max-width:\s*var\(--container\)/s);
  assert.match(siteCss, /\.shell\s*{[^}]*padding:\s*40px clamp\(20px, 4vw, 44px\) 72px/s);
  assert.match(siteCss, /\.page-wrapper\s*{[^}]*max-width:\s*calc\(var\(--container\) \+ 88px\)/s);
  assert.doesNotMatch(homepage, /data-od-id="logo-strip"|与创业公司、文旅项目、独立空间与创作者共创/);
  assert.match(homepage, /\.hero\s*{[^}]*min-height:\s*calc\(100svh - 68px\)/s);
  assert.match(homepage, /\.hero\s*{[^}]*align-items:\s*center/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab-bar\s*{[^}]*grid-column:\s*1 \/ -1/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab\s*{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) auto auto minmax\(0, 1fr\)/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab-num\s*{[^}]*grid-column:\s*2/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab-name\s*{[^}]*grid-column:\s*3/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab-bar\s*{[^}]*transform:\s*scaleX\(1\)/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab\.is-active \.lead-showcase__tab-num\s*{[^}]*color:\s*var\(--color-ivory-light\)/s);
  assert.match(globals, /\.od-video-showcase__player\s*{[^}]*inset:\s*2\.4rem 0 0/s);
  assert.match(globals, /\.od-video-showcase__launch-shell-bar span:nth-child\(2\)[^{]*{[^}]*#febc2e/s);
});

test("homepage video showcase uses one physically silent looping Kimi K3 film", () => {
  assert.match(
    homepageContent,
    /src:\s*"\/opendesign-landing\/assets\/kimi-k3-intelligent-frontier-1080p-silent\.mp4"/,
  );
  assert.match(
    homepageContent,
    /poster:\s*"\/opendesign-landing\/assets\/kimi-k3-intelligent-frontier-poster-41485e61e507b196\.jpg"/,
  );
  assert.equal((videoShowcase.match(/<video/g) || []).length, 1);
  assert.match(videoShowcase, /src={homepageContent\.video\.src}/);
  assert.match(videoShowcase, /muted/);
  assert.match(videoShowcase, /playsInline/);
  assert.match(videoShowcase, /video\.defaultMuted = true/);
  assert.match(videoShowcase, /video\.muted = true/);
  assert.match(videoShowcase, /video\.volume = 0/);
  assert.match(videoShowcase, /video\.play\(\)/);
  assert.match(videoShowcase, /\bloop\b/);
  assert.match(videoShowcase, /preload="metadata"/);
  assert.match(videoShowcase, /new IntersectionObserver/);
  assert.match(videoShowcase, /rootMargin:\s*"25% 0px"/);
  assert.match(videoShowcase, /video\.preload = "auto"/);
  assert.match(videoShowcase, /video\.autoplay = true/);
  assert.doesNotMatch(videoShowcase, /\sautoPlay\s/);
  assert.match(videoShowcase, /onVolumeChange=/);
  assert.doesNotMatch(videoShowcase, /LOOP_CROSSFADE|od-video-showcase__film--active|onTimeUpdate=|onEnded=/);
  assert.doesNotMatch(videoShowcase, /IntroVideoPreview/);
  assert.equal(existsSync(silentVideoPath), true);
  assert.equal(existsSync(silentVideoPosterPath), true);
  const silentVideo = readFileSync(silentVideoPath);
  assert.equal(silentVideo.includes(Buffer.from("soun")), false);
  assert.equal(silentVideo.includes(Buffer.from("mp4a")), false);
});

test("WhoWeAre uses a FaultyTerminal WebGL background behind the horizontal gallery", () => {
  assert.match(whoWeAre, /import FaultyTerminal from "\.\/FaultyTerminal"/);
  assert.match(whoWeAre, /className="whoweare-terminal"/);
  assert.match(whoWeAre, /<FaultyTerminal \/>/);
  assert.match(globals, /\.whoweare-terminal\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*z-index:\s*0/s);
  assert.match(globals, /\.whoweare-terminal::after\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(globals, /\.whoweare-scroll\s*\{[^}]*width:\s*320vw/s);
  assert.match(faultyTerminal, /scale\s*=\s*2\.4/);
  assert.match(globals, /\.whoweare-frame\s*\{[^}]*overflow:\s*hidden/s);
  assert.match(globals, /\.whoweare-copy\s*\{[^}]*border-radius:\s*0 !important/s);
  assert.match(globals, /\.whoweare-terminal\s*\{[^}]*border-left:\s*0/s);
  assert.match(globals, /@media \(max-width:\s*720px\)[\s\S]*\.whoweare-copy\s*\{[^}]*width:\s*100% !important;[^}]*min-width:\s*0 !important/s);
  assert.doesNotMatch(globals, /border-radius:\s*0 (?:16|18)px (?:16|18)px 0 !important/);
  assert.match(faultyTerminal, /prefers-reduced-motion: reduce/);
  assert.match(faultyTerminal, /new IntersectionObserver/);
});

test("homepage globe forwards wheel input to the page while retaining its drag surface", () => {
  assert.match(homepage, /\.product-panel\s*{[^}]*padding:\s*0 20px 0/s);
  assert.match(homepage, /\.hero-visual\s*{[^}]*width:\s*calc\(100% \+ 40px\)/s);
  assert.match(homepage, /\.hero-visual\s*{[^}]*margin-inline:\s*-20px/s);
  assert.match(homepage, /\.hero-visual\s*{[^}]*background:\s*transparent/s);
  assert.match(siteCss, /\.hero-visual iframe\s*{[^}]*background:\s*transparent/s);
  assert.match(siteCss, /\.hero-visual iframe\s*{[^}]*transform:\s*scale\(1\)/s);
  assert.match(baseLanding, /OpenDesignGlobeScrollBridge/);
  assert.match(globeBridge, /new CustomEvent<\{ deltaY: number \}>\(SMOOTH_SCROLL_EVENT/);
  assert.match(globeBridge, /window\.dispatchEvent\(smoothScrollEvent\)/);
  assert.match(smoothScroll, /lenis\.scrollTo\(lenis\.targetScroll \+ deltaY/);
  assert.match(globeDocument, /type:\s*["']creeper-globe-wheel["']/);
  assert.match(globeDocument, /postMessage\(\{\s*type:\s*["']creeper-globe-wheel["'],\s*deltaY/);
  assert.match(globeDocument, /capture:\s*true,\s*passive:\s*true/);
  assert.match(globeAsset, /is-behind/);
  assert.match(globeAsset, /--globe-radius/);
  assert.match(globeAsset, /clipAngle\(null\)/);
  assert.match(globeAsset, /globe-labels-inside-mask/);
  assert.match(globeAsset, /globe-labels-outside-mask/);
  assert.match(globeStyles, /city-svg-label--muted/);
  assert.doesNotMatch(globeDocument, /\.city-location\.is-behind/);
});

test("homepage globe avoids the directory redirect and preloads map data", () => {
  assert.match(baseLanding, /process\.env\.CLOUDFLARE_STATIC_BUILD === "true"/);
  assert.match(
    baseLanding,
    /\? "\/opendesign-landing\/anthropic-globe\/"\s*: "\/opendesign-landing\/anthropic-globe\/index\.html"/,
  );
  assert.match(baseLanding, /iframe src="\$\{globeDocumentSource\}"/);
  assert.doesNotMatch(baseLanding, /iframe src="\/opendesign-landing\/anthropic-globe\/index\.html"/);
  assert.match(
    globeDocument,
    /<link rel="preload" href="\.\/worldTopoJson\.json" as="fetch" crossorigin\s*\/>/,
  );
});

test("smooth scrolling restores the exact position when a non-hash page refreshes", () => {
  assert.match(baseLanding, /<Script id="od-home-scroll-restoration" strategy="beforeInteractive">/);
  assert.match(baseLanding, /<div className="od-base-page"/);
  assert.match(baseLanding, /history\.scrollRestoration = "manual"/);
  assert.match(smoothScroll, /history\.scrollRestoration\s*=\s*"manual"/);
  assert.match(smoothScroll, /value === null \? 0 : Number\(value\)/);
  assert.match(smoothScroll, /sessionStorage\.setItem\(scrollPositionKey, String\(window\.scrollY\)\)/);
  assert.match(smoothScroll, /lenis\.scrollTo\(position, \{ immediate: true, force: true \}\)/);
  assert.match(smoothScroll, /target\.matches\("\[data-kreeper-brand\]"\)/);
  assert.match(siteRuntime, /sessionStorage\.removeItem\("creeper-scroll-position:\/"\)/);
  assert.match(smoothScroll, /window\.history\.scrollRestoration\s*=\s*previousScrollRestoration/);
});

test("homepage open-design refinements use unframed linked surfaces", () => {
  assert.match(homepage, /class="pillar-camera"/);
  assert.match(homepage, /class="pillar-camera__scene"/);
  assert.match(homepage, /class="method-board official-use-grid group-linked-hover"/);
  assert.match(homepage, /class="method-card official-use-card/);
  assert.match(homepage, /class="method-card__body official-use-card__body"/);
  assert.match(homepage, /data-pillar-key="cultural"/);
  assert.match(homepage, /data-pillar-key="tech"/);
  assert.match(homepage, /data-pillar-key="creative"/);
  assert.doesNotMatch(homepage, /data-pillar-key="(?:cultural|tech|creative)"[^>]*>\s*<span class="numeric">0[1-3]<\/span>/);
  assert.doesNotMatch(homepage, /data-pillar-camera[^>]*data-active-pillar=/);
  assert.doesNotMatch(homepage, /pillar-row is-active/);
  assert.doesNotMatch(homepage, /<a class="featured-work"/);
  assert.match(homepage, /<a class="featured-work__visual(?:\s|")/);
  assert.match(homepage, /<a class="btn tertiary featured-work__cta" href="\.\/contact\.html">查看适配方式<\/a>/);
  assert.match(globals, /\.od-base-page \.pillar-camera__scene/);
  assert.match(globals, /data-active-pillar="cultural"\] \.pillar-camera__scene/);
  assert.match(siteRuntime, /function reset\(\)\s*{[\s\S]*camera\.removeAttribute\("data-active-pillar"\)[\s\S]*item\.classList\.remove\("is-active"\)[\s\S]*item\.setAttribute\("aria-pressed", "false"\)/);
  assert.match(siteRuntime, /row\.addEventListener\("(?:mouseleave|pointerleave)", reset\)/);
  assert.match(globals, /\.method-card__visual\s*{[^}]*padding:\s*2rem 0 0 2rem/s);
  assert.match(globals, /\.method-card:hover,[\s\S]*box-shadow:\s*0 8px 28px rgba\(0, 0, 0, 0\.08\)/);
  assert.match(globals, /\.od-base-page \.pillar-stack\s*{[^}]*border:\s*0/s);
  assert.match(globals, /\.od-base-page \.pillar-row,\s*[\s\S]*grid-template-columns:\s*minmax\(0, 1fr\)/);
  assert.match(globals, /\.od-base-page \.pillar-row \+ \.pillar-row\s*{[^}]*border-top:/s);
  assert.doesNotMatch(globals, /\.od-base-page \.pillar-row:hover[^{]*{[^}]*padding-inline:/s);
  assert.match(globals, /\.od-base-page \.article-row\s*{[^}]*background:\s*var\(--color-oat\) !important/s);
  assert.match(globals, /\.od-base-page \.article-row > time,[\s\S]*\.od-base-page \.article-row > strong,[\s\S]*\.od-base-page \.article-row > span[\s\S]*color:\s*var\(--color-slate-dark\) !important/s);
  assert.match(globals, /\.od-base-page \.article-row:hover > time,[\s\S]*\.od-base-page \.article-row:hover > strong,[\s\S]*\.od-base-page \.article-row:hover > span,[\s\S]*color:\s*var\(--color-slate-light\) !important/s);
  assert.doesNotMatch(globals, /\.od-base-page \.article-row:hover > (?:\*|time)[\s\S]*text-shadow:/s);
  assert.match(globals, /\.od-base-page \.article-list\s*{[^}]*border:\s*0/s);
  assert.match(globals, /\.od-base-page \.article-list\s*{[^}]*border-radius:\s*8px/s);
  assert.match(globals, /\.od-base-page \.article-list\s*{[^}]*overflow:\s*hidden/s);
  assert.match(globals, /\.od-base-page \.article-row \+ \.article-row\s*{[^}]*border-top:\s*1px solid rgba\(25, 25, 25, 0\.2\)/s);
  assert.match(globals, /\.od-base-page \.method-board:has\(\.method-card:hover\)/);
  assert.match(globals, /\.method-card:not\(:hover\) \.method-card__body/);
  assert.match(globals, /\.od-base-page \.cta-band__copy\s*{[^}]*border:\s*0 !important;[^}]*border-radius:\s*0 !important/s);
  assert.match(globals, /\.od-base-page \.cta-band\s*{[^}]*gap:\s*0 !important;[^}]*overflow:\s*hidden !important;[^}]*border:\s*1px solid var\(--border-soft\) !important;[^}]*border-radius:\s*12px !important/s);
  assert.match(globals, /\.od-base-page \.cta-band__meta > div \+ div\s*{[^}]*border-top:/s);
  assert.match(globals, /@media \(max-width: 860px\) and \(orientation: portrait\)[\s\S]*\.lead-showcase__panels\s*{[^}]*min-height:\s*clamp\(13rem,\s*28svh,\s*17rem\)/s);
});

test("co-creation cards animate extracted layers only while pointer-hovered", () => {
  const assets = [
    ["public/opendesign-landing/assets/method-1.png", "b00b875887ad896d6e6ad25a5f161250afa91ea6d0ca10a915e245915ec8d174"],
    ["public/opendesign-landing/assets/method-2.png", "4d7b3b2d182bd2f2a98d12b66c4cbedf20e9906b465d5d056b794a49e2cf3f9a"],
    ["public/opendesign-landing/assets/method-3.png", "6eed447a01b0b5f5dca142c7e8c196639befcfaaeb24460ea955f8f78ccc82ac"],
    ["public/opendesign-landing/assets/method-4.png", "36ab049fb3bd638d5f41442cf43b0086ce318be63251565b80beefaec97dae98"],
    ["public/opendesign-landing/assets/cta.png", "65e5395055f08c4610cd19b0baff4732e56e0d8c50f9c516a008d76f47f857c1"],
  ] as const;

  assets.forEach(([assetPath, expectedHash]) => {
    assert.equal(existsSync(assetPath), true);
    assert.equal(createHash("sha256").update(readFileSync(assetPath)).digest("hex"), expectedHash);
  });
  ["observe", "plan", "produce", "publish", "review"].forEach((motion) => {
    assert.match(homepage, new RegExp(`data-method-motion="${motion}"`));
  });
  assert.equal((homepage.match(/class="method-card__motion-base/g) ?? []).length, 5);
  assert.equal((homepage.match(/data-method-layer=/g) ?? []).length, 22);
  assert.equal((homepage.match(/method-card__motion-parallax/g) ?? []).length, 0);
  assert.equal((homepage.match(/class="method-card__motion-ink/g) ?? []).length, 5);
  assert.equal((homepage.match(/method-layers\/(?:observe|plan|produce|publish|review)\//g) ?? []).length, 27);
  assert.match(homepage, /method-card__motion-fallback/);
  assert.match(baseLanding, /OpenDesignMethodMotion/);
  assert.match(methodMotion, /gsap\.matchMedia\(\)/);
  assert.match(methodMotion, /data-method-layer/);
  assert.match(methodMotion, /layerChoreography/);
  assert.match(methodMotion, /card\?\.addEventListener\("pointerenter", start\)/);
  assert.match(methodMotion, /card\?\.addEventListener\("pointerleave", stop\)/);
  assert.match(methodMotion, /timeline\.restart\(\)/);
  assert.match(methodMotion, /timeline\.tweenTo\(0/);
  assert.match(methodMotion, /returnTween\?\.kill\(\)/);
  assert.match(methodMotion, /timeline\.time\(\) > 0/);
  assert.doesNotMatch(methodMotion, /IntersectionObserver|visibleStages|timeScale|focusin|focusout|focusActive/);
  assert.match(methodMotion, /"left-hand": \{ scale: 1\.18, duration: 0\.54/);
  assert.match(methodMotion, /"right-hand": \{ scale: 1\.18, duration: 0\.54/);
  assert.match(methodMotion, /workspace: \{ y: -3, rotation: 0\.8, scale: 1\.04 \}/);
  assert.match(methodMotion, /signal: \{ x: 8, y: -12, rotation: 13, scale: 1\.18/);
  assert.equal((homepage.match(/method-layers\/plan\/(?:left|right)-hand\.png\?v=20260720-1/g) ?? []).length, 2);
  assert.match(homepage, /method-layers\/publish\/hand\.png\?v=20260718-4/);
  assert.match(homepage, /method-layers\/review\/hand\.png\?v=20260718-3/);
  assert.match(homepage, /data-method-layer="hand-token" src="\.\/assets\/method-layers\/publish\/hand-token\.png\?v=20260718-4"/);
  assert.match(homepage, /data-method-layer="hand-token" src="\.\/assets\/method-layers\/review\/hand-token\.png\?v=20260718-3"/);
  assert.equal((methodMotion.match(/\{ x: -5, y: 4, rotation: -3, scale: 1\.06, duration: 0\.68 \}/g) ?? []).length, 2);
  assert.match(handRefinement, /connectedComponentsWithStats/);
  assert.match(handRefinement, /MASK_ROOT \/ "vision" \/ config\["vision_mask"\]/);
  assert.doesNotMatch(handRefinement, /extend_index_finger|index_extension/);
  assert.match(handRefinement, /\(120, 285\), \(170, 285\), \(220, 305\)/);
  assert.match(handRefinement, /\(566, 377\), \(575, 365\), \(595, 352\)/);
  assert.match(handRefinement, /"center": \(575, 379\)/);
  assert.doesNotMatch(handRefinement, /cv2\.inpaint|refine_plan_workspace/);
  assert.doesNotMatch(readFileSync("scripts/generate-co-creation-layers.py", "utf8"), /"workspace": \["left-hand", "right-hand"\]/);
  assert.match(readFileSync("scripts/generate-co-creation-layers.py", "utf8"), /refined_path = MASK_OUTPUT \/ mode \/ f"\{name\}-alpha\.png"/);
  assert.match(readFileSync("scripts/generate-co-creation-layers.py", "utf8"), /refined_rgba = MASK_OUTPUT \/ mode \/ f"\{name\}-rgba\.png"/);
  assert.match(methodMotion, /prefers-reduced-motion:\s*reduce/);
  assert.match(methodMotion, /visibilitychange/);
  assert.match(siteCss, /\.method-card__motion\s*{/);
  assert.match(siteCss, /\.method-card__motion-trace\s*{/);
  assert.match(siteCss, /data-method-layer="left-hand"\]\s*\{\s*transform-origin:\s*0 52%/s);
  assert.match(siteCss, /data-method-layer="right-hand"\]\s*\{\s*transform-origin:\s*100% 52%/s);
  assert.match(siteCss, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.method-card__motion-scene/s);
  assert.match(siteCss, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.method-card__motion-fallback/s);
});
