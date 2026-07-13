# CJK Noto Font Design

## Decision

Use self-hosted Noto fonts for Chinese only:

- `Noto Serif SC` for Chinese display text and editorial headings.
- `Noto Sans SC` for Chinese UI, body copy, buttons, navigation, forms, and labels.
- Keep the existing `Anthropic Serif Local`, `Anthropic Sans Local`, and `Anthropic Mono Local` as the exclusive Latin, ASCII punctuation, and numeric faces.

This replaces platform-dependent Chinese fallback rendering. It does not replace the existing brand wordmark, Latin typography, or numeric typography.

## Scope

Chinese font faces cover CJK Unified Ideographs and Chinese punctuation only:

```text
U+3000-303F, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF
```

ASCII letters, ASCII punctuation, and ASCII digits continue to resolve from the existing Anthropic font family. Full-width Chinese punctuation and full-width digits resolve from the Noto CJK faces.

## Font Contract

Add four local WOFF2 assets, split by role and weight:

```text
public/fonts/noto-cjk/noto-sans-sc-400-cjk.woff2
public/fonts/noto-cjk/noto-sans-sc-500-cjk.woff2
public/fonts/noto-cjk/noto-serif-sc-400-cjk.woff2
public/fonts/noto-cjk/noto-serif-sc-500-cjk.woff2
```

Declare each asset with a dedicated internal family and the CJK `unicode-range`:

```css
@font-face {
  font-family: "Kreeper CJK Sans";
  src: url("/fonts/noto-cjk/noto-sans-sc-400-cjk.woff2") format("woff2");
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  unicode-range: U+3000-303F, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF;
}
```

The final stacks are:

```css
--font-body: "Anthropic Sans Local", "Kreeper CJK Sans", sans-serif;
--font-display: "Anthropic Serif Local", "Kreeper CJK Serif", serif;
```

`font-synthesis-weight: none` remains valid only after both Noto 400 and 500 files are present. No fallback to PingFang SC, Microsoft YaHei, Noto Sans CJK SC, Source Han Sans SC, Songti SC, or SimSun remains in the active product stacks.

## Design Rules

- Chinese headings use Noto Serif SC at the same existing size, line-height, and 400/500 weights as their Latin display counterparts.
- Chinese UI and body text use Noto Sans SC at the same existing size, line-height, and 400/500 weights as their Latin Sans counterparts.
- English remains Anthropic in mixed Chinese-English strings; do not apply Noto to the whole element as a shortcut.
- Do not use a separate Chinese brand wordmark or alter the current Lottie brand asset.
- Do not load font CSS from a third-party CDN in production. Serve all WOFF2 files from the website origin.

## License and Provenance

Noto Sans SC and Noto Serif SC are distributed under the SIL Open Font License 1.1. Store the exact upstream `OFL.txt` alongside the copied font assets and record the source revision in the implementation note. Do not rename or modify the font files without observing the OFL reserved-name conditions.

## Verification

1. Confirm the final production CSS only requests Noto CJK files for Chinese text, while English remains Anthropic in computed font fallback order.
2. Verify Chinese title, body, menu, button, form, Chinese punctuation, Latin text, and numeric rows at Windows Chrome 100% browser zoom with both 100% and 125% system scaling.
3. Verify the same samples in macOS Chrome/Safari.
4. Confirm every Noto font request is same-origin, returns `font/woff2`, and has no third-party request.
5. Run the existing TypeScript, website auth, color-system, build, and diff checks before a production deployment.

## Out of Scope

- Replacing Latin Anthropic fonts.
- Reworking type sizes, colors, layout, or motion.
- Changing non-Chinese locale fallbacks.
- Production deployment before implementation and browser validation.
