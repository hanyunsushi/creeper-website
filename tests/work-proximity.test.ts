import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

function fixture() {
  type Handler = (event?: any) => void;
  class Target {
    handlers = new Map<string, Set<Handler>>();
    dataset: Record<string, string> = {};
    private value = 1;
    style = { transform: "" };
    get scale() { return this.style.transform ? Number(this.style.transform.match(/scale\(([^)]+)\)/)?.[1] || 1) : this.value; }
    set scale(value: number) { this.value = value; }
    addEventListener(name: string, handler: Handler) {
      if (!this.handlers.has(name)) this.handlers.set(name, new Set());
      this.handlers.get(name)!.add(handler);
    }
    removeEventListener(name: string, handler: Handler) { this.handlers.get(name)?.delete(handler); }
    emit(name: string, event?: any) { this.handlers.get(name)?.forEach(handler => handler(event)); }
  }
  let shift = 0;
  const visuals = Array.from({ length: 4 }, () => new Target());
  const cards = visuals.map((visual, index) => Object.assign(new Target(), {
    dataset: { work: ["ko", "brand", "space", "creator"][index] },
    querySelector: () => visual,
    getBoundingClientRect() {
      const x = 400 + index % 2 * 261, y = 200 + Math.floor(index / 2) * 261 + shift;
      return { x, y, left: x, top: y, right: x + 260, bottom: y + 260, width: 260, height: 260 };
    },
    closest() { return this; },
  }));
  const work = Object.assign(new Target(), {
    closest: () => ({}), querySelectorAll: () => cards,
    contains: (element: unknown) => element === work || cards.includes(element as typeof cards[number]),
    getBoundingClientRect: () => ({ left: 0, right: 1481, top: 100 + shift, bottom: 850 + shift }),
  });
  const fine = Object.assign(new Target(), { matches: true });
  const reduced = Object.assign(new Target(), { matches: false });
  const win = Object.assign(new Target(), {
    innerWidth: 1481, innerHeight: 900, scrollY: 0,
    matchMedia: (query: string) => query.includes("reduced") ? reduced : fine,
  });
  let hit: unknown = cards[0];
  const doc = Object.assign(new Target(), {
    hidden: false, getElementById: () => work, elementFromPoint: () => hit,
  });
  let tick = () => {}, cleanup = () => {}, observerCallback: Handler = () => {};
  const animations: Array<{ target: { scale: number }; scale: number; killed: boolean }> = [];
  let created = 0;
  const set = (targets: Target | Target[], vars: { scale?: number }) => {
    for (const target of Array.isArray(targets) ? targets : [targets]) {
      if (vars.scale !== undefined) target.scale = vars.scale;
    }
  };
  const gsap = {
    to(targets: Target | Target[], vars: { scale: number }) {
      created++; set(targets, vars); return { kill() {}, pause() {} };
    },
    quickTo(target: { scale: number }, _property: string, options: { onUpdate?: () => void }) {
      created++;
      const animation = { target, scale: 1, killed: false };
      animations.push(animation);
      return Object.assign((scale: number) => { animation.scale = target.scale = scale; options.onUpdate?.(); }, {
        tween: { pause() {}, progress() { return this; }, kill() { animation.killed = true; } },
      });
    },
    set, killTweensOf() {},
    ticker: { add(callback: () => void) { tick = callback; }, remove() { tick = () => {}; } },
    utils: { clamp: (min: number, max: number, value: number) => Math.max(min, Math.min(max, value)) },
  };
  const dependencies: Record<number, unknown> = {
    8880: { useEffect: (effect: () => () => void) => { cleanup = effect(); } }, 582: { os: gsap },
  };
  const require = Object.assign((id: number) => dependencies[id], {
    d: (target: any, definitions: any) => { Object.defineProperty(target, "default", { get: definitions.default }); },
  });
  const chunk = readFileSync("app/static/_next/static/chunks/app/page-b9ef197b60c8e894.js", "utf8");
  const factory = chunk.slice(chunk.indexOf("6068:") + 5, chunk.indexOf("6478:")).trim().replace(/,$/, "");
  const exports: { default?: () => void } = {};
  runInNewContext(`(${factory})`, {
    document: doc, window: win, Element: Target,
    IntersectionObserver: class {
      constructor(callback: Handler) { observerCallback = callback; }
      observe() {} disconnect() {}
    },
  })({}, exports, require);
  exports.default!();
  observerCallback([{ isIntersecting: true }]);
  const move = (x = 530, y = 330) => {
    win.emit("pointermove", { clientX: x, clientY: y, target: hit }); tick();
  };
  return { cards, visuals, work, fine, reduced, win, doc, animations, move,
    tick: () => tick(), cleanup: () => cleanup(), created: () => created,
    hit: (value: unknown) => { hit = value; }, shift: (value: number) => { shift = value; },
  };
}

test("proximity reuses four animations and keeps card hit regions untransformed", () => {
  const f = fixture(); f.move();
  for (let frame = 0; frame < 240; frame++) f.tick();
  assert.equal(f.created(), 4, "ticker must not allocate a new tween on every frame");
  assert.ok(f.cards.every(card => card.scale === 1), "hit regions must stay at layout size");
  assert.ok(f.visuals[0].scale > 1, "the hovered artwork must retain its enlargement");
  assert.ok(f.visuals.every(visual => visual.scale >= .3 && visual.scale <= 1.2));
  f.cleanup();
});

test("stationary pointer uses current geometry and restores artwork under the footer", () => {
  const f = fixture(); f.move();
  const initial = f.visuals[0].scale;
  f.shift(-120); f.tick();
  assert.ok(f.visuals[0].scale < initial, "scroll must update distance without a new pointer event");
  f.hit({ footer: true }); f.tick();
  assert.ok(f.visuals.every(visual => visual.scale === 1), "occluded work must restore on footer hover");
  f.hit(f.cards[1]); f.move(791, 280);
  assert.equal(f.work.dataset.activeWork, "brand");
  f.hit(null); f.tick();
  assert.equal(f.work.dataset.activeWork, "ko");
  assert.ok(f.visuals.every(visual => visual.scale === 1));
  f.cleanup();
});

test("breakpoints, reduced motion, document exit and cleanup leave no stale scale", () => {
  const f = fixture(); f.move();
  assert.ok(f.visuals[0].scale > 1);
  f.fine.matches = false; f.fine.emit("change");
  assert.ok(f.visuals.every(visual => visual.scale === 1));
  f.fine.matches = true; f.fine.emit("change"); f.move();
  assert.ok(f.visuals[0].scale > 1);
  f.reduced.matches = true; f.reduced.emit("change");
  assert.ok(f.visuals.every(visual => visual.scale === 1));
  f.reduced.matches = false; f.reduced.emit("change"); f.move();
  assert.ok(f.visuals[0].scale > 1);
  f.doc.emit("pointerleave");
  assert.ok(f.visuals.every(visual => visual.scale === 1));
  f.move(); f.doc.hidden = true; f.doc.emit("visibilitychange");
  assert.ok(f.visuals.every(visual => visual.scale === 1));
  f.cleanup();
  assert.ok(f.animations.every(animation => animation.killed));
  for (const target of [f.win, f.doc, f.fine, f.reduced]) {
    assert.ok([...target.handlers.values()].every(handlers => handlers.size === 0));
  }
});
