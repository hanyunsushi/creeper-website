---
title: Website Testing
updated: 2026-11-07
sources:
  - package.json
  - tests/
  - scripts/verify-color-system-redesign.mjs
---

# Website Testing

## Header And Portal Regression

Run `node --test --import tsx tests/docs-portal-output.test.ts tests/auth-runtime-source.test.ts tests/docs-rail-source.test.ts` and `pnpm verify:oci`. Run `tests/docs-portal.browser.cjs` with the host's Playwright dependency available via `NODE_PATH`; it closes its isolated browser and never uses user cookies. Assertions cover identical menu module/geometry, open/Escape, article navigation, persistent iframe and logout at 1440×900, 390×844 and 360×800. Also check narrow mouse hover+click, not just mobile touch. A real iframe must load without response mocking before claiming the embedding policy works; successful framing is not proof of backend authentication.

## Core Commands

```bash
pnpm compile:open-design
pnpm test:website-auth
pnpm verify:oci
pnpm verify:color-system
pnpm exec tsc --noEmit
git diff --check
```

Canonical releases use `app/static`; do not run Next build to replace this export. Compile Open Design templates, synchronize portal HTML/Flight references and regenerate the manifest instead.

## Risk-Based Selection

- Static copy or CSS token: focused source contract, color guard and diff check.
- React state, API or content behavior: focused/full node tests, TypeScript and diff check.
- Generated route or production bundle: compile, tests, TypeScript, build and route probes.
- Research report: run `node scripts/rebuild-commercial-reports-v6.mjs`, compile Open Design, run `tests/commercial-report-v6.test.ts`, `tests/pricing-docs-refresh-source.test.ts` and `tests/docs-rail-source.test.ts`, then inspect bibliography targets, calculations, citation hover and rendered charts.
- Docs control panel: run `pnpm exec tsx --test tests/docs-rail-source.test.ts tests/admin-source.test.ts`, `pnpm exec tsc --noEmit`, and `node scripts/verify-canonical-static.mjs`; verify `app/static/docs/index.html` contains the authenticated control-panel markup and its referenced `_next` assets exist. Separately inspect the target response for `X-Frame-Options` and `Content-Security-Policy` before claiming the iframe is usable.
- Animation, layering, overflow, video/canvas or responsive behavior: add a real browser after machine contracts pass.
- Initial route entry: open a fresh browser context on a clean local port, sample `performance.getEntriesByType("navigation")[0].type === "navigate"`, the `shift5-route-transition-pending` gate, loader stage changes (`navigating -> revealing`) and main visibility. The first entry must not be inferred from a completed screenshot alone.
- Homepage motion regression: after compiling Open Design, verify at `1280x720` that `#method h2` spans the full content rail, the identity block contains the rendered black expanded Lottie SVG, the `开始共创` CTA follows the current desktop/touch minimum height with the standard `btn brand` treatment and no supplemental arrow glyph, and all five method cards remain present. Verify the method image layers do not carry a permanent `will-change` hint and opt in only on hover/focus.
- Co-creation and 07 focus regression: open service 07 and sample horizontal progress; the card center nearest the right gallery viewport center must be the only `.is-active` card and match `data-active-index` plus the left description panel. Mobile keeps the upper text/lower horizontal gallery composition and does not apply desktop track transforms.
- Homepage mobile regression: hard-refresh a clean local process at `390x844`; require `scrollWidth` to equal the viewport, the compact 112px Hero globe to be visible in the upper-right shell, the method title and identity block to remain inside the 14px page gutter, all five method cards and `stance`/`pillars`/`services`/`work` sections to be reachable, and the topbar to retain its existing transition behavior.
- Hero globe iframe regression: the local Wrangler config must route `/opendesign-landing/anthropic-globe` through `run_worker_first`; the local wrapper serves the directory without a redirect and the globe HTML `<base>` preserves relative map/module URLs. At `390x844`, `360x800` and desktop, the embedded frame must contain one SVG with five paths and the page must have no horizontal overflow.
- Homepage slot regression: after a cold refresh, assert that `video`, `pillars`, and `whoweare` React slots all have mounted children; `#services` must expose seven `[data-service-flow-item]` entries and `#service-work-gallery` must contain five cards before sampling the 07 focus line.
- 2026-09-20 homepage performance pass: keep the five method-card entrance timing and the desktop WhoWeAre scroll distance unchanged; assert the canonical `whoweare-narrow.js` schedules asynchronous image decoding and restores the desktop triptych gap copy while the portrait rule hides that copy. Source typecheck, affected-script syntax and diff checks are required; browser frame-rate comparison remains a follow-up because the current CUA browser provider is unavailable in this environment.
- 2026-09-20 docs iframe preload: each docs route and `app/generated/compiled-open-design/docs.json` must contain `src="https://ai.kreeper.cc/admin/dashboard"` plus `data-src` on the hidden control-panel iframe before authentication; authenticated visibility controls only the sidebar entry, while `site.js` retains the iframe node across auth hydration and logout. After source changes, run the portal generator for the five docs outputs so Flight UTF-8 lengths and CSS digest references are synchronized. The active container must explicitly expose opacity/visibility and a viewport-sized height, with the iframe filling it. Verify the target response has `frame-ancestors` for localhost/production, and distinguish an iframe load from AI target authentication. Run `pnpm compile:open-design`; docs portal and rail tests pass 22/22; use a real Chromium probe to dispatch a test authenticated event, click the control-panel button, and assert active view, non-zero iframe geometry and retained iframe identity.
- Narrow video-exit regression: at `390x773` and `636x773` with reduced motion disabled, sample the homepage from the video section start through the triptych entry; require a sticky exit stage, monotonic `.od-video-showcase__scene` scale reduction from `1` to a value below `0.9`, a reachable `#stance` triptych in normal flow, and `scrollWidth === clientWidth`. With reduced motion enabled, require the relative stage and `transform: none`.
- 2026-09-06 portrait interaction contract: static checks require both narrow topbar controls, the delayed video radius threshold (`72%`), the hidden-hole exit endpoint, right-only green Three Pillars stage, vertical-scroll-driven WhoWeAre track, and unchanged KOTV/footer triptych selectors. The focused `tests/cf-runtime-homepage.test.ts` suite passes 9/9; all three narrow bridges pass `node --check`, `pnpm test:website-auth` passes 157/157, `pnpm verify:color-system` passes 44/44, TypeScript and `git diff --check` pass. This remains local and unpublished.
- 2026-09-07 animation/vertical-scroll repair: narrow video and WhoWeAre bridge files are inert so the source React route transition and handoff remain the owners; the Three Pillars bridge recomputes sticky travel from live geometry on every frame; the shared home gate releases only once Shift5 reaches `revealing`. Focused homepage suite passes 10/10, full website suite passes 158/158, color verification passes 44/44, TypeScript and bridge syntax pass, and manifest bytes/SHA-256 match all 196 files. A 390x844 browser probe shows no horizontal overflow and active pillar states `0 -> 1 -> 2` at the expected travel ranges. This remains local-only; 360x800 and desktop automation were not claimed because the local browser loader timed out during the final batch probe.
- 2026-09-07 portrait closeout: the homepage cache marker is `20260907-portrait-repair5`. At the current 3100 browser viewport (~693px wide), service 07 keeps the source handoff stage ownership, `.whoweare-act3__track` has a compositor horizontal transform whose end is computed from the last-card/viewport center delta, and the dynamic description occupies an upper-right copy column without covering the rail. Static checks require the Three Pillars left rail to be hidden through `720px`, native scroll completion refresh, no horizontal drag rail, and the KOTV showcase to use a centered reduced width/scale while retaining the three-column 2x2 anatomy. Manifest bytes and SHA-256 entries match all 196 static files; focused suite passes 9/9, bridge syntax and `git diff --check` pass. Local-only; not committed, pushed or published.
- 2026-09-02 local homepage repair evidence: on desktop, `#method [data-od-id="method-title"]` spans both columns of `.method-intro__body` after the legacy `max-width: 9ch` rule, while `.method-intro__copy-columns` remains in column 1 and the identity remains in column 2; mobile restores a block copy wrapper. At the existing 636px browser viewport, `#method [data-od-id="method-title"]` remains inside the page gutter, the method board contains five cards, and `document.documentElement.scrollWidth === 636`. The identity contains a rendered black expanded Lottie SVG; the `开始共创` CTA uses the `btn brand` treatment, is 44px high, and has no supplemental arrow node. At a temporary 1280x720 browser viewport, service 07 opened with five gallery cards; stable samples at scroll positions `10800`, `11050`, `11300`, `11550`, `11800`, and `12050` each selected the card whose rendered center was nearest `viewport.left + viewport.width / 2`, with the left description changing to the same index. The scroll path uses cached card centers after refresh, so the focus check does not read five card rectangles on every update. The executable homepage chunk is cache-busted with `v=20260901-focus-fix3` and the shared stylesheet with `v=20260902-method-title-fix1`.
- Brand asset replacement: compile generated Open Design pages, check the topbar compact frame and footer compact mark in a dark footer, then verify icon dimensions, metadata cache versions and image alpha policy.
- Production release: verify Worker version, representative routes, D1 injection, R2 ranges, auth and mail boundaries.
- Historical Cloudflare rollback verification: Worker `19146fe0-0116-4dc1-bef4-afcd4c87babe` received 100% of traffic following the 2026-08-31 rollback to the pre-2026-08-27 16:18 baseline. Current production is the OCI container; use the authority's current OCI digest, health, routes and retention record for present release verification.
- CF runtime-export media verification: when a page loads assets from client-side code, scan the route and shared chunks in addition to HTML/CSS. The complete Version 21 export contains 196 static files, including Team `creator-media-study` GLB/KTX2/WebP, homepage dynamic image/video/poster assets and the three local narrow interaction bridges. On `http://localhost:3102/team/`, the WebGL canvas rendered at 1280x720 and all seven Team 3D fetches returned 200; warnings were limited to the existing Three.js Clock deprecation and SplitText font timing messages.
- CF runtime narrow slider verification: `pillars-narrow.js` is served as a local static asset and only runs at `<=720px` without reduced motion. At 390x844 and 360x800, the sticky stage remains visible, the mobile card fallback is hidden, the right green panel is the only rail through 600px, active state changes at the two scroll-part center thresholds, and `scrollWidth === clientWidth`. The desktop 1440x900 stage remains split 50/50 and is owned by the original GSAP path.

