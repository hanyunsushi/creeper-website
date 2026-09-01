---
title: Website Deployment
updated: 2026-09-01
sources:
  - package.json
  - wrangler.jsonc
  - cloudflare/worker.ts
  - scripts/export-d1-content-for-build.ts
  - scripts/publish-cloudflare-static-pages.ts
---

# Website Deployment

## Production Pipeline

```bash
pnpm build:cf
pnpm exec wrangler deploy --dry-run --outdir .wrangler-dry-run
pnpm exec wrangler deploy
pnpm exec wrangler tail kreeper-website --format json
```

`build:cf` exports current D1 content for static generation, runs the OpenNext Cloudflare build and publishes the required static pages into the asset output. The deployed Worker remains `cloudflare/worker.ts`.

The current production Worker version is `19146fe0-0116-4dc1-bef4-afcd4c87babe`. On 2026-08-31, Cloudflare traffic was switched to this known pre-2026-08-27 16:18 version at 100%, with deployment message `Rollback to pre-2026-08-27 16:18 baseline`. This changed only the Worker traffic version: no D1 or R2 write and no local-source restore occurred. Post-rollback probes confirmed `/`, `/docs`, `/contact`, `/pricing`, `/login`, `/register` and `/api/auth/settings` return 200, while anonymous `/api/auth/me` returns 401. The Website BFF and admin link use OCI Sub2API at `https://ai.kreeper.cc`; contact mail remains `bonjour@mail.kreeper.cc`. See [Project Authority](../../agent.md) for the complete status and known baseline test failures.

The active version has no Git commit annotation. An authenticated Cloudflare content export can retrieve its Worker bundle and source map, but this remains a compiled production snapshot; do not infer parity from a date-adjacent Git commit or treat the export as an original Next.js source tree.

The local development package is `/Users/hinaw/website/cf-runtime/`, copied from `/Users/hinaw/.codex/workspace-backups/cf-runtime-export-19146fe0-0116-4dc1-bef4-afcd4c87babe-complete-v2/`. `pnpm dev` runs its Worker bundle with local D1/R2 emulators at `http://localhost:3100/`; `pnpm dev:static` serves the same `static/` bytes at `http://localhost:3102/` for compatibility. The export manifest tracks 193 files. Dynamic client-side media must be collected from route/shared chunks: Team's GLB/KTX2/WebP set, homepage generated images, Kimi poster, transition videos and `ko-tv-mnemonic.json` are included. `site-logo.png`, `apple-touch-icon.png` and `manifest.webmanifest` are stored at direct paths so the static server returns the correct MIME types.

The complete `cf-runtime/` export is tracked in Git. Its ignored `.wrangler/` directory contains only local D1/R2/cache state and is never part of a release commit.

## Release Gate

1. Read [Project Authority](../../agent.md) for current runtime, dirty-worktree and authorization boundaries.
2. Review the exact source/generated diff and confirm D1 recovery material.
3. Run the full validation set required by the change.
4. Record the pre-release Worker Version ID.
5. Deploy, then verify the new Version ID and production domain.
6. Probe representative pages, auth settings/session behavior, content injection and R2 ranges.
7. Exercise authenticated admin/email flows when those surfaces changed.
8. Synchronize documentation and clean temporary artifacts.

## Rollback

Select the recorded known-good Cloudflare Worker version through the supported Wrangler/Cloudflare version workflow, then repeat production health checks. Content rollback is separate: inspect D1 recovery slots/backups before writing anything.

Do not use a successful local preview, an old Docker image or a source commit alone as evidence that production was rolled back.

## See Also

- [Content Operations](content-operations.md)
- [HTTP Routes](../apis/routes.md)
- [Project Authority](../../agent.md)
