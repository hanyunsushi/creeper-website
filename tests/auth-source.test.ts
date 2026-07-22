import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const registerHtml = readFileSync("public/opendesign-landing/register.html", "utf8");
const loginHtml = readFileSync("public/opendesign-landing/login.html", "utf8");
const contactHtml = readFileSync("public/opendesign-landing/contact.html", "utf8");
const docsHtml = readFileSync("public/opendesign-landing/docs.html", "utf8");
const pricingHtml = readFileSync("public/opendesign-landing/pricing.html", "utf8");
const siteCss = readFileSync("public/opendesign-landing/css/site.css", "utf8");
const siteRuntime = readFileSync("public/opendesign-landing/js/site.js", "utf8");
const actionMenuRuntime = siteRuntime.match(/function initActionMenus\(\) \{[\s\S]*?\n  \}\n\n  \/\* ---------- Kreeper compact wordmark/)?.[0] ?? "";
const brandRuntime = siteRuntime.match(/function initKreeperBrand\(\) \{[\s\S]*?\n  \}\n\n  \/\* ---------- KO TV mnemonic/)?.[0] ?? "";
const layout = readFileSync("app/layout.tsx", "utf8");
const manifest = readFileSync("public/manifest.webmanifest", "utf8");
const pageParser = readFileSync("app/lib/openDesignPage.ts", "utf8");
const authRuntime = readFileSync("app/components/OpenDesignAuthRuntime.tsx", "utf8");
const smoothScrollRuntime = readFileSync("app/components/OpenDesignSmoothScroll.tsx", "utf8");
const baseLanding = readFileSync("app/components/OpenDesignBaseLanding.tsx", "utf8");
const staticPage = readFileSync("app/components/OpenDesignStaticPage.tsx", "utf8");
const openDesignSiteScriptPages = [
  "index.html",
  "contact.html",
  "team.html",
  "docs.html",
  "pricing.html",
  "pricing-v1.html",
  "login.html",
  "register.html",
].map((file) => readFileSync(`public/opendesign-landing/${file}`, "utf8"));

const pngHasTransparency = (path: string) => {
  const png = readFileSync(path);
  const colorType = png[25];
  return colorType === 4 || colorType === 6 || png.includes(Buffer.from("tRNS"));
};

test("registration uses the Sub2 username and removes brand/company identity fields", () => {
  assert.match(registerHtml, /data-auth-form="register"/);
  assert.match(registerHtml, /name="username"/);
  assert.match(registerHtml, /data-od-id="register-username"/);
  assert.doesNotMatch(registerHtml, /品牌\s*\/\s*公司/);
  assert.doesNotMatch(registerHtml, /register-company|register-name/);
  assert.doesNotMatch(registerHtml, /data-auth-promo|promo_code|register-promo-code|优惠码/);
});

