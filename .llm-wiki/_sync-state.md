---
title: Current Documentation Sync State
updated: 2026-11-06
base_commit: aee42fb744d18ab10a0007c14b08a41f45902b4e
---

# Scope and Ownership

| Change | Source owner | Documentation owner |
| --- | --- | --- |
| First-system palette/font/buttons/menu and native cursor | public/canonical first-design-system adapter, fonts, shared runtime, canonical menu/globe chunks | design-motion, open-design-runtime, motion-system |
| KOTV stable hit regions and reusable2D animation | canonical homepage module6068 and work-proximity tests | runtime module and testing guide |
| Console plain link immediately after Services | CANONICAL_TOPBAR and portal synchronizer; removal of dedicated button adapter rules | runtime module, testing guide and project authority |
| Safe OCI release | deploy-oci.sh source label/content contract; shared recovery/retention tools | deployment, operations-retention and project authority |

The isolated candidate starts at the existing release branch. Task changes were separated using the saved pre-task tree; independent Authentik, media replacement and earlier responsive work remain in the original checkout. It contains211 canonical static assets, with regenerated HTML/Flight digests and compiled templates. No Next rebuild or business-content refresh occurs.

# Verification

Full source tests182/182 for the design release; the Console placement correction passes29/29 focused tests, color44/44, canonical static, TypeScript and diff checks. Local browser desktop1481×816 confirms the plain link after Services; phones360×800/390×844 verify compact-menu order and144px width, hydration persistence, no horizontal overflow and actual Console-home navigation. A temporary SSH forward separately verifies the production container at the same desktop/phone sizes and Console navigation from docs; these screenshots are origin evidence. The original task's KOTV behavioral and forward/reverse browser evidence remains in the testing guide. OCI release, recovery/retention identity, unchanged content contract,211 matching container static hashes and successful operator/OCI public route probes are recorded in project authority. Public browser font-loading/hidden-entry state prevents final public desktop/phone visual acceptance. Authentication writes, physical touch, cross-engine and full restore boot remain outside this acceptance.

# Documentation Lint

18 Markdown pages:zero broken links,zero orphan pages;agent.md remains a valid symlink. Two known missing report-generator references are unrelated; no report source, bibliography or data refresh is part of this release. No new sensitive content or unresolved merge markers. This documentation-only closeout does not rebuild the application image.
