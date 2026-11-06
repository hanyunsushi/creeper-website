import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import test from "node:test";
import vm from "node:vm";
import { load } from "cheerio";
import { docsArticles } from "../app/lib/docsArticles";
import { getCanonicalTopbarMarkup } from "../app/lib/openDesignPage";

const authFile = "app/static/_next/static/chunks/3250-40e9f57c9b26424e.js";
const auth = readFileSync(authFile, "utf8");
const authVersion = createHash("sha256").update(auth).digest("hex").slice(0, 12);
const home = load(readFileSync("app/static/index.html", "utf8"));
const nav = (document: ReturnType<typeof load>) => document('[data-od-id="main-nav"] a')
  .map((_index, element) => `${document(element).attr("href")}:${document(element).text().trim()}`).get();

test("authenticated and anonymous headers both retain the global menu mount", () => {
  assert.equal(auth.match(/"data-od-id":"header-split-cta"/g)?.length, 2);
});

test("Console follows Services as a plain navigation link across sessions and static hydration", () => {
  const expectNavigation = (document: ReturnType<typeof load>) => {
    const entry = document('[data-od-id="nav-console"]');
    assert.equal(entry.length, 1);
    assert.equal(entry.attr("href"), "https://console.kreeper.cc/");
    assert.equal(entry.attr("class"), "nav-item");
    assert.equal(entry.parent().attr("data-od-id"), "main-nav");
    assert.equal(entry.prev().attr("data-od-id"), "nav-services");
    assert.equal(entry.next().attr("data-od-id"), "nav-method");
  };
  for (const user of [null, { id: 1, username: "reader", email: "reader@example.test", role: "user" as const },
    { id: 2, username: "editor", email: "editor@example.test", role: "admin" as const }]) {
    expectNavigation(load(getCanonicalTopbarMarkup(user)));
  }
  for (const route of ["", "/docs", "/docs/personal-ip", "/pricing", "/contact", "/team", "/login"]) {
    const source = readFileSync(`app/static${route}/index.html`, "utf8");
    expectNavigation(load(source));
    assert.match(source, /nav-console[\s\S]*self\.__next_f/);
  }
});

