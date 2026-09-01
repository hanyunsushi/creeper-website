---
title: Design and Motion Contract
updated: 2026-08-27
sources:
  - app/globals.css
  - public/opendesign-landing/css/site.css
  - app/components/OpenDesignBaseLanding.tsx
  - tests/homepage-visual-source.test.ts
  - scripts/verify-color-system-redesign.mjs
---

# Design and Motion Contract

## Visual Language

The site follows the project Claude / Anthropic Open Design system: warm paper surfaces, near-black ink, restrained Clay/Terracotta primary actions, editorial serif display type and readable sans-serif body type. Success, warning, danger and data-series colors remain semantic rather than being recolored as brand accents.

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

- At widths up to `720px`, the topbar keeps the complete wordmark and one React staggered-menu control; the legacy navigation toggle is hidden when the React control is mounted.
- The mobile Hero gives title, proof rail and navigation separate layout regions. The small globe is hidden on mobile while the desktop globe remains unchanged.
- The staggered-menu control uses a minimum `44px` touch height at widths up to `640px`; opening the panel locks Lenis scrolling, and close or Escape restores scrolling.
- Video-exit editorial copy uses natural mobile width and height. Mobile sections remain in vertical document flow without page-level horizontal overflow.

## Motion Invariants

- Reduced-motion users receive a functional non-disorienting path.
- Visual handoffs should use one persistent object or explicit visibility ownership, not overlapping duplicate titles.
- Fixed and pinned stages must not leak scroll input into the next stage before their transition completes.
- Service 07 and `WhoWeAre` remain a reversible handoff; the later method-card reveal is a separate one-shot `TimelineContent + motion/react useInView` sequence. Its `0.4s` stagger and `0.5s` duration are independent of scroll progress. The entrance uses the reference page's bottom clip reveal and `scale(1.1) -> 1` image settle, then lifts copy lines; the existing GSAP layer is limited to internal pointer-hover choreography after the portal cards mount.
- Completion-state z-index and hit-testing matter as much as transition frames.
- A first document navigation must enter the same route-transition contract as reloads and full route changes: the inline gate hides the main surface before hydration, then `Shift5RouteTransition` reveals it after readiness. Browser history restores remain outside this normal-navigation trigger.
- Docs article headings split at measured visual line breaks and animate each line with the homepage ordinary-text entrance timing. Fixed topbar labels remain anchored to the expanded Lottie state. The co-creation intro/card boundary has no decorative horizontal rule, and the horizontal `WhoWeAre` rail reuses the canonical expanded Lottie wordmark.
- Performance work starts with measurement, visibility gating and fewer recalculations; it does not silently weaken the design.
- The Co-creation identity block uses the canonical black expanded Lottie wordmark and standard `btn brand` CTA. Its five source cards retain the existing visual effect; image layers use compositor hints only during hover/focus to reduce idle work. The 07 horizontal gallery focuses the card whose center is nearest the right viewport center and synchronizes the left copy without waiting for left-side exit.

## See Also

- [Motion System](../modules/motion-system.md)
- [Testing](../guides/testing.md)
- [Project Authority](../../agent.md)
