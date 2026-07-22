# Service Scope Mosaic Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the homepage's three hidden service lists with one fixed rectangular nine-module mosaic whose selected route group grows while the other groups shrink, and resolve the remaining WhoWeAre seam and terminal-distance regression.

**Architecture:** Keep the existing static Open Design homepage and shared route-tab runtime. Consolidate service modules into three always-visible mosaic groups, drive the selected state through a scoped `data-active-route` attribute, and let CSS Grid animate stable outer geometry. Treat the WhoWeAre correction as a separate CSS/WebGL tuning task with browser-pixel acceptance.

**Tech Stack:** Static HTML, CSS Grid, vanilla JavaScript route runtime, Next.js compiled Open Design JSON, Node test runner, Playwright CLI.

---

### Task 1: Lock The Service Mosaic Contract

**Files:**
- Modify: `tests/homepage-visual-source.test.ts`
- Test: `tests/homepage-visual-source.test.ts`

- [ ] **Step 1: Add failing source tests**

Add assertions that the homepage contains one `service-mosaic`, three route groups, nine display-only `article` modules, the existing nine `data-od-id` values, and no service module anchors. Add runtime assertions for updating `data-active-route` and CSS assertions for centered copy, fixed mosaic geometry, unequal group columns, active/inactive row sizing, mobile preservation, and reduced motion.

- [ ] **Step 2: Run the focused test and confirm failure**

Run:

```bash
node --import tsx --test --test-name-pattern='service scope' tests/homepage-visual-source.test.ts
```

Expected: failure because `service-mosaic` and its active-route state do not exist.

### Task 2: Consolidate Markup And Route State

**Files:**
- Modify: `public/opendesign-landing/index.html`
- Modify: `public/opendesign-landing/js/site.js`

- [ ] **Step 1: Replace hidden panels with the always-visible mosaic**

Preserve the section copy and route buttons. Replace `.route-panels` with:

```html
<div class="service-mosaic" data-service-mosaic data-active-route="b2b">
  <div class="service-mosaic__group" data-service-group="b2b">...</div>
  <div class="service-mosaic__group" data-service-group="culture">...</div>
  <div class="service-mosaic__group" data-service-group="creator">...</div>
</div>
```

Use `<article class="service-module">` for every module, retain its `time`, `strong`, `span`, and `data-od-id`, and remove `href` and link semantics.

- [ ] **Step 2: Scope route state to Service Scope**

In `initRouteTabs()`, find the mosaic owned by the selected route group and set:

```js
mosaic.setAttribute("data-active-route", id);
```

Initialize it from the selected button and preserve generic route-panel switching for other pages.

- [ ] **Step 3: Run JavaScript syntax and focused source tests**

```bash
node --check public/opendesign-landing/js/site.js
node --import tsx --test --test-name-pattern='service scope' tests/homepage-visual-source.test.ts
```

Expected: both pass after CSS contract work in Task 3; syntax passes immediately.

### Task 3: Build The Fixed Rectangular Mosaic

**Files:**
- Modify: `app/globals.css`
- Test: `tests/homepage-visual-source.test.ts`

- [ ] **Step 1: Center the section copy and controls**

Scope centering to `#services`: centered text, centered constrained lead, and centered route tabs.

- [ ] **Step 2: Define stable outer geometry**

Create a full-width board with a stable `aspect-ratio`/height constraint, three grid rows, clipped overflow, hairline gaps, and one background color. Use `data-active-route` selectors to assign an enlarged row and two reduced rows while keeping the board's bounding box unchanged.

- [ ] **Step 3: Define unequal module widths**

Each group is a three-column nested grid with a distinct but readable ratio. Use restrained paper surfaces, no nested decorative cards, responsive padding/type, and overflow-safe wrapping.

- [ ] **Step 4: Preserve mobile behavior**

At `max-width: 720px`, keep all nine modules in the same rectangular mosaic, make the board taller, narrow the column-ratio differences, and tighten type/padding without hiding copy.

- [ ] **Step 5: Add reduced-motion behavior**

Disable service group and module geometry transitions under `prefers-reduced-motion: reduce`.

- [ ] **Step 6: Run focused tests**

```bash
node --import tsx --test --test-name-pattern='service scope' tests/homepage-visual-source.test.ts
```

Expected: pass.

### Task 4: Fix The WhoWeAre Visual Regression

**Files:**
- Modify: `app/globals.css`
- Modify: `app/components/FaultyTerminal.tsx`
- Test: `tests/homepage-visual-source.test.ts`

- [ ] **Step 1: Remove the rendered seam at its actual layer**

Inspect computed rectangles and screenshot pixels at `1280x720`, `820x900`, and `390x844`. Remove the border/background offset responsible for the visible light seam, and align the terminal layer flush with the copy boundary without clipping copy or foreground images.

- [ ] **Step 2: Make the distance change visually obvious**

Increase the terminal field scale and grid density as needed, comparing screenshots rather than only checking the prop. Preserve tint, brightness, reduced motion, and offscreen pause behavior.

- [ ] **Step 3: Verify horizontal motion**

Scroll into WhoWeAre and then advance `900px`. Confirm both `.whoweare-scroll` and `#whoweare-img-1` transforms change while page width remains equal to viewport width.

### Task 5: Compile, Build, And Browser-Verify

**Files:**
- Modify: `app/generated/compiled-open-design/index.json`
- Modify: `tests/open-design-compiled.test.ts`
- Modify: project state document outside the repository

- [ ] **Step 1: Recompile Open Design**

```bash
pnpm compile:open-design
```

- [ ] **Step 2: Update only the required compiled hash**

Run the compiled-page test, replace the expected homepage hash with the actual deterministic value, and rerun it to pass.

- [ ] **Step 3: Run the authoritative suite**

```bash
pnpm test:website-auth
pnpm verify:color-system
pnpm exec tsc --noEmit
node --check public/opendesign-landing/js/site.js
pnpm build
git diff --check
```

Expected: all commands pass.

- [ ] **Step 4: Restart the launchd preview**

```bash
launchctl kickstart -k gui/$(id -u)/com.codex.kreeper-preview-3100
```

- [ ] **Step 5: Verify the service interaction in a real browser**

At desktop, intermediate, and mobile widths, record all nine module rectangles before and after selecting each route. Assert nine visible modules, three selected modules grow, six shrink, mosaic outer size remains fixed, no module text escapes, and no page horizontal overflow appears.

- [ ] **Step 6: Verify WhoWeAre in the same browser session**

Capture screenshots proving the seam is absent and terminal distance is visibly wider at the same three widths. Confirm all five foreground images decode and horizontal movement still runs.

- [ ] **Step 7: Update the authoritative project state**

Record implementation details, exact verification results, local preview status, and that Cloudflare production was not deployed.
