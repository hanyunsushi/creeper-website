# Auth And Admin Visual Contract Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the approved registration, login-agreement, account-menu, canonical-topbar, button, and sidebar corrections on production port 3000.

**Architecture:** Preserve the current Sub2 BFF and content store. Tighten the login route contract, reuse the canonical Open Design topbar and shared component classes, and keep responsive layout rules in the existing route HTML/CSS ownership boundaries.

**Tech Stack:** Next.js 15, React 19, TypeScript, Zod, Node test runner, Claude / Anthropic Open Design CSS, Docker Compose.

---

### Task 1: Add Failing Auth And Registration Contracts

**Files:**
- Modify: `tests/auth-source.test.ts`
- Modify: `tests/auth-runtime-source.test.ts`
- Modify: `tests/auth-routes.test.ts`

- [ ] Assert registration HTML/runtime/request bodies contain no promo-code control or payload.
- [ ] Assert desktop registration uses vertical centering and short/mobile viewports explicitly top-align.
- [ ] Assert the login agreement checkbox is required and the runtime submits `agreement_accepted`.
- [ ] Assert `/api/auth/login` returns 400 before upstream fetch when agreement is false or missing.
- [ ] Assert the account trigger is a menu button and role controls only the `后台` menu item.
- [ ] Run `pnpm test:website-auth` and confirm the new assertions fail for missing behavior.

### Task 2: Add Failing Admin Visual Contracts

**Files:**
- Modify: `tests/admin-source.test.ts`

- [ ] Assert `AdminPage` reuses `CANONICAL_TOPBAR` plus `OpenDesignAuthRuntime` instead of a manual header.
- [ ] Assert admin actions use shared `btn primary`, `btn secondary`, and `btn tiny` classes.
- [ ] Assert the rail follows the canonical 32px row, 8px radius, page/section surface contract and has no hover transform.
- [ ] Run the focused admin source test and confirm it fails for the old markup/CSS.

### Task 3: Implement Login And Registration Corrections

**Files:**
- Modify: `public/opendesign-landing/login.html`
- Modify: `public/opendesign-landing/register.html`
- Modify: `app/components/OpenDesignAuthRuntime.tsx`
- Modify: `app/api/auth/login/route.ts`
- Modify: `app/api/auth/register/route.ts`

- [ ] Remove promo markup, runtime configuration, payload values, and accepted website registration schema fields.
- [ ] Center the registration columns on standard desktop heights and keep top-aligned document scrolling under the short-height/mobile media rules.
- [ ] Mark the login agreement checkbox required and include its state in the same-origin request.
- [ ] Require `agreement_accepted: true` in the login route before calling Sub2.
- [ ] Implement the role-aware account dropdown with keyboard, pointer, and touch support.
- [ ] Rerun the focused tests until green.

### Task 4: Implement Canonical Admin Chrome And Controls

**Files:**
- Modify: `app/admin/page.tsx`
- Modify: `app/admin/AdminContentEditor.tsx`
- Modify: `app/admin/admin.css`
- Modify: `public/opendesign-landing/css/site.css`

- [ ] Render the canonical topbar and mount `OpenDesignAuthRuntime page="admin"`.
- [ ] Replace admin-specific button hover variants with shared `.btn` tier classes.
- [ ] Align the admin rail structure and CSS to the canonical sidebar fixture.
- [ ] Add account-menu dropdown styling using the internal action-menu highlight taxonomy.
- [ ] Rerun all auth/admin tests.

### Task 5: Verify, Release, And Document

**Files:**
- Modify: `/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/dev/creeper-website-project-state.md`

- [ ] Run `git diff --check` and `pnpm test:website-auth`.
- [ ] Run `pnpm exec tsc --noEmit`, then `pnpm verify:color-system`, then `pnpm build` without build/typecheck concurrency.
- [ ] Verify desktop/mobile/short registration, unchecked agreement blocking, admin topbar, sidebar/button hover, and both account-menu roles in a real browser.
- [ ] Update the canonical state with exact behavior, commit, image, rollback, and verification facts.
- [ ] Commit and push `main`.
- [ ] Tag the current image for rollback, run classic Docker build, and replace only `website` on port `3000` while preserving `website_website_content`.
- [ ] Recheck container health, key routes/APIs, volume write access, browser behavior, and port `3100` closure.
