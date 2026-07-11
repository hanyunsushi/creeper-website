# Auth And Admin Visual Contract Design

## Goal

Make registration, login, the authenticated account area, and the website copy admin visibly match the existing Claude / Anthropic Open Design system while enforcing the login agreement at both UI and API boundaries.

## Scope

- Remove the promo-code field and payload from website registration. Sub2 may keep its own promo feature; this website does not expose it.
- Vertically center both registration columns on normal desktop viewports. Short-height and mobile viewports switch to top alignment and document scrolling so every control remains reachable.
- Require the login agreement checkbox before the browser sends credentials and reject unchecked requests in the same-origin login route.
- Render the admin route with the exact canonical topbar used by public Open Design pages.
- Replace the authenticated username text/link with a hover, focus, and click account-menu button. Admin users see `后台` and `退出`; ordinary users see only `退出`.
- Reuse the design-system `.btn.primary`, `.btn.secondary`, and `.btn.tiny` classes instead of admin-specific hover implementations.
- Align the admin rail to `examples/details-sidebar-system.html`: Ivory page surface, warm hairline edge, 32px rows, 8px radius, muted default text, and Slate-on-section hover/active states with no colored marker.

## Architecture

`OpenDesignAuthRuntime` continues to own the live Sub2 session and the portal into canonical `nav-actions`. It gains a bounded account-menu component and sends `agreement_accepted` with login. The website login route validates that boolean before calling Sub2. `AdminPage` renders `CANONICAL_TOPBAR` and mounts the same auth runtime, so public and admin chrome cannot drift. Admin content behavior and persistence remain unchanged.

## Interaction Rules

- Account menu opens on hover and `focus-within`; click supports touch and Escape closes it.
- The trigger uses the shared caret and exposes `aria-haspopup`, `aria-expanded`, and stable test IDs.
- Logout stays a real button; admin navigation stays a real link.
- The login agreement is always required on the website login form. Its document links still come from Sub2 public settings when available.
- No button or sidebar item translates on hover.

## Verification

- Source and route tests first fail for all new contracts, then pass after implementation.
- Full auth/admin tests, TypeScript, color-system guard, diff check, and production build pass.
- Real browser checks cover registration at desktop and short/mobile viewports, unchecked login blocking, canonical admin topbar, button/sidebar computed styles, and admin/user account-menu contents.
- Dockerized `website` is rebuilt on port `3000` without recreating the content volume, and the canonical project state records the release.
