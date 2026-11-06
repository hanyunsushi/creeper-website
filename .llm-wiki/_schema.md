---
title: Wiki Schema
updated: 2026-09-06
last_synced_commit: 3b64906e386de663d718f79af34869ea61c9fd49
commit_policy: committed
authority_entry: ../agent.md
---

# Project Metadata

| Field | Value |
| --- | --- |
| Project Name | Creeper & Co Website |
| Languages | TypeScript, TSX, CSS, JavaScript |
| Frameworks | Next.js 15, React 19, OpenNext Cloudflare, GSAP, Lenis |
| Build System | pnpm, Next.js, Wrangler |
| Entry Points | `app/layout.tsx`; `app/page.tsx`; `cloudflare/worker.ts` |
| Test Framework | `node:test` source/runtime contracts, TypeScript, browser probes |
| Package Manager | pnpm |
| Monorepo | no |

# Document Inventory

| Asset | Owner | Audience | Update Rule |
| --- | --- | --- | --- |
| `agent.md` | project authority | agents/operators | operational facts or human decisions change |
| `.llm-wiki/` | llm-wiki | agents/developers | architecture, API or development facts change |
| `AGENTS.md` | project rules | agents | behavior rule changes |
| `README*`, `DOCKER.md`, `design-qa.md` | human docs | users/developers | manual unless authorized |

# Directory Overview

- `app/` - routes, API handlers, React components and libraries.
- `cloudflare/` - production Worker composition.
- `public/opendesign-landing/` - Open Design source pages and assets.
- `scripts/` - compilation, publication and verification tooling.
- `tests/` - source, behavior and output contracts.

# Wiki Conventions

- Article names use `kebab-case.md`.
- Internal references use relative Markdown links.
- Every page is reachable from `_index.md` within two clicks.
- Source references use paths and stable symbols when available.
- Current release facts, secrets, permissions and human decisions stay in `agent.md`.
- Git owns history; this Wiki never creates or retains `_log.md`.
