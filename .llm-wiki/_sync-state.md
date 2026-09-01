---
title: Current Documentation Sync State
updated: 2026-09-01
base_commit: 0c0b23d2967cb10b07d10027828abe84a631f859
head_commit: fd486a9dc0e6056abce06fe0f0c248a0b9550efd
---

# Impact

| Changed Area | Canonical Owner | Updated Docs | Evidence |
| --- | --- | --- | --- |
| Four academic research reports, citation treatment, section typography and Lieflat charts | report source modules and Open Design runtime | `modules/report-pipeline.md`, `guides/testing.md`, project authority | focused report/docs tests 31/31, `pnpm compile:open-design`, local HTTP 200 and 1280x720 / 390x844 in-app browser QA |
| 07 reversible handoff, refresh-safe request replay and Eladio-style motion/react method-card reveal | project authority and motion system | `agent.md`, `modules/motion-system.md`, `concepts/design-motion.md` | focused source tests, structure guard, TypeScript, clean local HTTP and in-app Chromium hard-refresh samples |
| Fraunces 700 compact Lottie brand mark, footer and installed-app icons | Open Design runtime and project authority | `agent.md`, `modules/open-design-runtime.md`, `guides/testing.md` | Exact black/white SHA-256 recovery from local cache, centered frame-18 raster bounds, focused source/auth tests, TypeScript, diff check and regenerated RGBA/RGB icon checks |
| Runtime, release, risk and human decisions | project authority | `agent.md` target | Git, Wrangler/runtime probes and current configuration |
| Docs title line entrance, fixed topbar page title, co-creation rule removal and WhoWeAre Lottie wordmark | Open Design runtime and project authority | `modules/open-design-runtime.md`, `concepts/design-motion.md`, `guides/testing.md`, `agent.md` | focused source tests 72/72, compile/typecheck/diff check, local and production browser probes |
| Worker release and production health checks | project authority and deployment/testing guides | `agent.md`, `guides/deployment.md`, `guides/testing.md` | Worker `b2e867dc-b664-46b6-a406-633896cb5285`, route/auth/D1/R2 probes, dry-run, and desktop/mobile production browser checks; corrected missing sections, Globe bridge and removed topbar override |
| Production Worker rollback | project authority and deployment/testing guides | `agent.md`, `guides/deployment.md`, `guides/testing.md` | Cloudflare deployment switched 100% traffic to Worker `19146fe0-0116-4dc1-bef4-afcd4c87babe`; production representative pages returned 200 and anonymous session returned 401; no D1/R2 write or local-source restore |
| Website Sub2API OCI cutover and cross-project domain boundaries | project authority, authentication/email module and deployment/testing guides | `agent.md`, `modules/auth-email.md`, `guides/deployment.md`, `guides/testing.md` | Worker `b2e867dc-b664-46b6-a406-633896cb5285`; Website auth/settings, anonymous 401, R2 Range and D1 preservation probes; OCI/Sub2API boundaries remain unchanged |
| First normal document navigation route entrance | motion system and project authority | `modules/motion-system.md`, `concepts/design-motion.md`, `guides/testing.md`, `agent.md` | route source tests 10/10, TypeScript, diff check, local 3102 and production browser timing samples |
| Co-creation identity, card entrance performance and 07 viewport-centered focus correction | motion system, design contract and project authority | `modules/motion-system.md`, `concepts/design-motion.md`, `guides/testing.md`, `agent.md` | Open Design compile; focused homepage/motion tests 52/52; TypeScript; diff check; in-app browser at 1440x900, 390x844 and 360x800; multi-progress active-card samples |
| Co-creation re-audit and scoped restoration | homepage Open Design source/runtime | `agent.md`, `modules/motion-system.md`, `guides/testing.md` | Restored homepage sections from `fd486a9`, removed fixed topbar override, verified desktop `1280px` structure, title width, Lottie identity, CTA height, five-card count and no horizontal overflow; mobile viewport recheck remains pending |
| Local service-flow slot restoration and co-creation revalidation | homepage Open Design source/runtime | `agent.md`, `modules/motion-system.md`, `guides/testing.md` | Restored only the missing `pillars` and `whoweare` mount structure plus seven-item service-flow from the local same-generation build artifact; 3101 cold refresh mounted all three slots, restored five 07 cards, and passed 1280/390/360 overflow checks, 07 focus samples, TypeScript, compilation, diff check and focused 7/7 tests; not committed or released |
| Open Design, content, auth, routes and motion | llm-wiki | architecture, modules, concepts, APIs and guides | CodeGraph plus current source/configuration |
| Existing implementation changes | source owners | no source file changed by migration | pre-edit `git status --short --branch` |
| Standalone 43-page Open Design desktop extraction | desktop package shared CSS/scripts and package manifests | `modules/open-design-runtime.md`, project authority | package contracts, local link audit (43 HTML / 0 broken), and in-app browser desktop/mobile checks |
| CF-version-specific homepage source sync | Open Design homepage source/runtime and project authority | `guides/testing.md`, `guides/deployment.md`, `agent.md` | Active Worker `19146fe0-0116-4dc1-bef4-afcd4c87babe` has no Git SHA; local 3100 SSR contract and production/local static asset hashes verified |
| CF runtime export dynamic media completion | Version 21 static export and local preview | `guides/testing.md`, `guides/deployment.md`, project authority | Client-chunk asset scan; manifest increased to 193 files; Team WebGL canvas and all seven 3D fetches verified on local 3102 |
| CF runtime becomes the only local development target | `cf-runtime/worker.js` with local D1/R2 bindings | `guides/testing.md`, `guides/deployment.md`, project authority | `pnpm dev` on 3100 returned homepage/Team 200; Team canvas rendered at 1280x720; old Next 3100 process and generated caches removed from active workspace |
| CF runtime export becomes a tracked complete development package | `cf-runtime/` bundle, source-map sources and static assets | `guides/setup.md`, `guides/testing.md`, `guides/deployment.md`, project authority | Restored `app/lib/sub2/types.ts` and `[scope]` route path; compile, 148 tests, color guard 44/44, TypeScript and Next build passed; `.wrangler/` remains ignored local state |

# Lint

- Broken links: 0 across 17 Markdown files
- Orphan pages: 0, excluding `_schema.md` and `_sync-state.md` control files
- Stale source references: 0 across frontmatter `sources` entries
- Unresolved conflicts: 1 known non-docs compiled-hash baseline drift
- Sensitive-value findings: 0
- `_log.md` files: 0
- `agent.md` symlink: valid and resolves to the project authority document
