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
});

test("login and registration are owned by the real auth runtime", () => {
  assert.match(loginHtml, /data-auth-form="login"/);
  assert.doesNotMatch(loginHtml, /data-success="验证通过/);
  assert.doesNotMatch(registerHtml, /data-success="账户信息已通过校验/);
});

test("registration stays top-aligned and reachable on short viewports", () => {
  assert.match(registerHtml, /\.auth-main\s*{[^}]*align-items:\s*start/s);
  assert.match(registerHtml, /@media \(max-height:\s*760px\)/);
  assert.match(registerHtml, /min-height:\s*calc\(100svh - 68px\)/);
  assert.match(registerHtml, /padding:\s*24px\s+clamp\(20px, 4vw, 44px\)/);
});
