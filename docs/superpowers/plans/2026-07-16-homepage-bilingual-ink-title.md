# Homepage Bilingual Ink Title Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rotate the approved two-line English and Chinese homepage titles with a restrained ink-writing effect while keeping both phrases editable in the existing admin.

**Architecture:** Register two multiline home content fields with a declarative two-line constraint, render both values as overlapping real-text layers, and split each rendered value into two independently animated line spans. CSS keyframes own the 24-second visual cycle; a small lifecycle-aware initializer also pauses the cycle for hidden documents and reduced-motion users.

**Tech Stack:** Next.js 15, TypeScript, Cheerio content rendering, static Open Design HTML/CSS, vanilla JavaScript, Node test runner.

---

### Task 1: Lock Copy And Admin Validation

**Files:**
- Modify: `app/lib/content/types.ts`
- Modify: `app/lib/content/schema.ts`
- Modify: `app/lib/content/render.ts`
- Modify: `tests/content-render.test.ts`

- [x] Add failing tests that require `hero-title-en` and `hero-title-zh` to be multiline fields with exactly two non-empty lines.
- [x] Run `node --import tsx --test tests/content-render.test.ts` and confirm failure because the fields and constraint do not exist.
- [x] Add optional `lineCount` metadata to `ContentField`, register both home fields with `lineCount: 2`, and validate normalized CRLF/LF input without changing case.
- [x] Preserve line breaks while extracting defaults only for line-count fields; keep existing whitespace collapsing for every other field.
- [x] Rerun the focused test and confirm it passes.

### Task 2: Build The Stable Ink Rotation

**Files:**
- Modify: `public/opendesign-landing/index.html`
- Modify: `public/opendesign-landing/js/site.js`
- Modify: `tests/homepage-visual-source.test.ts`

- [x] Add a failing source contract for exact `WILL Makes\nIt Happen.` and `志所在，\n事竟成。` values, two overlapping layers, the ink-cycle keyframes, and reduced-motion fallback.
- [x] Run the focused homepage test and confirm failure against the current static heading.
- [x] Replace the heading with two text layers using `white-space: pre`, a fixed two-line block size, and stable `aria-labelledby` references to both phrases.
- [x] Add independent line keyframes so line one completes before line two, keep each language active for 12 seconds, and use a 24-second cycle with a 12-second Chinese offset without changing the existing display font or title color.
- [x] Version the shared runtime as `site.js?v=20260716-3` on every Open Design route and the admin so browsers cannot retain the pre-line-animation script.
- [x] Add a duplicate-safe initializer that pauses the CSS animation when the document is hidden and disables rotation for `prefers-reduced-motion: reduce`.
- [x] Rerun the focused homepage test and confirm it passes.

### Task 3: Verify The Admin And Real Page

**Files:**
- Modify: `/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/dev/creeper-website-project-state.md`

- [x] Run `pnpm test:website-auth`, `pnpm verify:color-system`, `node --check public/opendesign-landing/js/site.js`, `pnpm build`, `pnpm exec tsc --noEmit`, and `git diff --check` in a non-racing order.
- [x] Restart `com.codex.kreeper-preview-3100` and confirm the homepage returns HTTP 200; `/admin` remains authentication-protected.
- [x] In the real in-app browser, verify desktop and 390px portrait geometry remains fixed across a full English-Chinese-English cycle with no horizontal overflow or console errors.
- [x] Confirm the content schema exposes both multiline fields and that valid two-line values pass while one-line, empty-line, and three-line values fail; do not alter user content during verification.
- [x] Record the local-only implementation, exact capitalization, verification evidence, and production status in the canonical state document.
