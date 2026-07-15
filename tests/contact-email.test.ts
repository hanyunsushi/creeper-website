import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import nodemailer from "nodemailer";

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

test("contact email rejects requests when SMTP is not configured", async (context) => {
  const previousUser = process.env.EMAIL_USER;
  const previousPass = process.env.EMAIL_PASS;
  delete process.env.EMAIL_USER;
  delete process.env.EMAIL_PASS;
  context.after(() => {
    if (previousUser === undefined) delete process.env.EMAIL_USER;
    else process.env.EMAIL_USER = previousUser;
    if (previousPass === undefined) delete process.env.EMAIL_PASS;
    else process.env.EMAIL_PASS = previousPass;
  });
  context.mock.method(nodemailer, "createTransport", () => {
    throw new Error("SMTP transport must not be created without credentials");
  });

  const response = await contactEmailRoute(contactRequest(validContact));
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.deepEqual(body, { error: "邮件发送服务尚未配置，请使用更多沟通方式。" });
});

test("contact email sends sanitized content to the fixed inbox", async (context) => {
  const smtpKeys = [
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USERNAME",
    "SMTP_PASSWORD",
    "SMTP_FROM",
    "SMTP_FROM_NAME",
    "SMTP_USE_TLS",
    "EMAIL_USER",
    "EMAIL_PASS",
  ] as const;
  const previous = Object.fromEntries(smtpKeys.map((key) => [key, process.env[key]]));
  for (const key of smtpKeys) delete process.env[key];
  process.env.SMTP_PASSWORD = "resend-secret";
  context.after(() => {
    for (const key of smtpKeys) {
      const value = previous[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  let transportConfig: Record<string, unknown> | undefined;
  let sentMail: Record<string, unknown> | undefined;
  context.mock.method(nodemailer, "createTransport", (config: Record<string, unknown>) => {
    transportConfig = config;
    return {
      sendMail: async (options: Record<string, unknown>) => {
        sentMail = options;
      },
    } as never;
  });

  const response = await contactEmailRoute(contactRequest({
    ...validContact,
    name: "<script>alert(1)</script>",
    brief: "需要一个 <strong>可持续</strong> 的内容系统。",
  }));
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body, { message: "邮件已发送，我们会尽快回复。" });
  assert.equal(transportConfig?.host, "smtp.resend.com");
  assert.equal(transportConfig?.port, 587);
  assert.equal(transportConfig?.secure, false);
  assert.equal(transportConfig?.requireTLS, true);
  assert.deepEqual(transportConfig?.auth, { user: "resend", pass: "resend-secret" });
  assert.deepEqual(sentMail?.from, { name: "Kreeper & Co", address: "bonjour@kreeper.cc" });
  assert.equal(sentMail?.to, "bonjour@creeperxmail.dpdns.org");
  assert.equal(sentMail?.replyTo, "alice@example.com");
  assert.match(String(sentMail?.subject), /内容创意/);
  assert.match(String(sentMail?.html), /您的需求/);
  assert.match(String(sentMail?.html), /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(String(sentMail?.html), /&lt;strong&gt;可持续&lt;\/strong&gt;/);
  assert.doesNotMatch(String(sentMail?.html), /<script>|<strong>可持续<\/strong>/);
});

test("contact email reads the SMTP password from a Docker secret file", async (context) => {
  const smtpKeys = [
    "SMTP_PASSWORD",
    "SMTP_PASSWORD_FILE",
    "EMAIL_PASS",
  ] as const;
  const previous = Object.fromEntries(smtpKeys.map((key) => [key, process.env[key]]));
  const secretDir = await mkdtemp(path.join(tmpdir(), "website-resend-"));
  const secretFile = path.join(secretDir, "smtp-password");
  await writeFile(secretFile, "website-only-resend-key\n", { mode: 0o600 });

  for (const key of smtpKeys) delete process.env[key];
  process.env.SMTP_PASSWORD_FILE = secretFile;
  context.after(async () => {
    for (const key of smtpKeys) {
      const value = previous[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await rm(secretDir, { recursive: true, force: true });
  });

  let transportConfig: Record<string, unknown> | undefined;
  context.mock.method(nodemailer, "createTransport", (config: Record<string, unknown>) => {
    transportConfig = config;
    return { sendMail: async () => undefined } as never;
  });

  const response = await contactEmailRoute(contactRequest(validContact));

  assert.equal(response.status, 200);
  assert.deepEqual(transportConfig?.auth, {
    user: "resend",
    pass: "website-only-resend-key",
  });
});

test("contact email rejects cross-origin, invalid and honeypot submissions", async () => {
  const crossOrigin = await contactEmailRoute(contactRequest(validContact, "http://attacker.test"));
  const invalid = await contactEmailRoute(contactRequest({ ...validContact, brief: "太短" }));
  const honeypot = await contactEmailRoute(contactRequest({ ...validContact, website: "https://spam.test" }));

  assert.equal(crossOrigin.status, 403);
  assert.equal(invalid.status, 400);
  assert.equal(honeypot.status, 400);
});
