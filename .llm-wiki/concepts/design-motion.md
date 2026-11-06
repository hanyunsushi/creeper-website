---
title: Design and Motion Contract
updated: 2026-11-06
sources:
  - public/opendesign-landing/css/first-design-system.css
  - app/static/opendesign-landing/css/first-design-system.css
  - app/globals.css
  - public/opendesign-landing/css/site.css
  - app/components/OpenDesignBaseLanding.tsx
  - tests/homepage-visual-source.test.ts
  - scripts/verify-color-system-redesign.mjs
---

# Design and Motion Contract

## Visual Language

The website adopts Kreeper 第一设计系统. The numerical palette, font-role, button, hover and entry contract is owned by the [project authority](../../agent.md). Open Design remains the composition and content structure. Semantic status colors, data-series meaning and independent media scenes remain distinct.

`first-design-system.css` is the shared adapter: it maps legacy aliases to the current system, supplies fonts, normalizes header gutters and docs title placement, removes nav/footer brackets and supplies underline hover/focus feedback without changing the region-dependent text color, and owns common button/menu/hover states. It also removes the custom cursor. The homepage topbar retains the canonical runtime’s existing region selection and transparent/light/dark/hero-split surfaces and foreground behavior. The adapter supplies the current accent for hero-split and the service-specific palette; the canonical region selector assigns `services` only to `#services`, preserving its geometry, thresholds and later work-stage precedence. Other light/transparent regions retain their existing palettes. It must not force every theme blue or add separate brand outlines/hover palettes. Dropdown rules explicitly override compiled bold/ink declarations, with the first-system panel, typography and neutral hover/focus geometry; option feedback keeps ink text with a neutral hover surface and no underline. Compact navigation uses a white 44px square toggle and a single white menu surface sized to content (minimum144px). Compact menu links also omit underlines. Compact navigation and touch service submenus follow explicit click state; desktop service menus open on hover only above900px with a fine hover pointer. The service trigger is a native button with no navigation target; keyboard activation and ArrowDown remain available. Escape dismisses the inner submenu before the compact navigation, returning focus at each level. Source dropdown and fullscreen-menu panels retain independent neutral foreground/surfaces. The service section background extends across its full viewport width, including the content gutters. White foreground aliases are scoped to `#services > .service-tech__sticky`, keeping the counter, titles and actions readable while preserving muted opacity and separators. Service label, English subtitle and action use600 weight, with2px separators; muted white opacity remains. Content geometry, media and the independent service-07/work handoff surface retain their existing owners. Footer pair/runway have an opaque white underlay; pair/cover and footer clip without establishing scroll containers. The adapter does not add nested paint containment/isolation to footer/Lottie. Card hit regions remain untransformed; only visual children scale, with lifecycle and occlusion handling owned by the runtime module. Card wrappers and cover have no forced idle transform promotion. Sticky geometry, scroll distances, animation timing and playback retain their existing owners. The matching canonical file is copied without transformation; its digest is imported by both shared `site.css` files, and source `app/globals.css` imports it for source-rendered routes.

## Source and Runtime Roles

Open Design HTML/CSS supplies the base composition. React components add runtime behavior and selected sections. A visual change may therefore require coordinated source HTML, CSS, compiler output, component and source-contract updates.

## Locator Contract

- `data-od-id` identifies editable content and durable Open Design elements.
- `data-testid` identifies interactive or stateful runtime behavior.
- Semantic roles, labels and accessible names remain the preferred user-facing contract.
- Design markers may use existing module/data attributes; do not depend on generated class hashes or visual text alone.

## Bilingual Copy Contract

- Homepage editorial copy keeps Chinese and English inside the same semantic content surface, with English rendered as the quieter secondary line. In the Co-creation body, each language uses its own paragraph so `SplitText` applies Chinese and English wrapping rules independently while retaining the same entrance.
- The Co-creation body, all seven service titles, the `WhoWeAre` left copy and image captions, and the four hover-revealed work descriptions are bilingual.
- Adding English does not add motion: existing Eladio line reveals, service scrolling, reversible 07 handoff and work-grid hover state continue to own visibility.
- At widths up to `720px`, `EladioTextReveal` leaves editorial copy in normal document flow instead of applying desktop `SplitText`. This prevents mixed CJK/English copy from collapsing into character-by-character columns; desktop and reduced-motion behavior keep their existing contracts.

## Mobile Homepage Contract

