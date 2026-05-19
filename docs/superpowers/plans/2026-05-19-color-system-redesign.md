# Color System Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the whole site to the approved Klein Blue color guide, remove the homepage marquee, add a docs page with the color guide as the first document, and ship the Dockerized production site on port 3000.

**Architecture:** Global CSS tokens provide the palette and type contract. Existing React pages/components remain in place, with scoped changes to shared layout, homepage composition, menu navigation, and a new `/docs` route. A repository verification script protects the explicit user requirements.

**Tech Stack:** Next.js 15 app router, React 19, Tailwind global CSS, GSAP/Lenis existing homepage behavior, Docker Compose production service.

---

### Task 1: Requirement Verification Script

**Files:**
- Create: `scripts/verify-color-system-redesign.mjs`
- Modify: `package.json`

- [ ] Add a Node script that reads source files and asserts the requested structural requirements.
- [ ] Add `verify:color-system` to `package.json`.
- [ ] Run `pnpm verify:color-system` before implementation and confirm it fails because the current homepage still imports `LogoBar`, the menu still links Dify, and `/docs` does not exist.

### Task 2: Global Palette, Font System, And Pattern Rules

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `tailwind.config.ts`
- Modify: `app/components/FullScreenMenu.css`
- Modify: `app/components/IntroAnimation.css`
- Modify: `app/components/GuizangAsciiBackground.tsx`

- [ ] Replace global tokens with the color guide palette and font stacks.
- [ ] Import `Inter Tight` and `Playfair Display` through `next/font/google`.
- [ ] Restyle shared header/menu/button/contact/team surfaces to paper, ink, IKB, ochre, and dust colors.
- [ ] Keep patterned treatment only where explicitly allowed, and color it from the guide palette instead of hardcoded blue-white.

### Task 3: Homepage Marquee Removal And Full-Viewport Hero

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`

- [ ] Remove the `LogoBar` import and render from `app/page.tsx`.
- [ ] Center `HeroSection` inside the first `100svh` section.
- [ ] Ensure the first section uses the allowed pattern treatment and middle sections use non-dotted editorial paper surfaces.

### Task 4: Docs Route And Menu Replacement

**Files:**
- Create: `app/docs/page.tsx`
- Modify: `app/components/FullScreenMenu.tsx`
- Modify: `app/components/Header.tsx`
- Modify: `app/globals.css`

- [ ] Add `/docs` as a top-level document route with a sidebar-driven layout.
- [ ] Place the color system guide as the first/sidebar-default document.
- [ ] Replace the `Dify` menu item with the internal docs entry.
- [ ] Add Docs to primary header navigation if space allows without crowding.

### Task 5: Verification, Docker Deploy, Commit, Push

**Files:**
- Modify as needed based on failed checks only.

- [ ] Run `pnpm verify:color-system`.
- [ ] Run `pnpm build`.
- [ ] Run `pnpm exec tsc --noEmit`.
- [ ] Rebuild and restart the Docker Compose `website` service on port 3000.
- [ ] Verify `http://127.0.0.1:3000/` and `http://127.0.0.1:3000/docs` return HTTP 200.
- [ ] Commit the work and push the current branch as the formal release update.
