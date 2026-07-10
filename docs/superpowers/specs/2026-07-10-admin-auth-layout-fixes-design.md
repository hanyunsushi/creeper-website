# Admin And Auth Layout Fixes Design

## Goal

Use the deployed `3000` release as the only product baseline, then correct the admin workbench and registration layout without changing Sub2 or the public homepage composition.

## Scope

- Make the desktop admin rail start at the left viewport edge and use the canonical Ivory paper surface.
- Use Slate-on-paper sidebar states with no colored pill, dot, or accent bar.
- Match canonical button tiers: primary darkens, secondary reverses fill, tiny controls use a restrained double ring, and no admin control translates on hover.
- Give `/admin` an explicit document scroll route so long content scrolls at the page root.
- Move the registration form toward the top of short viewports and keep its full content reachable by document scrolling.
- Render the authenticated username as `/admin` only for a live Sub2 `admin` role. Render ordinary usernames as non-interactive text.
- Remove only the already identified files and generated artifacts that are absent from the deployed `b76c359` baseline.

## Architecture

The existing components and BFF contracts remain intact. `RouteClassManager` owns the new `admin-route` document class, `admin.css` owns the workbench surface and interaction rules, and the Open Design registration export owns its route-specific vertical layout. `OpenDesignAuthRuntime` continues to use `/api/auth/me`; only the rendered element for the session name changes according to the returned role.

## Design Rules

- Admin rail background: `#faf9f5`.
- Sidebar hover and selected background: `#f0eee6` with Slate text.
- Focus blue `#2c84db` is keyboard focus only.
- Primary and secondary controls follow the shared Claude / Anthropic button taxonomy.
- Tiny restore controls use a paper double ring instead of underline or movement.
- No new card, navigation item, account field, API, or persistence layer is introduced.

## Verification

- Source regression tests cover role-aware username semantics, the admin route class, scroll-root CSS, rail placement/colors, button hover taxonomy, and short-viewport registration alignment.
- Existing auth/admin tests, TypeScript, color-system guard, and production build must pass.
- Browser validation covers desktop and mobile registration, anonymous `/admin` redirect, page scroll metrics, and console health.
- The Dockerized `website` service is rebuilt and verified on port `3000`, then the canonical project state is updated and all task commits are pushed to GitHub.
