import assert from "node:assert/strict";
import test from "node:test";

import { requestSub2, Sub2RequestError } from "../app/lib/sub2/client";
import { sub2Error, sub2Success } from "./test-helpers";

test("requestSub2 unwraps successful Sub2 envelopes", async () => {
  const result = await requestSub2<{ role: string; username: string }>("/auth/me", {
    baseUrl: "http://sub2.test/api/v1",
    fetchImpl: async () => sub2Success({ role: "admin", username: "root" }),
  });

  assert.deepEqual(result, { role: "admin", username: "root" });
});

test("requestSub2 converts upstream failures to a bounded typed error", async () => {
  await assert.rejects(
    () =>
      requestSub2("/auth/login", {
        baseUrl: "http://sub2.test/api/v1",
        fetchImpl: async () => sub2Error(401, "Invalid credentials", "INVALID_LOGIN"),
      }),
    (error: unknown) => {
      assert.ok(error instanceof Sub2RequestError);
      assert.equal(error.status, 401);
      assert.equal(error.message, "Invalid credentials");
      assert.equal(error.reason, "INVALID_LOGIN");
      return true;
    },
  );
});

test("requestSub2 sends JSON and bearer auth without exposing tokens in errors", async () => {
  let request: Request | undefined;
  const secret = "secret-access-token";

  await assert.rejects(
    () =>
      requestSub2("/user", {
        baseUrl: "http://sub2.test/api/v1",
        method: "PUT",
        token: secret,
        body: { username: "alice" },
        fetchImpl: async (input, init) => {
          request = new Request(input, init);
          return new Response("upstream unavailable", { status: 502 });
        },
      }),
    (error: unknown) => {
      assert.ok(error instanceof Sub2RequestError);
      assert.equal(error.message.includes(secret), false);
      return true;
    },
  );

  assert.equal(request?.headers.get("authorization"), `Bearer ${secret}`);
  assert.equal(request?.headers.get("content-type"), "application/json");
  assert.equal(await request?.text(), JSON.stringify({ username: "alice" }));
});
