import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const readOptional = (path: string) => readFile(path, "utf8").catch(() => "");

test("OpenNext builds static assets for the lightweight Worker and D1 binding", async () => {
  const [packageJson, wrangler, openNext, migration] = await Promise.all([
    readOptional("package.json"),
    readOptional("wrangler.jsonc"),
    readOptional("open-next.config.ts"),
    readOptional("migrations/0001_website_content.sql"),
  ]);

  assert.match(packageJson, /@opennextjs\/cloudflare/);
  assert.match(packageJson, /"preview:cf"/);
  assert.match(packageJson, /"deploy:cf"/);
  assert.match(wrangler, /cloudflare\/worker\.ts/);
  assert.match(wrangler, /\.open-next\/assets/);
  assert.match(wrangler, /"run_worker_first"/);
  assert.match(wrangler, /"nodejs_compat"/);
  assert.match(wrangler, /"binding":\s*"WEBSITE_CONTENT"/);
  assert.match(openNext, /defineCloudflareConfig/);
  assert.match(migration, /CREATE TABLE website_content_documents/);
  assert.match(migration, /CREATE TRIGGER website_content_retain_previous/);
});

test("Cloudflare builds fetch the current D1 copy before static rendering", async () => {
  const packageJson = await readOptional("package.json");
  const exporter = await readOptional("scripts/export-d1-content-for-build.ts");
  assert.match(packageJson, /"sync:cf-content"/);
  assert.match(packageJson, /CLOUDFLARE_STATIC_BUILD=true/);
  assert.match(packageJson, /WEBSITE_CONTENT_PATH=\.wrangler\/content-build\.json/);
  assert.match(packageJson, /publish-cloudflare-static-pages\.ts/);
  assert.match(exporter, /WHERE slot = 'current'/);
  assert.match(exporter, /parseContentDocument/);
});

test("the native Worker keeps API routes small and injects live D1 content into HTML", async () => {
  const worker = await readOptional("cloudflare/worker.ts");
  assert.match(worker, /environment\.ASSETS\.fetch\(assetRequestFor\(request\)\)/);
  assert.match(worker, /index\.rsc/);
  assert.match(worker, /new HTMLRewriter\(\)/);
  assert.match(worker, /element\.setInnerContent\(value\)/);
  assert.match(worker, /configureWebsiteContentStore/);
  assert.match(worker, /POST \/api\/send-email/);
  assert.doesNotMatch(worker, /@opennextjs\/cloudflare|next\/server/);
});

test("Cloudflare Static Assets gives only stable or versioned resources immutable browser caching", async () => {
  const [headers, worker] = await Promise.all([
    readOptional("public/_headers"),
    readOptional("cloudflare/worker.ts"),
  ]);
  assert.match(headers, /\/_next\/static\/\*/);
  assert.match(headers, /\/fonts\/source-han\/\*/);
  assert.match(headers, /\/opendesign-landing\/css\/site\.css/);
  assert.match(headers, /\/opendesign-landing\/js\/site\.js/);
  assert.match(headers, /poster-41485e61e507b196\.jpg/);
  assert.match(headers, /Cache-Control: public, max-age=31536000, immutable/);
  assert.doesNotMatch(headers, /\/opendesign-landing\/assets\/\*/);
  assert.match(
    headers,
    /\/opendesign-landing\/anthropic-globe\/assets\/\*\s+Cache-Control: public, max-age=31536000, immutable/,
  );
  assert.match(
    headers,
    /\/opendesign-landing\/anthropic-globe\/fonts\/\*\s+Cache-Control: public, max-age=31536000, immutable/,
  );
  assert.match(
    headers,
    /\/opendesign-landing\/anthropic-globe\/worldTopoJson\.json\s+Cache-Control: public, max-age=31536000, immutable/,
  );
  assert.doesNotMatch(headers, /\/opendesign-landing\/anthropic-globe\/\*\s+Cache-Control:/);
  assert.doesNotMatch(worker, /withStaticAssetCacheHeaders/);
});

test("the homepage video keeps its URL while R2 serves byte ranges", async () => {
  const [worker, wrangler] = await Promise.all([
    readOptional("cloudflare/worker.ts"),
    readOptional("wrangler.jsonc"),
  ]);
  assert.match(wrangler, /"binding":\s*"WEBSITE_MEDIA"/);
  assert.match(wrangler, /"bucket_name":\s*"kreeper-website-media"/);
  assert.match(wrangler, /kimi-k3-intelligent-frontier-1080p-silent\.mp4/);
  assert.match(worker, /environment\.WEBSITE_MEDIA\.get/);
  assert.match(worker, /range: request\.headers/);
  assert.match(worker, /"content-range"/);
  assert.match(worker, /"accept-ranges", "bytes"/);
  assert.match(worker, /status: 416/);
  assert.doesNotMatch(worker, /object\.arrayBuffer\(\)/);
});

test("Cloudflare production vars keep auth on Sub2API and secure cookies", async () => {
  const wrangler = await readOptional("wrangler.jsonc");
  assert.match(wrangler, /"SUB2_API_BASE_URL":\s*"https:\/\/ai\.creeperxco\.cn\/api\/v1"/);
  assert.match(wrangler, /"SUB2_PUBLIC_URL":\s*"https:\/\/ai\.creeperxco\.cn"/);
  assert.match(wrangler, /"AUTH_COOKIE_SECURE":\s*"true"/);
  assert.doesNotMatch(wrangler, /RESEND_API_KEY\s*:/);
});

test("Worker routes remain dashboard-managed instead of Wrangler-managed", async () => {
  const wrangler = await readOptional("wrangler.jsonc");
  assert.doesNotMatch(wrangler, /"routes":\s*\[/);
  assert.doesNotMatch(wrangler, /"pattern":/);
  assert.doesNotMatch(wrangler, /"zone_name":/);
  assert.doesNotMatch(wrangler, /"custom_domain":\s*true/);
});

test("Docker remains available as an unchanged rollback path", async () => {
  const [compose, dockerfile] = await Promise.all([
    readOptional("docker-compose.yml"),
    readOptional("Dockerfile"),
  ]);
  assert.match(compose, /website_content:\/app\/data/);
  assert.match(compose, /WEBSITE_CONTENT_PATH:\s*\/app\/data\/content-overrides\.json/);
  assert.match(dockerfile, /CMD \["node", "server\.js"\]/);
});

test("the fixed light theme does not inject next-themes code into the Worker", async () => {
  const [layout, packageJson] = await Promise.all([
    readOptional("app/layout.tsx"),
    readOptional("package.json"),
  ]);
  assert.match(layout, /<html[^>]*className="light"/);
  assert.doesNotMatch(layout, /ThemeProvider|next-themes/);
  assert.doesNotMatch(packageJson, /"next-themes"/);
});
