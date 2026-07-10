import assert from "node:assert/strict";
import test from "node:test";

import {
  loginWithSub2,
  registerWithSub2,
  toPublicAuthPayload,
} from "../app/lib/auth/flows";
import type { Sub2Transport } from "../app/lib/auth/session";
import { Sub2RequestError, type Sub2RequestOptions } from "../app/lib/sub2/client";
import type { Sub2AuthResponse, Sub2User } from "../app/lib/sub2/types";

const user: Sub2User = {
  id: 7,
  username: "root",
  email: "root@example.com",
  role: "admin",
  status: "active",
};

const authResponse: Sub2AuthResponse = {
  access_token: "access-secret",
  refresh_token: "refresh-secret",
  expires_in: 900,
  token_type: "Bearer",
  user,
};

test("loginWithSub2 keeps access and refresh tokens out of the public payload", async () => {
  const transport: Sub2Transport = async <T>() => authResponse as T;
  const result = await loginWithSub2(
    { email: user.email, password: "password", remember: true },
    { transport },
  );
  const publicPayload = toPublicAuthPayload(result);

  assert.deepEqual(publicPayload, { authenticated: true, user });
  assert.equal(JSON.stringify(publicPayload).includes("access-secret"), false);
  assert.equal(JSON.stringify(publicPayload).includes("refresh-secret"), false);
});

test("loginWithSub2 does not expose the temporary 2FA token", async () => {
  const transport: Sub2Transport = async <T>() =>
    ({ requires_2fa: true, temp_token: "two-factor-secret", user_email_masked: "r***@example.com" }) as T;
  const result = await loginWithSub2(
    { email: user.email, password: "password", remember: false },
    { transport },
  );

  assert.deepEqual(toPublicAuthPayload(result), {
    authenticated: false,
    requires_2fa: true,
    user_email_masked: "r***@example.com",
  });
});

test("registerWithSub2 updates only the new Sub2 username", async () => {
  const calls: Array<{ path: string; body: unknown; token?: string }> = [];
  const updatedUser = { ...user, username: "alice" };
  const transport: Sub2Transport = async <T>(path: string, options?: Sub2RequestOptions) => {
    calls.push({ path, body: options?.body, token: options?.token });
    if (path === "/auth/register") return authResponse as T;
    return updatedUser as T;
  };

  const result = await registerWithSub2(
    {
      username: "alice",
      email: "alice@example.com",
      password: "password",
      verify_code: "123456",
      invitation_code: "invite",
    },
    { transport },
  );

  assert.deepEqual(calls[1], {
    path: "/user",
    body: { username: "alice" },
    token: "access-secret",
  });
  assert.equal(result.user.username, "alice");
  assert.equal(result.usernameSyncPending, false);
});

test("registerWithSub2 preserves the created session when username sync is temporarily unavailable", async () => {
  const transport: Sub2Transport = async <T>(path: string) => {
    if (path === "/auth/register") return authResponse as T;
    throw new Sub2RequestError(503, "Sub2API is unavailable");
  };

  const result = await registerWithSub2(
    { username: "alice", email: "alice@example.com", password: "password" },
    { transport },
  );

  assert.equal(result.usernameSyncPending, true);
  assert.equal(result.tokens.access_token, "access-secret");
  assert.equal(result.requestedUsername, "alice");
});
