import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const registerHtml = readFileSync("public/opendesign-landing/register.html", "utf8");
const loginHtml = readFileSync("public/opendesign-landing/login.html", "utf8");
const contactHtml = readFileSync("public/opendesign-landing/contact.html", "utf8");
const pricingHtml = readFileSync("public/opendesign-landing/pricing.html", "utf8");
const siteCss = readFileSync("public/opendesign-landing/css/site.css", "utf8");
const siteRuntime = readFileSync("public/opendesign-landing/js/site.js", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const manifest = readFileSync("public/manifest.webmanifest", "utf8");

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
  assert.match(layout, /site-logo\.png\?v=10/);
});

test("installed app icons use an opaque background and a fresh cache version", () => {
  assert.match(layout, /apple-touch-icon\.png\?v=11/);
  assert.match(layout, /manifest\.webmanifest\?v=11/);
  assert.match(manifest, /icon-192\.png\?v=11/);
  assert.match(manifest, /icon-512\.png\?v=11/);
  for (const icon of ["public/apple-touch-icon.png", "public/icon-192.png", "public/icon-512.png"]) {
    assert.equal(pngHasTransparency(icon), false, `${icon} must have an opaque app-icon background`);
  }
});

test("contact emphasizes the collaboration heading without step highlight effects", () => {
  assert.match(contactHtml, /<div class="page-wrapper contact-hero-wrapper">[\s\S]*?<h1[^>]*>察势知微，<br>偕行成事。<\/h1>/);
  assert.match(contactHtml, /\.contact-hero-wrapper\s*\{[^}]*width:\s*100%;[^}]*max-width:\s*925px;/s);
  assert.match(contactHtml, /<h2 style="[^"]*font-weight:700[^"]*">三步开始协作<\/h2>/);
  assert.match(contactHtml, /\.step-row:hover\s*{[^}]*background:\s*transparent/s);
  assert.doesNotMatch(contactHtml, /\.step-row:hover strong, \.step-row:hover p/);
  assert.match(contactHtml, /\.contact-form-column > form\.section\s*{[^}]*border:\s*0/s);
  assert.match(contactHtml, /<p class="form-status" data-form-status data-od-id="contact-status"><\/p>/);
  assert.doesNotMatch(contactHtml, /填写后可生成一封给 hello@creeper\.co 的邮件草稿。/);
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
