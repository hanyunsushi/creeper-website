import assert from "node:assert/strict";
import test from "node:test";

import {
  getCurrentSub2User,
  refreshSub2Tokens,
  writeTwoFactorCookie,
  writeSessionCookies,
  type CookieWriter,
  type Sub2Transport,
} from "../app/lib/auth/session";
import { Sub2RequestError } from "../app/lib/sub2/client";
import type { Sub2TokenPair } from "../app/lib/sub2/types";

const tokenPair: Sub2TokenPair = {
  access_token: "access",
  refresh_token: "refresh",
  expires_in: 900,
  token_type: "Bearer",
};

test("writeSessionCookies stores token cookies as HttpOnly and SameSite Lax", () => {
  const writes: Array<{ name: string; value: string; options: Record<string, unknown> }> = [];
  const writer: CookieWriter = {
    set(name, value, options) {
      writes.push({ name, value, options: options as Record<string, unknown> });
    },
  };

  writeSessionCookies(writer, tokenPair, true);

  assert.equal(writes.length, 2);
  assert.equal(writes[0].options.httpOnly, true);
  assert.equal(writes[0].options.sameSite, "lax");
  assert.equal(writes[0].options.path, "/");
  assert.equal(writes[1].options.maxAge, 60 * 60 * 24 * 30);
});

test("writeTwoFactorCookie keeps the temporary token out of browser JavaScript", () => {
  const writes: Array<{ name: string; value: string; options: Record<string, unknown> }> = [];
  const writer: CookieWriter = {
    set(name, value, options) {
      writes.push({ name, value, options: options as Record<string, unknown> });
    },
  };

  writeTwoFactorCookie(writer, "temporary-secret");

  assert.equal(writes[0].value, "temporary-secret");
  assert.equal(writes[0].options.httpOnly, true);
  assert.equal(writes[0].options.maxAge, 300);
});

test("refreshSub2Tokens coalesces concurrent rotation for the same refresh token", async () => {
  let refreshCalls = 0;
  const transport: Sub2Transport = async <T>() => {
    refreshCalls += 1;
    await new Promise((resolve) => setTimeout(resolve, 10));
    return tokenPair as T;
  };

  const [first, second] = await Promise.all([
    refreshSub2Tokens("old-refresh", transport),
    refreshSub2Tokens("old-refresh", transport),
  ]);

  assert.equal(refreshCalls, 1);
  assert.deepEqual(first, tokenPair);
  assert.deepEqual(second, tokenPair);
});

test("getCurrentSub2User refreshes once after a 401 and returns the live role", async () => {
  const paths: string[] = [];
  const transport: Sub2Transport = async <T>(path: string) => {
    paths.push(path);
    if (paths.length === 1) throw new Sub2RequestError(401, "expired");
    if (path === "/auth/refresh") return tokenPair as T;
    return { id: 1, username: "root", email: "root@example.com", role: "admin", status: "active" } as T;
  };

  const result = await getCurrentSub2User({
    accessToken: "expired-access",
    refreshToken: "refresh",
    transport,
  });

  assert.deepEqual(paths, ["/auth/me", "/auth/refresh", "/auth/me"]);
  assert.equal(result.user.role, "admin");
  assert.deepEqual(result.tokens, tokenPair);
});

test("getCurrentSub2User refreshes when the access cookie has expired", async () => {
  const paths: string[] = [];
  const transport: Sub2Transport = async <T>(path: string) => {
    paths.push(path);
    if (path === "/auth/refresh") return tokenPair as T;
    return { id: 1, username: "root", email: "root@example.com", role: "admin", status: "active" } as T;
  };

  const result = await getCurrentSub2User({
    refreshToken: "refresh",
    transport,
  });

  assert.deepEqual(paths, ["/auth/refresh", "/auth/me"]);
  assert.equal(result.user.role, "admin");
  assert.deepEqual(result.tokens, tokenPair);
});

test("getCurrentSub2User does not refresh non-authentication failures", async () => {
  let calls = 0;
  const transport: Sub2Transport = async () => {
    calls += 1;
    throw new Sub2RequestError(503, "unavailable");
  };

  await assert.rejects(
    () =>
      getCurrentSub2User({
        accessToken: "access",
        refreshToken: "refresh",
        transport,
      }),
    Sub2RequestError,
  );
  assert.equal(calls, 1);
});
