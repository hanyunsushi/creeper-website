---
title: Open Design Runtime
updated: 2026-11-07
sources:
  - app/components/OpenDesignBaseLanding.tsx
  - app/components/OpenDesignStaticPage.tsx
  - app/lib/openDesignPage.ts
  - public/opendesign-landing/
  - cf-runtime/
  - app/static/portrait-final.css
  - app/static/pillars-narrow.js
  - app/static/opendesign-landing/css/site.css
  - public/opendesign-landing/css/first-design-system.css
  - app/static/opendesign-landing/css/first-design-system.css
  - scripts/sync-docs-portal.mjs
  - scripts/update-static-manifest.mjs
---

# Open Design Runtime

## Standalone Desktop Package (2026-08-28)

The desktop Open Design extraction is maintained independently at `/Users/hinaw/Desktop/Kreeper-Co-OpenDesign-44-Pages-20260828 2`; it has no Open Design runtime dependency. Its shared `colors_and_type.css` and `examples/examples.css` carry the website topbar/sidebar contracts, while `examples/shift5-route-transition.js` provides framework-free Shift5 navigation transitions. The former `system/artifacts/landing.html` showcase page and public "规范/知序" navigation entries were removed; package manifests now point to `examples/index.html`, and all remaining HTML links resolve locally.

The package exposes website typography tokens plus AWS Cloudscape-compatible `aws-text-*` roles, while chart palettes remain scoped to data visualization. The 43-HTML package has 41 shared outer topbars; desktop and 390/360px mobile checks confirmed the 68px topbar, 151px expanded Lottie, no horizontal overflow, and accessible mobile menu close/focus restoration.

## Responsibility

This module turns the Open Design source pages into Next.js-rendered routes while preserving source HTML and adding React-owned behavior. It does not own deployment state, production content or secret configuration.

## Composition

- `parseOpenDesignPage` loads the compiled template, selects a topbar variant, escapes user values and applies local content overrides.
- `OpenDesignBaseLanding` renders the homepage and injects smooth scroll, globe input, hero/video handoff, service flow, auth, topbar theme, content editor and homepage slots.
- `OpenDesignStaticPage` renders non-home routes, then mounts page-specific runtime, auth and content editing.
- Styles and source scripts remain attached to the compiled page; React enhancements mount around the generated body rather than rebuilding it as a separate design.

## First Design System Adapter

`CANONICAL_TOPBAR` owns the `Console` link to `https://console.kreeper.cc/` immediately after Services and before Co-creation inside the main navigation. It uses the same plain `nav-item` markup, region-dependent text color and desktop underline feedback as its peers. Compact navigation includes it in the same order and retains its neutral option feedback. It is outside the replaceable account mount, so anonymous/user/admin variants retain it. The portal synchronizer updates both static HTML and Flight text; compilation produces source-rendered variants. No separate Console button or Console-specific header sizing applies. The docs page label sits below the expanded mark. `tests/docs-portal-output.test.ts` covers class, order and parent across session variants and representative static routes.

The [design contract](../concepts/design-motion.md) is implemented by the shared `first-design-system.css`, its canonical copy and font files under `fonts/inter` and `fonts/courier-prime`. Shared `site.css` imports the adapter using its content digest; preserve import order and selector specificity against portrait and compiled styles. The canonical homepage/menu chunks retain runtime ownership, while their accent defaults and route timing match the current authority. Topbar theme selection lives in module `7577` of `app/static/_next/static/chunks/app/page-b9ef197b60c8e894.js`: the existing service-region branch selects `services` for the adapter palette, without changing the 72px boundary, region order, transparent media precedence or work handoff. `tests/cf-runtime-homepage.test.ts` executes that module against boundary/overlap/forward-reverse cases. The shared `site.js` `initMobileMenu` owns compact navigation click state and service disclosure: desktop fine-pointer hover above900px opens the menu, while compact/touch activation toggles it. CSS renders `.is-open`; the native service button has no href, including modified activation. Enter/Space use native button behavior; ArrowDown opens and focuses the first option. Outside pointer/focus, link selection, Escape, breakpoint/input-mode changes and existing menu-mutual-exclusion events dismiss the appropriate surface. Behavioral regressions exercise hover, touch, keyboard and breakpoint transitions. `sync-docs-portal.mjs` replaces legacy service anchors in HTML/Flight and versions both full asset URLs and Flight-relative imports, including the pricing chunks. The globe document loads its own Inter/Resource Han faces, and its SVG module scales city text to a screen-pixel target.

