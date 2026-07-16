import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("admin workbench follows the existing Open Design surface and action contract", () => {
  const source = readFileSync("app/admin/AdminContentEditor.tsx", "utf8");
  const page = readFileSync("app/admin/page.tsx", "utf8");
  const css = readFileSync("app/admin/admin.css", "utf8");
  const routeClasses = readFileSync("app/components/RouteClassManager.tsx", "utf8");
  const globals = readFileSync("app/globals.css", "utf8");
  const siteCss = readFileSync("public/opendesign-landing/css/site.css", "utf8");

  assert.match(css, /--admin-page:\s*#faf9f5/);
  assert.match(css, /--admin-section:\s*#f0eee6/);
  assert.match(css, /--admin-focus:\s*#2c84db/);
  assert.doesNotMatch(css, /border-left:\s*[2-9]px\s+solid\s+#d97757/i);
  assert.match(css, /\.admin-shell\s*{[^}]*width:\s*100%/s);
  assert.match(css, /\.admin-shell\s*{[^}]*margin:\s*0/s);
  assert.match(css, /\.admin-rail\s*{[^}]*background:\s*var\(--admin-page\)/s);
  assert.match(css, /\.admin-shell\s*{[^}]*position:\s*relative;[^}]*grid-template-columns:\s*220px minmax\(0, 1fr\);[^}]*gap:\s*clamp\(24px, 3vw, 40px\);[^}]*padding:\s*36px clamp\(20px, 2\.5vw, 40px\) 0/s);
  assert.match(css, /\.admin-shell::before\s*{[^}]*top:\s*0;[^}]*bottom:\s*0;[^}]*left:\s*calc\(clamp\(20px, 2\.5vw, 40px\) \+ 220px\)/s);
  assert.match(css, /\.admin-rail\s*{[^}]*position:\s*sticky;[^}]*top:\s*104px;[^}]*padding:\s*8px 22px 0 0/s);
  assert.match(css, /\.admin-rail\s*{[^}]*overflow:\s*visible;[^}]*border:\s*0/s);
  assert.doesNotMatch(css, /\.admin-rail\s*{[^}]*overflow-y:\s*auto/s);
  assert.match(css, /\.admin-rail__groups button\s*{[^}]*min-height:\s*32px/s);
  assert.match(css, /\.admin-rail__groups button\s*{[^}]*font-size:\s*14px/s);
  assert.match(css, /\.admin-rail__groups button\s*{[^}]*border-radius:\s*8px/s);
  assert.match(css, /\.admin-rail__groups button:hover\s*{[^}]*background:\s*var\(--admin-section\)/s);
  assert.match(css, /\.admin-rail__groups button\.is-active\s*{[^}]*background:\s*var\(--admin-section\)/s);
  assert.doesNotMatch(css, /\.admin-button(?:--primary|--secondary|--tiny)?/);
  assert.doesNotMatch(css, /\.admin-rail__groups button[^{]*:hover[^}]*transform\s*:/s);
  assert.match(source, /className="btn tiny"/);
  assert.match(source, /className="btn primary"/);
  assert.match(source, /className="btn secondary"/);
  assert.match(page, /import \{ addTopbarPageTitle, getCanonicalTopbar \} from "\.\.\/lib\/openDesignPage"/);
  assert.match(page, /const initialUser = await getInitialTopbarUser\(\)/);
  assert.match(page, /const topbar = addTopbarPageTitle\(await getCanonicalTopbar\(initialUser\), "后台", "admin-topbar-title"\)/);
  assert.match(page, /dangerouslySetInnerHTML=\{\{ __html: topbar \}\}/);
  assert.match(siteCss, /\.topbar-page-title\s*{[^}]*position:\s*absolute;[^}]*left:\s*clamp\(20px, 2\.5vw, 40px\);[^}]*font-size:\s*28px/s);
  assert.match(page, /admin-topbar-title/);
  assert.match(page, /<OpenDesignAuthRuntime page="admin" initialUser=\{initialUser\} \/>/);
  assert.doesNotMatch(page, /className="topbar admin-topbar"|admin-site-return|返回网站/);
  assert.match(routeClasses, /"admin-route"/);
  assert.match(routeClasses, /pathname === "\/admin"/);
  assert.match(globals, /html\.admin-route[\s\S]*overflow-y:\s*auto\s*!important/);
  assert.match(globals, /body\.admin-route[\s\S]*overflow:\s*visible\s*!important/);
  assert.match(globals, /body\.admin-route main\.overflow-x-hidden\s*{[^}]*overflow:\s*visible\s*!important/s);
  assert.match(globals, /\.admin-route \.topbar,[\s\S]*position:\s*fixed !important/s);
  assert.match(globals, /\.admin-route \.topbar,[\s\S]*background-color:\s*var\(--page\) !important/s);
  assert.match(
    globals,
    /html\.admin-route \.topbar,\s*body:has\(\.admin-root\) \.topbar\s*{[^}]*border-bottom:\s*1px solid var\(--border-faint\) !important/s,
  );
  assert.match(globals, /\.admin-route \.admin-root,[\s\S]*padding-top:\s*68px/s);
  assert.doesNotMatch(css, /admin-topbar-host/);
  assert.match(source, /data-testid="admin-save"/);
  assert.match(source, /data-testid="admin-preview"/);
  assert.match(source, /data-testid="admin-page-select"/);
  assert.match(source, /function AdminScopePicker/);
  assert.match(css, /\.admin-select__menu/);
  assert.match(source, /data-testid={`admin-field-/);
  assert.match(source, /\/api\/admin\/content\//);
  assert.match(source, /\/api\/auth\/me/);
  for (const testId of [
    "admin-sub2-login",
    "admin-gate-return",
    "admin-preview",
    "admin-save",
  ]) {
    assert.match(source, new RegExp(`data-testid="${testId}"`));
  }
  assert.doesNotMatch(source, /admin-toolbar|admin-sub2-dashboard|admin-logout/);
  assert.doesNotMatch(source, /admin-rail__identity/);
  const accountRuntime = readFileSync("app/components/OpenDesignAuthRuntime.tsx", "utf8");
  assert.match(accountRuntime, /data-testid="auth-sub2-dashboard"/);
});

test("admin loads the same local Lottie player before the shared topbar runtime", () => {
  const adminPage = readFileSync("app/admin/page.tsx", "utf8");
  assert.match(adminPage, /<Script src="\/opendesign-landing\/js\/lottie\.min\.js" strategy="beforeInteractive" \/>/);
  assert.match(adminPage, /<Script src="\/opendesign-landing\/js\/site\.js\?v=20260716-3" strategy="afterInteractive" \/>/);
});
