import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import { POST as contactEmailRoute } from "../app/api/send-email/route";

const contactRequest = (body: unknown, origin = "http://website.test") =>
  new Request("http://website.test/api/send-email", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin,
    },
    body: JSON.stringify(body),
  });

const validContact = {
  name: "Alice",
  email: "alice@example.com",
  projectType: "内容创意",
  audience: "品牌客户",
  brief: "希望梳理内容策略并建立稳定的发布节奏。",
  website: "",
};

const jsonResponse = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json" },
});

test("contact email rejects requests when Resend is not configured", async (context) => {
  const previousKey = process.env.RESEND_API_KEY;
  const previousKeyFile = process.env.RESEND_API_KEY_FILE;
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY_FILE;
  context.after(() => {
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
    if (previousKeyFile === undefined) delete process.env.RESEND_API_KEY_FILE;
    else process.env.RESEND_API_KEY_FILE = previousKeyFile;
  });
  context.mock.method(globalThis, "fetch", async () => {
    throw new Error("Resend must not be called without credentials");
  });

  const response = await contactEmailRoute(contactRequest(validContact));
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.deepEqual(body, { error: "邮件发送服务尚未配置，请使用更多沟通方式。" });
});

test("contact email sends sanitized content to the fixed inbox", async (context) => {
  const resendKeys = [
    "RESEND_API_KEY",
    "RESEND_API_KEY_FILE",
    "RESEND_FROM",
    "RESEND_FROM_NAME",
  ] as const;
  const previous = Object.fromEntries(resendKeys.map((key) => [key, process.env[key]]));
  for (const key of resendKeys) delete process.env[key];
  process.env.RESEND_API_KEY = "resend-secret";
  context.after(() => {
    for (const key of resendKeys) {
      const value = previous[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  let requestUrl = "";
  let requestInit: RequestInit | undefined;
  context.mock.method(globalThis, "fetch", async (input: string | URL | Request, init?: RequestInit) => {
    requestUrl = String(input);
    requestInit = init;
    return jsonResponse({ id: "email-1" });
  });

  const response = await contactEmailRoute(contactRequest({
    ...validContact,
    name: "<script>alert(1)</script>",
    brief: "需要一个 <strong>可持续</strong> 的内容系统。",
  }));
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body, { message: "邮件已发送，我们会尽快回复。" });
  assert.equal(requestUrl, "https://api.resend.com/emails");
  assert.equal(new Headers(requestInit?.headers).get("authorization"), "Bearer resend-secret");
  const sentMail = JSON.parse(String(requestInit?.body)) as Record<string, unknown>;
  assert.equal(sentMail.from, "Kreeper & Co <bonjour@kreeper.cc>");
  assert.deepEqual(sentMail.to, ["bonjour@creeperxmail.dpdns.org"]);
  assert.equal(sentMail.reply_to, "alice@example.com");
  assert.match(String(sentMail.subject), /内容创意/);
  assert.match(String(sentMail.html), /您的需求/);
  assert.match(String(sentMail.html), /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(String(sentMail.html), /&lt;strong&gt;可持续&lt;\/strong&gt;/);
  assert.doesNotMatch(String(sentMail.html), /<script>|<strong>可持续<\/strong>/);
});

test("contact email reads the Resend key from a Docker secret file", async (context) => {
  const resendKeys = [
    "RESEND_API_KEY",
    "RESEND_API_KEY_FILE",
  ] as const;
  const previous = Object.fromEntries(resendKeys.map((key) => [key, process.env[key]]));
  const secretDir = await mkdtemp(path.join(tmpdir(), "website-resend-"));
  const secretFile = path.join(secretDir, "api-key");
  await writeFile(secretFile, "website-only-resend-key\n", { mode: 0o600 });

  for (const key of resendKeys) delete process.env[key];
  process.env.RESEND_API_KEY_FILE = secretFile;
  context.after(async () => {
    for (const key of resendKeys) {
      const value = previous[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await rm(secretDir, { recursive: true, force: true });
  });

  let authorization = "";
  context.mock.method(globalThis, "fetch", async (_input: string | URL | Request, init?: RequestInit) => {
    authorization = new Headers(init?.headers).get("authorization") ?? "";
    return jsonResponse({ id: "email-2" });
  });

  const response = await contactEmailRoute(contactRequest(validContact));

  assert.equal(response.status, 200);
  assert.equal(authorization, "Bearer website-only-resend-key");
});

test("contact email maps Resend API failures to a controlled error", async (context) => {
  const previousKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = "resend-secret";
  context.after(() => {
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
  });
  context.mock.method(globalThis, "fetch", async () =>
    jsonResponse({ message: "upstream failure" }, 500));

  const response = await contactEmailRoute(contactRequest(validContact));

  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: "邮件发送暂时失败，请稍后重试。" });
});

test("contact email rejects cross-origin, invalid and honeypot submissions", async () => {
  const crossOrigin = await contactEmailRoute(contactRequest(validContact, "http://attacker.test"));
  const invalid = await contactEmailRoute(contactRequest({ ...validContact, brief: "太短" }));
  const honeypot = await contactEmailRoute(contactRequest({ ...validContact, website: "https://spam.test" }));

  assert.equal(crossOrigin.status, 403);
  assert.equal(invalid.status, 400);
  assert.equal(honeypot.status, 400);
});
