# Service Scope Mosaic Design

Date: 2026-07-22
Status: Approved for implementation planning

## Goal

Redesign the homepage Service Scope section while preserving its approved copy and three route controls. Replace the current three hidden route panels with one continuously visible nine-module rectangular mosaic. Selecting a route enlarges that route's three modules and proportionally reduces the other six without changing the mosaic's outer rectangle.

The same interaction and rectangular composition must remain available on desktop and mobile.

## Existing Content Contract

The following copy remains unchanged:

- Section kicker, heading, and lead paragraph.
- Route labels: Content and Brand, Platform and Operations, Personal and Projects.
- All nine English labels, Chinese titles, and Chinese descriptions.

The route controls remain interactive and retain their current `data-od-id` registrations. The nine service modules become display-only surfaces and no longer navigate to `/contact`.

## Layout

The section heading, lead copy, and route controls are horizontally centered inside the existing page shell. The lead remains width-constrained for readable line length.

The mosaic is a fixed-size outer rectangle containing three horizontal route groups. Each group contains three rectangular modules with deliberately unequal column ratios. The ratios vary slightly between groups so the nine modules do not read as an ordinary equal card grid.

At any time:

- The selected group receives the largest row share.
- The two unselected groups receive smaller row shares.
- All three modules in the selected group therefore grow together.
- All six modules in the other groups shrink together.
- The outer mosaic width and height remain unchanged throughout the transition.
- Tiles remain edge-to-edge inside the mosaic, separated only by stable hairline gaps.

CSS Grid owns the geometry. Visual `transform: scale()` is not used for tile sizing because it would create gaps, overlaps, or blurred text.

## Interaction

The existing route buttons remain the only controls. Clicking a button updates `aria-selected` and the mosaic's active route state. The active route state changes the three outer row proportions while retaining all nine modules in the DOM and on screen.

Pointer hover and keyboard focus retain the existing route indicator behavior. Keyboard users can reach every route button. The display-only service modules do not receive redundant tab stops or pointer affordances.

For `prefers-reduced-motion: reduce`, row and tile transitions are disabled while the selected layout updates immediately.

## Responsive Behavior

Desktop and mobile share the same three-group, nine-module structure.

Desktop uses a wide fixed-ratio board with enough height for all descriptions. Mobile uses a taller board and narrower differences between each group's internal column ratios so the smallest tiles remain readable. Typography and spacing tighten on mobile, but the nine titles and descriptions remain present. The page itself must not gain horizontal overflow.

Text must stay inside its module. The implementation may use responsive font sizes, line height, padding, and bounded wrapping, but it must not hide an entire module or replace its copy with an icon.

## Markup And Runtime

The three separate route panels are consolidated into one mosaic container. Each route group remains identifiable by its current route id: `b2b`, `culture`, and `creator`. Existing service `data-od-id` values remain attached to their corresponding display modules so compiled Open Design content contracts are preserved.

The shared route-tabs runtime will continue to support other pages and route groups. Service Scope receives a scoped enhancement: when its selected route changes, the section updates a service-mosaic active state in addition to the generic panel behavior. No global route-tabs behavior is removed.

## Horizontal Gallery Regression

The same implementation cycle must re-check the homepage WhoWeAre horizontal gallery because the user still sees a white leak at the left/right boundary and no visible increase in terminal background distance.

Acceptance is visual, not limited to source values:

- Inspect the exact user-facing local preview after rebuilding and restarting it.
- Verify the left panel boundary at desktop and mobile widths, including intermediate narrow widths.
- Remove the actual visible white seam without weakening the horizontal travel or clipping approved copy.
- Adjust the FaultyTerminal composition until the increased viewing distance is visually obvious in before/after screenshots.
- Preserve the five foreground images, GSAP pinning, horizontal speed, and reduced-motion behavior.

## Verification

Automated checks:

- Source contract for nine simultaneously rendered service modules.
- Source contract that service modules are display-only and retain all service `data-od-id` values.
- Route-button state changes update the mosaic active route.
- CSS contract for fixed outer dimensions and active/inactive row proportions.
- Reduced-motion coverage.
- Existing compiled Open Design hashes updated only as required by the homepage source change.
- Full website tests, color-system verification, TypeScript, production build, JavaScript syntax check, and `git diff --check`.

Browser checks:

- Desktop, mobile, and at least one intermediate narrow viewport.
- All nine service modules visible before and after each route selection.
- Selected three modules enlarge and the other six shrink.
- Mosaic outer width and height remain stable across all three states.
- No text escapes its module and no page-level horizontal overflow appears.
- Route buttons remain centered and keyboard-operable.
- WhoWeAre white seam is absent and terminal background distance is visibly increased.
- Existing anonymous `/api/auth/me` 401 may remain as the known expected console error.

## Out Of Scope

- Changing service copy, route labels, or content-management registrations.
- Adding service detail navigation or making the nine modules clickable.
- Replacing the site color system or adding new imagery.
- Changing the WhoWeAre foreground images, horizontal speed, or scroll duration.
- Deploying Cloudflare production unless separately authorized.