## Browser Assertions

Prefer reproducible assertions: DOM state, computed style, bounding boxes, `scrollWidth`, event/state markers, transition completion, `elementsFromPoint()` and console errors. Screenshots supplement claims that cannot be proven by those measurements.

For Lieflat report charts, verify both SVG child output and the chart viewport contract. Desktop should show the full canvas without internal overflow; mobile may use an internal horizontal scroller, but `document.documentElement.scrollWidth` must still equal the viewport width.

After browser work, close the automation session and prove that temporary profiles, daemon processes, screenshots and test ports are gone, except for a preview the user explicitly asked to keep.

## Known Baseline

The existing `MutationObserver.observe` parameter error remains unresolved. Record it separately from new errors; do not describe the console as clean until it is fixed and retested.

The full `open-design-compiled.test.ts` hash suite can also fail on an unrelated page when the dirty workspace contains source changes whose expected hashes were not updated. Treat a non-`docs` hash mismatch as a separate baseline issue; still compile and verify the docs artifact directly.

The OCI release gate additionally requires the candidate archive SHA-256, zero symlinks/AppleDouble files in the staged tree, matching local/container manifests for `app/api`, `app/generated`, `app/lib` and `app/static`, a healthy `kreeper-website` container with zero restarts, preserved `oci_website_data`, and representative route/API/video-range probes. The current release `20260914T032801Z-67736` passed these checks. `3100` remains a local compatibility preview; it does not prove public DNS cutover.

