import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const sourcePath = "app/components/OpenDesignAuthRuntime.tsx";
const topbarSourcePath = "app/lib/openDesignPage.ts";
const loginHtmlPath = "public/opendesign-landing/login.html";
const registerHtmlPath = "public/opendesign-landing/register.html";

test("OpenDesignAuthRuntime uses only same-origin BFF routes and no browser token storage", () => {
  const source = readFileSync(sourcePath, "utf8");

  for (const endpoint of [
    "/api/auth/settings",
    "/api/auth/login",
    "/api/auth/login/2fa",
    "/api/auth/register",
    "/api/auth/send-code",
    "/api/auth/me",
    "/api/auth/logout",
  ]) {
    assert.match(source, new RegExp(endpoint.replaceAll("/", "\\/")));
  }
  assert.doesNotMatch(source, /localStorage|sessionStorage/);
  assert.match(source, /data-testid="auth-logout"/);
});

test("the authenticated username opens a role-aware account menu", () => {
  const source = readFileSync(sourcePath, "utf8");
  const topbarSource = readFileSync(topbarSourcePath, "utf8");

  assert.match(source, /user\.role === "admin"/);
  assert.match(source, /aria-haspopup="menu"/);
  assert.match(source, /aria-expanded={menuOpen}/);
  assert.match(source, /data-testid="auth-account-trigger"/);
  assert.match(source, /href="\?edit=content"[^>]*data-testid="auth-admin-link"/);
  assert.match(source, /data-testid="auth-sub2-dashboard"/);
  assert.match(topbarSource, /<a class="mega-card" href="\?edit=content" role="menuitem" tabindex="-1" data-testid="auth-admin-link"><strong>编辑网站文案<\/strong><\/a>/);
  assert.match(topbarSource, /<a class="mega-card" href="\$\{escapeHtml\(`\$\{sub2PublicUrl\}\/admin\/dashboard`\)\}"/);
  assert.match(topbarSource, /sub2PublicUrl = getSub2PublicUrl\(\)/);
  assert.match(topbarSource, /data-testid="auth-logout"><strong>退出登录<\/strong><\/button>/);
  assert.match(source, /<strong>编辑网站文案<\/strong>/);
  assert.match(source, /<strong>退出登录<\/strong>/);
  assert.match(source, /Kreeper &amp; AI 后台/);
  assert.match(source, /getSettings\(\)[\s\S]*sub2_public_url/);
  assert.match(source, /role="menu"[^>]*data-testid="auth-account-menu"/);
  assert.match(source, /data-testid="auth-collaboration-cta"/);
  assert.match(source, /<a href="\/contact" data-od-id="nav-register-label">\{labels\.register\}<\/a>/);
  assert.match(source, /onKeyDown={handleKeyDown}/);
  assert.match(source, /od-account-menu-open/);
  assert.match(source, /od-mobile-nav-open/);
  assert.doesNotMatch(source, /href={`\$\{sub2PublicUrl\}\/profile`}/);
  assert.match(source, /const destination = next\?\.startsWith\("\/"\)[\s\S]*?: "\/";/);
  assert.doesNotMatch(source, /:\s*result\.user\?\.role === "admin" \?/);
});

test("the runtime starts from server-rendered account state before synchronizing the session", () => {
  const source = readFileSync(sourcePath, "utf8");

  assert.match(source, /useLayoutEffect/);
  assert.match(source, /initialUser \? \{ status: "authenticated", user: initialUser \} : \{ status: "anonymous" \}/);
  assert.match(source, /host\.replaceChildren\(\)/);
  assert.match(source, /sameUser\(current\.user, result\.user\)/);
});

test("the static Cloudflare shell can authorize inline editing after hydration", () => {
  const source = readFileSync("app/components/OpenDesignInlineContentEditor.tsx", "utf8");

  assert.match(source, /fetchJson<\{ user: AdminUser \}>\("\/api\/auth\/me"\)/);
  assert.match(source, /user\.role === "admin"/);
  assert.match(source, /setEnabled\(true\)/);
});

test("login submits agreement state and registration sends no promo code", () => {
  const source = readFileSync(sourcePath, "utf8");

  assert.match(source, /agreement_accepted:\s*getInput\(form, "agreement"\)\?\.checked === true/);
  assert.match(source, /请先阅读并同意相关条款后再继续。/);
  assert.match(source, /firstInvalid\?\.type === "checkbox"/);
  assert.doesNotMatch(source, /promo_code_enabled|data-auth-promo|promo_code/);
});

test("Turnstile is initialized for both login and registration when Sub2 enables it", () => {
  const source = readFileSync(sourcePath, "utf8");
  const loginHtml = readFileSync(loginHtmlPath, "utf8");
  const registerHtml = readFileSync(registerHtmlPath, "utf8");

  assert.match(loginHtml, /data-auth-turnstile[^>]*data-testid="login-turnstile"/);
  assert.match(registerHtml, /data-auth-turnstile[^>]*data-testid="register-turnstile"/);

  const turnstileSetup = source.indexOf("showSetting(turnstileContainer, settings.turnstile_enabled)");
  const loginBranch = source.indexOf('if (page === "login")');
  assert.ok(turnstileSetup >= 0 && turnstileSetup < loginBranch);
});
