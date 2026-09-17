import { access, lstat } from "node:fs/promises";
import path from "node:path";
import { portalUpdates } from "./sync-docs-portal.mjs";

const root = process.cwd();
const canonicalRoot = path.join(root, "app", "static");
const requiredFiles = [
  "index.html",
  "contact/index.html",
  "docs/index.html",
  "login/index.html",
  "register/index.html",
  "pricing/index.html",
  "team/index.html",
  "portrait-final.css",
  "pillars-narrow.js",
  "video-exit-narrow.js",
  "whoweare-narrow.js",
];

await access(canonicalRoot);
for (const file of requiredFiles) await access(path.join(canonicalRoot, file));

try {
  await lstat(path.join(root, "cf-runtime", "static"));
  throw new Error("cf-runtime/static must not exist; app/static is the only frontend directory");
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
}

console.log(`Canonical static source: ${path.relative(root, canonicalRoot)}`);
const stalePortal = await portalUpdates();
if (stalePortal.size) throw new Error(`Docs portal assets are out of sync: ${[...stalePortal.keys()].join(", ")}`);
console.log(`Verified ${requiredFiles.length} required frontend files; no OpenNext asset build is used.`);