The tracked runtime export includes the independent source-map module set plus the restored `app/lib/sub2/types.ts` contract and standard `[scope]` route directory, so the full repository passes TypeScript checking and Next production build without altering the Worker bundle.

For the 2026-09-08 local homepage motion repair, use a code-and-runtime contract suite: assert that `site.js?v=20260908-home-entry1` restores a direct two-frame reveal without a font-promise dependency and does not implement a second Shift5 gate; on a live refresh, assert `.od-base-page` has no inline visibility lock and Shift5 reaches `revealing`; assert every manifest path, byte count and SHA-256 entry against disk; then run the focused homepage suite, full `pnpm test:website-auth`, color verification, TypeScript, affected-script syntax checks and `git diff --check`. The recorded result is 11/11 focused checks, 159/159 full tests and 44/44 color checks.

## First Design System Acceptance

The isolated first-system/Console release passes182/182 full tests, color44/44, canonical static and TypeScript checks. It contains211 static assets. The independent uncommitted Authentik, Golden Skate replacement and earlier responsive work are excluded. The Console placement correction additionally passes29/29 focused tests, color44/44, canonical static and TypeScript checks. Desktop1481×816 confirms Console immediately after Services, with the same plain `nav-item`, transparent background and region-dependent text color. Phones390×844 and360×800 confirm the same order inside the144px compact menu, no horizontal overflow, and actual Console-home navigation from docs. Authentication writes and cross-engine/physical-touch coverage are not inferred from this check.

