import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const localWorker = readFileSync("cf-runtime/dev-worker.js", "utf8");
const runtimeCss = readFileSync(
  "app/static/_next/static/css/125ad0a5557feb8c.css",
  "utf8",
);
const runtimeSite = readFileSync("app/static/opendesign-landing/js/site.js", "utf8");
const runtimeIndex = readFileSync("app/static/index.html", "utf8");
const narrowVideoExit = readFileSync("app/static/video-exit-narrow.js", "utf8");
const narrowPillars = readFileSync("app/static/pillars-narrow.js", "utf8");
const narrowWhoWeAre = readFileSync("app/static/whoweare-narrow.js", "utf8");
const portraitFinalCss = readFileSync("app/static/portrait-final.css", "utf8");

test("topbar follows service color while preserving region thresholds and handoff precedence", () => {
  const chunk = readFileSync("app/static/_next/static/chunks/app/page-b9ef197b60c8e894.js", "utf8");
  const factory = chunk.slice(chunk.indexOf("7577:") + 5, chunk.indexOf("9995:"));
  const header = { dataset: {} as Record<string, string> };
  let regions: Array<{ selector: string; top: number; bottom: number }> = [];
  let cover: { top: number; bottom: number } | undefined;
  let onUpdate = () => {};
  const root = {
    querySelector: (selector: string) => selector === "[data-topbar]" ? header
      : selector === ".od-video-exit-triptych__cover" && cover ? { getBoundingClientRect: () => cover } : null,
    querySelectorAll: () => regions.map(region => ({
      matches: (selector: string) => selector === region.selector,
      getBoundingClientRect: () => ({ left: 0, right: 1481, ...region }),
    })),
  };
  const plugin = { create: (options: { onUpdate: () => void }) => { onUpdate = options.onUpdate; return { kill() {} }; }, refresh() {} };
  const dependencies: Record<number, unknown> = {
    8880: { useEffect: (effect: () => void) => effect() },
    582: { os: { registerPlugin() {} } }, 9581: { u: plugin },
  };
  const require = Object.assign((id: number) => dependencies[id], {
    d: (target: { default?: () => void }, definitions: { default: () => () => void }) => { target.default = definitions.default(); },
  });
  const exports: { default?: () => void } = {};
  runInNewContext(`(${factory.trim().replace(/,$/, "")})`, {
    document: { querySelector: () => root },
    window: { innerWidth: 1481, addEventListener() {}, requestAnimationFrame(callback: () => void) { callback(); return 0; } },
    MutationObserver: class { observe() {} },
  })({}, exports, require);
  exports.default!();
  const region = (selector: string, top = 0) => ({ selector, top, bottom: 816 });
  const expectTheme = (theme: string) => { onUpdate(); assert.equal(header.dataset.topbarTheme, theme); };
  expectTheme("hero-split");
  regions = [region("#services", 73)]; expectTheme("hero-split");
  regions = [region("#services", 72)]; expectTheme("services");
  regions.push(region(".whoweare-act3")); expectTheme("light");
  regions.pop(); expectTheme("services");
  regions = [region("#method")]; expectTheme("transparent-ink");
  regions = [region(".pillars-solutions")]; expectTheme("transparent");
  regions = [region("#services")]; cover = { top: 72, bottom: 100 }; expectTheme("transparent-ink");
  cover.bottom = 0; expectTheme("services");
  regions = [region("#work")]; expectTheme("light");
});

const runtimeManifest = JSON.parse(readFileSync("app/static-manifest.json", "utf8")) as {
  files: Array<{ path: string; bytes: number; sha256: string }>;
  staticFiles: number;
};

