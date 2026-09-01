---
title: Website Content Operations
updated: 2026-08-07
sources:
  - app/lib/content/schema.ts
  - app/lib/content/d1-store.ts
  - app/api/admin/content/[scope]/route.ts
  - scripts/export-d1-content-for-build.ts
---

# Website Content Operations

## Ownership

Source HTML provides defaults. D1 `kreeper-website-content` owns production overrides. The inline editor is an authenticated admin interface over schema-approved fields, not a general page builder.

## Safe Change Procedure

1. Confirm the target scope and field exist in `app/lib/content/schema.ts`.
2. Read the current production document and recovery material without printing sensitive user data.
3. Make the smallest admin-authorized scope update.
4. Re-read the current revision and verify the affected production route.
5. Confirm unrelated scopes and defaults were not replaced.

## Build Export

`sync:cf-content` exports D1 values into `.wrangler/content-build.json` for Cloudflare static generation. This file is build material, not a new canonical content owner. Runtime HTML rewriting still applies the current D1 document.

## Recovery

The D1 model recognizes `current` and `previous` slots, but the ordinary `D1WebsiteContentStore.writeScope` path only proves updates to `current`. Before relying on `previous`, verify the migration/operational process that populates it and inspect the selected backup revision.

Never restore from an empty document, stale local file or source defaults merely because the page renders.

## See Also

- [Content System](../modules/content-system.md)
- [Data Flow](../architecture/data-flow.md)
- [Deployment](deployment.md)
