import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("admin workbench follows the existing Open Design surface and action contract", () => {
  const source = readFileSync("app/admin/AdminContentEditor.tsx", "utf8");
  const page = readFileSync("app/admin/page.tsx", "utf8");
  const css = readFileSync("app/admin/admin.css", "utf8");

  assert.match(css, /--admin-page:\s*#faf9f5/);
  assert.match(css, /--admin-section:\s*#f0eee6/);
  assert.match(css, /--admin-focus:\s*#2c84db/);
  assert.doesNotMatch(css, /border-left:\s*[2-9]px\s+solid\s+#d97757/i);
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
  for (const testId of [
    "admin-brand-home",
    "admin-nav-services",
    "admin-nav-method",
    "admin-nav-pricing",
    "admin-nav-docs",
    "admin-nav-contact",
    "admin-return-site",
  ]) {
    assert.match(page, new RegExp(`data-testid="${testId}"`));
  }
});