The correction's211 container static files match the release manifest. Public health/pages/settings return200 and anonymous me401 with compressed/retried curl from the operator host and a separate OCI-to-public HTTPS probe; the served adapter bytes match source. A temporary SSH forward to the production container verifies actual desktop1481×816 rendering,390×844/360×800 menu order,144px panel width, no horizontal overflow and Console navigation from docs; screenshots explicitly identify this as origin acceptance. The operator's public browser remains in font-loading/hidden-entry state after connection and transfer timeouts, so final public desktop/phone visual acceptance is incomplete. Local and origin browser acceptance remain separate evidence. Container health, image revision, unchanged content hash/field count and exact retention receipt are owned by project authority. The earlier generic Python urllib403 is also client-specific; do not infer origin failure from it.

Run the core commands after synchronizing the public/canonical adapter, HTML/Flight digests and static manifest. The current color guard checks the first design system's page/surface, text, accent/status and font-role aliases plus adapter/import equality; historical warm/Clay literal declarations no longer count as the active palette. Preserve the existing autoplay, visual-density, component and auth checks. Reviewed parser baselines include the intended “文档” label and handbook design paragraph.

Browser checks cover homepage, docs overview/article, pricing, contact and team at representative desktop and phone widths. Check the blue logo dot, native cursor, hero/pillar backgrounds, globe labels, nav/footer underline hover/focus with unchanged text color, original region-dependent homepage topbar transitions with hero-split and service-region palettes replaced, service dropdown, MENU hover/focus and open/Escape. Buttons require separate primary/secondary and desktop/touch samples. Pricing cycle selection must still change its content.

The focused topbar/menu regression run passes 57/57, including execution of the canonical theme module at its 72px boundary, media-cover precedence, service/work overlap and reverse transition. Desktop browser sampling confirms blue/white services, transparent/ink co-creation and blue Hero; the service dropdown uses 40px rows, 14px/20px/400 text, 12px inset, a 16px white panel and neutral/ink keyboard feedback without underlines. Check compact navigation and service submenus with mouse and keyboard: desktop fine-pointer hover opens Services; compact/touch hover and focus alone stay closed, click toggles, the service button must never navigate or scroll, outside click dismisses, and Escape closes the child before the parent while restoring focus. The compact toggle must measure 44×44px; submenu options must be at least44px with no horizontal overflow. Compact panels size to content with a144px minimum; all dropdown/compact menu options omit underlines while desktop top-level links retain them. Current394×816 browser measurements confirm144px panel width,44×44px toggle,44px child options and no page overflow. Desktop option focus retains ink text and no underline; the top-level service trigger stays white with its underline.

Service/footer checks retain600-weight labels/subtitles/actions and2px rules. `tests/work-proximity.test.ts` executes canonical module6068:240 ticker frames allocate four reusable animations, wrappers retain layout size, stationary-pointer scroll updates distance, occlusion restores scale, and mode/document-exit/visibility/unmount clear state. The pre-fix factory created964 animations and failed current-geometry handling. Run with the focused homepage/portal suites:60/60 passed, plus color44/44, canonical static/TypeScript and diff checks.

At1481×816, repeat KO-card center/edge entry/exit, scroll KOTV/footer forward and backward, then enter footer whitespace. Outer card transforms must remainnone while inner artwork scales in2D, then returns to1; Lottie continues playing. At390×844,360×800 and844×390, verify zero horizontal overflow and cleared inner transforms after rotation. Pair/runway remain opaque white; pair/cover/footer clip, footer/Lottie containment remainsnone, and cover/card will-change isauto. These browser samples did not reproduce blue/black rectangular spill or card disappearance after repair; this does not establish a universal compositor/GPU or cross-engine guarantee. Reset viewport overrides and retain the local preview.

For resize, use 1440×900, 390×844, 360×800, 360×640, 768×1024 and 844×390, including portrait → landscape → portrait without reload. Require page `scrollWidth === innerWidth`, readable work copy and functioning pillar forward/reverse changes. Confirm the docs logo/page label/menu do not collide and that the sidebar and scroll root still work. Inspect route-stage progression and final visibility after navigation; retain the reduced-motion source contract. Discrete viewport changes do not establish a measured FPS improvement during continuous native window dragging or physical touch.

