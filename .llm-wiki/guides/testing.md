---
title: Website Testing
updated: 2026-09-01
sources:
  - package.json
  - tests/
  - scripts/verify-color-system-redesign.mjs
---

# Website Testing

## Core Commands

```bash
pnpm compile:open-design
pnpm test:website-auth
pnpm verify:color-system
pnpm exec tsc --noEmit
pnpm build
git diff --check
```

Do not run `pnpm build` and TypeScript checking concurrently because both can update `.next/types`.

## Risk-Based Selection

- Static copy or CSS token: focused source contract, color guard and diff check.
- React state, API or content behavior: focused/full node tests, TypeScript and diff check.
- Generated route or production bundle: compile, tests, TypeScript, build and route probes.
- Research report: run `node scripts/rebuild-commercial-reports-v6.mjs`, compile Open Design, run `tests/commercial-report-v6.test.ts`, `tests/pricing-docs-refresh-source.test.ts` and `tests/docs-rail-source.test.ts`, then inspect bibliography targets, calculations, citation hover and rendered charts.
- Animation, layering, overflow, video/canvas or responsive behavior: add a real browser after machine contracts pass.
- Initial route entry: open a fresh browser context on a clean local port, sample `performance.getEntriesByType("navigation")[0].type === "navigate"`, the `shift5-route-transition-pending` gate, loader stage changes (`navigating -> revealing`) and main visibility. The first entry must not be inferred from a completed screenshot alone.
- Homepage motion regression: after compiling Open Design, verify at `1280x720` that `#method h2` spans the full content rail, the identity block contains the rendered black expanded Lottie SVG, the `开始共创` CTA is 44px high with the standard `btn brand` treatment and no supplemental arrow glyph, and all five method cards remain present. Verify the method image layers do not carry a permanent `will-change` hint and opt in only on hover/focus.
- Co-creation and 07 focus regression: open service 07 and sample horizontal progress; the card center nearest the right gallery viewport center must be the only `.is-active` card and match `data-active-index` plus the left description panel. Mobile keeps the vertical card flow and does not apply desktop track transforms.
- Homepage mobile regression: hard-refresh a clean local process at `390x844`; require `scrollWidth` to equal the viewport, the method title and identity block to remain inside the 14px page gutter, all five method cards and `stance`/`pillars`/`services`/`work` sections to be reachable, and the topbar to retain its existing transition behavior.
- Homepage slot regression: after a cold refresh, assert that `video`, `pillars`, and `whoweare` React slots all have mounted children; `#services` must expose seven `[data-service-flow-item]` entries and `#service-work-gallery` must contain five cards before sampling the 07 focus line.
- 2026-09-01 local homepage repair evidence: at the existing 636px browser viewport, `#method [data-od-id="method-title"]` computed width is `608px` with `max-width: none`, the method board contains five cards, and `document.documentElement.scrollWidth === 636`. The identity contains a rendered black expanded Lottie SVG; the `开始共创` CTA uses the `btn brand` treatment, is 44px high, and has no supplemental arrow node. At a temporary 1280x720 browser viewport, service 07 opened with five gallery cards; stable samples at scroll positions `10800`, `11050`, `11300`, `11550`, `11800`, and `12050` each selected the card whose rendered center was nearest `viewport.left + viewport.width / 2`, with the left description changing to the same index. The scroll path uses cached card centers after refresh, so the focus check does not read five card rectangles on every update. The executable homepage chunk is cache-busted with `v=20260901-focus-fix3` and the shared stylesheet with `v=20260901-method-fix3`.
- Brand asset replacement: compile generated Open Design pages, check the topbar compact frame and footer compact mark in a dark footer, then verify icon dimensions, metadata cache versions and image alpha policy.
- Production release: verify Worker version, representative routes, D1 injection, R2 ranges, auth and mail boundaries.
- Current production rollback verification: Worker `19146fe0-0116-4dc1-bef4-afcd4c87babe` receives 100% of traffic following the 2026-08-31 rollback to the pre-2026-08-27 16:18 baseline. Production `/`, `/docs`, `/contact`, `/pricing`, `/login`, `/register` and `/api/auth/settings` returned 200; anonymous `/api/auth/me` returned 401. This rollback did not write D1 or R2 and did not modify the local working tree. Browser and R2 Range regression checks were not rerun in this rollback round.
- CF runtime-export media verification: when a page loads assets from client-side code, scan the route and shared chunks in addition to HTML/CSS. The complete Version 21 export contains 193 static files, including Team `creator-media-study` GLB/KTX2/WebP and the homepage dynamic image/video/poster assets. On `http://localhost:3102/team/`, the WebGL canvas rendered at 1280x720 and all seven Team 3D fetches returned 200; warnings were limited to the existing Three.js Clock deprecation and SplitText font timing messages.

## Browser Assertions

Prefer reproducible assertions: DOM state, computed style, bounding boxes, `scrollWidth`, event/state markers, transition completion, `elementsFromPoint()` and console errors. Screenshots supplement claims that cannot be proven by those measurements.

For Lieflat report charts, verify both SVG child output and the chart viewport contract. Desktop should show the full canvas without internal overflow; mobile may use an internal horizontal scroller, but `document.documentElement.scrollWidth` must still equal the viewport width.

After browser work, close the automation session and prove that temporary profiles, daemon processes, screenshots and test ports are gone, except for a preview the user explicitly asked to keep.

## Known Baseline

The existing `MutationObserver.observe` parameter error remains unresolved. Record it separately from new errors; do not describe the console as clean until it is fixed and retested.

The full `open-design-compiled.test.ts` hash suite can also fail on an unrelated page when the dirty workspace contains source changes whose expected hashes were not updated. Treat a non-`docs` hash mismatch as a separate baseline issue; still compile and verify the docs artifact directly.

For the active Cloudflare Worker version `19146fe0-0116-4dc1-bef4-afcd4c87babe`, the version metadata does not include a Git SHA. An authenticated `content/v2?version=` export returns `worker.js`, `worker.js.map` and 103 source-map modules with `sourcesContent`; the complete runtime export is now the only local development target under `cf-runtime/`, served by `pnpm dev` at `http://localhost:3100/`. `http://localhost:3102/` is a static-only preview of the same package. This is a production build snapshot, not an original Next.js source tree.

The tracked runtime export includes the independent source-map module set plus the restored `app/lib/sub2/types.ts` contract and standard `[scope]` route directory, so the full repository passes TypeScript checking and Next production build without altering the Worker bundle.

## See Also

- [Motion System](../modules/motion-system.md)
- [Design and Motion Contract](../concepts/design-motion.md)
- [Deployment](deployment.md)
