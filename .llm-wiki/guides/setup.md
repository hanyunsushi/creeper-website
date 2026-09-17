---
title: Website Setup
updated: 2026-09-14
sources:
  - package.json
  - .env.example
  - wrangler.jsonc
---

# Website Setup

## Prerequisites

- Read [Project Authority](../../agent.md) and project rules before changing the repository.
- Use the package manager version declared by `package.json`.
- Preserve the existing dirty worktree and keep secrets in local/OCI host configuration.
- The tracked `cf-runtime/` directory is only a compatibility/recovery runtime; `app/static` is the sole frontend asset source and OCI is the production publisher.

## Local Development

```bash
cd /Users/hinaw/website
pnpm install
pnpm dev
```

`predev` compiles Open Design pages. Use the existing local preview when one is already owned by the current task; do not assume port 3000 is always free.

The canonical task sequence is in [Project Authority](../../agent.md): read the skill runtime and authority first, capture `git status -sb`, preserve unrelated dirty files, route structural questions through CodeGraph, apply the smallest scoped change, verify by risk level, and synchronize documentation only for meaningful project facts. Local preview, Git publication and OCI release are separate authorization states.

## Build Inputs

- Edit Open Design source under `public/opendesign-landing/` and regenerate compiled pages.
- Treat `app/generated/compiled-open-design/` as derived output.
- Local and OCI content use the file-store path; the OCI volume preserves `current` and `previous`. Cloudflare D1 remains a recovery source only.
- Environment variable names and public defaults come from `.env.example`, runtime code and `wrangler.jsonc`; secret values never enter Wiki pages.

## See Also

- [Testing](testing.md)
- [Deployment](deployment.md)
- [Open Design Runtime](../modules/open-design-runtime.md)
