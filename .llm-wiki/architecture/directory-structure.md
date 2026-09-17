---
title: Creeper & Co Website Directory Structure
updated: 2026-09-14
sources:
  - package.json
  - wrangler.jsonc
  - oci/
  - cf-runtime/
---

# Directory Structure

- `app/` - Next App Router pages, API handlers, components and application libraries.
- `app/components/` - Open Design composition, authentication, editors, motion and visual systems.
- `app/generated/compiled-open-design/` - Generated Open Design templates; regenerate through the compiler.
- `app/lib/auth/` - Sub2API session, role and request helpers.
- `app/lib/content/` - Content schema, defaults, renderers and file/D1 stores.
- `cloudflare/worker.ts` - Preserved Cloudflare recovery Worker composition and special routing.
- `cf-runtime/` - Git-tracked Cloudflare recovery bundle, source-map sources, local config, migration and historical static export. Its `.wrangler/` emulator state is ignored.
- `oci/` - OCI production runtime, Docker image, Compose configuration and OCI-only deployment documentation.
- `migrations/` - D1 schema migrations.
- `public/opendesign-landing/` - Human-maintained source HTML, CSS, scripts and assets for compiled pages.
- `scripts/` - Compilation, report generation, recovery exports and OCI publication/verification tooling. `silver-economy-academic-report.mjs` owns the academic silver report and Lieflat chart runtime.
- `tests/` - Source contracts, content/auth tests and compiled-output checks.
- `wrangler.jsonc` - Cloudflare Worker, assets, D1, R2 and public variable bindings.

Generated directories such as `.next/`, `.open-next/` and Wrangler build output are not documentation sources and should not be checked in unless an existing project rule says otherwise.

## See Also

- [System Overview](overview.md)
- [Setup](../guides/setup.md)
