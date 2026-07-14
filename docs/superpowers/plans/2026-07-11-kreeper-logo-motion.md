# Kreeper Logo Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the canonical topbar wordmark with the supplied Kreeper motion and use the supplied transparent logo for PWA and iOS icons.

**Architecture:** Keep one server-rendered canonical topbar. A small client component adds scroll, hover, focus, touch, and font-measurement state to its brand link; CSS owns the visual transition. Derive browser icons from the supplied 1024px PNG and invalidate metadata/manifest URLs together.

**Tech Stack:** Next.js App Router, React client component, TypeScript, CSS, Node test runner, macOS `sips`.

---

### Task 1: Lock The Motion Contract

**Files:**
- Modify: `tests/homepage-visual-source.test.ts`
- Modify: `tests/auth-source.test.ts`

- [x] **Step 1: Add source assertions for a canonical Kreeper motion link**

```ts
assert.match(topbar, /class="brand brand-motion"/);
assert.match(topbar, /Kreeper &amp; Co/);
assert.match(runtime, /data-kreeper-brand/);
assert.match(runtime, /is-collapsed/);
```

- [x] **Step 2: Run the targeted source suite and verify the new assertions fail**

Run: `pnpm test:website-auth`

Expected: a source-contract failure because the current topbar is text-only.

- [x] **Step 3: Implement the smallest shared brand runtime and CSS contract**

```tsx
<a className="brand brand-motion" data-kreeper-brand href="/" aria-label="Kreeper & Co">
  <span className="brand-motion__k" aria-hidden="true">K</span>
  <span className="brand-motion__tail" aria-hidden="true">
    <span className="brand-motion__wordmark">reeper &amp; C</span>
    <span className="brand-motion__o" />
  </span>
</a>
```

Use a client effect to toggle `is-collapsed` after scroll, expand on hover/focus, and restore the scroll-derived state after leave/blur.

- [x] **Step 4: Run the source suite and verify it passes**

Run: `pnpm test:website-auth`

Expected: `44/44` or higher with no failures.

### Task 2: Replace Browser And iOS Icons

**Files:**
- Create or replace: `public/site-logo.png`
- Create or replace: `public/apple-touch-icon.png`
- Create or replace: `public/icon-192.png`
- Create or replace: `public/icon-512.png`
- Modify: `app/layout.tsx`
- Modify: `public/manifest.webmanifest`

- [x] **Step 1: Derive the four canonical icon sizes from the supplied PNG**

```sh
sips -z 180 180 /Users/hinaw/Desktop/ko-logo-transparent.png --out public/apple-touch-icon.png
sips -z 192 192 /Users/hinaw/Desktop/ko-logo-transparent.png --out public/icon-192.png
sips -z 512 512 /Users/hinaw/Desktop/ko-logo-transparent.png --out public/icon-512.png
cp /Users/hinaw/Desktop/ko-logo-transparent.png public/site-logo.png
```

- [x] **Step 2: Bump all icon and manifest query versions from `v=9` to `v=10`**

```ts
const logoIconPath = "/site-logo.png?v=10"
const appleTouchIconPath = "/apple-touch-icon.png?v=10"
```

Use `v=10` for the manifest URL and each manifest icon URL.

- [x] **Step 3: Verify icon dimensions and metadata source references**

Run: `sips -g pixelWidth -g pixelHeight public/apple-touch-icon.png public/icon-192.png public/icon-512.png && pnpm verify:color-system`

Expected: 180px, 192px, 512px outputs and a passing verification command.

### Task 3: Verify The Rendered States And Local Preview

**Files:**
- Modify: `/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/dev/creeper-website-project-state.md`

- [x] **Step 1: Build and type-check**

Run: `pnpm build && pnpm exec tsc --noEmit && git diff --check`

Expected: all commands exit `0`.

- [x] **Step 2: Restart only the local `3100` preview**

Run: `pnpm start -H 127.0.0.1 -p 3100`

Expected: `http://127.0.0.1:3100` responds with `200`; do not run Docker commands or modify port `3000`.

- [x] **Step 3: Use the in-app browser to verify interaction states**

Verify desktop expanded-at-top, compact-after-scroll, hover/focus expansion, leave/blur return, mobile tap behavior, `prefers-reduced-motion`, correct `Kreeper & Co` accessible name, and no topbar layout shift.

- [x] **Step 4: Record the local-only result**

Append the tested states, commands, local preview URL, and the explicit statement that production `3000` was untouched to the canonical project-state document.