- At widths up to `720px`, the topbar keeps the complete `151px × 40px` wordmark, the full-screen React staggered-menu control and the additional source sidebar toggle; both controls remain reachable when the React control is mounted.
- The mobile Hero gives title, proof rail and navigation separate layout regions. The compact 112px globe remains visible at the upper-right edge; the desktop globe remains unchanged.
- At <=720px the Hero right rail is a continuous 44% column: the globe cell sits directly above the black proof cell. The globe is a fluid square sized to that column, while proof padding and copy type scale with viewport width. The video handoff begins 72px before the Hero boundary so a lower-left video slice remains visible before the existing sticky upward cover and scale transition.
- The staggered-menu control uses a minimum `44px` touch height at widths up to `640px`; opening the panel locks Lenis scrolling, and close or Escape restores scrolling.
- Video-exit editorial copy uses natural mobile width and height. Mobile sections remain in vertical document flow without page-level horizontal overflow.
- The narrow homepage video exit keeps its scroll-scrubbed scene shrink at widths up to 720px; the shrink completes as the hidden triptych player hole enters the lower viewport, the triptych remains in natural mobile flow, and reduced-motion still bypasses the exit timeline.
- The narrow Three Pillars component keeps the compiled sticky right-hand stage. Its two scroll-part thresholds switch the existing media, copy, details and navigation state one panel at a time; it must not fall back to three vertically rendered cards or introduce an independent horizontal drag rail. Portrait composition follows the canonical responsive layer: media and copy retain separate regions, and the stage uses the current accent token.
- The narrow WhoWeAre composition keeps copy above the horizontal image rail; the source fixed/clipPath open/visibility handoff owns entry, the page-colored stage prevents a white flash, vertical page scroll drives the rail with a compositor transform until the last card center reaches the gallery viewport center, and the changing description stays in a fixed upper-right copy column instead of covering the image rail. Reduced motion retains the accessible native flow.
- KOTV keeps the desktop triptych anatomy on portrait screens, scales the complete showcase down and centers it, and keeps the footer as the sticky cover layer.

## Motion Invariants

- Reduced-motion users receive a functional non-disorienting path.
- Visual handoffs should use one persistent object or explicit visibility ownership, not overlapping duplicate titles.
- Fixed and pinned stages must not leak scroll input into the next stage before their transition completes.
- Service 07 and `WhoWeAre` remain a reversible handoff; the later method-card reveal is a separate one-shot `TimelineContent + motion/react useInView` sequence. Its `0.4s` stagger and `0.5s` duration are independent of scroll progress. The entrance uses the reference page's bottom clip reveal and `scale(1.1) -> 1` image settle, then lifts copy lines; the existing GSAP layer is limited to internal pointer-hover choreography after the portal cards mount.
- Completion-state z-index and hit-testing matter as much as transition frames.
- A first document navigation must enter the same route-transition contract as reloads and full route changes: the inline gate hides the main surface before hydration, then `Shift5RouteTransition` reveals it after readiness. Browser history restores remain outside this normal-navigation trigger.
- Docs article headings split at measured visual line breaks and animate each line with the homepage ordinary-text entrance timing. Fixed topbar labels remain anchored to the expanded Lottie state. The co-creation intro/card boundary has no decorative horizontal rule, and the horizontal `WhoWeAre` rail reuses the canonical expanded Lottie wordmark.
- Performance work starts with measurement, visibility gating and fewer recalculations; it does not silently weaken the design.
- The Co-creation identity block uses the canonical black expanded Lottie wordmark and standard `btn brand` CTA with the current desktop/touch sizing. Its five source cards retain the existing visual effect; image layers use compositor hints only during hover/focus to reduce idle work. The 07 horizontal gallery focuses the card whose center is nearest the right viewport center and synchronizes the left copy without waiting for left-side exit.
- The 2026-09-08 homepage repair restores reveal ownership without a font-ready dependency: the static script performs only the two-frame removal of `.od-home-loading` and inline `visibility`; cache marker `v=20260908-home-entry1` ensures the browser receives that code. The React Shift5 route transition alone owns `shift5-route-transition-pending`, `navigating`, `revealing` and the route entrance animation. Portrait bridges remain opt-in at `<=720px`: native vertical scroll drives Three Pillars `0 -> 1 -> 2` and the WhoWeAre horizontal transform, while the source desktop motion path remains untouched above the breakpoint.

## See Also

- [Motion System](../modules/motion-system.md)
- [Testing](../guides/testing.md)
- [Project Authority](../../agent.md)

Input focus uses the first-system1px accent border plus1px inset at18px radius, without an outer glow; errors keep danger semantics. Native checkboxes retain multiple-selection/Space/form behavior with16px circles, blue/white-dot selection,200ms inner scaling and44px touch labels. Account menus apply12px padding directly to their paper and keep a right anchor on compact screens. Docs rails override warm aliases with white/neutral tokens. The shared adapter explicitly supplies the menu SVG closed/open dash geometry and500ms timing so docs does not depend on homepage utility CSS. Pricing capability emphasis uses the accent token; monthly billing text is owned by the canonical pricing chunks, with script and Flight digests synchronized.
