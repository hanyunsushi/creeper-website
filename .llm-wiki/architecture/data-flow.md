---
title: Website Data Flow
updated: 2026-09-14
sources:
  - app/lib/openDesignPage.ts
  - app/lib/content/d1-store.ts
  - app/lib/content/render.ts
  - oci/server.ts
  - oci/docker-compose.yml
  - cloudflare/worker.ts
  - scripts/compile-open-design-pages.ts
---

# Website Data Flow

## Build Flow

```text
report source modules
  -> rebuild-commercial-reports-v6.mjs
  -> public/opendesign-landing/docs.html

app/static/**
  -> canonical static frontend source
  -> OCI website image

app/api/** + app/lib/**
  -> oci/server.ts
  -> authentication, file-backed content, local media and email APIs
```

The current production/local frontend is the single tracked static export under `app/static`. There is no second frontend directory or compatibility link. The older Next/OpenNext page build is not a frontend release source; `app/` remains for server/API runtime code and its supporting source data. OCI is the only publishing path; Cloudflare Worker/D1/R2 artifacts remain recovery materials.

The report rebuild stage is deterministic for report structure and chart runtime, but it also preserves the current report bibliography and evidence exhibits from `docs.html`. Keep that source material present before rebuilding.

## Production Request Flow

```text
Browser
  -> Cloudflare Tunnel
     -> OCI website container on 127.0.0.1:3000
        -> API handler and file-backed current content
        -> canonical app/static frontend and local media assets
  -> Browser runtime enhancements
```

OCI HTML responses receive scope-specific file-backed values at matching `[data-od-id]` nodes and no-store headers. The legacy Worker flow remains documented as a recovery path in [Deployment](../guides/deployment.md).

## Content Write Flow

```text
Admin editor
  -> PUT /api/admin/content/:scope
  -> admin session check
  -> schema validation
  -> WebsiteContentStore optimistic revision update
  -> next HTML request receives current values
```

The OCI file store serializes writes and preserves `current` plus `previous` recovery files. The former D1 store and production export remain available as Cloudflare recovery materials.

## Media Flow

The main silent video is served from the OCI image's canonical static assets. The OCI runtime supports `GET`, `HEAD` and byte ranges, returning immutable cache headers and `206` for valid ranges.

## See Also

- [Content System](../modules/content-system.md)
- [HTTP Routes](../apis/routes.md)
- [Content Operations](../guides/content-operations.md)
- [Research Report Pipeline](../modules/report-pipeline.md)
