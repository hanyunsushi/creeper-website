import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const sourcePath = "app/components/OpenDesignAuthRuntime.tsx";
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

  assert.match(source, /user\.role === "admin"/);
  assert.match(source, /aria-haspopup="menu"/);
  assert.match(source, /aria-expanded={menuOpen}/);
  assert.match(source, /data-testid="auth-account-trigger"/);
  assert.match(source, /href="\/admin"[^>]*data-testid="auth-admin-link"/);
  assert.match(source, /role="menu"[^>]*data-testid="auth-account-menu"/);
  assert.match(source, /data-testid="auth-collaboration-cta"/);
  assert.match(source, /onKeyDown={handleKeyDown}/);
  assert.doesNotMatch(source, /href={`\$\{sub2PublicUrl\}\/profile`}/);
});

test("login submits agreement state and registration sends no promo code", () => {
  const source = readFileSync(sourcePath, "utf8");

  assert.match(source, /agreement_accepted:\s*getInput\(form, "agreement"\)\?\.checked === true/);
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
