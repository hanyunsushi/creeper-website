# Kreeper Logo And Topbar Motion Design

## Scope

- Use `/Users/hinaw/Desktop/ko-logo-transparent.png` as the sole source image for browser icons, PWA icons, and the iOS Web App icon.
- Replace the canonical topbar's current text-only brand with the motion behavior from `/Users/hinaw/Desktop/kreeper-co-logo-animation.html`.
- Preserve the spelling `Kreeper & Co` from the supplied animation.
- Keep the change local on `http://127.0.0.1:3100`; do not deploy production `3000`.

## Brand Motion

The desktop brand starts expanded as `Kreeper & Co`. After the page scrolls away from the top, it contracts to the compact `K` plus circular `o` mark from the supplied animation.

Hovering or keyboard-focusing the compact mark expands the full wordmark. When hover or focus leaves, the mark returns to the state implied by page position: expanded at the top, compact after scrolling. The complete brand remains a link to `/` in every state.

The implementation will preserve the supplied timing and easing: a 633 ms width/translation transition, a 300 ms wordmark fade, and the supplied cubic-bezier curve. It will measure the rendered wordmark after fonts load instead of hard-coding a width.

## Responsive And Accessible Behavior

- Desktop supports scroll, hover, and focus-driven expansion.
- Touch/mobile keeps the wordmark compact after scrolling and toggles expansion when the brand control is tapped without preventing navigation on an already-expanded mark.
- The accessible name remains `Kreeper & Co` in every visual state.
- `prefers-reduced-motion: reduce` removes animated interpolation while retaining correct expanded/compact states.
- The animated brand must not move the centered navigation or right-side account/CTA controls; its topbar allocation remains stable.

## Icon Pipeline

Generate square PNG derivatives from the supplied transparent 1024 x 1024 source:

- `public/site-logo.png`
- `public/apple-touch-icon.png` at 180 x 180
- `public/icon-192.png` at 192 x 192
- `public/icon-512.png` at 512 x 512

Update `app/layout.tsx` and `public/manifest.webmanifest` cache versions together so browsers and installed iOS Web Apps refresh the icon. Preserve transparency where the target supports it.

## Integration

The canonical topbar HTML remains the single source used by homepage, static pages, authentication pages, and admin. A small client runtime owns scroll, hover/focus, font measurement, and touch state. Shared styling stays in `public/opendesign-landing/css/site.css`; source HTML fixtures and static verification contracts are updated together.

## Verification

- Source tests cover canonical brand markup, spelling, icon paths, cache version, and reduced-motion behavior.
- Build, TypeScript, website tests, color-system verification, and `git diff --check` must pass.
- Browser validation at desktop and mobile verifies expanded-at-top, compact-after-scroll, hover/focus expansion, leave-to-collapse, homepage navigation stability, and icon metadata.
- Production `3000` remains untouched; only `3100` is restarted with the new build.
