import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("admin workbench follows the existing Open Design surface and action contract", () => {
  const source = readFileSync("app/admin/AdminContentEditor.tsx", "utf8");
  const page = readFileSync("app/admin/page.tsx", "utf8");
  const css = readFileSync("app/admin/admin.css", "utf8");
  const routeClasses = readFileSync("app/components/RouteClassManager.tsx", "utf8");
  const globals = readFileSync("app/globals.css", "utf8");

  assert.match(css, /--admin-page:\s*#faf9f5/);
  assert.match(css, /--admin-section:\s*#f0eee6/);
  assert.match(css, /--admin-focus:\s*#2c84db/);
  assert.doesNotMatch(css, /border-left:\s*[2-9]px\s+solid\s+#d97757/i);
  assert.match(css, /\.admin-shell\s*{[^}]*width:\s*100%/s);
  assert.match(css, /\.admin-shell\s*{[^}]*margin:\s*0/s);
  assert.match(css, /\.admin-rail\s*{[^}]*background:\s*var\(--admin-page\)/s);
  assert.match(css, /\.admin-rail\s*{[^}]*border-right:\s*1px solid var\(--admin-border\)/s);
  assert.match(css, /\.admin-rail__groups button\s*{[^}]*min-height:\s*32px/s);
  assert.match(css, /\.admin-rail__groups button\s*{[^}]*border-radius:\s*8px/s);
  assert.match(css, /\.admin-rail__groups button:hover\s*{[^}]*background:\s*var\(--admin-section\)/s);
  assert.match(css, /\.admin-rail__groups button\.is-active\s*{[^}]*background:\s*var\(--admin-section\)/s);
  assert.doesNotMatch(css, /\.admin-button(?:--primary|--secondary|--tiny)?/);
  assert.doesNotMatch(css, /\.admin-rail__groups button[^{]*:hover[^}]*transform\s*:/s);
  assert.match(source, /className="btn tiny"/);
  assert.match(source, /className="btn primary"/);
  assert.match(source, /className="btn secondary"/);
  assert.match(page, /import \{ CANONICAL_TOPBAR \} from "\.\.\/lib\/openDesignPage"/);
  assert.match(page, /dangerouslySetInnerHTML=\{\{ __html: CANONICAL_TOPBAR \}\}/);
  assert.match(page, /<OpenDesignAuthRuntime page="admin" \/>/);
  assert.doesNotMatch(page, /className="topbar admin-topbar"|admin-site-return|返回网站/);
  assert.match(routeClasses, /"admin-route"/);
  assert.match(routeClasses, /pathname === "\/admin"/);
  assert.match(globals, /html\.admin-route[\s\S]*overflow-y:\s*auto\s*!important/);
  assert.match(globals, /body\.admin-route[\s\S]*overflow:\s*visible\s*!important/);
  assert.match(source, /data-testid="admin-save"/);
  assert.match(source, /data-testid="admin-preview"/);
  assert.match(source, /data-testid="admin-page-select"/);
  assert.match(source, /data-testid={`admin-field-/);
  assert.match(source, /\/api\/admin\/content\//);
  assert.match(source, /\/api\/auth\/me/);
  for (const testId of [
    "admin-sub2-login",
    "admin-gate-return",
    "admin-sub2-dashboard",
    "admin-logout",
    "admin-preview",
    "admin-save",
  ]) {
    assert.match(source, new RegExp(`data-testid="${testId}"`));
  }
});
