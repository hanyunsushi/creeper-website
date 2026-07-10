# Admin And Auth Layout Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Correct the admin workbench layout, scrolling, hover states, registration vertical fit, and role-aware username behavior on the deployed website.

**Architecture:** Keep the existing Sub2-backed auth and content editor. Add route-specific document scrolling through `RouteClassManager`, align admin CSS with the canonical Claude / Anthropic sidebar and button fixtures, and make the auth runtime choose an anchor or inert label from the live role.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, CSS, Node test runner, Docker Compose.

---

### Task 1: Add Regression Contracts

**Files:**
- Modify: `tests/admin-source.test.ts`
- Modify: `tests/auth-runtime-source.test.ts`
- Modify: `tests/auth-source.test.ts`

- [ ] Assert `admin-route` is managed and unlocks the document scroll root.
- [ ] Assert the admin shell is full width, the rail uses the page surface, and sidebar hover/active states use the section surface.
- [ ] Assert primary, secondary, and tiny admin hover tiers have no translated motion.
- [ ] Assert an admin username links to `/admin` while an ordinary username is rendered as non-interactive text.
- [ ] Assert registration uses top alignment and short-viewport padding.
- [ ] Run the focused tests and verify they fail for the missing contracts.

### Task 2: Implement The Minimal Fixes

**Files:**
- Modify: `app/components/RouteClassManager.tsx`
- Modify: `app/components/OpenDesignAuthRuntime.tsx`
- Modify: `app/admin/AdminContentEditor.tsx`
- Modify: `app/admin/admin.css`
- Modify: `public/opendesign-landing/register.html`

- [ ] Add `admin-route` for `/admin` and explicit scroll-root CSS.
- [ ] Make the admin shell full width and flush left; apply canonical sidebar surfaces and states.
- [ ] Apply canonical primary, secondary, and tiny hover behavior with no positional motion.
- [ ] Replace the restore control styling with the tiny tier.
- [ ] Render the username role-conditionally and remove the redundant separate admin link.
- [ ] Top-align the registration form and reduce short-viewport padding.
- [ ] Rerun focused tests and verify they pass.

### Task 3: Remove Non-Baseline Leftovers

**Files:**
- Restore: `app/.DS_Store`
- Restore: `app/components/Testimonial.tsx`
- Restore: `app/elliptical-carousel/page.tsx`
- Restore: `app/guizang-ppt-preview/page.tsx`
- Remove: `.playwright-cli/`
- Remove: `output/`
- Remove: `app/components/AnthropicHomeSections.tsx`
- Remove: `app/components/CinematicLandingLead.tsx`
- Remove: `app/components/FloatingLaptopHero.tsx`
- Remove: `app/components/OpenDesignLandingSections.tsx`
- Remove: `public/images/opendesign-landing/`
- Remove: `public/models/`

- [ ] Restore only the four tracked paths to `b76c359`.
- [ ] Delete only the listed untracked experiment and generated-output paths.
- [ ] Confirm `git status` contains only this task's intended changes.

### Task 4: Verify And Release

**Files:**
- Modify: `/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/dev/creeper-website-project-state.md`

- [ ] Run `pnpm test:website-auth`.
- [ ] Run `pnpm exec tsc --noEmit`.
- [ ] Run `pnpm verify:color-system`.
- [ ] Run `pnpm build`.
- [ ] Verify desktop and mobile rendered behavior with the in-app Browser.
- [ ] Update the canonical state with the new commit, image, rollback tag, and verification facts.
- [ ] Commit and push `main` to GitHub.
- [ ] Build and replace only the Dockerized `website` service on port `3000`, preserving the content volume.
- [ ] Verify container health, routes, scroll metrics, and the absence of port `3100`.
