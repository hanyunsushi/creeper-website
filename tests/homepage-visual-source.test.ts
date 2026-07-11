import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const homepage = readFileSync("public/opendesign-landing/index.html", "utf8");
const siteCss = readFileSync("public/opendesign-landing/css/site.css", "utf8");
const globals = readFileSync("app/globals.css", "utf8");
const topbar = readFileSync("app/lib/openDesignPage.ts", "utf8");

test("canonical service dropdown is title-only and account actions use a right-aligned underline menu", () => {
  const topbarStart = topbar.indexOf("export const CANONICAL_TOPBAR");
  const topbarEnd = topbar.indexOf("export const CANONICAL_FOOTER");
  const canonicalTopbar = topbar.slice(topbarStart, topbarEnd);

  assert.doesNotMatch(canonicalTopbar, /<small|nav-service-(?:sprint|system|partner)-copy/);
  assert.match(siteCss, /\.auth-account-panel\s*{[^}]*right:\s*0/s);
  assert.match(siteCss, /\.auth-account-panel\s*{[^}]*left:\s*auto/s);
  assert.match(siteCss, /\.auth-account-panel a:hover[\s\S]*text-decoration:\s*underline/s);
  assert.doesNotMatch(siteCss, /\.auth-account-panel a:hover[\s\S]{0,240}background:\s*var\(--section\)/s);
});

test("homepage workbench and proof cards follow the unboxed paper treatment", () => {
  assert.doesNotMatch(homepage, /class="status-pill"|诊断中/);
  assert.match(homepage, /\.panel-list\s*{[^}]*background:\s*transparent/s);
  assert.match(homepage, /\.panel-row\s*{[^}]*background:\s*transparent/s);
  assert.match(homepage, /\.proof-strip\s*{[^}]*gap:\s*clamp\(/s);
  assert.match(homepage, /\.proof-strip\s*{[^}]*background:\s*transparent/s);
  assert.match(homepage, /\.proof-item\s*{[^}]*border:\s*1px solid var\(--border-subtle\)/s);
  assert.match(homepage, /\.proof-item:hover[^{]*{[^}]*box-shadow:/s);
});

test("homepage spacing and video tab indicators stay aligned with the reference", () => {
  assert.match(siteCss, /\.shell\s*{[^}]*max-width:\s*var\(--container\)/s);
  assert.match(siteCss, /\.shell\s*{[^}]*padding:\s*40px clamp\(20px, 4vw, 44px\) 72px/s);
  assert.match(siteCss, /\.page-wrapper\s*{[^}]*max-width:\s*calc\(var\(--container\) \+ 88px\)/s);
  assert.doesNotMatch(homepage, /data-od-id="logo-strip"|与创业公司、文旅项目、独立空间与创作者共创/);
  assert.match(homepage, /\.hero\s*{[^}]*min-height:\s*calc\(100svh - 68px\)/s);
  assert.match(homepage, /\.hero\s*{[^}]*align-items:\s*center/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab-bar\s*{[^}]*grid-column:\s*2/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab-bar\s*{[^}]*transform:\s*scaleX\(1\)/s);
  assert.match(globals, /\.od-video-showcase \.lead-showcase__tab\.is-active \.lead-showcase__tab-num\s*{[^}]*color:\s*var\(--color-ivory-light\)/s);
  assert.match(globals, /\.od-video-showcase__player\s*{[^}]*inset:\s*2\.4rem 0 0/s);
  assert.match(globals, /\.od-video-showcase__launch-shell-bar span:nth-child\(2\)[^{]*{[^}]*#febc2e/s);
});