`scripts/sync-docs-portal.mjs` updates both HTML and Flight references for shared CSS/scripts and the homepage/layout chunks. It also synchronizes the docs label and handbook design paragraph without rebuilding or replacing report bodies. Regenerate the static manifest after asset changes. Parser hash baselines must be updated only after reviewing the compiled-page changes.

## Generated Boundary

`app/generated/compiled-open-design/` is derived from `public/opendesign-landing/`. Change the owning source or compiler, run `pnpm compile:open-design`, and review generated diffs. Direct edits to generated JSON are not durable.

Research-report regions have an additional source layer. Run `scripts/rebuild-commercial-reports-v6.mjs` before the Open Design compiler when report data, prose, bibliography assembly or chart runtime changes.

## KOTV Proximity and Footer Boundary

The canonical homepage chunk `app/static/_next/static/chunks/app/page-b9ef197b60c8e894.js`, module6068, owns proximity. This export has no separate source component; maintain the readable factory in place and synchronize HTML/Flight digests and the manifest with portal tools. Do not rebuild Next to replace the canonical frontend.

Four `[data-work-grid-media]` wrappers remain fixed layout/hit regions. Only direct figure/image children scale around inherited inner corners, without pointer interception. Four reusable numeric-proxy GSAP `quickTo` animations write2D transforms; do not pass the CSS `scale` alias to `quickTo.resetTo`. The original1.5s/power2.out response and0.3–1.2 range remain. Current untransformed card boxes and `elementFromPoint` handle stationary-pointer scroll and footer/topbar occlusion. Leaving work restores artwork and KO copy. Window exit, media-query changes, document visibility and unmount clear state; touch/compact and reduced-motion modes restore immediately. No per-frame tween creation or document-coordinate cache remains.

