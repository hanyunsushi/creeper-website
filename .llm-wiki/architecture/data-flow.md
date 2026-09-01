---
title: Website Data Flow
updated: 2026-08-07
sources:
  - app/lib/openDesignPage.ts
  - app/lib/content/d1-store.ts
  - app/lib/content/render.ts
  - cloudflare/worker.ts
  - scripts/compile-open-design-pages.ts
---

# Website Data Flow

## Build Flow

```text
report source modules
  -> rebuild-commercial-reports-v6.mjs
  -> public/opendesign-landing/docs.html

public/opendesign-landing/*.html
  -> compile-open-design-pages.ts
  -> app/generated/compiled-open-design/*.json
  -> Next/OpenNext build
  -> .open-next/assets
  -> Cloudflare ASSETS binding
```

The compiler extracts metadata, styles, body templates, topbar variants, scripts and source defaults. `OpenDesignBaseLanding` or `OpenDesignStaticPage` loads the compiled page and adds React-owned runtime features.

The report rebuild stage is deterministic for report structure and chart runtime, but it also preserves the current report bibliography and evidence exhibits from `docs.html`. Keep that source material present before rebuilding.

## Production Request Flow

```text
Browser
  -> cloudflare/worker.ts
     -> API handler, legacy redirect or R2 video when matched
     -> ASSETS binding for page/RSC/static response
     -> D1 current content + HTMLRewriter for HTML
  -> Browser runtime enhancements
```

RSC requests are translated to the corresponding `.rsc` asset. Successful HTML responses receive scope-specific D1 values at matching `[data-od-id]` nodes and no-store headers.

## Content Write Flow

```text
Admin editor
  -> PUT /api/admin/content/:scope
  -> admin session check
  -> schema validation
  -> D1WebsiteContentStore optimistic revision update
  -> next HTML request receives current values
```

The D1 store serializes writes and retries revision conflicts. File storage is the local fallback when no Cloudflare D1 store has been configured.

## Media Flow

The main silent video is fetched from the `WEBSITE_MEDIA` R2 binding. The Worker supports `GET`, `HEAD` and byte ranges, returning immutable cache headers and `206` for valid ranges.

## See Also

- [Content System](../modules/content-system.md)
- [HTTP Routes](../apis/routes.md)
- [Content Operations](../guides/content-operations.md)
- [Research Report Pipeline](../modules/report-pipeline.md)
