---
title: Website Motion System
updated: 2026-11-06
sources:
  - app/components/OpenDesignSmoothScroll.tsx
  - app/components/WhoWeAre.tsx
  - app/components/OpenDesignMethodMotion.tsx
  - app/static/_next/static/chunks/app/page-b9ef197b60c8e894.js
  - app/static/_next/static/chunks/app/layout-c7655b8c1aff5e8e.js
  - public/opendesign-landing/css/first-design-system.css
  - public/opendesign-landing/js/site.js
---

# Website Motion System

## Responsibility

The motion layer coordinates smooth scrolling, pinned sections, cross-component handoffs, route transitions and text/media entrances. Its visual contract is owned by the [project authority](../../agent.md); the [design adapter](../concepts/design-motion.md) supplies shared token and interaction rules.

The live preview executes canonical chunks under `app/static`. Several original component sources survive only in that compiled runtime; the source React files that remain do not constitute a reproducible replacement for the complete canonical frontend. Do not run a Next build to update those chunks.

## Scroll and Resize Coordination

`OpenDesignSmoothScroll` initializes Lenis, handles anchors/restoration and synchronizes ScrollTrigger. Automatic Lenis resize is disabled because the component owns measurement: one pending animation frame updates dimensions, refreshes at a bounded cadence, then updates scroll state. A single trailing timer replaces repeated delayed refreshes. Cleanup cancels both pending handles.

The canonical homepage chunk mirrors that scheduling and cleans it up on unmount. The shared `site.js` marks active viewport resizing; the adapter lets split lines wrap naturally during that interval, while the compiled text reveal owner skips an extra refresh from `onSplit`. The portrait bridge continues to normalize work-copy wrappers after rotation and owns slider reinitialization.

## Page Entry and Components

The canonical layout chunk owns Shift5. The inline gate and runtime hide the destination until page components, fonts and critical media are ready, then run the authority's overlay/block/text timing. A normal first document navigation, reload and marked full navigation share this owner; browser-history restoration remains outside that ordinary entrance trigger. Reduced motion retains its direct-final-state path.

The adapter aligns ordinary text entrances and component hover feedback. It does not create a second route transition, change service scroll progress or remove autoplay. MENU/CLOSE keeps its existing open/close choreography and lock behavior while shared menu surfaces and accents follow the design system.

## Service and Work Stages

The canonical homepage runtime owns the seven service items and reversible service-07/WhoWeAre handoff. Its required mount points and state markers stay stable. `WhoWeAre` selects the card center nearest the right gallery viewport center and synchronizes the left description. Portrait keeps text above the horizontally translated rail; reduced motion keeps native flow.

The five method cards remain a separate one-shot entrance in the canonical runtime, with the existing portal and visibility ownership. Their internal illustration movement is independent of route entry. The identity block uses the expanded Lottie wordmark and standard `btn brand` CTA; shared sizing and feedback come from the adapter. Idle image decoding and cached gallery measurements remain in place.

## Cleanup and Validation

Effects remove listeners, cancel owned frames/timers and kill owned timelines or triggers on unmount. Use the [testing guide](../guides/testing.md#first-design-system-acceptance) for responsive, route-entry and component validation; source timings alone do not establish physical-device frame-rate performance.

## See Also

- [Design and Motion Contract](../concepts/design-motion.md)
- [Open Design Runtime](open-design-runtime.md)
- [Testing](../guides/testing.md)