The first-system adapter keeps opaque white pair/runway surfaces and clip boundaries while avoiding added nested paint containment/isolation on footer/Lottie. Card wrappers and cover have no forced idle transform promotion. Existing sticky positions, runway distance and autoplay remain. Regressions are in `tests/work-proximity.test.ts`; visual evidence and GPU/browser limits are in [Testing](../guides/testing.md#first-design-system-acceptance).

## Shared Brand Mark

The canonical topbar keeps its interactive black Lottie mark at `[data-kreeper-brand-lottie]`. Its animation source is the Fraunces 700 outlined vector asset `app/static/opendesign-landing/assets/kreeper-logo-lottie-black.json` with fixed `wght=700`, `opsz=86`, `SOFT=0`, and `WONK=1` axes; the runtime controls frame 0 and compact frame 18. The canonical footer mounts `[data-kreeper-footer-lottie]` with the matching white variant and stops it at frame 18, so the dark footer does not drift to a separately maintained PNG.

Browser and installed-app icons are separate raster derivatives: `site-logo.png` is the transparent compact mark, while the Apple touch and PWA icon files use the opaque square treatment. They are rendered from the same frame-18 Lottie geometry with the visible compact mark centered in the square canvas. Cache versions live in `app/layout.tsx` and `public/manifest.webmanifest`; update all relevant versions with an asset change.

The docs topbar keeps the Lottie wordmark fixed at expanded frame 0 and anchors “文档” after its expanded geometry with the same page gutter as the homepage. Other pages retain their interactive mark. `WhoWeAre` mounts the same black expanded-frame Lottie for its horizontal-rail wordmark.

The docs shell owns the authenticated `控制面板 / KreeperAI` item on all five routes, including direct article loads. Its container is a `div`, not an article `section`, so the article filter cannot hide an active panel. The iframe markup keeps both `src="https://ai.kreeper.cc/admin/dashboard"` and `data-src` so the target can begin loading before authentication; the runtime reuses the same node, reveals it when the entry is activated, and keeps it mounted across auth hydration and logout. The active container explicitly restores opacity, visibility and a viewport-sized height, while the iframe fills that height. The React runtime dispatches `od-auth-session-change`; a root-scoped mutation observer and follow-up animation frames also catch the topbar's replace-and-rebuild hydration gap. Anonymous sessions keep the group hidden, but auth state no longer removes or blocks the already-mounted iframe.

`scripts/sync-docs-portal.mjs --patch` produces an `apply_patch` patch for canonical outputs without invoking Next build or replacing homepage components. It keeps each route's own article body and Flight tree, recalculates UTF-8 Flight text lengths, aligns docs navigation with the running homepage, and versions script/CSS URLs by content digest. Run the script without arguments to check synchronization; `verify-canonical-static.mjs` also enforces it. The account chunk must omit `auth-sub2-dashboard`; refreshing its content without updating its URL is not a valid publication.

Authenticated and anonymous CTAs both retain `data-od-id="header-split-cta"` so the shared StaggeredMenu can attach. The docs root layout includes the exact module `5767` from the existing article/home layout, its GSAP dependencies and menu CSS. The sync script adds its Flight reference without replacing the docs layout or home motion. A source contract compares both menu module bodies to prevent divergence.

`tests/docs-portal-output.test.ts` checks all five outputs; `tests/docs-portal.browser.cjs` verifies equal menu geometry and open/Escape behavior on home, docs root, article and login pages, plus portal state at desktop/touch sizes. These tests mock website authentication and iframe content. The five static docs outputs must be regenerated with `scripts/sync-docs-portal.mjs` after changing portal CSS or HTML; hand-changing a cache query without recomputing Flight UTF-8 lengths can prevent hydration and make the button appear inert. A real Chromium probe verifies the authenticated event, click, active view, non-zero iframe geometry, article hiding and iframe retention without injecting credentials. The real iframe then resolves to `https://ai.kreeper.cc/login?redirect=/admin/dashboard` when the AI origin has no session, and its login form renders normally. A separate real-origin probe verifies AI embedding. Backend policy allows only the website and the two explicit port-3100 loopback origins for the dashboard document; it does not provide cross-origin SSO. On narrow mouse viewports, clicking the already-hover-open article toggle keeps the sidebar open; touch and keyboard retain toggling.

The co-creation intro explicitly removes its bottom rule; the five-card reveal remains a separate motion/react entrance sequence.

## CF Runtime Export

The repository also tracks the complete CF Version 21 build snapshot under `cf-runtime/`. It contains the Worker bundle, source-map module sources, all static HTML/chunks/fonts/media, and local D1/R2 bindings for `pnpm dev` on port 3100. The export is a compiled production snapshot rather than an original Next.js source tree; `.wrangler/` remains local emulator state and is ignored.

### Homepage Interaction Repair (2026-09-01)

The tracked export keeps the original five-card co-creation sequence and visual keyframes. On desktop, the co-creation statement is released from the `.method-intro__copy` wrapper and spans the full two-column body rail instead of the legacy `9ch` cap; the bilingual copy remains in the left column while the identity block remains in the right column. The copy column is explicitly shrink-contained, and mobile restores a normal block wrapper so the wider desktop title cannot create page overflow. The identity block uses the existing black Kreeper Lottie expanded frame and the standard `btn brand` CTA with the authority’s desktop/touch minimum height, without a supplemental arrow glyph. The portal entry dispatches its smooth-scroll refresh only after the five cards are mounted on the next animation frame, avoiding an intermediate empty-board measurement. Desktop `WhoWeAre` caches the card centers and right gallery viewport center during refresh, then selects the nearest card from track progress without forcing five layout reads on every scroll update; the left description follows the same index. Mobile remains a vertical card flow with no desktop track transform. The executable chunk and stylesheet references are versioned so the local Worker does not reuse stale hashed assets.

### Hero Globe Visibility Repair (2026-09-01)

The CF runtime export keeps the compact 112px Hero globe visible at widths up to 720px. A later mobile override wins over the legacy hide rule without changing the iframe source, map data, desktop geometry, or Hero/proof-rail structure. The local `dev-worker.js` entry opts the globe directory into `run_worker_first`, internally normalizes the no-slash request, and the globe document uses a `<base>` directory so relative map/module assets remain valid in both URL forms. The globe repair was introduced with the earlier `20260901-hero-globe-fix1` cache marker; the current shared stylesheet is cache-busted as `20260904-portrait-repair2`.

### Narrow Video Exit Repair (2026-09-02)

The CF homepage export also ships a local-only `video-exit-narrow.js` bridge for the previously skipped `<=720px` video exit: it measures a hidden triptych target, keeps a `1.5 * viewport-height` exit travel, and applies compositor-backed scene/copy transforms from scroll progress while leaving the mobile triptych in document flow. The shrink now completes as the hidden player hole enters the lower viewport, so the exit scale is visible before the triptych covers the scene. Reduced-motion bypasses the bridge; desktop continues using the original GSAP path. The current homepage stylesheet and bridges use `20260906-portrait-repair3`, and the runtime manifest records 196 static files with homepage hashes refreshed on 2026-09-06.

### Portrait Responsive Composition (2026-09-03)

The local CF homepage now has a dated `<=720px` CSS-only responsive pass. It keeps the desktop source rules intact while placing the Hero title rail beside an upper-right globe and lower-right proof rail, retaining the topbar menu control and its explicit 151px x 40px Lottie frame, compressing the co-creation identity into a right-hand signature column, preserving the Three Pillars left/right composition (with the media rail hidden below 420px), and presenting WhoWeAre as an upper text block followed by a horizontal image rail. Narrow video-exit copy is explicitly constrained to horizontal, readable wrapping. The follow-up narrow Hero repair fixes the right rail at 44% width with contiguous globe/proof cells, makes the globe shell a fluid square matching that rail, scales proof padding and copy with viewport width, and shifts the video slot upward 72px so the first viewport preserves the desktop-style lower-left video reveal and cover handoff. No modules, ordering, desktop selectors, or KOTV/footer cover behavior were changed. The focused static contract suite passes 6/6; 360x800, 390x844 and 430x844 browser geometry checks show fluid inner scaling with no horizontal overflow. This remains local and unpublished.

### Portrait Interaction Follow-up (2026-09-04)

The local CF homepage now has a dated `<=720px` CSS-only responsive pass. It keeps the desktop source rules intact while placing the Hero title rail beside an upper-right globe and lower-right proof rail, retaining the topbar menu control and its explicit 151px x 40px Lottie frame, compressing the co-creation identity into a right-hand signature column, preserving the Three Pillars left/right composition (with the media rail hidden below 420px), and presenting WhoWeAre as an upper text block followed by a horizontal image rail. Narrow video-exit copy is explicitly constrained to horizontal, readable wrapping. The follow-up narrow Hero repair fixes the right rail at 44% width with contiguous globe/proof cells, makes the globe shell a fluid square matching that rail, scales proof padding and copy with viewport width, and shifts the video slot upward 72px so the first viewport preserves the desktop-style lower-left video reveal and cover handoff. No modules, ordering, desktop selectors, or KOTV/footer cover behavior were changed. The focused static contract suite passes 7/7; 360x800 and 390x844 browser samples show fluid inner scaling with no horizontal overflow, the video scene shrinks monotonically, and the Three Pillars right-hand stage switches active content across the two scroll segments without rendering the three mobile cards. This remains local and unpublished.

### Narrow Three Pillars Slider (2026-09-04)

The narrow CF runtime restores the compiled `.pillars-solutions__sticky` stage instead of the fallback `.pillars-solutions__mobile` card list. `pillars-narrow.js` waits for the React portal, caches the two scroll-part center thresholds, and updates the existing media, description, thumbnail, details, title and navigation selectors in one rAF-coalesced scroll handler. At `<=600px` the source media rail is hidden and the green right panel fills the viewport; at wider narrow widths the original left/right split remains. The bridge is inert for desktop and reduced-motion, so the original desktop GSAP and accessible mobile fallback remain available.

### Portrait Interaction Finalization (2026-09-06)

The local CF snapshot uses cache marker `20260906-portrait-repair3` for the shared homepage CSS and the three narrow bridges. The video scene starts square and adds radius only after 72% of the exit scrub; the hidden triptych player hole defines the shrink endpoint so the scene remains visible while it covers the Hero. The source topbar keeps both the full-screen menu and the additional sidebar toggle. `pillars-narrow.js` retains the compiled sticky slider and hides only the left media rail at `<=600px`, leaving the green right stage and active `0 -> 1 -> 2` scroll switching intact. `whoweare-narrow.js` converts portrait page scroll into a compositor-backed horizontal track translation and updates the paired left copy without a native drag bar. KOTV remains a scaled desktop triptych with its footer sticky cover. The export contains 196 static files and remains local/unpublished.

### Portrait Interaction Closeout (2026-09-07)

The 2026-09-07 follow-up keeps the desktop source animation owner intact: `video-exit-narrow.js` and `whoweare-narrow.js` are no-op compatibility entries, while `pillars-narrow.js` recalculates section start/travel from live sticky geometry instead of caching a stale rail height. `site.js` now coordinates the homepage loading gate with the Shift5 route stage, preventing the source page from flashing before the entrance reveal.

The local-only repair advances the homepage cache marker to `20260907-portrait-repair5`. At every portrait width through `720px`, the Three Pillars media rail is hidden so only the green/right stage remains; the existing narrow bridge still switches active states `0 -> 1 -> 2` from the two scroll parts and refreshes at native scroll completion. WhoWeAre keeps the source component's fixed/clipPath open handoff and page-colored stage, avoiding the white entry flash; vertical page scroll translates the horizontal image track until the last card center reaches the gallery viewport center, while the changing label and description occupy a fixed upper-right copy column instead of covering the image rail. No native horizontal drag bar or page overflow is introduced. KOTV preserves the desktop triptych anatomy and footer sticky cover while constraining the complete showcase to a centered reduced width and scale. Horizontal source rules, component ordering and component count are unchanged. The manifest and disk now contain 197 static files. On 2026-09-08 the incorrect custom homepage gate was removed and the homepage's direct two-frame reveal was restored without waiting on `document.fonts.ready`; cache marker `v=20260908-home-entry1` was added and a live refresh confirmed `homeClass=od-base-page`, no inline style and Shift5 stage `revealing`. The React Shift5 route transition again owns `shift5-route-transition-pending`, `navigating`, `revealing` and the entrance animation without static-script interference. Focused tests pass 11/11, the full suite passes 159/159, color verification passes 44/44, TypeScript, narrow bridge syntax, manifest hash validation and `git diff --check` pass. This remains local and unpublished.

### Portrait Warm-Paper Overlay Correction (2026-09-09)

Runtime inspection at `390x826` found that the portrait page-wide warm-paper failure came from the fixed `.sm-prelayers` wrapper, not from the Hero or scroll position. The wrapper remained full viewport while its animated children were translated offscreen, so an opaque portrait background on the wrapper covered the page even with the menu closed. `portrait-final.css` now keeps the wrapper transparent and limits `#faf9f5` to the actual menu surfaces. The focused contract suite passes `12/12`; browser refresh confirms `scrollY=0`, Hero at `top=0` with the olive background, transparent closed prelayers, and an opaque offscreen menu panel. Three Pillars reverse-scroll and the full horizontal gallery travel remain separate verification items.

### Three Pillars Motion Alignment (2026-09-09)

The desktop Three Pillars source uses GSAP/ScrollTrigger segment transitions: the entering media is revealed from the bottom with a polygon clip-path and scales from `1.4` to `1`, while the text, thumbnail and detail layers switch with the active segment. The portrait bridge previously used continuous cross-fades and a different top inset, so it did not match desktop. `pillars-narrow.js` now derives the same segment progress and reverses the reveal from the same progress when scrolling upward. The initial `390x826` runtime state is verified; full forward and reverse segment traversal remains a separate browser check.

### Homepage Staggered Menu Surface Correction (2026-09-09)

The homepage is the only route with the extra `.split-cta.has-staggered-menu` carrier wrapping the full-screen staggered menu. In portrait it inherited the Hero theme's dark carrier background while the fixed menu panel supplied a separate warm-paper surface, producing a nested, color-changing appearance. The portrait layer now leaves that carrier to the source component, keeps the full-screen prelayers transparent when closed, and makes the ordinary mobile dropdown reuse the shared single `nav::before` surface with explicit ink text. The close control is `44x44` and focus restoration no longer reopens the menu. The local homepage contract suite passes `14/14`; no release was performed.

## See Also

- [Data Flow](../architecture/data-flow.md)
- [Content System](content-system.md)
- [Motion System](motion-system.md)
- [Research Report Pipeline](report-pipeline.md)

### Homepage dual-menu close-control repair (2026-09-10)

Runtime inspection separated the compact `.nav` dropdown from the full-screen `.staggered-menu`. The compact dropdown retains its portrait-only 44px `×` close control and restores focus to `[data-nav-toggle]`; shared CSS hides that control outside the open portrait dropdown, so desktop contact/login chrome does not show a stray `×`. The full-screen menu does not receive an injected close button and uses only its source `MENU/CLOSE` toggle. Its header is raised above the portrait panel (`z-index:301` versus panel `300`) so the original close toggle remains hit-testable. The closed `.sm-prelayers` wrapper remains transparent. Local 390x844 and 360x800/1280x720 DOM and computed-style probes, plus the focused homepage suite 15/15, passed on 2026-09-10; no release was performed.

### Three Pillars and extra-menu correction (2026-09-10)

A second runtime probe found the portrait extra-menu carrier was still exposing the compact `.nav-close` while the source full-screen menu already provides its own `MENU/CLOSE` button. The portrait rule now hides `.nav-close` whenever `.has-staggered-menu` is present. The narrow Three Pillars bridge now matches the desktop ownership model more closely: only the active media/text group is opaque, the entering media reveals from the bottom with polygon clipping and `scale(1.4) -> 1`, and inactive groups are hidden rather than retained underneath. Forward and reverse sampling at 390x844 reached slides 0, 1, 2, 1, 0 with the expected single active group.

### Three Pillars text reveal and portrait service brackets (2026-09-10)

The portrait bridge already dispatches the shared `od-eladio-text-reveal` event on every pillar change, but the compiled Eladio reveal owner previously returned for all `max-width:720px` viewports. That guard now only exits for reduced motion, so portrait uses the same SplitText line-mask contract as desktop: `.reveal-lines`, `.eladio-reveal-lines`, `.line` and `.is-inview`. The desktop path is unchanged. Portrait service cards keep the shared `mega-card` bracket pseudo-elements and add only scoped open-menu geometry: both `[` and `]` are opaque and positioned inside the card with reserved side padding. Local 390x844 runtime evidence shows the reveal classes and line children after refresh; focused homepage tests pass 15/15.

### Portrait work copy and video exit regression repair (2026-09-11)

The shared Eladio initializer is enabled in portrait for Three Pillars, but the homepage work-copy body must not be included in its generic selector: doing so split Chinese text into one-character line masks. The portrait selector now excludes `.od-video-exit-triptych` while preserving the source work-copy layout and normal wrapping. A later portrait override also restores the original sticky video-exit stage, compositor scene transform, and `--od-video-exit-travel`; a real 390x826 scroll sample reached `scale(0.5413)`. Service-card brackets keep only their portrait geometry override; opacity remains hover/focus-controlled rather than permanently visible.

### Three Pillars portrait composition and desktop regression repair (2026-09-11)

The portrait layer previously hid `.pillars-solutions__left`, which made the first pillar media `0x0`, and it sent the whole details container to Eladio, which split the first details group incorrectly. Portrait now uses a single-column grid with the current media above and the copy/details below; all three media remain mounted for the existing scroll bridge. The bridge dispatches only the description, title and nested detail reveal nodes, while desktop keeps the original two-column `flex`/`sticky` slider and GSAP switching. A 390x826 runtime sample measured media `390x363.4` above copy `390x462.6`; a 1440x900 sample kept `sliderReady=true` and `720px` left/right columns.

### Final text-animation restoration (2026-09-11)

A portrait fallback rule had forced `.od-video-exit-triptych__copy-body-text .line` to `opacity:1` and `transform:none`, which disabled the shared Eladio line-mask animation for both portrait and desktop Three Pillars after the compiled owner was enabled. That override is removed. The work copy remains excluded from the portrait reveal target set so it stays normally wrapped, while Three Pillars and the desktop source use the original `.reveal-lines` / `.line` transition. Runtime checks at 390x826 show five description lines and `is-inview` after a slide change; 1440x900 shows `sliderReady=true` and an in-progress line at `opacity=.095`, `translateY=18.1px`.

The 2026-09-11 portrait media handoff keeps the outgoing Three Pillars image visible beneath the incoming image until the incoming bottom reveal completes, then hides the outgoing layer. This prevents the Hero green surface from flashing through the clip-path gap while retaining the desktop-matching `1.4 -> 1` image scale and reversible vertical-scroll behavior. At `390x826`, the transition was sampled with the outgoing layer at `opacity=1,z-index=2` and the incoming layer at `z-index=3`; the desktop branch remains untouched.

The follow-up deterministic repair removed the time-based handoff because it competed with scroll updates. Portrait now keeps all three media mounted and drives visibility only through scroll-derived clip-path progress and explicit stacking: the active image is on top, the immediately previous image is the underlay, and future images are fully clipped. Portrait media/image CSS interpolation is disabled so the browser cannot lag behind the scroll frame; the desktop GSAP path remains unchanged.

### Work-mode horizontal rail entry ownership (2026-09-11)

The source React work-mode component owns the entry handoff from the final service item: it expands the service-item mask to a fixed full-screen stage, reveals the stage, and slides the image track in from the right before marking `data-work-entry-complete="true"`. The portrait bridge now waits for that marker before measuring travel or writing the horizontal track transform. During entry, portrait CSS preserves the source fixed stage, clip-path and two-column composition; after entry it applies the portrait fixed-copy / lower horizontal-rail composition. This prevents the warm-paper full-screen flash, live copy reflow during handoff, and whole-component document scrolling.

### Work-mode horizontal rail runtime rebuild (2026-09-13)

The portrait rail bridge now follows the current compiled React contract instead of maintaining a separate overflow-distance model. Entry remains source-owned: the bridge waits for `data-work-entry-complete="true"`, then measures travel from the final card center to the viewport center and maps the service runway progress to `translate3d(-travel * progress, 0, 0)`. Active-card selection and text reveal dispatch use the same card-center model. The desktop source and GSAP path remain untouched. Local 390x826 verification confirmed `fixed + clip-path` entry, nonzero runway translation, reverse return to zero, and no new bridge errors.

### Portrait rail handoff isolation (2026-09-13)

The portrait source branch now bypasses the desktop service-item fixed/clip-path handoff entirely. It clears the source mask, restores the work stage to normal document flow, and releases the smooth-scroll lock before the portrait rail bridge starts. `whoweare-narrow.js` no longer writes the completion marker or observes its own state; it only maps the service runway's vertical progress to the inner track's horizontal transform after the stage reaches its sticky position. The final service item remains visible and its warm-paper pseudo-element is disabled in portrait. Desktop GSAP behavior remains unchanged.

Runtime evidence on local `3100` at `390x826` showed no mask, no fixed stage, and `translateX(0)` at entry; after the stage reached the viewport top, the track moved to approximately `-392px` and returned to `0` on reverse scroll. The `360x800` page had no horizontal overflow, and the `1440x900` desktop page had no new runtime errors.

### Work-mode horizontal rail runtime rebuild (2026-09-13)

The portrait rail bridge now follows the current compiled React contract instead of maintaining a separate overflow-distance model. Entry remains source-owned: the bridge waits for `data-work-entry-complete="true"`, then measures travel from the final card center to the viewport center and maps the service runway progress to `translate3d(-travel * progress, 0, 0)`. Active-card selection and text reveal dispatch use the same card-center model. The desktop source and GSAP path remain untouched. Local 390x826 verification confirmed `fixed + clip-path` entry, nonzero runway translation, reverse return to zero, and no new bridge errors.
