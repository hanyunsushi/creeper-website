import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

test("the legacy admin route enters inline editing on the real homepage", () => {
  const page = readFileSync("app/admin/page.tsx", "utf8");

  assert.match(page, /import \{ redirect \} from "next\/navigation"/);
  assert.match(page, /const initialUser = await getInitialTopbarUser\(\)/);
  assert.match(page, /if \(!initialUser\) redirect\("\/login\?next=%2F%3Fedit%3Dcontent"\)/);
  assert.match(page, /if \(initialUser\.role !== "admin"\) redirect\("\/"\)/);
  assert.match(page, /redirect\("\/\?edit=content"\)/);
  assert.equal(existsSync("app/admin/AdminContentEditor.tsx"), false);
  assert.equal(existsSync("app/admin/admin.css"), false);
});

test("administrators edit registered copy directly on rendered pages", () => {
  const source = readFileSync("app/components/OpenDesignInlineContentEditor.tsx", "utf8");
  const baseLanding = readFileSync("app/components/OpenDesignBaseLanding.tsx", "utf8");
  const staticPage = readFileSync("app/components/OpenDesignStaticPage.tsx", "utf8");
  const globals = readFileSync("app/globals.css", "utf8");

  assert.match(baseLanding, /<OpenDesignInlineContentEditor scopes=\{\["global", "home"\]\} initialUser=\{initialUser\} \/>/);
  assert.match(staticPage, /<OpenDesignInlineContentEditor scopes=\{contentScopesForPage\(page\)\} initialUser=\{initialUser\} \/>/);
  assert.match(staticPage, /isContentScope\(page\) \? \["global", page\] : \["global"\]/);
  assert.match(readFileSync("app/lib/content/types.ts", "utf8"), /"team"/);
  const team = readFileSync("public/opendesign-landing/team.html", "utf8");
  for (const id of [
    "team-title",
    "team-lead",
    "team-openings-title",
    "team-capabilities-title",
    "team-process-title",
    "team-life-title",
    "team-support-title",
  ]) assert.match(team, new RegExp(`data-od-id="${id}"`));
  assert.match(source, /fetchJson<\{ user: AdminUser \}>\("\/api\/auth\/me"\)/);
  assert.match(source, /new URLSearchParams\(window\.location\.search\)\.get\("edit"\) === "content"/);
  assert.match(source, /initialUser\?\.role === "admin"/);
  assert.match(source, /document\.querySelectorAll<HTMLElement>\('\[data-od-id\]'\)/);
  assert.match(source, /element\.contentEditable = "true"/);
  assert.match(source, /\/api\/admin\/content\/\$\{scope\}/);
  assert.match(source, /method: "PUT"/);
  assert.match(source, /body: JSON\.stringify\(\{ overrides:/);
  assert.match(source, /beforeunload/);
  for (const testId of [
    "inline-content-editor",
    "inline-edit-save",
    "inline-edit-reset",
    "inline-edit-cancel",
    "inline-edit-exit",
  ]) {
    assert.match(source, new RegExp(`data-testid="${testId}"`));
  }
  assert.match(globals, /html\.od-content-editing \[data-content-editable="true"\]/);
  assert.match(globals, /\.od-inline-editor\s*\{[^}]*position:\s*fixed/s);
  assert.match(globals, /\.od-inline-editor\s*\{[^}]*border-radius:\s*16px/s);
  assert.match(globals, /@media \(max-width:\s*720px\)[\s\S]*\.od-inline-editor/s);
});

test("route classes no longer maintain a dedicated admin layout", () => {
  const routeClasses = readFileSync("app/components/RouteClassManager.tsx", "utf8");
  const globals = readFileSync("app/globals.css", "utf8");

  assert.doesNotMatch(routeClasses, /admin-route|pathname === "\/admin"/);
  assert.doesNotMatch(globals, /admin-route|admin-root/);
});