test("docs root mounts the same menu module and styles as article pages", () => {
  const source = readFileSync("app/static/docs/index.html", "utf8");
  const document = load(source);
  assert.equal(document('script[src*="582-18589da001e7fbe8.js"]').length, 1);
  assert.equal(document('script[src*="0b0944fb-d57513d939cb95f0.js"]').length, 1);
  assert.equal(document('link[href*="f831a1b7a053902b.css"]').length, 1);
  assert.match(source, /I\[5767,/);
  assert.match(source, /\$Lff/);
  const layout = readFileSync("app/static/_next/static/chunks/app/layout-fcdb5618e5534e8d.js", "utf8");
  assert.match(layout, /has-staggered-menu/);
  const menuModule = (source: string) => {
    const context = { self: { webpackChunk_N_E: [] as Array<[number[], Record<number, Function>]> } };
    vm.runInNewContext(source, context);
    return context.self.webpackChunk_N_E[0][1][5767].toString();
  };
  assert.equal(menuModule(layout), menuModule(readFileSync("app/static/_next/static/chunks/app/layout-c7655b8c1aff5e8e.js", "utf8")));
});

test("pricing scripts and Flight imports use the same revised billing chunk", () => {
  for (const route of ["pricing", "pricing-v1"]) {
    const asset = `app/static/_next/static/chunks/app/${route}/page-8ed43470c351df48.js`;
    const chunk = readFileSync(asset, "utf8");
    const digest = createHash("sha256").update(chunk).digest("hex").slice(0, 12);
    const source = readFileSync(`app/static/${route}/index.html`, "utf8");
    const document = load(source);
    assert.match(chunk, /children:"月度计费"/);
    assert.doesNotMatch(chunk, /children:"单次合作"/);
    assert.equal(document(`script[src*="app/${route}/page-"]`).attr("src"), `/_next/static/chunks/app/${route}/page-8ed43470c351df48.js?portal=${digest}`);
    const stream = document("script").toArray().map(element => document(element).html() ?? "")
      .filter(text => text.startsWith("self.__next_f.push("))
      .map(text => JSON.parse(text.slice("self.__next_f.push(".length, -1)))
      .filter(row => row[0] === 1).map(row => row[1]).join("");
    const imports = stream.match(new RegExp(`static/chunks/app/${route}/page-8ed43470c351df48\\.js[^"\\s]*`, "g")) ?? [];
    assert.ok(imports.length > 0);
    assert.ok(imports.every(url => url.endsWith(`?portal=${digest}`)));
  }
});

test("portal output edits preserve Flight UTF-8 lengths and dollar references", async () => {
  const { transformDocument, transformFlight } = await import("../scripts/sync-docs-portal.mjs");
  const text = "中文 $& </script>";
  const stream = `1:T${Buffer.byteLength(text).toString(16)},${text}2:["$","a",null,{"children":"旧标题"}]\n`;
  const replaced = transformFlight(stream, (value: string) => value.replace("旧标题", "文档"));
  assert.equal(transformFlight(replaced, (value: string) => value), replaced);
  const html = `<html><body><script>self.__next_f.push(${JSON.stringify([1, stream]).replace(/</g, "\\u003c")})</script></body></html>`;
  const result = transformDocument(html, (value: string) => value.replace("旧标题", "文档"));
  assert.equal(load(result)("script").length, 1);
  const payload = JSON.parse(load(result)("script").html()!.slice("self.__next_f.push(".length, -1));
  assert.equal(payload[1], replaced);
});

for (const [article, { href }] of Object.entries(docsArticles)) {
  test(`published ${href} has a usable portal without replacing its article`, () => {
    const document = load(readFileSync(`app/static${href}/index.html`, "utf8"));
    const group = document("[data-docs-control-panel]");
    assert.equal(group.length, 1);
    assert.equal(document(".platform-admin-sidebar__scroll").children().first()[0], group[0]);
    assert.equal(group.find("[data-docs-control-panel-link]").text(), "KreeperAI");
    assert.equal(document("[data-docs-control-panel-view]").prop("tagName"), "DIV");
    const frame = document("[data-docs-control-panel-frame]");
    assert.equal(frame.length, 1);
    assert.equal(frame.attr("src"), "https://ai.kreeper.cc/admin/dashboard");
    assert.equal(frame.attr("data-src"), "https://ai.kreeper.cc/admin/dashboard");
    assert.equal(document("[data-od-static-page=docs]").attr("data-docs-article-page"), article);
    assert.ok(document(`[data-docs-article="${article}"]`).length);
    assert.deepEqual(nav(document), nav(home));
    assert.equal(document(".docs-topbar-title").text(), "文档");
    assert.ok(document(`script[src$="?portal=${authVersion}"]`).length);
  });
}

test("published account modules no longer offer the removed backend link", () => {
  assert.doesNotMatch(auth, /auth-sub2-dashboard|admin\/dashboard|AI 后台/);
  assert.match(auth, /auth-admin-link/);
  assert.match(auth, /auth-logout/);
  assert.equal(readFileSync("app/static/_next/static/chunks/3250-16ded8d0ab842acc.js", "utf8"), auth);
});

test("auth changes hide the entry without removing the preloaded frame", () => {
  for (const filename of ["public/opendesign-landing/js/site.js", "app/static/opendesign-landing/js/site.js"]) {
    const source = readFileSync(filename, "utf8");
    assert.match(source, /data-docs-runtime-ready/);
    assert.match(source, /if \(!controlPanelView\)/);
    assert.match(source, /Boolean\(active && controlPanelLink && controlPanelView\)/);
    assert.match(source, /if \(!controlPanelFrame\.hasAttribute\("src"\)\)/);
    assert.doesNotMatch(source, /if \(controlPanelFrame\) controlPanelFrame\.remove\(\)/);
    assert.match(source, /authHydrationObserver = new MutationObserver\(syncControlPanelAuthentication\)/);
    assert.match(source, /window\.requestAnimationFrame\(syncControlPanelAuthentication\)/);
    assert.match(source, /pointerHoverOpen = hoverCapable\.matches && event\.detail > 0/);
  }
});
