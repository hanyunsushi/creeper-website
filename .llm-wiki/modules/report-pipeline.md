---
title: Research Report Pipeline
updated: 2026-08-08
sources:
  - scripts/rebuild-commercial-reports-v6.mjs
  - scripts/academic-report-renderer.mjs
  - scripts/silver-economy-academic-report.mjs
  - scripts/commercial-report-v6-data.mjs
  - public/opendesign-landing/docs.html
  - tests/commercial-report-v6.test.ts
---

# Research Report Pipeline

## Responsibility

The report pipeline owns the generated research-report regions inside `public/opendesign-landing/docs.html`. It preserves the existing docs route shell and bibliography links while rebuilding report bodies, section rails, shared academic styles and chart runtime. It does not own D1 content, production deployment or the general docs navigation implementation.

## Build Flow

```text
commercial-report-v6-data.mjs + commercial report analysis
academic-report-renderer.mjs + silver-economy-academic-report.mjs
  -> rebuild-commercial-reports-v6.mjs
  -> public/opendesign-landing/docs.html
  -> compile-open-design-pages.ts
  -> app/generated/compiled-open-design/docs.json
```

`rebuild-commercial-reports-v6.mjs` now routes personal IP, medical content and Xiaohongshu through `renderAcademicReport`; the `silver-economy` slug remains on `renderSilverAcademicReport` because it has a more domain-specific evidence ledger and chart runtime. Both renderers emit the same seven-part academic structure, citation contract, appendix contract and porcelain palette.

The rebuild step reads the current report bibliography before replacement, removes duplicate configured additions and requires at least 24 references. A source file that has lost the bibliography cannot be reconstructed from prose alone.

## Academic Report Contract

- Versions: `2026-08-07-academic-v2` for the three rewritten reports; `2026-08-07-silver-academic-v1` for silver economy.
- Structure: cover, abstract and keywords, seven numbered sections, evidence/recalculation appendix and bibliography appendix.
- Evidence types are marked as fact, derived statement, assumption, recommendation or limitation.
- Citations preserve the正文 `[n]` marker with `ra-cite sa-cite`; hover and focus add only an underline and never generate an additional bracket pair. Reference list numbers remain plain two-digit labels.
- Report title transitions split visible line wraps into `.docs-article-title-line` elements and apply the homepage text entrance (`opacity + translateY(22px)`) with a 700ms duration and 90ms line stagger. Section numerals use the same type scale as their headings.
- Five Lieflat charts per report use an audited template set and one porcelain palette. Generic reports use F2 Hairline Line, F5 Tick Rows, F10 Dot Heat, L11 Trend Lineage and F12 Dumbbell Queue; silver keeps F2, L14, F5, F9 and F12.
- Desktop charts render at the full editorial width. Mobile keeps the 42rem chart canvas inside a document-safe horizontal scroller; chart labels use an enlarged minimum size so they remain legible without shrinking the canvas.

## Generated Boundary

Change `scripts/silver-economy-academic-report.mjs` or the commercial-v6 source modules, then run:

```bash
node scripts/rebuild-commercial-reports-v6.mjs
pnpm compile:open-design
```

Direct edits to the generated silver report markup in `docs.html` or to `app/generated/compiled-open-design/docs.json` are not durable.

## Verification

`tests/commercial-report-v6.test.ts` checks all four academic contracts, bibliography targets, evidence labels, calculation text, Lieflat template selection, palette consistency, citation text and chart output. `tests/docs-rail-source.test.ts` covers the title motion, citation scroll behavior and section navigation.

Rendered QA must cover desktop and mobile widths, SVG child output after intersection, internal chart scrolling, document `scrollWidth`, section-anchor navigation and console errors.

## See Also

- [Open Design Runtime](open-design-runtime.md)
- [Data Flow](../architecture/data-flow.md)
- [Website Testing](../guides/testing.md)
