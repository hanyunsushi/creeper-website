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

test("the live Sub2 role controls whether the username opens the website admin", () => {
  const source = readFileSync(sourcePath, "utf8");

  assert.match(source, /session\.user\.role === "admin"/);
  assert.match(source, /href="\/admin"[^>]*data-testid="auth-session-name"/);
  assert.match(source, /<span className="nav-item auth-session-name" data-testid="auth-session-name">/);
  assert.doesNotMatch(source, /href={`\$\{sub2PublicUrl\}\/profile`}/);
  assert.doesNotMatch(source, /data-testid="auth-admin-link"/);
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
