import assert from "node:assert/strict";
import test from "node:test";

import { POST as loginRoute } from "../app/api/auth/login/route";
import { POST as registerRoute } from "../app/api/auth/register/route";
import { sub2Success } from "./test-helpers";

const sub2User = {
  id: 7,
  username: "root",
  email: "root@example.com",
  role: "admin" as const,
  status: "active" as const,
};

const authData = {
  access_token: "route-access-secret",
  refresh_token: "route-refresh-secret",
  expires_in: 900,
  token_type: "Bearer",
  user: sub2User,
};

const jsonRequest = (path: string, body: unknown, origin = "http://website.test") =>
  new Request(`http://website.test${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin,
    },
    body: JSON.stringify(body),
  });

test("login route returns a token-free user and HttpOnly cookies", async (context) => {
  context.mock.method(globalThis, "fetch", async () => sub2Success(authData));

  const response = await loginRoute(
    jsonRequest("/api/auth/login", {
      email: "root@example.com",
      password: "password",
      remember: true,
      agreement_accepted: true,
    }),
  );
  const body = await response.json();
  const cookies = response.headers.get("set-cookie") ?? "";

  assert.equal(response.status, 200);
  assert.deepEqual(body, { authenticated: true, user: sub2User });
  assert.equal(JSON.stringify(body).includes("route-access-secret"), false);
  assert.match(cookies, /cc_access_token=route-access-secret/);
  assert.match(cookies, /HttpOnly/);
  assert.match(cookies, /SameSite=lax/i);
});

test("auth mutation routes reject cross-origin JSON requests", async () => {
  const response = await loginRoute(
    jsonRequest(
      "/api/auth/login",
      { email: "root@example.com", password: "password", remember: true },
      "http://attacker.test",
    ),
  );

  assert.equal(response.status, 403);
});

test("auth mutation routes accept the browser origin when Next normalizes its internal URL host", async (context) => {
  context.mock.method(globalThis, "fetch", async () => sub2Success(authData));

  const request = new Request("http://localhost:3201/api/auth/login", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      host: "127.0.0.1:3201",
      origin: "http://127.0.0.1:3201",
    },
    body: JSON.stringify({
      email: "root@example.com",
      password: "password",
      remember: true,
      agreement_accepted: true,
    }),
  });

  const response = await loginRoute(request);
  assert.equal(response.status, 200);
});

test("login route rejects a missing or unchecked agreement before calling Sub2", async (context) => {
  let upstreamCalls = 0;
  context.mock.method(globalThis, "fetch", async () => {
    upstreamCalls += 1;
    return sub2Success(authData);
  });

  for (const body of [
    { email: "root@example.com", password: "password", remember: true },
    { email: "root@example.com", password: "password", remember: true, agreement_accepted: false },
  ]) {
    const response = await loginRoute(jsonRequest("/api/auth/login", body));
    assert.equal(response.status, 400);
  }

  assert.equal(upstreamCalls, 0);
});

test("register route creates the Sub2 account and writes only username to the profile", async (context) => {
  const upstreamBodies: unknown[] = [];
  context.mock.method(globalThis, "fetch", async (_input: string | URL | Request, init?: RequestInit) => {
    upstreamBodies.push(JSON.parse(String(init?.body)));
    if (upstreamBodies.length === 1) return sub2Success(authData);
    return sub2Success({ ...sub2User, username: "alice" });
  });

  const response = await registerRoute(
    jsonRequest("/api/auth/register", {
      username: "alice",
      email: "alice@example.com",
      password: "password",
      confirm: "password",
      verify_code: "123456",
      invitation_code: "invite",
      promo_code: "website-must-ignore-this",
    }),
  );
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(upstreamBodies[1], { username: "alice" });
  assert.equal(body.user.username, "alice");
  assert.equal("access_token" in body, false);
  assert.equal(JSON.stringify(upstreamBodies).includes("website-must-ignore-this"), false);
});