test("login and registration are owned by the real auth runtime", () => {
  assert.match(loginHtml, /data-auth-form="login"/);
  assert.doesNotMatch(loginHtml, /data-success="验证通过/);
  assert.doesNotMatch(registerHtml, /data-success="账户信息已通过校验/);
});

test("registration aligns both columns and keeps the form column independently scrollable", () => {
  assert.match(registerHtml, /\.auth-aside\s*{[^}]*align-items:\s*center/s);
  assert.match(registerHtml, /\.auth-aside\s*{[^}]*justify-items:\s*center/s);
  assert.match(registerHtml, /\.auth-main\s*{[^}]*align-items:\s*start/s);
  assert.match(registerHtml, /\.auth-main\s*{[^}]*justify-items:\s*center/s);
  assert.match(registerHtml, /\.auth-main\s*{[^}]*overflow-y:\s*auto/s);
  assert.match(registerHtml, /\.auth-main\s*{[^}]*scrollbar-gutter:\s*stable/s);
  assert.match(registerHtml, /grid-template-rows:\s*minmax\(0, 1fr\)/);
  assert.match(registerHtml, /position:\s*fixed;\s*inset:\s*68px 0 0/);
  assert.match(registerHtml, /\.auth-main\s*{[^}]*min-height:\s*0/s);
  assert.match(registerHtml, /@media \(max-width:\s*960px\)\s*{[\s\S]*?\.auth-main\s*{[^}]*align-items:\s*start/s);
  assert.match(registerHtml, /min-height:\s*calc\(100svh - 68px\)/);
  assert.match(registerHtml, /\.auth-card\s*{[^}]*padding:\s*48px 0/s);
});

test("login centers each side within its own column", () => {
  assert.match(loginHtml, /\.auth-aside\s*{[^}]*justify-items:\s*center/s);
  assert.match(loginHtml, /\.auth-main\s*{[^}]*justify-items:\s*center/s);
});

test("login agreement is a required form control", () => {
  assert.match(loginHtml, /<input[^>]*type="checkbox"[^>]*name="agreement"[^>]*required[^>]*data-testid="login-agreement"/);
});

test("Kreeper brand motion keeps the canonical link accessible", () => {
  assert.match(siteRuntime, /\[data-kreeper-brand\]/);
  assert.match(siteRuntime, /is-collapsed/);
  assert.match(siteRuntime, /window\.bodymovin\.loadAnimation/);
  assert.match(siteRuntime, /window\.scrollY > 0/);
  assert.match(siteRuntime, /mouseenter/);
  assert.match(siteRuntime, /focusin/);
  assert.match(brandRuntime, /animation\.destroy\(\)/);
  assert.match(brandRuntime, /window\.removeEventListener\("scroll", scheduleUpdate\)/);
  assert.match(brandRuntime, /window\.location\.pathname === "\/"[\s\S]*?event\.preventDefault\(\)[\s\S]*?sessionStorage\.removeItem\("creeper-scroll-position:\/"\)[\s\S]*?new Event\("od-scroll-home", \{ cancelable: true \}\)[\s\S]*?window\.dispatchEvent\(homeScrollEvent\)/);
  assert.match(siteRuntime, /window\.addEventListener\("page-component-ready", initKreeperBrand\)/);
  assert.match(siteRuntime, /window\.addEventListener\("od-topbar-ready", initKreeperBrand\)/);
  assert.match(smoothScrollRuntime, /const SCROLL_HOME_EVENT = "od-scroll-home";/);
  assert.match(smoothScrollRuntime, /window\.addEventListener\(SCROLL_HOME_EVENT, handleScrollHome\)/);
  assert.match(smoothScrollRuntime, /window\.removeEventListener\(SCROLL_HOME_EVENT, handleScrollHome\)/);
  assert.match(layout, /site-logo\.png\?v=14/);
});

test("the split collaboration arrow owns an accessible action menu with the team route", () => {
  assert.match(pageParser, /class="split-cta split-menu"[^>]*data-split-menu/);
  assert.match(pageParser, /<a href="\/contact"[^>]*>开始合作<\/a>\s*<div class="split-menu-control" data-split-menu-control>\s*<button class="split-trigger"[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"[\s\S]*?<div class="split-menu-panel"/);
  assert.match(pageParser, /<a href="\/contact" class="footer-link" data-od-id="footer-account-register">开始合作<\/a>/);
  assert.match(pageParser, /class="dropdown is-action-menu"[\s\S]*?class="action-menu-group"[\s\S]*?class="action-menu-label"[\s\S]*?href="\/team"[^>]*role="menuitem"/);
  assert.doesNotMatch(pageParser, /class="dropdown is-action-menu"[\s\S]*?<small>/);
  assert.match(authRuntime, /className="split-cta split-menu"[^>]*data-split-menu/);
  assert.equal((authRuntime.match(/<a href="\/contact" data-od-id="nav-register-label">\{labels\.register\}<\/a>/g) || []).length, 2);
  assert.match(authRuntime, /className="split-menu-control" data-split-menu-control>[\s\S]*?<button className="split-trigger"[\s\S]*?<div className="split-menu-panel"/);
  assert.match(authRuntime, /className="action-menu-group"[\s\S]*?className="action-menu-label"/);
  assert.doesNotMatch(authRuntime, /className="dropdown is-action-menu"[\s\S]*?<small>/);
  assert.match(actionMenuRuntime, /function initActionMenus\(\)/);
  assert.match(actionMenuRuntime, /var control = menu\.querySelector\("\[data-split-menu-control\]"\);/);
  assert.match(actionMenuRuntime, /control\.addEventListener\("mouseenter", function \(\) \{ setOpen\(true, false\); \}\);/);
  assert.match(actionMenuRuntime, /control\.addEventListener\("mouseleave", function \(\) \{ setOpen\(false, false\); \}\);/);
  assert.match(actionMenuRuntime, /var pointerInteraction = false;/);
  assert.match(actionMenuRuntime, /var suppressFocusOpen = false;/);
  assert.match(actionMenuRuntime, /if \(pointerInteraction\) setOpen\(!menu\.classList\.contains\("is-open"\), false\);/);
  assert.match(actionMenuRuntime, /if \(!pointerInteraction && !suppressFocusOpen\) setOpen\(true, false\);/);
  assert.match(actionMenuRuntime, /suppressFocusOpen = true;\s*trigger\.focus\(\);\s*suppressFocusOpen = false;/s);
  assert.doesNotMatch(actionMenuRuntime, /menu\.addEventListener\("mouseenter"/);
  assert.doesNotMatch(actionMenuRuntime, /menu\.addEventListener\("focusin"/);
  assert.doesNotMatch(actionMenuRuntime, /closeTimer|scheduleClose|setTimeout/);
  assert.match(actionMenuRuntime, /event\.key === "Escape"/);
  assert.match(actionMenuRuntime, /event\.key === "ArrowDown"/);
  assert.match(siteRuntime, /window\.addEventListener\("od-topbar-ready", initActionMenus\)/);
  assert.match(siteRuntime, /window\.dispatchEvent\(new Event\("od-action-menu-open"\)\)/);
  assert.match(siteRuntime, /window\.addEventListener\("od-action-menu-open", function \(\) \{\s*setOpen\(false\);/s);
  assert.match(siteCss, /\.split-cta > a\s*\{[^}]*border-radius:\s*8px 0 0 8px/s);
  assert.match(siteCss, /\.split-cta a:hover,[\s\S]*?\.split-cta a:focus-visible,[\s\S]*?\.split-cta button:hover,[\s\S]*?\.split-cta button:focus-visible\s*\{[^}]*background:\s*var\(--fg-hover\);[^}]*color:\s*var\(--page\)/s);
  assert.match(siteCss, /\.split-menu-control\s*\{[^}]*position:\s*relative[^}]*width:\s*45px/s);
  assert.match(siteCss, /\.split-menu \.split-trigger\s*\{[^}]*width:\s*45px[^}]*border-radius:\s*0 8px 8px 0/s);
  assert.match(siteCss, /\.split-menu-panel\s*\{[^}]*top:\s*100%[^}]*padding-top:\s*12px/s);
  assert.match(siteCss, /\.split-menu-panel \.dropdown\s*\{[^}]*width:\s*176px[^}]*padding:\s*24px[^}]*border-radius:\s*16px[^}]*box-shadow:\s*0 2px 2px rgba\(0,0,0,\.01\),\s*0 4px 4px rgba\(0,0,0,\.02\),\s*0 16px 24px rgba\(0,0,0,\.04\)/s);
  assert.match(siteCss, /\.action-menu-label\s*\{[^}]*font-size:\s*13px[^}]*font-weight:\s*500[^}]*line-height:\s*20px/s);
  assert.match(siteCss, /\.split-menu-panel \.dropdown a\s*\{[^}]*width:\s*100%[^}]*justify-content:\s*flex-start[^}]*padding:\s*2px 0[^}]*font-size:\s*13px[^}]*font-weight:\s*500[^}]*line-height:\s*20px/s);
  assert.match(siteCss, /@media \(max-width:\s*900px\)\s*\{[\s\S]*?\.nav-actions \.split-cta\s*\{[^}]*display:\s*inline-flex/s);
  assert.match(siteCss, /@media \(max-width:\s*900px\)\s*\{[\s\S]*?\.split-menu-panel \.dropdown a,[\s\S]*?\.action-menu-label\s*\{[^}]*font-size:\s*13px;[^}]*line-height:\s*20px/s);
});

