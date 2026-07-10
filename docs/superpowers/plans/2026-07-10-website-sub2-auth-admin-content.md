# Website / Sub2API Auth And Admin Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Sub2API the website's single identity/role source and add a persistent, role-protected website copy editor at `/admin`.

**Architecture:** Next.js route handlers form a same-origin BFF in front of Sub2API. Tokens stay in HttpOnly cookies; every admin read/write validates the live Sub2 user role. Public copy defaults remain in exported HTML and canonical chrome, while text-only overrides are applied by Cheerio from an atomically written Docker-mounted JSON file.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Node test runner with `tsx`, Cheerio, Sub2API REST API, Docker Compose.

---

## File Map

- `app/lib/sub2/types.ts`: Sub2 envelope, auth, settings and user contracts.
- `app/lib/sub2/client.ts`: timeout, envelope unwrapping and safe upstream errors.
- `app/lib/auth/session.ts`: cookie names/options, token refresh coalescing and live user lookup.
- `app/lib/auth/route-utils.ts`: same-origin JSON checks and token-free response helpers.
- `app/api/auth/**/route.ts`: thin BFF route handlers.
- `app/components/OpenDesignAuthRuntime.tsx`: existing Open Design login/register form and topbar session behavior.
- `app/lib/content/schema.ts`: curated editable scopes and `data-od-id` field registry.
- `app/lib/content/store.ts`: validated JSON read, atomic write and previous-version backup.
- `app/lib/content/render.ts`: Cheerio text-only override application.
- `app/api/admin/content/[scope]/route.ts`: live-admin-protected content read/write.
- `app/admin/page.tsx`, `app/admin/AdminContentEditor.tsx`, `app/admin/admin.css`: admin workbench.
- `tests/*.test.ts`: focused unit/contract tests.
- `docker-compose.yml`, `.env.example`: Sub2 and persistent content runtime settings.

### Task 1: Add The Focused Test Harness

**Files:**
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `tests/test-helpers.ts`
- Create: `tests/harness.test.ts`

- [ ] **Step 1: Add the test command and dependencies**

```json
{
  "scripts": {
    "test:website-auth": "node --import tsx --test tests/*.test.ts"
  },
  "dependencies": {
    "cheerio": "latest"
  },
  "devDependencies": {
    "tsx": "latest"
  }
}
```

- [ ] **Step 2: Install the exact dependency changes**

Run: `pnpm add cheerio && pnpm add -D tsx`

Expected: `package.json` and `pnpm-lock.yaml` contain Cheerio and tsx without modifying unrelated dependency versions.

- [ ] **Step 3: Add reusable response helpers for tests**

```ts
export const sub2Success = <T>(data: T) =>
  new Response(JSON.stringify({ code: 0, message: "success", data }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });

// tests/harness.test.ts
test("website auth test harness runs", () => {
  assert.equal(true, true);
});
```

- [ ] **Step 4: Run the empty harness**

Run: `pnpm test:website-auth`

Expected: the command exits successfully after at least one smoke test is added with `node:test`.

### Task 2: Build And Test The Sub2 Transport

**Files:**
- Create: `app/lib/sub2/types.ts`
- Create: `app/lib/sub2/client.ts`
- Create: `tests/sub2-client.test.ts`

- [ ] **Step 1: Write failing transport tests**

```ts
test("unwraps successful Sub2 envelopes", async () => {
  const fetchImpl = async () => sub2Success({ role: "admin", username: "root" });
  const result = await requestSub2("/auth/me", { fetchImpl });
  assert.equal(result.username, "root");
});

test("throws a token-free upstream error", async () => {
  const fetchImpl = async () => new Response(JSON.stringify({ code: 401, message: "Invalid credentials" }), { status: 401 });
  await assert.rejects(() => requestSub2("/auth/login", { fetchImpl }), Sub2RequestError);
});
```

- [ ] **Step 2: Run tests and confirm the missing-module failure**

Run: `pnpm test:website-auth`

Expected: FAIL because `app/lib/sub2/client.ts` does not exist.

- [ ] **Step 3: Implement typed envelope handling and timeout**

```ts
export async function requestSub2<T>(path: string, options: Sub2RequestOptions = {}): Promise<T> {
  const response = await (options.fetchImpl ?? fetch)(`${getSub2BaseUrl()}${path}`, {
    ...options.init,
    signal: AbortSignal.timeout(options.timeoutMs ?? 10_000),
  });
  const envelope = (await response.json()) as Sub2Envelope<T>;
  if (!response.ok || envelope.code !== 0) {
    throw new Sub2RequestError(response.status, envelope.message, envelope.reason, envelope.metadata);
  }
  return envelope.data as T;
}
```

- [ ] **Step 4: Run transport tests**

