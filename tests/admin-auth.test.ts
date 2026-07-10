import assert from "node:assert/strict";
import test from "node:test";

import { requireAdminUser } from "../app/lib/auth/admin";
import { WebsiteRequestError } from "../app/lib/auth/route-utils";
import type { Sub2User } from "../app/lib/sub2/types";

const baseUser: Sub2User = {
  id: 1,
  username: "member",
  email: "member@example.com",
  role: "user",
  status: "active",
};

test("requireAdminUser rejects a live Sub2 user role", () => {
  assert.throws(
    () => requireAdminUser(baseUser),
    (error: unknown) => {
      assert.ok(error instanceof WebsiteRequestError);
      assert.equal(error.status, 403);
      return true;
    },
  );
});

test("requireAdminUser accepts a live Sub2 admin role", () => {
  const admin = { ...baseUser, username: "root", role: "admin" as const };
  assert.equal(requireAdminUser(admin), admin);
});
