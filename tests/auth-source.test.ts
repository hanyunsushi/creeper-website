import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const registerHtml = readFileSync("public/opendesign-landing/register.html", "utf8");
const loginHtml = readFileSync("public/opendesign-landing/login.html", "utf8");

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
  assert.match(registerHtml, /\.auth-main\s*{[^}]*align-items:\s*start/s);
  assert.match(registerHtml, /\.auth-main\s*{[^}]*overflow-y:\s*auto/s);
  assert.match(registerHtml, /\.auth-main\s*{[^}]*scrollbar-gutter:\s*stable/s);
  assert.match(registerHtml, /grid-template-rows:\s*minmax\(0, 1fr\)/);
  assert.match(registerHtml, /position:\s*fixed;\s*inset:\s*68px 0 0/);
  assert.match(registerHtml, /\.auth-main\s*{[^}]*min-height:\s*0/s);
  assert.match(registerHtml, /@media \(max-width:\s*960px\)\s*{[\s\S]*?\.auth-main\s*{[^}]*align-items:\s*start/s);
  assert.match(registerHtml, /min-height:\s*calc\(100svh - 68px\)/);
  assert.match(registerHtml, /\.auth-card\s*{[^}]*padding:\s*48px 0/s);
});

test("login agreement is a required form control", () => {
  assert.match(loginHtml, /<input[^>]*type="checkbox"[^>]*name="agreement"[^>]*required[^>]*data-testid="login-agreement"/);
});