Run: `pnpm test:website-auth`

Expected: transport tests PASS.

### Task 3: Build And Test HttpOnly Session Rotation

**Files:**
- Create: `app/lib/auth/session.ts`
- Create: `app/lib/auth/route-utils.ts`
- Create: `tests/session.test.ts`

- [ ] **Step 1: Write failing cookie and refresh tests**

```ts
test("stores token cookies as HttpOnly and Lax", () => {
  const writes = createCookieRecorder();
  writeSessionCookies(writes, tokenPair, true);
  assert.equal(writes.values[0].options.httpOnly, true);
  assert.equal(writes.values[0].options.sameSite, "lax");
});

test("coalesces concurrent refresh for the same rotating token", async () => {
  const [a, b] = await Promise.all([refreshTokens("old", transport), refreshTokens("old", transport)]);
  assert.equal(refreshCalls, 1);
  assert.deepEqual(a, b);
});
```

- [ ] **Step 2: Run tests and confirm failure**

Run: `pnpm test:website-auth`

Expected: FAIL because session functions are missing.

- [ ] **Step 3: Implement cookie policy, refresh coalescing and live role lookup**

```ts
const refreshes = new Map<string, Promise<Sub2TokenPair>>();

export function refreshTokens(refreshToken: string, transport = requestSub2) {
  const existing = refreshes.get(refreshToken);
  if (existing) return existing;
  const pending = transport<Sub2TokenPair>("/auth/refresh", {
    init: { method: "POST", body: JSON.stringify({ refresh_token: refreshToken }) },
  }).finally(() => refreshes.delete(refreshToken));
  refreshes.set(refreshToken, pending);
  return pending;
}
```

- [ ] **Step 4: Run session tests**

Run: `pnpm test:website-auth`

Expected: cookie and refresh tests PASS.

### Task 4: Add Auth BFF Routes And Existing-Style Forms

**Files:**
- Create: `app/api/auth/settings/route.ts`
- Create: `app/api/auth/send-code/route.ts`
- Create: `app/api/auth/login/route.ts`
- Create: `app/api/auth/login/2fa/route.ts`
- Create: `app/api/auth/register/route.ts`
- Create: `app/api/auth/username/route.ts`
- Create: `app/api/auth/me/route.ts`
- Create: `app/api/auth/logout/route.ts`
- Create: `app/components/OpenDesignAuthRuntime.tsx`
- Modify: `app/components/OpenDesignBaseLanding.tsx`
- Modify: `app/components/OpenDesignStaticPage.tsx`
- Modify: `app/lib/openDesignPage.ts`
- Modify: `public/opendesign-landing/login.html`
- Modify: `public/opendesign-landing/register.html`
- Modify: `public/opendesign-landing/js/site.js`
- Create: `tests/auth-routes.test.ts`

- [ ] **Step 1: Write failing auth-flow tests**

```ts
test("login responses never expose tokens", async () => {
  const response = await loginWithSub2({ email: "a@example.com", password: "secret" }, deps);
  assert.equal("access_token" in response.body, false);
  assert.equal(response.body.user.role, "admin");
});

test("registration updates only the Sub2 username", async () => {
  await registerWithSub2({ username: "alice", email: "a@example.com", password: "secret", verify_code: "123456" }, deps);
  assert.deepEqual(updateProfileBody, { username: "alice" });
});
```

- [ ] **Step 2: Run tests and confirm failure**

Run: `pnpm test:website-auth`

Expected: FAIL because auth flow handlers are missing.

- [ ] **Step 3: Implement thin route handlers**

```ts
export async function POST(request: NextRequest) {
  const input = LoginInput.parse(await request.json());
  const result = await loginWithSub2(input, defaultAuthDependencies);
  return sessionJson(result.user, result.tokens, input.remember === true);
}
```

Every mutation calls `assertSameOriginJson(request)`. Registration sends Sub2's exact fields, then `PUT /user` with `{username}`. `GET /api/auth/me` retries once after rotation; logout revokes the refresh token then clears both cookies.

- [ ] **Step 4: Replace fake auth submission without redesigning the pages**

```html
<form data-auth-form="login" data-od-id="login-form">
```

```html
<label for="username">用户名 *</label>
<input id="username" name="username" autocomplete="username" data-od-id="register-username">
```

Delete the `品牌 / 公司` field. Add settings-driven verification code, invitation code, login-agreement and 2FA controls inside the existing warm-paper form structure. `OpenDesignAuthRuntime` owns only forms and the topbar account slot.

- [ ] **Step 5: Run tests, typecheck and the color-system guard**

Run: `pnpm test:website-auth && pnpm exec tsc --noEmit && pnpm verify:color-system`

Expected: all commands PASS; the verifier asserts no `register-company` or `品牌 / 公司` remains.

