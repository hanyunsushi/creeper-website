---
title: Website HTTP Routes
updated: 2026-08-07
sources:
  - cloudflare/worker.ts
  - app/api/auth/
  - app/api/admin/content/[scope]/route.ts
  - app/api/send-email/route.ts
---

# Website HTTP Routes

## Worker API Routes

| Method and path | Purpose | Auth |
| --- | --- | --- |
| `POST /api/auth/login` | Start account login | public |
| `POST /api/auth/login/2fa` | Complete two-factor login | flow-bound |
| `POST /api/auth/logout` | Clear the current session | session |
| `GET /api/auth/me` | Return current public user/session state | optional; anonymous is unauthorized |
| `POST /api/auth/register` | Create an account through Sub2API | public with validation |
| `POST /api/auth/send-code` | Send a registration verification code | public with validation |
| `GET /api/auth/settings` | Return public auth/runtime settings | public |
| `POST /api/auth/username` | Update account display name | session |
| `POST /api/send-email` | Submit contact mail through Resend | public with validation/anti-abuse |
| `GET /api/admin/content/:scope` | Read an editable content scope | admin |
| `PUT /api/admin/content/:scope` | Validate and write a content scope | admin |

Unknown `/api/*` paths return 404 and unsupported content-route methods return 405.

## Special Worker Routes

- `/admin` returns a role-aware 307 redirect to the inline content editor, login or homepage.
- `/opendesign-landing/assets/kimi-k3-intelligent-frontier-1080p-silent.mp4` is served from R2 with byte-range support.
- Other `GET`/`HEAD` requests go to the Static Assets binding; successful HTML receives D1 content injection.
- RSC requests map to `.rsc` static assets.

## See Also

- [Authentication and Email](../modules/auth-email.md)
- [Content System](../modules/content-system.md)
- [Data Flow](../architecture/data-flow.md)
