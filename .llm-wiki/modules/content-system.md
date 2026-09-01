---
title: Website Content System
updated: 2026-08-07
sources:
  - app/lib/content/schema.ts
  - app/lib/content/store.ts
  - app/lib/content/d1-store.ts
  - app/lib/content/file-store.ts
  - app/api/admin/content/[scope]/route.ts
---

# Website Content System

## Responsibility

The content system defines editable text fields, validates scope updates, persists overrides and renders them over source defaults. It does not allow arbitrary page structure or HTML to be written through the editor.

## Storage Model

`ContentDocument` version 1 stores metadata and a `pages` map keyed by content scope. Production uses `D1WebsiteContentStore`; local execution falls back to `WebsiteContentStore` when no D1 store is configured.

D1 rows use `current` and `previous` slots plus a revision. Current writes are serialized in process and use optimistic revision checks with bounded retries. The source contains a reader for both slots, but the ordinary write path updates `current`; operational backup/restore procedures must separately prove how `previous` is populated.

## Rendering

`contentFieldsForScope` defines allowed `data-od-id` targets. `parseOpenDesignPage` can merge overrides before Next rendering, and the Cloudflare Worker also applies current production values through `HTMLRewriter` to successful HTML asset responses.

Corrupt stored content raises `ContentStoreCorruptError`; page rendering falls back to source defaults without overwriting the corrupt data.

The bilingual KO TV hover description keeps `data-od-id="work-lead"` on its Chinese span. Text-only editor overrides can update the Chinese source field without replacing the adjacent fixed English line or its language markup.

## See Also

- [Data Flow](../architecture/data-flow.md)
- [Content Operations](../guides/content-operations.md)
- [Authentication and Email](auth-email.md)