### Task 5: Build And Test The Text-Only Content Layer

**Files:**
- Create: `app/lib/content/types.ts`
- Create: `app/lib/content/schema.ts`
- Create: `app/lib/content/render.ts`
- Modify: `app/lib/openDesignPage.ts`
- Modify: canonical topbar/footer markers in `app/lib/openDesignPage.ts`
- Create: `tests/content-render.test.ts`

- [ ] **Step 1: Write failing schema and escaping tests**

```ts
test("applies only registered text overrides and escapes markup", () => {
  const html = '<h1 data-od-id="hero-title">Default</h1>';
  const result = applyContentOverrides(html, "home", { "hero-title": "<img src=x onerror=alert(1)>" });
  assert.match(result, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(result, /<img/);
});

test("rejects unknown field keys", () => {
  assert.throws(() => validateScopeOverrides("home", { "script-injection": "x" }));
});
```

- [ ] **Step 2: Run tests and confirm failure**

Run: `pnpm test:website-auth`

Expected: FAIL because content modules do not exist.

- [ ] **Step 3: Implement curated registry and Cheerio replacement**

```ts
export const contentFields = [
  { scope: "global", id: "nav-services-label", label: "导航：服务", type: "single", maxLength: 80 },
  { scope: "home", id: "hero-title", label: "首页主标题", type: "multi", maxLength: 240 },
] as const;

export function applyContentOverrides(html: string, scope: ContentScope, overrides: Record<string, string>) {
  const $ = load(html, {}, false);
  for (const field of fieldsForScope(scope)) {
    if (Object.hasOwn(overrides, field.id)) $(`[data-od-id="${field.id}"]`).text(overrides[field.id]);
  }
  return $.html();
}
```

Populate the registry with all major marked copy for global, home, login, register, contact, pricing, pricing-v1 and docs. Add leaf markers to canonical nav/footer where needed.

- [ ] **Step 4: Make all public Open Design routes dynamic**

Call `unstable_noStore()` from the page parser before reading defaults and overrides. Apply global and page scope overrides after canonical chrome replacement and before returning the parsed body.

- [ ] **Step 5: Run content tests**

Run: `pnpm test:website-auth`

Expected: schema, escaping and default-fallback tests PASS.

### Task 6: Build And Test Atomic Content Persistence

**Files:**
- Create: `app/lib/content/store.ts`
- Create: `tests/content-store.test.ts`
- Create: `app/api/admin/content/[scope]/route.ts`

- [ ] **Step 1: Write failing persistence and authorization tests**

```ts
test("writes atomically and retains one previous version", async () => {
  await store.write({ home: { "hero-title": "one" } }, admin);
  await store.write({ home: { "hero-title": "two" } }, admin);
  assert.equal(readPrevious().pages.home["hero-title"], "one");
});

test("a live Sub2 user role cannot write admin content", async () => {
  await assert.rejects(() => authorizeAdmin({ role: "user" }), errorWithStatus(403));
});
```

- [ ] **Step 2: Run tests and confirm failure**

Run: `pnpm test:website-auth`

Expected: FAIL because the content store is missing.

- [ ] **Step 3: Implement validated read and atomic write**

```ts
const temporaryPath = `${contentPath}.${process.pid}.${Date.now()}.tmp`;
await writeFile(temporaryPath, `${JSON.stringify(document, null, 2)}\n`, { mode: 0o600 });
if (await fileExists(contentPath)) await copyFile(contentPath, previousPath);
await rename(temporaryPath, contentPath);
```

Corrupt JSON throws `ContentStoreCorruptError`; public rendering catches it and uses source defaults, while admin APIs return a diagnostic `500` and never overwrite the corrupt file.

- [ ] **Step 4: Implement live-admin-protected GET and PUT**

`GET /api/admin/content/:scope` returns field labels, defaults, overrides and effective values. `PUT` accepts `{overrides: Record<string, string | null>}`; null deletes an override. Both call `getLiveSub2User()` and require `role === "admin"`.

- [ ] **Step 5: Run store and role tests**

Run: `pnpm test:website-auth`

Expected: atomic write, backup, corruption and role tests PASS.

### Task 7: Build The Existing-Style Admin Workbench

**Files:**
- Create: `app/admin/page.tsx`
- Create: `app/admin/AdminContentEditor.tsx`
- Create: `app/admin/admin.css`
- Modify: `app/components/HeaderWrapper.tsx`
- Create: `tests/admin-source.test.ts`

- [ ] **Step 1: Write a failing source contract test**

```ts
test("admin UI keeps the Open Design surface and action contract", () => {
  assert.match(css, /--admin-page:\s*#faf9f5/);
  assert.match(css, /--admin-focus:\s*#2c84db/);
  assert.doesNotMatch(css, /border-left:\s*[2-9]px solid.*d97757/);
  assert.match(source, /data-testid="admin-save"/);
});
```