test("every static start-collaboration action opens contact", () => {
  for (const page of openDesignSiteScriptPages) {
    assert.match(page, /<a href="\.\/contact\.html"[^>]*>开始合作<\/a>/);
    assert.doesNotMatch(page, /<a href="\.\/register\.html"[^>]*>开始合作<\/a>/);
  }
});

test("Open Design pages version the shared stylesheet so releases bypass stale public caches", () => {
  for (const source of [baseLanding, staticPage]) {
    assert.match(source, /href="\/opendesign-landing\/css\/site\.css\?v=20260718-2"/);
    assert.doesNotMatch(source, /href="\/opendesign-landing\/css\/site\.css"/);
  }
});

test("Open Design pages version the shared runtime so behavior releases bypass stale public caches", () => {
  for (const source of openDesignSiteScriptPages) {
    assert.match(source, /src="\.\/js\/site\.js\?v=20260722-2"/);
    assert.doesNotMatch(source, /src="\.\/js\/site\.js"/);
  }
});

test("reveal runtime immediately shows content already in the viewport", () => {
  assert.match(siteRuntime, /var pending = els\.filter\(function \(el\) \{/);
  assert.match(siteRuntime, /var rect = el\.getBoundingClientRect\(\);/);
  assert.match(siteRuntime, /var visible = rect\.bottom > 0 && rect\.top < window\.innerHeight;/);
  assert.match(siteRuntime, /if \(visible\) el\.classList\.add\("is-visible"\);/);
  assert.match(siteRuntime, /pending\.forEach\(function \(el\) \{ io\.observe\(el\); \}\);/);
});

test("static logo and installed app icons use the refreshed clay mark", () => {
  assert.equal(pngHasTransparency("public/site-logo.png"), true, "rounded site logo must keep transparent corners");
  assert.doesNotMatch(layout, /url:\s*"\/icon-(?:192|512)\.png/, "opaque install icons must not be offered as browser-tab icons");
  assert.match(layout, /apple-touch-icon\.png\?v=12/);
  assert.match(layout, /manifest\.webmanifest\?v=12/);
  assert.match(manifest, /icon-192\.png\?v=12/);
  assert.match(manifest, /icon-512\.png\?v=12/);
  for (const icon of ["public/apple-touch-icon.png", "public/icon-192.png", "public/icon-512.png"]) {
    assert.equal(pngHasTransparency(icon), false, `${icon} must have an opaque app-icon background`);
  }
});

test("contact emphasizes the collaboration heading without step highlight effects", () => {
  assert.match(contactHtml, /<div class="page-wrapper contact-hero-wrapper">[\s\S]*?<h1[^>]*>察势知微，<br>偕行成事。<\/h1>/);
  assert.match(contactHtml, /\.contact-hero-wrapper\s*\{[^}]*width:\s*100%;[^}]*max-width:\s*925px;/s);
  assert.match(contactHtml, /<h2 style="[^"]*font-weight:700[^"]*">三步开始协作<\/h2>/);
  assert.match(contactHtml, /\.step-row:hover\s*{[^}]*background:\s*transparent/s);
  assert.match(contactHtml, /\.contact-steps-section\s*{[^}]*padding-bottom:\s*0/s);
  assert.match(contactHtml, /\.contact-steps\s*{[^}]*margin-top:\s*calc\(16px \+ var\(--contact-section-inset\)\)/s);
  assert.match(contactHtml, /\.step-row:last-child\s*{[^}]*padding-bottom:\s*20\.8px;[^}]*border-bottom:\s*0/s);
  assert.match(contactHtml, /\.contact-channels-section\s*{[^}]*padding-bottom:\s*0/s);
  assert.match(contactHtml, /\.channel-row:last-child\s*{[^}]*padding-bottom:\s*15\.6px/s);
  assert.match(contactHtml, /\.contact-side\s*\{[^}]*min-width:\s*0;[^}]*gap:\s*16px/s);
  assert.match(contactHtml, /\.contact-channels-section\s*\{[^}]*min-width:\s*0/s);
  assert.match(contactHtml, /\.channel-row\s*\{[^}]*min-width:\s*0/s);
  assert.match(contactHtml, /\[data-od-id="channel-email"\] > span:last-child\s*\{[^}]*min-width:\s*0;[^}]*font-size:\s*14px;[^}]*overflow-wrap:\s*anywhere/s);
  assert.doesNotMatch(contactHtml, /\.step-row:hover strong, \.step-row:hover p/);
  assert.match(contactHtml, /\.contact-form-column > form\.section\s*{[^}]*border:\s*0/s);
  assert.match(contactHtml, /\.contact-form-column \.form-status\s*\{[^}]*margin-top:\s*14px/s);
  assert.match(contactHtml, /<p class="form-status" data-form-status role="status" aria-live="polite" data-od-id="contact-status"><\/p>/);
  assert.doesNotMatch(contactHtml, /填写后可生成一封给 hello@creeper\.co 的邮件草稿。/);
});

