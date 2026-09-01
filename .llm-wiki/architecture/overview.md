---
title: Creeper & Co Website System Architecture
updated: 2026-08-07
sources:
  - app/layout.tsx
  - app/components/OpenDesignBaseLanding.tsx
  - app/components/OpenDesignStaticPage.tsx
  - app/lib/openDesignPage.ts
  - cloudflare/worker.ts
  - wrangler.jsonc
---

# System Architecture

The repository combines a Next.js App Router application with compiled Open Design HTML, React runtime enhancements and a lightweight Cloudflare Worker. Production HTML comes from OpenNext static assets, while the Worker handles APIs, D1 content injection and an R2 video asset.

## Components

| Component | Responsibility | Primary source |
| --- | --- | --- |
| Next application | Page routing, layouts and server-side composition | `app/` |
| Open Design compiler | Parses source HTML into generated templates and metadata | `scripts/compile-open-design-pages.ts`, `app/lib/openDesignPage.ts` |
| React enhancement layer | Auth, content editor, navigation, motion and interactive sections | `app/components/` |
| Content system | Validates and merges source defaults with persisted overrides | `app/lib/content/` |
| Cloudflare Worker | API routing, D1 binding, R2 video delivery and HTML rewriting | `cloudflare/worker.ts` |
| Build and release | OpenNext asset build, D1 export and Wrangler deployment | `package.json`, `scripts/`, `wrangler.jsonc` |

## Runtime Boundary

Production uses `cloudflare/worker.ts` as the Worker entry point. It delegates normal page assets to the `ASSETS` binding, then injects current D1 content into HTML by `data-od-id`. It directly handles authentication, content administration, email, the legacy `/admin` redirect and the large video object in R2.

Deployment state, secrets, rollback and current production facts belong to [Project Authority](../../agent.md).

## See Also

- [Data Flow](data-flow.md)
- [Directory Structure](directory-structure.md)
- [Open Design Runtime](../modules/open-design-runtime.md)
- [HTTP Routes](../apis/routes.md)
