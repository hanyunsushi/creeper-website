---
title: Open Design Runtime
updated: 2026-09-01
sources:
  - app/components/OpenDesignBaseLanding.tsx
  - app/components/OpenDesignStaticPage.tsx
  - app/lib/openDesignPage.ts
  - public/opendesign-landing/
  - cf-runtime/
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

## Generated Boundary

`app/generated/compiled-open-design/` is derived from `public/opendesign-landing/`. Change the owning source or compiler, run `pnpm compile:open-design`, and review generated diffs. Direct edits to generated JSON are not durable.

Research-report regions have an additional source layer. Run `scripts/rebuild-commercial-reports-v6.mjs` before the Open Design compiler when report data, prose, bibliography assembly or chart runtime changes.

## Shared Brand Mark

The canonical topbar keeps its interactive black Lottie mark at `[data-kreeper-brand-lottie]`. Its animation source is the Fraunces 700 outlined vector asset `public/opendesign-landing/assets/kreeper-logo-lottie-black.json` with fixed `wght=700`, `opsz=86`, `SOFT=0`, and `WONK=1` axes; the runtime controls frame 0 and compact frame 18. The canonical footer mounts `[data-kreeper-footer-lottie]` with the matching white variant and stops it at frame 18, so the dark footer does not drift to a separately maintained PNG.

Browser and installed-app icons are separate raster derivatives: `site-logo.png` is the transparent compact mark, while the Apple touch and PWA icon files use the opaque square treatment. They are rendered from the same frame-18 Lottie geometry with the visible `K + clay dot` centered in the square canvas. Cache versions live in `app/layout.tsx` and `public/manifest.webmanifest`; update all relevant versions with an asset change.

The docs topbar page title is anchored to the expanded brand geometry (`--expanded-width`) so the visible “文档” label stays fixed while the Lottie wordmark collapses. `WhoWeAre` mounts the same black expanded-frame Lottie for its horizontal-rail wordmark, including the corrected solid `o` shape.

The co-creation intro explicitly removes its bottom rule; the five-card reveal remains a separate motion/react entrance sequence.

## CF Runtime Export

The repository also tracks the complete CF Version 21 build snapshot under `cf-runtime/`. It contains the Worker bundle, source-map module sources, all static HTML/chunks/fonts/media, and local D1/R2 bindings for `pnpm dev` on port 3100. The export is a compiled production snapshot rather than an original Next.js source tree; `.wrangler/` remains local emulator state and is ignored.

### Homepage Interaction Repair (2026-09-01)

The tracked export keeps the original five-card co-creation sequence and visual keyframes. On widths up to 1023px, the co-creation statement uses the full copy column instead of the desktop `9ch` cap. The identity block uses the existing black Kreeper Lottie expanded frame and the standard `btn brand` CTA at a 44px minimum height, without a supplemental arrow glyph. The portal entry dispatches its smooth-scroll refresh only after the five cards are mounted on the next animation frame, avoiding an intermediate empty-board measurement. Desktop `WhoWeAre` caches the card centers and right gallery viewport center during refresh, then selects the nearest card from track progress without forcing five layout reads on every scroll update; the left description follows the same index. Mobile remains a vertical card flow with no desktop track transform. The executable chunk and stylesheet references are versioned so the local Worker does not reuse stale hashed assets.

## See Also

- [Data Flow](../architecture/data-flow.md)
- [Content System](content-system.md)
- [Motion System](motion-system.md)
- [Research Report Pipeline](report-pipeline.md)
