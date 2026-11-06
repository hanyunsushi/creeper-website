---
title: Website Deployment
updated: 2026-10-17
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

The publisher labels the candidate image with the source Git revision and verifies the unchanged content-overrides SHA-256/field count after application replacement. It creates the shared recovery baseline before switching. Cleanup is a separate exact plan passed to the shared retention tool; the publisher does not automatically prune images/build cache or scan rollback tags for removal.

Builds use a private configuration directory inside the incoming release stage to avoid permissions inherited from shared Docker CLI state. On the verified host, that isolated configuration uses Docker's legacy builder; its deprecation notice is not a failed build. Keep build/deployment results separate from application health and the public acceptance gates.

The current retention and recovery contract is [Operations Retention](operations-retention.md).
Keep the active image and up to three usable rollback releases, accumulating missing
history through real releases. The shared recovery command runs separately before a
release; application data is never implicitly restored by a code rollback. Cleanup
requires an exact reviewed path/image list, current health and mount checks, and
verified recovery materials. Historical image IDs below describe past releases only.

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

1. Read the Project Authority and operations-retention contract; inspect Git and the exact diff.
2. Synchronize canonical portal assets and the static manifest; run the affected tests and `pnpm verify:oci`.
3. Commit/push authorized source, record the active image and verified current recovery baseline.
4. Run `pnpm deploy:oci`; replace only the website application.
5. Verify `/healthz`, representative public/API routes, served file hashes and unchanged content-volume hashes.
6. Review and apply exact cleanup candidates, then synchronize authority/Wiki and commit release receipts.

## Rollback

For current OCI rollback, switch only the website application tag using the recorded Compose project and repeat `/healthz`, route, digest, and content-volume checks. Cloudflare Worker rollback is a separate historical recovery procedure: select the recorded known-good version through the supported Wrangler/Cloudflare workflow, then inspect D1 recovery slots/backups before writing anything.

Do not use a successful local preview, an old Docker image or a source commit alone as evidence that production was rolled back.

## See Also

- [Content Operations](content-operations.md)
- [HTTP Routes](../apis/routes.md)
- [Project Authority](../../agent.md)
