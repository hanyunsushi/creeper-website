---
title: Authentication and Email
updated: 2026-08-07
sources:
  - app/lib/auth/session.ts
  - app/lib/auth/admin.ts
  - app/lib/auth/topbar-session.ts
  - app/components/OpenDesignAuthRuntime.tsx
  - app/api/auth/
  - app/api/send-email/route.ts
---

# Authentication and Email

## Authentication Boundary

The website delegates account operations to the configured Sub2API base URL and keeps access/refresh credentials in server-managed cookies. Route helpers normalize responses, copy cookie changes and expose only the public user shape to the React runtime.

`getInitialTopbarUser` resolves the server-side session for initial navigation. `OpenDesignAuthRuntime` refreshes session state, renders login/account controls and exposes admin-only links when the authenticated role permits them.

Admin content routes call `requireAdminSession`; UI visibility is not the authorization boundary.

## Supported Flows

- Login and optional two-factor continuation.
- Registration and verification-code delivery.
- Session lookup, refresh propagation and logout.
- Username update and public runtime settings.
- Legacy `/admin` redirect based on the authenticated role.

## Email

`POST /api/send-email` validates contact input and sends through Resend using runtime configuration. The production recipient is `bonjour@mail.kreeper.cc`; the sender remains `bonjour@kreeper.cc`. Secret resolution supports an environment value or secret file in local/server contexts; production Worker bindings provide the runtime value.

The Website does not call the mail Worker directly. Resend delivers the message to the `mail.kreeper.cc` domain, Cloudflare Email Routing handles inbound mail, and the separate `creeperxmail` API plus `creeperxmailfrontend` Worker provide the mailbox UI/API at `api.kreeper.cc` and `mail.kreeper.cc`.

Website account and admin flows are a separate integration: the server-side BFF calls OCI Sub2API at `https://ai.kreeper.cc/api/v1`, and authenticated admin users receive a link to `https://ai.kreeper.cc/admin/dashboard`. The subscription Pages project at `https://proxy.kreeper.cc` and the OCI AnyTLS record are independent of both the Website mail route and Sub2API.

The endpoint, Turnstile checks and Resend credentials are separate controls. A successful page render does not prove email delivery.

## See Also

- [HTTP Routes](../apis/routes.md)
- [Content System](content-system.md)
- [Deployment](../guides/deployment.md)
