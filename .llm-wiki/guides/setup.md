---
title: Website Setup
updated: 2026-09-01
sources:
  - package.json
  - .env.example
  - wrangler.jsonc
---

# Website Setup

## Prerequisites

- Read [Project Authority](../../agent.md) and project rules before changing the repository.
- Use the package manager version declared by `package.json`.
- Preserve the existing dirty worktree and keep secrets in local/Cloudflare configuration.
- The tracked `cf-runtime/` directory is the complete CF Version 21 local runtime; its `.wrangler/` state remains local-only and ignored.

## Local Development

```bash
cd /Users/hinaw/website
pnpm install
pnpm dev
```

`predev` compiles Open Design pages. Use the existing local preview when one is already owned by the current task; do not assume port 3000 is always free.

## Build Inputs

- Edit Open Design source under `public/opendesign-landing/` and regenerate compiled pages.
- Treat `app/generated/compiled-open-design/` as derived output.
- Local content uses the file-store path when no D1 binding is configured; production content uses D1.
- Environment variable names and public defaults come from `.env.example`, runtime code and `wrangler.jsonc`; secret values never enter Wiki pages.

## See Also

- [Testing](testing.md)
- [Deployment](deployment.md)
- [Open Design Runtime](../modules/open-design-runtime.md)