const listStaticFiles = (directory = "app/static"): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory}/${entry.name}`;
    return entry.isDirectory() ? listStaticFiles(path) : [path];
  });

test("CF runtime keeps the compact Hero globe visible on mobile", () => {
  const legacyHideRule = runtimeCss.indexOf(
    ".od-base-page .hero-aside__globe{display:none!important}",
  );
  const mobileShowRule = runtimeCss.indexOf(
    "@media (max-width:720px){.od-base-page .hero-aside__globe{display:grid!important}}",
  );

  assert.ok(legacyHideRule >= 0, "the legacy rule should remain identifiable");
  assert.ok(mobileShowRule > legacyHideRule, "the mobile visibility override must win in source order");
  assert.match(runtimeIndex, /portrait-final\.css\?v=20260913-portrait-flow21/);
  assert.match(runtimeIndex, /\/opendesign-landing\/anthropic-globe\/\?v=20260804-hero-globe-edge/);
  assert.match(readFileSync("app/static/opendesign-landing/anthropic-globe/index.html", "utf8"), /<base href="\/opendesign-landing\/anthropic-globe\/" \/>/);
});

test("CF runtime lets the co-creation statement fill its copy column", () => {
  const legacyTitleRule = runtimeCss.indexOf(
    ".od-base-page #method .method-intro__copy h2{max-width:9ch;",
  );
  const copyContainmentRule = runtimeCss.lastIndexOf(
    ".od-base-page #method .method-intro__copy{min-width:0}",
  );
  const fullWidthTitleRule = runtimeCss.lastIndexOf(
    ".od-base-page #method .method-intro__copy h2{width:100%;max-width:none}",
  );
  const desktopCompositionRule = runtimeCss.lastIndexOf(
    "@media (min-width:721px){",
  );
  const desktopCopyContentsRule = runtimeCss.lastIndexOf(
    ".od-base-page #method .method-intro__copy{display:contents}",
  );
  const desktopTitleSpanRule = runtimeCss.lastIndexOf(
    ".od-base-page #method .method-intro__copy h2{grid-column:1/-1}",
  );

  assert.ok(legacyTitleRule >= 0, "the legacy desktop cap should remain identifiable");
  assert.ok(copyContainmentRule > legacyTitleRule, "the copy column containment override must win in source order");
  assert.ok(fullWidthTitleRule > legacyTitleRule, "the full-width title override must win in source order");
  assert.ok(desktopCompositionRule > legacyTitleRule, "the desktop composition override must follow the legacy layout");
  assert.ok(desktopCopyContentsRule > desktopCompositionRule, "the desktop copy wrapper must release its grid box");
  assert.ok(desktopTitleSpanRule > desktopCopyContentsRule, "the desktop statement must span both body columns");
});

test("local CF runtime serves the globe directory without a redirect loop", () => {
  assert.match(localWorker, /worker\.fetch/);
  assert.match(localWorker, /GLOBE_DIRECTORY_PATH/);
  assert.match(localWorker, /url\.pathname = `\$\{GLOBE_DIRECTORY_PATH\}\/`/);
  assert.match(readFileSync("cf-runtime/wrangler.local.jsonc", "utf8"), /run_worker_first/);
});

test("CF runtime leaves video entrance and exit ownership with the source component", () => {
  assert.match(runtimeIndex, /video-exit-narrow\.js\?v=20260908-portrait-fix2/);
  assert.match(narrowVideoExit, /^\(\(\) => \{\}\)\(\);\s*$/);
  assert.match(runtimeCss, /@media \(max-width:720px\) and \(prefers-reduced-motion:no-preference\)/);
  assert.match(runtimeCss, /\.od-base-page \.od-video-showcase__exit-stage\{position:relative!important/);
  assert.match(runtimeCss, /\.od-video-showcase__exit-stage,\.od-video-showcase__scene\{position:relative/);
});

test("CF runtime keeps the closed portrait menu prelayer transparent", () => {
  assert.match(
    portraitFinalCss,
    /\.od-base-page \.sm-prelayers\s*\{\s*background: transparent !important;\s*opacity: 1 !important;\s*\}/,
  );
  assert.doesNotMatch(
    portraitFinalCss,
    /\.od-base-page \.staggered-menu-panel,\s*\.od-base-page \.sm-prelayers,\s*\.od-base-page \.topbar\.nav-open \.nav\s*\{[\s\S]*?background: #faf9f5 !important/,
    "the full-viewport prelayer wrapper must not receive the menu surface background",
  );
});

test("CF portrait dropdown reuses the shared single surface and isolates header colors", () => {
  const navSelector = ".od-base-page .topbar.nav-open .nav";
  const navRule = portraitFinalCss.match(/\.od-base-page \.topbar\.nav-open \.nav\s*\{([^}]*)\}/)?.[1] ?? "";
  assert.equal((portraitFinalCss.match(new RegExp(`${navSelector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{`, "g")) ?? []).length, 1);
  assert.match(navRule, /--page:\s*var\(--color-ivory-light, #faf9f5\)/);
  assert.match(navRule, /--fg:\s*var\(--ink, #141413\)/);
  for (const property of ["background", "background-color", "border", "border-radius", "box-shadow", "width"]) {
    assert.doesNotMatch(navRule, new RegExp(`(?:^|;)\\s*${property}:`), `${property} must remain owned by shared navigation CSS`);
  }
  const sharedCss = readFileSync("app/static/opendesign-landing/css/site.css", "utf8");
  assert.match(sharedCss, /\.topbar\.nav-open \.nav::before\s*\{[^}]*background:\s*var\(--page\)/);
  assert.doesNotMatch(portraitFinalCss, /\.split-cta\.has-staggered-menu/);
});

test("CF menus keep the original close toggle above the portrait panel without extra X buttons", () => {
  assert.match(runtimeSite, /toggle\.addEventListener\("click"/);
  assert.match(portraitFinalCss, /\.od-base-page \.nav-close\s*\{\s*display: none !important;/);
  assert.match(portraitFinalCss, /@media \(orientation: portrait\) and \(max-width: 900px\)[\s\S]*?\.od-base-page \.nav-close\s*\{[\s\S]*?display: inline-flex !important;/);
  assert.match(portraitFinalCss, /\.od-base-page \.staggered-menu-header\s*\{\s*z-index: 301 !important;/);
  assert.match(portraitFinalCss, /\.od-base-page \.topbar-inner:has\(\.has-staggered-menu\) \.nav-close\s*\{\s*display: none !important;/);
  assert.match(readFileSync("app/static/opendesign-landing/css/site.css", "utf8"), /\.nav-close\s*\{\s*display: none;/);
  assert.match(portraitFinalCss, /\.od-base-page \.topbar-inner:has\(\.has-staggered-menu\) > \.nav-toggle\s*\{[\s\S]*?display: inline-flex !important;/);
});

test("touch navigation menus preserve click, dismissal and keyboard behavior", () => {
  for (const compact of [false, true]) {
    const documentListeners = new Map<string, (event: Record<string, unknown>) => void>();
    const windowListeners = new Map<string, () => void>();
    const element = () => {
      const classes = new Set<string>();
      const attributes = new Map<string, string>();
      const listeners = new Map<string, Array<(event: Record<string, unknown>) => void>>();
      const descendants = new Set<unknown>();
      return {
        attributes, listeners, descendants,
        contains(target: unknown) { return target === this || descendants.has(target); },
        setAttribute: (name: string, value: string) => attributes.set(name, value),
        addEventListener(name: string, handler: (event: Record<string, unknown>) => void) {
          listeners.set(name, [...listeners.get(name) ?? [], handler]);
        },
        classList: {
          toggle: (name: string, enabled: boolean) => enabled ? classes.add(name) : classes.delete(name),
          remove: (name: string) => classes.delete(name),
          contains: (name: string) => classes.has(name),
        },
        focus() { documentMock.activeElement = this; },
      };
    };
    const toggle = element();
    const trigger = element();
    const option = element();
    const service = Object.assign(element(), { querySelector: (selector: string) => selector === ".mega-card" ? option : trigger });
    const nav = element();
    const bar = Object.assign(element(), {
      querySelector: (selector: string) => selector === ".nav" ? nav : service,
      querySelectorAll: () => [trigger, option],
    });
    service.descendants.add(trigger); service.descendants.add(option);
    for (const child of [service, trigger, option]) nav.descendants.add(child);
    const documentMock = {
      activeElement: null as unknown,
      querySelector: (selector: string) => selector === "[data-topbar]" ? bar : toggle,
      addEventListener: (name: string, handler: (event: Record<string, unknown>) => void) => documentListeners.set(name, handler),
    };
    const source = runtimeSite.slice(runtimeSite.indexOf("function initMobileMenu()"), runtimeSite.indexOf("/* ---------- Route tabs (services, docs, etc.) ---------- */"));
    runInNewContext(`${source}\ninitMobileMenu();`, {
      document: documentMock,
      window: {
        matchMedia: (query: string) => ({ matches: query.includes("max-width") && compact, addEventListener() {} }), requestAnimationFrame: (callback: () => void) => callback(),
        addEventListener: (name: string, handler: () => void) => windowListeners.set(name, handler),
        dispatchEvent() {},
      }, Event,
    });
    const activate = (target: typeof toggle, name: string, event: Record<string, unknown> = {}) => {
      for (const handler of target.listeners.get(name) ?? []) handler(event);
    };
    for (const target of [toggle, service, trigger, nav]) {
      activate(target, "mouseenter"); activate(target, "focusin");
    }
    assert.equal(bar.classList.contains("nav-open"), false, "hover and focus must not open navigation");
    assert.equal(service.classList.contains("is-open"), false, "hover and focus must not open services");
    if (compact) {
      activate(toggle, "click");
      assert.equal(toggle.attributes.get("aria-expanded"), "true");
      assert.equal(toggle.attributes.get("aria-label"), "收起菜单");
    }
    let prevented = false;
    activate(trigger, "click", { preventDefault() { prevented = true; } });
    assert.equal(prevented, true, "opening the menu must not scroll to the service anchor");
    assert.equal(trigger.attributes.get("aria-expanded"), "true");
    documentListeners.get("keydown")!({ key: "Escape" });
    assert.equal(trigger.attributes.get("aria-expanded"), "false");
    assert.equal(documentMock.activeElement, trigger);
    assert.equal(bar.classList.contains("nav-open"), compact, "Escape closes the inner menu first");
    activate(trigger, "keydown", { key: "ArrowDown", preventDefault() {} });
    assert.equal(trigger.attributes.get("aria-expanded"), "true");
    activate(trigger, "click", { preventDefault() {} });
    assert.equal(trigger.attributes.get("aria-expanded"), "false", "second activation closes the menu");
    activate(trigger, "click", { ctrlKey: true, preventDefault() {} });
    assert.equal(service.classList.contains("is-open"), true, "the service button has no modified navigation target");
    documentListeners.get("pointerdown")!({ target: {} });
    assert.equal(service.classList.contains("is-open"), false);
    assert.equal(bar.classList.contains("nav-open"), false);
    if (compact) {
      activate(toggle, "click"); activate(toggle, "click");
      assert.equal(toggle.attributes.get("aria-expanded"), "false");
      activate(toggle, "click");
      documentListeners.get("keydown")!({ key: "Escape" });
      assert.equal(documentMock.activeElement, toggle);
      assert.equal(toggle.attributes.get("aria-expanded"), "false");
      activate(toggle, "focusin");
      assert.equal(bar.classList.contains("nav-open"), false, "restored focus must not reopen");
      activate(toggle, "click"); windowListeners.get("od-action-menu-open")!();
      assert.equal(bar.classList.contains("nav-open"), false);
    }
    activate(trigger, "click", { preventDefault() {} });
    activate(option, "click");
    assert.equal(service.classList.contains("is-open"), false, "selecting a link closes menus");
  }
});

test("CF runtime keeps Three Pillars as a narrow scroll-controlled slider", () => {
  assert.match(runtimeIndex, /pillars-narrow\.js\?v=20260911-animation-restore-fix2/);
  assert.match(narrowPillars, /max-width: 900px/);
  assert.match(narrowPillars, /rootRect\.height/);
  assert.match(narrowPillars, /stickyRect\.height/);
  assert.match(narrowPillars, /Math\.floor\(progress \* 3\)/);
  assert.match(narrowPillars, /const isActive = index === nextIndex/);
  assert.match(narrowPillars, /setMediaFrame\(index, visibleProgress, "1", isActive \? 3 : isOutgoing \? 2 : 1\)/);
  assert.match(narrowPillars, /const visibleProgress = isActive \|\| isOutgoing \|\| index === 0 && nextIndex === 0 \? clipProgress : 0/);
  assert.match(portraitFinalCss, /pillars-solutions__left \.pillars-solutions__media \{[\s\S]*background: #000 !important;[\s\S]*transition: none !important;/);
  assert.match(narrowPillars, /od-eladio-text-reveal/);
  assert.doesNotMatch(narrowPillars, /descriptions\[nextIndex\], details\[nextIndex\]/);
  assert.match(narrowPillars, /dataset\.activeSlide/);
  assert.match(narrowPillars, /window\.addEventListener\("scroll"/);
  assert.match(narrowPillars, /typeof window\.ResizeObserver === "function"/);
  assert.match(narrowPillars, /document\.body\?\.nodeType === 1/);
  assert.match(portraitFinalCss, /pillars-solutions__sticky \{ display: block !important; position: sticky !important/);
  assert.match(portraitFinalCss, /pillars-solutions__sticky \{\n    display: grid !important/);
  assert.match(portraitFinalCss, /pillars-solutions__left \{\n    display: block !important/);
  assert.doesNotMatch(portraitFinalCss, /copy-body-text \.line \{[\s\S]*opacity: 1 !important/);
  assert.match(portraitFinalCss, /nav-demo-panel \.mega-card::before,[\s\S]*nav-demo-panel \.mega-card::after/);
  assert.match(portraitFinalCss, /mega-card:hover::before,[\s\S]*mega-card:hover::after/);
  assert.match(portraitFinalCss, /mega-card:focus-visible::before,[\s\S]*mega-card:focus-visible::after/);
  assert.doesNotMatch(portraitFinalCss, /\.mega-card::before \{[^}]*opacity: 1 !important/);
  assert.match(portraitFinalCss, /pillars-solutions__left,\n  \.od-base-page \.pillars-solutions__mobile \{ display: none !important; \}/);
  assert.match(portraitFinalCss, /pillars-solutions__scroll \{ display: block !important; position: relative !important; height: 200svh !important/);
});

test("CF runtime keeps portrait WhoWeAre as a scroll-controlled horizontal rail", () => {
  assert.match(runtimeIndex, /whoweare-narrow\.js\?v=20260913-portrait-flow21/);
  assert.match(narrowWhoWeAre, /window\.addEventListener\("scroll"/);
  assert.match(narrowWhoWeAre, /translate3d\(\$\{-travel \* progress\}px, 0, 0\)/);
  assert.match(narrowWhoWeAre, /-rect\.top \/ scrollDistance/);
  assert.match(narrowWhoWeAre, /rail\.offsetHeight - stage\.offsetHeight/);
  assert.doesNotMatch(narrowWhoWeAre, /window\.innerHeight - rect\.top/);
  assert.match(narrowWhoWeAre, /whoweare-narrow-travel/);
  assert.match(narrowWhoWeAre, /document\.body\?\.nodeType === 1/);
  assert.doesNotMatch(narrowWhoWeAre, /dataset\.workEntryComplete\s*=/);
  assert.doesNotMatch(narrowWhoWeAre, /od-smooth-scroll-lock|bypassPortraitTransition/);
  assert.match(narrowWhoWeAre, /attributeFilter: \["data-service-work-open"\]/);
  assert.match(portraitFinalCss, /service-tech__work-rail \{ height: calc\(100svh \+ var\(--whoweare-narrow-travel, 0px\)\) !important; margin-top: 0 !important/);
  assert.match(
    portraitFinalCss,
    /#services \[data-od-id="service-diagnosis"\] \{\n    overflow: visible !important/,
  );
  assert.match(
    portraitFinalCss,
    /#services \[data-od-id="service-diagnosis"\]::after \{\n    display: none !important/,
  );
  assert.match(portraitFinalCss, /whoweare-act3__track \{ width: max-content !important; display: flex !important/);
  assert.doesNotMatch(portraitFinalCss, /overflow-x: auto !important/);
});

test("CF runtime restores the original home reveal and leaves route entrance ownership with Shift5", () => {
  assert.match(runtimeSite, /var homePage = document\.querySelector\("\.od-base-page\.od-home-loading"\)/);
  assert.match(runtimeSite, /homePage\.classList\.remove\("od-home-loading"\)/);
  assert.match(runtimeSite, /requestAnimationFrame\(function \(\)/);
  assert.match(runtimeSite, /homePage\.style\.removeProperty\("visibility"\)/);
  assert.match(runtimeSite, /fontsReady\.then/);
  assert.match(runtimeSite, /page-component-ready/);
  assert.doesNotMatch(runtimeSite, /initHomeRouteGate/);
  assert.doesNotMatch(runtimeSite, /shift5-route-transition-pending/);
  assert.doesNotMatch(runtimeSite, /data-route-transition-stage/);
  assert.match(runtimeIndex, /data-shift5-route-loader/);
  assert.match(runtimeIndex, /page-component-ready/);
  assert.match(runtimeIndex, /page-component-ready/);
  assert.match(runtimeIndex, /site\.js\?portal=[a-f0-9]+/);
  assert.doesNotMatch(portraitFinalCss, /html\.od-home-loading \.od-base-page/);
});

test("CF runtime manifest matches every static asset on disk", () => {
  const actualPaths = listStaticFiles()
    .map((path) => path.replace(/^app\//, ""))
    .sort();
  const manifestPaths = runtimeManifest.files.map(({ path }) => path).sort();

  assert.deepEqual(manifestPaths, actualPaths);
  assert.equal(runtimeManifest.staticFiles, actualPaths.length);

  runtimeManifest.files.forEach((file) => {
    const path = `app/${file.path}`;
    const content = readFileSync(path);
    assert.equal(statSync(path).size, file.bytes, `${file.path} byte count changed`);
    assert.equal(
      createHash("sha256").update(content).digest("hex"),
      file.sha256,
      `${file.path} hash changed`,
    );
  });
});

test("CF runtime preserves the narrow KOTV triptych and footer cover", () => {
  const responsiveStart = runtimeCss.indexOf("/* 20260906: portrait interaction repair.");
  const responsiveEnd = runtimeCss.indexOf("/* 20260906: portrait interaction repair.", responsiveStart);
  const responsiveCss = runtimeCss.slice(responsiveStart, responsiveEnd > responsiveStart ? responsiveEnd : undefined);
  assert.match(responsiveCss, /od-footer-cover-runway\{[\s\S]*height:calc\(100svh/);
  assert.match(responsiveCss, /#work \.work-showcase\{[\s\S]*grid-template-columns:minmax\(0,\.7fr\) minmax\(0,1.6fr\) minmax\(0,\.7fr\)/);
  assert.match(responsiveCss, /#work \.work-showcase\{[\s\S]*width:min\(92%,680px\)!important;[\s\S]*transform:scale\(\.94\)!important/);
  assert.match(responsiveCss, /#work \.co-creation-work-grid\{[\s\S]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(responsiveCss, /od-footer-sticky-pair>\.site-footer\{margin-top:0!important;position:sticky!important;bottom:0!important/);
});

test("CF runtime responsive pass keeps mobile composition contracts scoped", () => {
  const responsiveStart = runtimeCss.indexOf("/* 20260904: narrow portrait repair.");
  assert.ok(responsiveStart >= 0, "dated responsive pass should be present");
  const responsiveEnd = runtimeCss.indexOf("/* 20260906: portrait interaction repair.", responsiveStart);
  const responsiveCss = runtimeCss.slice(responsiveStart, responsiveEnd > responsiveStart ? responsiveEnd : undefined);
  assert.match(responsiveCss, /@media \(max-width:720px\)/);
  assert.match(responsiveCss, /hero\{display:block!important;min-height:100svh!important;height:auto!important/);
  assert.match(responsiveCss, /hero-aside__globe\{display:grid!important;place-items:start end!important/);
  assert.match(responsiveCss, /brand-motion\{flex:0 0 151px;width:151px!important;min-width:151px!important/);
  assert.match(responsiveCss, /brand-motion__lottie svg\{width:151px!important;height:40px!important\}/);
  assert.match(responsiveCss, /topbar-inner>\.nav-toggle\{display:inline-flex!important/);
  assert.match(responsiveCss, /topbar-inner:has\(\.has-staggered-menu\)>\.nav-toggle\{display:none!important/);
  assert.match(responsiveCss, /staggered-menu-panel,.od-base-page \.sm-prelayers\{z-index:300!important;right:0!important;left:0!important;width:100vw!important/);
  assert.match(responsiveCss, /#method \.method-intro__body\{display:grid!important;grid-template-columns:minmax\(0,1fr\) minmax\(151px,42vw\)/);
  assert.match(responsiveCss, /method-intro__copy h2\{grid-column:1 \/ -1!important/);
  assert.match(responsiveCss, /pillars-solutions__mobile-card\{display:grid!important;grid-template-columns/);
  assert.match(responsiveCss, /pillars-solutions__mobile-card>p\{grid-column:2!important/);
  assert.match(responsiveCss, /whoweare-act3__track\{width:max-content!important;display:flex!important/);
  assert.match(responsiveCss, /whoweare-act3__viewport\{height:auto!important;padding:18px 20px 36px!important;overflow-x:auto!important/);
  assert.match(responsiveCss, /scrollbar-width:none!important/);
  assert.match(responsiveCss, /od-video-exit-triptych__copy-body\{width:100%!important;min-width:0!important;display:block!important/);
  assert.match(responsiveCss, /overflow-wrap:normal!important/);
  assert.match(responsiveCss, /@media \(max-width:420px\)/);
  assert.match(responsiveCss, /pillars-solutions__mobile-media\{display:none!important/);
  assert.doesNotMatch(responsiveCss, /@media \(min-width:/, "responsive pass must not add desktop overrides");
  assert.doesNotMatch(responsiveCss, /#pillars \.pillar-stage/,
    "responsive pass must use the actual Three Pillars component");
  assert.doesNotMatch(responsiveCss, /scroll-snap-type/,
    "responsive pass must not introduce an independent snap interaction");
  assert.doesNotMatch(responsiveCss, /#work|od-footer-sticky-pair/,
    "responsive pass must not alter KOTV/footer cover behavior");
});

test("CF runtime portrait Hero keeps the right rail continuous and lets video overlap", () => {
  const responsiveStart = runtimeCss.indexOf("/* 20260904: narrow portrait repair.");
  const portraitCss = runtimeCss.slice(responsiveStart);
  assert.match(portraitCss, /hero-aside\{\s*left:56%!important;\s*right:0!important;\s*width:44%!important;\s*grid-template-rows:calc\(68px \+ 44vw\) minmax\(0,1fr\)!important/);
  assert.match(portraitCss, /hero-aside__globe\{\s*min-height:0!important;\s*padding:68px 0 0!important/);
  assert.match(portraitCss, /hero-globe-shell\{\s*width:100%!important;\s*height:auto!important;\s*aspect-ratio:1 \/ 1!important/);
  assert.match(portraitCss, /hero-aside \.proof-strip\{\s*width:100%!important;\s*max-width:none!important/);
  assert.match(portraitCss, /hero-company-intro__body\{font-size:clamp\(10px,2\.85vw,12px\)!important/);
  assert.match(portraitCss, /\[data-od-react-slot="video"\]\{\s*position:relative!important;\s*z-index:32!important;\s*margin-top:-72px!important/);
  assert.match(portraitCss, /od-video-showcase\{\s*position:relative!important;\s*z-index:32!important/);
});
