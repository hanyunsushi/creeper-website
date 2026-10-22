---
title: Website Motion System
updated: 2026-09-20
sources:
  - app/components/OpenDesignSmoothScroll.tsx
  - app/components/OpenDesignServiceFlowMenu.tsx
  - app/components/WhoWeAre.tsx
  - app/components/OpenDesignMethodEntry.tsx
  - components/ui/timeline-animation.tsx
  - app/components/OpenDesignMethodMotion.tsx
  - app/components/OpenDesignPillarsScene.tsx
  - app/components/OpenDesignHeroVideoHandoff.tsx
  - app/components/Shift5RouteTransition.tsx
---

# Website Motion System

## Responsibility

The motion layer coordinates smooth scrolling, pinned sections, cross-component handoffs, route transitions and text/media entrances. It does not own page content or production deployment.

## Scroll Coordination

`OpenDesignSmoothScroll` initializes Lenis, handles same-page anchors and restoration, and keeps ScrollTrigger synchronized through RAF, resize and delayed asset refreshes. It also exposes the scroll lock used by staged transitions.

## Service 07 to Work Stage

`OpenDesignServiceFlowMenu` owns the existing seven-item service route and its original scroll behavior. Its generated homepage HTML requires the seven service items, `.service-tech__scroll`, `[data-service-work-rail]`, and the `data-od-react-slot="whoweare"` stage; `OpenDesignHomeSlots` also requires the separate `data-od-react-slot="pillars"` mount point. `WhoWeAre` owns the horizontal five-card gallery and keeps its visual card treatment intact while the active card is selected from the card center nearest the gallery viewport center.

## Method Five-Card Surface

The method section retains the five source cards and their extracted-layer hover animation. The co-creation heading spans the complete content rail; the right identity block uses the canonical black expanded Lottie wordmark (151x40) and standard 44px `btn brand` CTA with no supplemental arrow glyph. Card image layers avoid a permanent compositor hint and opt into `will-change` only while hovered or focused, preserving the effect while reducing idle cost.

`WhoWeAre` updates `data-active-index`, the single `.is-active` card, its scale-up state and the corresponding left description from one center-distance calculation. Mobile uses the existing vertical flow and disables desktop horizontal transforms.

The 2026-09-20 local performance pass preserves the existing motion contract while caching the desktop source component's transform setters with GSAP `quickSetter`. The canonical 3100 bridge also asynchronously prepares the five method-card images and the horizontal gallery images during idle time, so their first decode does not coincide with the entrance or horizontal switch. The right-side triptych gap now exposes the existing Work in Context label on desktop only; portrait keeps the gap hidden.

## Other Motion Layers

- `OpenDesignPillarsScene` owns the Three Pillars scroll scene and visual handoff.
- `OpenDesignHeroVideoHandoff` coordinates the hero and video boundary.
- `Shift5RouteTransition` and related canvas code handle route transitions. The inline document gate and the client runtime both treat a normal first navigation (`PerformanceNavigationTiming.type === "navigate"`) as an entry transition, alongside reloads and session-marked full navigations. The destination remains hidden until page components, fonts and critical media are ready, then the same Shift5 reveal timeline runs.
- Text reveal modules ignore excluded compact surfaces and honor reduced-motion behavior.

## Cleanup Rules

Effects must remove listeners, cancel RAF/timers and kill owned ScrollTriggers or timelines on unmount. New triggers should reuse existing measurements and coordination events where possible.

## See Also

- [Design and Motion Contract](../concepts/design-motion.md)
- [Testing](../guides/testing.md)
