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
