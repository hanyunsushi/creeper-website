---
title: Website Deployment
updated: 2026-09-14
sources:
  - package.json
  - wrangler.jsonc
  - cloudflare/worker.ts
  - scripts/export-d1-content-for-build.ts
  - scripts/publish-cloudflare-static-pages.ts
---

# Website Deployment

## OCI Production Pipeline

The canonical production publisher is OCI. The single supported release command is:

```bash
pnpm deploy:oci
```

It validates `app/static`, transfers `app/api`, `app/generated`, `app/lib`, all
canonical static assets, and the OCI runtime to `ubuntu@140.245.43.76`, removes
stale website source files from the dedicated OCI checkout, rebuilds
`kreeper-website:oci`, recreates the container, and checks `/healthz`.
The deployment preserves the `oci_website_data` volume and the host-only Resend
secret. The local `3100` runtime remains a development compatibility preview only.

After health and route checks, the deployment removes disposable `candidate-*`
tags, dangling images and BuildKit cache, and retains only the three newest
`kreeper-website:rollback-*` tags. The shared OCI retention workflow additionally
removes tagged images that no container references after protecting active and
rollback images. It never removes `oci_website_data`, uses a
volume-enabled prune, or restarts the Sub2API/PostgreSQL/Redis services. The
cross-project dry-run and apply workflow is
`/Users/hinaw/Documents/Codex/2026-09-17/oci/oci-retention-cleanup.sh`.

The 2026-09-14 docs/control-panel release is active on OCI as image
`sha256:805ff38f0883d6449c9ecb2244ca0c15f4d07e9a6a3d4094a2411c4b37dbeada`.
The paired Sub2API application image is
`sha256:b6156e884c745dde520b70bcc2e68d0331105b3bf3a11d197c501b70b045a376`.
Both services are healthy; only the application containers were recreated and
the website content volume, PostgreSQL, Redis and their volumes were preserved.

Cloudflare is no longer a publishing path. The Worker, D1, R2, version history, and
external exports remain preserved until OCI is publicly verified and are not deleted
as part of a routine release.

## Legacy Cloudflare Recovery Materials

Cloudflare Worker/D1/R2 source, version history and exports remain recovery
materials only. There is intentionally no `deploy:cf`, `upload:cf` or `preview:cf`
package script, so normal releases cannot accidentally publish to Cloudflare.
Any emergency recovery must be an explicitly reviewed, manual Cloudflare operation
against the recorded Worker version and D1/R2 backups.

`build:cf` verifies the canonical static frontend source at `app/static`; it intentionally does not run the old OpenNext page build. The deployed Worker remains `cloudflare/worker.ts`, which imports the backend/API handlers from `app/` while serving the same `app/static` assets.

The historical Cloudflare Website Worker was replaced by the OCI runtime on 2026-09-14; current publishing is OCI-only via `pnpm deploy:oci`. On 2026-08-31, Cloudflare traffic was switched to this known pre-2026-08-27 16:18 version at 100%, with deployment message `Rollback to pre-2026-08-27 16:18 baseline`. This changed only the Worker traffic version: no D1 or R2 write and no local-source restore occurred. Post-rollback probes confirmed `/`, `/docs`, `/contact`, `/pricing`, `/login`, `/register` and `/api/auth/settings` return 200, while anonymous `/api/auth/me` returns 401. The Website BFF and admin link use OCI Sub2API at `https://ai.kreeper.cc`; contact mail remains `bonjour@mail.kreeper.cc`. See [Project Authority](../../agent.md) for the complete status and known baseline test failures.

The historical Worker version has no Git commit annotation. An authenticated Cloudflare content export can retrieve its Worker bundle and source map, but this remains a compiled recovery snapshot; do not infer parity from a date-adjacent Git commit or treat the export as an original Next.js source tree.

The canonical local development package is the single static frontend under `/Users/hinaw/website/app/static`; `/Users/hinaw/website/cf-runtime/static` has been removed. `pnpm dev` runs the Worker with local D1/R2 emulators at `http://localhost:3100/`; `pnpm dev:static` serves the same bytes at `http://localhost:3102/` for compatibility. `scripts/verify-canonical-static.mjs` prevents a second asset directory or an accidental OpenNext frontend build from being used.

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

For current OCI rollback, switch only the website application tag using the recorded Compose project and repeat `/healthz`, route, digest, and content-volume checks. Cloudflare Worker rollback is a separate historical recovery procedure: select the recorded known-good version through the supported Wrangler/Cloudflare workflow, then inspect D1 recovery slots/backups before writing anything.

Do not use a successful local preview, an old Docker image or a source commit alone as evidence that production was rolled back.

## See Also

- [Content Operations](content-operations.md)
- [HTTP Routes](../apis/routes.md)
- [Project Authority](../../agent.md)
