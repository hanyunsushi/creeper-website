import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const compose = readFileSync("docker-compose.yml", "utf8");
const envExample = readFileSync(".env.example", "utf8");
const dockerfile = readFileSync("Dockerfile", "utf8");

test("compose mounts persistent website content storage", () => {
  assert.match(compose, /website_content:\/app\/data/);
  assert.match(compose, /^volumes:\s*\n\s+website_content:\s*$/m);
  assert.match(compose, /WEBSITE_CONTENT_PATH:\s*\/app\/data\/content-overrides\.json/);
  assert.match(dockerfile, /mkdir -p \/app\/data/);
  assert.match(dockerfile, /chown nextjs:nodejs \/app\/data/);
  assert.ok(dockerfile.indexOf("chown nextjs:nodejs /app/data") < dockerfile.indexOf("USER nextjs"));
});

test("runtime configuration declares the Sub2 auth boundary without tokens", () => {
  for (const key of ["SUB2_API_BASE_URL", "SUB2_PUBLIC_URL", "AUTH_COOKIE_SECURE"]) {
    assert.match(compose, new RegExp(`\\b${key}:`));
    assert.match(envExample, new RegExp(`^${key}=`, "m"));
  }

  assert.doesNotMatch(compose, /ACCESS_TOKEN|REFRESH_TOKEN/);
  assert.doesNotMatch(envExample, /ACCESS_TOKEN|REFRESH_TOKEN/);
});

test("contact mail defaults use the public contact inbox", () => {
  assert.match(compose, /SMTP_HOST:\s*\$\{SMTP_HOST:-smtp\.resend\.com\}/);
  assert.match(compose, /SMTP_PORT:\s*\$\{SMTP_PORT:-587\}/);
  assert.match(compose, /SMTP_USERNAME:\s*\$\{SMTP_USERNAME:-resend\}/);
  assert.match(compose, /SMTP_FROM:\s*\$\{SMTP_FROM:-bonjour@kreeper\.cc\}/);
  assert.match(compose, /CONTACT_EMAIL_TO:\s*\$\{CONTACT_EMAIL_TO:-bonjour@creeperxmail\.dpdns\.org\}/);
  assert.match(envExample, /^SMTP_HOST=smtp\.resend\.com$/m);
  assert.match(envExample, /^SMTP_PORT=587$/m);
  assert.match(envExample, /^SMTP_USERNAME=resend$/m);
  assert.match(envExample, /^SMTP_FROM=bonjour@kreeper\.cc$/m);
  assert.match(envExample, /^CONTACT_EMAIL_TO=bonjour@creeperxmail\.dpdns\.org$/m);
});

test("website mounts its Resend credential as an independent Docker secret", () => {
  assert.match(compose, /SMTP_PASSWORD_FILE:\s*\/run\/secrets\/website_resend_smtp_password/);
  assert.doesNotMatch(compose, /^\s+SMTP_PASSWORD:\s/m);
  assert.match(compose, /secrets:\s*\n\s+-\s+source:\s*website_resend_smtp_password\s*\n\s+target:\s*website_resend_smtp_password/s);
  assert.match(compose, /^secrets:\s*\n\s+website_resend_smtp_password:\s*\n\s+file:\s*\$\{WEBSITE_RESEND_SECRET_FILE:-\/Users\/hinaw\/website-secrets\/website-resend-smtp-password\}/m);
  assert.match(envExample, /^SMTP_PASSWORD_FILE=\/run\/secrets\/website_resend_smtp_password$/m);
  assert.match(envExample, /^WEBSITE_RESEND_SECRET_FILE=\/Users\/hinaw\/website-secrets\/website-resend-smtp-password$/m);
});