- [ ] **Step 2: Run the source test and confirm failure**

Run: `pnpm test:website-auth`

Expected: FAIL because the admin files do not exist.

- [ ] **Step 3: Implement the admin shell**

The page has one canonical site topbar, a 260px sticky left page rail, an unframed main editor, page-level Preview and Save actions, field rows with default text and Reset, plus username/role/Sub2-admin/logout controls. Add stable `data-testid` attributes to every interactive control.

- [ ] **Step 4: Implement loading, dirty, save, reset, 401 and 403 states**

`AdminContentEditor` first calls `/api/auth/me`, rejects non-admins, then loads the selected scope. Save sends only changed values/null resets. Navigation with unsaved changes uses a native confirm. The mobile breakpoint changes the rail into a labeled page `<select>` and keeps one-column fields.

- [ ] **Step 5: Run focused tests and typecheck**

Run: `pnpm test:website-auth && pnpm exec tsc --noEmit`

Expected: all tests PASS and TypeScript reports no errors.

### Task 8: Add Runtime Configuration And Persistent Docker Storage

**Files:**
- Modify: `.env.example`
- Modify: `docker-compose.yml`
- Create: `tests/runtime-config.test.ts`

- [ ] **Step 1: Write a failing runtime configuration test**

```ts
test("compose mounts persistent content storage and does not expose Sub2 tokens", () => {
  assert.match(compose, /website_content:\/app\/data/);
  assert.match(compose, /SUB2_API_BASE_URL/);
  assert.doesNotMatch(compose, /ACCESS_TOKEN|REFRESH_TOKEN/);
});
```

- [ ] **Step 2: Run the test and confirm failure**

Run: `pnpm test:website-auth`

Expected: FAIL because the volume and env settings are absent.

- [ ] **Step 3: Add runtime settings**

```yaml
environment:
  SUB2_API_BASE_URL: ${SUB2_API_BASE_URL:-http://host.docker.internal:8080/api/v1}
  SUB2_PUBLIC_URL: ${SUB2_PUBLIC_URL:-http://127.0.0.1:8080}
  AUTH_COOKIE_SECURE: ${AUTH_COOKIE_SECURE:-false}
  WEBSITE_CONTENT_PATH: /app/data/content-overrides.json
volumes:
  - website_content:/app/data
```

Declare the top-level named volume `website_content:`. No token or password belongs in Compose.

- [ ] **Step 4: Run focused tests and build**

Run: `pnpm test:website-auth && pnpm exec tsc --noEmit && pnpm verify:color-system && pnpm build`

Expected: all commands PASS.

### Task 9: Verify Real Auth, Admin, Rendering And Production Deployment

**Files:**
- Modify: `scripts/verify-color-system-redesign.mjs`
- Modify: `/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/dev/creeper-website-project-state.md`

- [ ] **Step 1: Add source guards for the delivered contract**

The verifier asserts: no fake auth success handler for auth forms; no `品牌 / 公司`, `register-company` or `register-name`; BFF tokens are HttpOnly; admin save controls have stable test ids; content rendering uses Cheerio text writes.

- [ ] **Step 2: Run the complete pre-deploy verification**

Run: `git diff --check`

Run: `pnpm test:website-auth`

Run: `pnpm exec tsc --noEmit`

Run: `pnpm verify:color-system`

Run: `pnpm build`

Expected: all commands exit 0.

- [ ] **Step 3: Deploy the Docker service on port 3000**

Run: `DOCKER_BUILDKIT=0 docker compose build website`

Run: `docker compose up -d website`

Expected: container `creeper-website` becomes healthy and preserves the `website_content` volume.

- [ ] **Step 4: Run HTTP and browser verification**

Verify `/`, `/login`, `/register`, `/docs`, `/pricing`, `/contact`, `/admin`, `/api/auth/settings` and `/api/auth/me`. Use real browser checks at desktop `1280x720` and mobile `390x844`; confirm no overflow, duplicated topbar or overlapping controls.

With a real Sub2 admin session, save a harmless test override, refresh the public page, reset it, and confirm the source default returns. With a normal Sub2 user, confirm `/admin` is denied. Keep port `3100` closed.

- [ ] **Step 5: Update the canonical state document**

Record the final commit, image ID, volume name, env contract, Sub2 auth boundary, admin role behavior, tests, browser evidence and rollback procedure. Do not record credentials, cookies or tokens.

- [ ] **Step 6: Commit only task-owned files**

Run targeted `git add` paths only, then commit with a message such as `feat: share Sub2 auth and add website content admin`. Do not stage unrelated dirty files.