test("contact sends the form through the website API and reserves the team route", () => {
  assert.match(contactHtml, /data-od-id="channel-email"><span class="rule">邮件<\/span><span>bonjour@creeperxmail\.dpdns\.org<\/span>/);
  assert.doesNotMatch(contactHtml, /href="mailto:bonjour@creeperxmail\.dpdns\.org"/);
  assert.match(contactHtml, /<span>24小时内<\/span>/);
  assert.doesNotMatch(contactHtml, /工作日 2 个工作日内/);
  assert.match(contactHtml, /data-od-id="channel-base"><span class="rule">地址<\/span><span>中国 · 长沙<\/span>/);
  assert.doesNotMatch(contactHtml, /data-od-id="channel-base"><span class="rule">所在<\/span>/);
  assert.match(contactHtml, /<span>中国 · 长沙<\/span>/);
  assert.match(docsHtml, /href="mailto:bonjour@creeperxmail\.dpdns\.org">bonjour@creeperxmail\.dpdns\.org<\/a>/);
  assert.match(contactHtml, /<form[^>]*novalidate[^>]*data-endpoint="\/api\/send-email"[^>]*data-success-dialog="contact-success-dialog"/);
  assert.match(contactHtml, /<input[^>]*id="name"[^>]*placeholder="如何称呼您"/);
  assert.match(contactHtml, /<label for="brief">您的需求<span aria-hidden="true"> \*<\/span><\/label>/);
  assert.match(contactHtml, /<textarea[^>]*id="brief"[^>]*data-label="您的需求"/);
  assert.doesNotMatch(contactHtml, /data-mailto=|data-subject=/);
  assert.match(contactHtml, /<button class="btn primary" type="submit"[^>]*>发送邮件<\/button>/);
  assert.match(contactHtml, /<a class="btn tertiary" href="\/team"[^>]*>更多沟通方式<\/a>/);
  assert.match(contactHtml, /name="website"[^>]*tabindex="-1"[^>]*autocomplete="off"/);
  assert.match(contactHtml, /data-form-status[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(siteRuntime, /var endpoint = form\.getAttribute\("data-endpoint"\)/);
  assert.match(siteRuntime, /fetch\(endpoint, \{\s*method: "POST"/s);
  assert.match(siteRuntime, /submitButton\.disabled = true/);
  assert.match(siteRuntime, /submitButton\.disabled = false/);
  assert.doesNotMatch(siteRuntime, /window\.location\.href = href|var mailto = form\.getAttribute/);
});

test("contact success resets the form and opens an accessible dialog", () => {
  assert.match(contactHtml, /<dialog class="contact-success-dialog"[^>]*id="contact-success-dialog"[^>]*data-form-success-dialog[^>]*aria-labelledby="contact-success-title"[^>]*aria-describedby="contact-success-description">/);
  assert.match(contactHtml, /<h2 id="contact-success-title">邮件已发送<\/h2>/);
  assert.match(contactHtml, /<p id="contact-success-description">我们会尽快回复。<\/p>/);
  assert.match(contactHtml, /<button class="btn primary" type="button" data-dialog-close>知道了<\/button>/);
  assert.match(siteRuntime, /form\.reset\(\)/);
  assert.match(siteRuntime, /form\.querySelectorAll\("select"\)\.forEach[\s\S]*?dispatchEvent\(new Event\("change", \{ bubbles: true \}\)\)/);
  assert.match(siteRuntime, /form\.querySelectorAll\("input, textarea, select"\)\.forEach[\s\S]*?fieldError\(input, ""\)/);
  assert.match(siteRuntime, /successDialog\.showModal\(\)/);
  assert.match(siteRuntime, /dialogClose\.focus\(\)/);
  assert.match(siteRuntime, /successDialog\.addEventListener\("close"[\s\S]*?submitButton\.focus\(\)/);
  assert.doesNotMatch(siteRuntime, /status\.className = "form-status is-ok"/);
});

test("pricing cards use independent paper-depth hover, a single brand CTA, and stable FAQ geometry", () => {
  assert.match(pricingHtml, /\.price-card\s*\{[^}]*--price-card-bg:\s*var\(--page\)[^}]*box-shadow:\s*none[^}]*transition:\s*background-color 350ms ease, border-color \.25s ease, box-shadow \.25s ease/s);
  assert.match(pricingHtml, /\.price-card:hover, \.price-card:focus-within\s*\{[^}]*border-color:\s*var\(--border-subtle\)[^}]*background:\s*var\(--price-card-bg\)[^}]*box-shadow:\s*0 8px 28px rgba\(0, 0, 0, \.08\)[^}]*transform:\s*none/s);
  assert.doesNotMatch(pricingHtml, /\.price-card\.featured:hover/);
  assert.match(pricingHtml, /data-od-id="plan-system-cta"[^>]*class="btn brand block"|class="btn brand block"[^>]*data-od-id="plan-system-cta"/);
  assert.match(siteCss, /\.btn\.brand\s*\{[^}]*--button-bg:\s*var\(--accent\)[^}]*font-family:\s*var\(--font-body\)[^}]*font-weight:\s*600/s);
  assert.match(pricingHtml, /table\.compare thead th\s*\{[^}]*background:\s*var\(--page\)[^}]*font-size:\s*16px/s);
  assert.doesNotMatch(pricingHtml, /table\.compare thead th:first-child/);
  assert.match(pricingHtml, /section\[data-od-id="pricing-faq"\]\s*\{\s*width:\s*min\(100%, 790px\);\s*\}/);
  assert.match(pricingHtml, /\.faq-list\s*\{[^}]*width:\s*100%;[^}]*min-width:\s*0/s);
});
