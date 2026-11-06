---
title: Current Documentation Sync State
updated: 2026-11-07
base_commit: d59054b
---

# Scope and Ownership

| Change | Source owner | Documentation owner |
| --- | --- | --- |
| Service button without navigation, desktop hover and touch click | CANONICAL_TOPBAR, shared site.js and portal synchronizer | runtime, design-motion and project authority |
| Input/checkbox/account/docs/menu visual states | shared first-design-system adapter and canonical copy | design-motion and testing |
| Monthly billing label and blue capability emphasis | canonical pricing chunks, public pricing templates and adapter | runtime/design-motion and project authority |
| Script/Flight asset versions | portal synchronizer and static manifest | runtime and testing |

The release candidate uses the existing isolated checkout. Independent Authentik, media and responsive dirty work in the original checkout is excluded. Canonical app/static remains the only published frontend; no Next rebuild or business-data refresh occurs.

# Verification

188/188 full tests;44/44 color checks; canonical static, TypeScript, JavaScript syntax, portal idempotence and diff checks pass. Local1481×816/390×844/360×800 browser checks cover billing selection, blue comparison text, service button behavior, compact Escape/focus, inset input focus, checkbox Space/focus, white docs rail and matching menu SVG closed/open paths. A temporary authenticated-markup fixture verifies account panel12px padding,16px radius,40/44px rows and compact right anchoring; this is CSS evidence, not an authenticated-session acceptance. Public desktop/phone pages,211 matching container assets, healthy OCI/0 restarts and unchanged21-field content contract pass; exact release/recovery/retention identities belong to project authority. Original3100 synchronization passes19 focused tests.

# Documentation Lint

All18 Wiki pages pass link/index reachability checks:zero broken links,zero orphans and a valid agent.md authority symlink. No form submissions, authentication writes, physical touch, cross-engine or restore-boot acceptance is inferred. Publication facts must come from current receipts, not the candidate tests.
