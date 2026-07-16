# Homepage Bilingual Ink Title Design

## Goal

Replace the static homepage hero title with an English/Chinese rotation that feels hand-written while preserving editable HTML text and a stable two-line layout.

## Copy Contract

The default English copy uses the approved capitalization exactly:

```text
WILL Makes
It Happen.
```

`WILL` is fully uppercase. `Makes`, `It`, and `Happen` each begin with an uppercase letter and keep the remaining letters lowercase. Do not convert the whole phrase to uppercase or lowercase.

The default Chinese copy is:

```text
志所在，
事竟成。
```

Both variants always contain exactly two non-empty lines. The title container reserves two lines at all supported viewport sizes so switching languages does not move the hero copy, buttons, or following content.

## Motion

Use real HTML text with an animated ink mask, not SVG glyph outlines and not a typewriter effect.

- Reveal each phrase from left to right with a slightly irregular brush edge.
- Finish writing the first line before starting the second line; erase the two lines in the same sequential order.
- Keep each language active for 12 seconds, using a 24-second bilingual cycle with the Chinese phrase offset by 12 seconds.
- Keep the existing display serif typography and current ink color.
- Do not introduce a new animation dependency.
- Pause animation while the document is hidden.
- Under `prefers-reduced-motion: reduce`, show the English title statically and do not auto-rotate.

The irregular edge may use a small inline SVG mask/filter with restrained turbulence. It must remain subtle enough that the title stays legible at mobile sizes.

## Markup And Accessibility

The hero heading owns two stacked title layers in the same grid cell. Each layer preserves explicit line breaks from text content, and the runtime wraps those two text lines in independently animated line spans. The inactive layer is visually hidden without affecting container geometry.

The heading exposes a stable accessible label containing both phrases. Automatic rotation must not use an assertive live region or repeatedly announce changes to assistive technology.

## Admin Editing

Add two editable homepage content fields:

- `首页：英文轮换主标题`
- `首页：中文轮换主标题`

Each field is a multiline value containing exactly two non-empty lines. Server-side validation rejects values that do not meet that contract. Content remains escaped through the existing content override renderer; administrators cannot inject markup.

The animation reads the rendered text, so saved admin changes take effect after the normal page refresh without rebuilding SVG paths or animation assets.

## Runtime Boundaries

- Initialize only when the bilingual hero title exists.
- Keep cleanup handles for timers and visibility/media-query listeners so repeated page component initialization cannot create duplicate loops.
- Preserve the existing reveal runtime, hero dimensions, CTA positions, topbar behavior, and all non-title homepage components.

## Verification

- Source tests lock the exact default capitalization and two-line English/Chinese markup.
- Schema and API tests cover both valid two-line updates and invalid empty/one-line/three-line values.
- Runtime tests lock reduced-motion behavior and duplicate-initialization cleanup.
- Real browser checks cover desktop and 390px portrait widths, no layout shift between languages, no horizontal overflow, and a complete English-to-Chinese-to-English cycle.
- Run the repository verification stack before claiming completion.
