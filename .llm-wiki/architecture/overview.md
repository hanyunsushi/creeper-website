---
title: Creeper & Co Website System Architecture
updated: 2026-09-14
sources:
  - app/layout.tsx
  - app/components/OpenDesignBaseLanding.tsx
  - app/components/OpenDesignStaticPage.tsx
  - app/lib/openDesignPage.ts
  - cloudflare/worker.ts
  - oci/server.ts
  - oci/docker-compose.yml
---

# System Architecture

The repository contains the canonical compiled Open Design frontend, React/runtime source, and API handlers. Production runs in the OCI website container; the Cloudflare Worker, D1 and R2 remain preserved recovery materials.

## Components

| Component | Responsibility | Primary source |
| --- | --- | --- |
| Next application | Page routing, layouts and server-side composition | `app/` |
| Open Design compiler | Parses source HTML into generated templates and metadata | `scripts/compile-open-design-pages.ts`, `app/lib/openDesignPage.ts` |
| React enhancement layer | Auth, content editor, navigation, motion and interactive sections | `app/components/` |
| Content system | Validates and merges source defaults with persisted overrides | `app/lib/content/` |
| OCI website runtime | API routing, file-backed content, static asset and media delivery | `oci/server.ts`, `oci/docker-compose.yml` |
| Cloudflare recovery runtime | Historical Worker API/static flow and D1/R2 recovery path | `cloudflare/worker.ts`, `wrangler.jsonc` |
| Build and release | Canonical static verification and OCI image publication | `package.json`, `scripts/deploy-oci.sh`, `oci/` |

## Runtime Boundary

Production uses `oci/server.ts` behind the OCI Cloudflare Tunnel. It serves `app/static`, injects file-backed current content into HTML by `data-od-id`, and directly handles authentication, content administration, email, the legacy `/admin` redirect and local media byte ranges.

Deployment state, secrets, rollback and current production facts belong to [Project Authority](../../agent.md).

## See Also

- [Data Flow](data-flow.md)
- [Directory Structure](directory-structure.md)
- [Open Design Runtime](../modules/open-design-runtime.md)
- [HTTP Routes](../apis/routes.md)