The current adaptation is local-only. Full production, authenticated write flows, physical touch, cross-browser and an actual reduced-motion browser run are separate acceptance boundaries. Keep the user-requested preview open and reset temporary viewport overrides after testing.

## See Also

- [Motion System](../modules/motion-system.md)
- [Design and Motion Contract](../concepts/design-motion.md)
- [Deployment](deployment.md)

## 2026-09-10 dual-menu close-control regression

For homepage menu regressions, verify the two contracts independently: portrait compact `.nav` opens with one `[data-nav-close]`, closes to `aria-expanded=false`, and restores focus; the full-screen `.sm-toggle` remains the only close control, is hit-testable above `.staggered-menu-panel`, and after its complete animation closes with `aria-expanded=false`, `aria-hidden=true`, and an offscreen panel transform. Current local evidence covers 390x844, 360x800, and 1280x720; the focused contract suite is 15/15.

## 2026-09-10 Three Pillars and extra-menu follow-up

The portrait extra-menu check must assert no visible `.nav-close` under `.topbar:has(.has-staggered-menu)` and exactly one source `.sm-toggle`. Three Pillars must be sampled through forward and reverse positions; each sample should show one active media, one active description group, and the entering media's bottom polygon clip/scale transition. Current runtime evidence covers 390x844 positions 0 -> 1 -> 2 -> 1 -> 0.

## 2026-09-10 Three Pillars text reveal and service brackets

When validating portrait Three Pillars, do not treat the custom event dispatch alone as proof of animation. After refresh and after a slide change, inspect the active title/description for `.reveal-lines.eladio-reveal-lines.is-inview` and at least one `.line` child; this proves the shared SplitText owner registered instead of the old mobile early return. For the portrait Services dropdown, inspect both `getComputedStyle(card, "::before")` and `getComputedStyle(card, "::after")`, including `content`, `opacity`, and their left/right geometry. The local 390x844 check also requires `scrollWidth === clientWidth`; current focused homepage tests pass 15/15, TypeScript and `git diff --check` pass, and the change remains local/unpublished.

## 2026-09-11 Portrait regression checks

At `390x826`, inspect the work-copy body and require no generated `.line` children under `#stance .od-video-exit-triptych__copy-body-text`; the copy must remain horizontal and normally wrapped. Scroll through the video exit stage and inspect the scene transform for a scale below `1` plus sticky stage positioning. For Services cards, verify both pseudo-elements have `content` values but zero opacity at rest and nonzero opacity only during hover or focus-visible. Focused homepage tests remain 15/15.

## 2026-09-11 Three Pillars layout regression

At `390x826`, require `.pillars-solutions__left` and every `.pillars-solutions__media` to have nonzero geometry, with the media row above `.pillars-solutions__right`; require the work-copy body under `#stance` to have zero generated `.line` nodes. At `1440x900`, require `.pillars-solutions__sticky` to remain `flex`/`sticky`, both primary columns to remain present, and `data-slider-ready="true"`. This catches portrait overrides leaking into the desktop source path.

## 2026-09-11 Text animation restoration

Do not accept animation based on classes alone. At `390x826`, sample a Three Pillars line during refresh or slide change and require a non-final opacity or positive `translateY` before completion, then require `.is-inview` after completion. At `1440x900`, require `sliderReady=true`, source `flex/sticky` geometry, and the same intermediate line state. Also require `#stance .od-video-exit-triptych__copy-body-text .line` count to remain zero in portrait, so restoring Three Pillars animation cannot reintroduce work-copy one-character wrapping.

## 2026-09-13 Production WhoWeAre portrait rail

On `https://www.kreeper.cc/` at `390x826`, require `.whoweare-frame` to be a single `390px` column with the copy above the media stage, `.whoweare-scroll` to remain wider than the viewport, and no new console errors. This production check must be performed after deployment; local `3100` behavior does not prove the Cloudflare Worker serves the current CSS.

For the2026-11-07 feedback corrections, check monthly billing text and preserved annual/monthly state, Apple-blue comparison text, inset-only input focus, native checkbox click/Space and visible keyboard focus, direct account-panel padding and compact right anchoring, white docs rail and matching SVG dash states on home/docs. Local and public1481×816/390×844/360×800 browser probes confirm billing, form, compact-menu and docs states; account styling uses the same canonical authenticated markup in a temporary static fixture and does not establish an authenticated-session flow. Canonical headers and Flight imports are covered by navigation/portal regressions. No form submission, authentication write, physical touch or cross-engine acceptance is inferred.
