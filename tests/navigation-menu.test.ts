import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { load } from "cheerio";
import { getCanonicalTopbarMarkup } from "../app/lib/openDesignPage";

const runtime = readFileSync("public/opendesign-landing/js/site.js", "utf8");
const menuCode = runtime.slice(runtime.indexOf("  function initMobileMenu()"), runtime.indexOf("  /* ---------- Route tabs"));

function menuHarness(compact = false, hover = true) {
  const listeners = new Map<object, Record<string, Function>>();
  const node = () => {
    const classes = new Set<string>();
    const attributes = new Map<string, string>();
    return {
      classList: {
        contains: (name: string) => classes.has(name),
        remove: (name: string) => classes.delete(name),
        toggle: (name: string, value: boolean) => value ? classes.add(name) : classes.delete(name),
      },
      setAttribute: (name: string, value: string) => attributes.set(name, value),
      getAttribute: (name: string) => attributes.get(name),
      addEventListener(type: string, fn: Function) {
        const handlers = listeners.get(this) || {};
        handlers[type] = fn;
        listeners.set(this, handlers);
      },
      contains(target: unknown) { return target === this; },
      focus() { document.activeElement = this; },
    };
  };
  const bar = node(), nav = node(), toggle = node(), service = node(), trigger = node(), option = node(), document = { ...node(), activeElement: null as unknown };
  service.contains = (target: unknown) => [service, trigger, option].includes(target as typeof service);
  nav.contains = (target: unknown) => target === nav || service.contains(target);
  const compactMedia = { ...node(), matches: compact }, hoverMedia = { ...node(), matches: hover };
  Object.assign(service, { querySelector: (selector: string) => selector === ".mega-card" ? option : trigger });
  Object.assign(bar, { querySelector: (selector: string) => selector === ".nav" ? nav : service, querySelectorAll: () => [option] });
  Object.assign(document, { querySelector: (selector: string) => selector === "[data-topbar]" ? bar : toggle });
  const window = { ...node(), requestAnimationFrame: (fn: Function) => fn(), dispatchEvent() {}, matchMedia: (query: string) => query.includes("max-width") ? compactMedia : hoverMedia };
  vm.runInNewContext(`${menuCode}\ninitMobileMenu();`, { window, document, Event: class {} });
  const fire = (target: object, event: string, values = {}) => {
    let prevented = false;
    listeners.get(target)?.[event]?.({ preventDefault() { prevented = true; }, ...values });
    return prevented;
  };
  return { bar, nav, toggle, service, trigger, option, document, compactMedia, fire };
}

test("desktop service hover opens the menu and leaving closes it without navigation", () => {
  const h = menuHarness();
  h.fire(h.service, "pointerenter", { pointerType: "mouse" });
  assert.equal(h.trigger.getAttribute("aria-expanded"), "true");
  assert.equal(h.fire(h.trigger, "click", { ctrlKey: true }), true);
  assert.equal(h.trigger.getAttribute("aria-expanded"), "true");
  h.fire(h.service, "pointerleave");
  assert.equal(h.trigger.getAttribute("aria-expanded"), "false");
});

test("touch and compact navigation use explicit click toggles", () => {
  for (const [compact, hover] of [[true, true], [false, false]]) {
    const h = menuHarness(compact, hover);
    h.fire(h.service, "pointerenter", { pointerType: "touch" });
    assert.equal(h.service.classList.contains("is-open"), false);
    h.fire(h.trigger, "click");
    assert.equal(h.trigger.getAttribute("aria-expanded"), "true");
    h.fire(h.trigger, "click");
    assert.equal(h.trigger.getAttribute("aria-expanded"), "false");
  }
});

test("keyboard opens the child and Escape restores focus before closing the compact parent", () => {
  const h = menuHarness(true);
  h.fire(h.toggle, "click");
  h.fire(h.trigger, "keydown", { key: "ArrowDown" });
  assert.equal(h.document.activeElement, h.option);
  h.fire(h.document, "keydown", { key: "Escape" });
  assert.equal(h.document.activeElement, h.trigger);
  assert.equal(h.bar.classList.contains("nav-open"), true);
  h.fire(h.document, "keydown", { key: "Escape" });
  assert.equal(h.document.activeElement, h.toggle);
  assert.equal(h.bar.classList.contains("nav-open"), false);
});

test("breakpoint changes discard open menus", () => {
  const h = menuHarness();
  h.fire(h.service, "pointerenter", { pointerType: "mouse" });
  h.compactMedia.matches = true;
  h.fire(h.compactMedia, "change");
  assert.equal(h.service.classList.contains("is-open"), false);
  assert.equal(h.bar.classList.contains("nav-open"), false);
});

test("the source and static headers expose a service button without an href", () => {
  const sources = [getCanonicalTopbarMarkup(null), ...["", "/docs", "/pricing", "/contact", "/login", "/team"].map(route => readFileSync(`app/static${route}/index.html`, "utf8"))];
  for (const source of sources) {
    const trigger = load(source)('[data-od-id="nav-services-trigger"]');
    assert.equal(trigger.prop("tagName"), "BUTTON");
    assert.equal(trigger.attr("type"), "button");
    assert.equal(trigger.attr("href"), undefined);
  }
});
