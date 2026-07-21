import assert from "node:assert/strict";
import test from "node:test";

import {
  D1WebsiteContentStore,
  type D1DatabaseLike,
  type D1ResultLike,
} from "../app/lib/content/d1-store";
import { ContentStoreCorruptError } from "../app/lib/content/store";

type StoredRow = {
  slot: "current" | "previous";
  revision: number;
  version: number;
  updated_at: string;
  updated_by_id: number | null;
  updated_by_username: string | null;
  pages_json: string;
};

class FakeStatement {
  private values: unknown[] = [];

  constructor(private readonly database: FakeD1Database, private readonly sql: string) {}

  bind(...values: unknown[]) {
    this.values = values;
    return this;
  }

  async first<T>() {
    if (!/SELECT[\s\S]+FROM website_content_documents/i.test(this.sql)) {
      throw new Error(`Unexpected first SQL: ${this.sql}`);
    }
    return (this.database.rows.get(String(this.values[0])) ?? null) as T | null;
  }

  async run(): Promise<D1ResultLike> {
    if (/^\s*INSERT(?: OR IGNORE)? INTO website_content_documents/i.test(this.sql)) {
      const [slot, revision, version, updatedAt, editorId, editorUsername, pagesJson] = this.values;
      if (this.database.rows.has(String(slot))) return { success: false, meta: { changes: 0 } };
      this.database.rows.set(String(slot), {
        slot,
        revision,
        version,
        updated_at: updatedAt,
        updated_by_id: editorId,
        updated_by_username: editorUsername,
        pages_json: pagesJson,
      } as StoredRow);
      return { success: true, meta: { changes: 1 } };
    }

    if (/^\s*UPDATE website_content_documents/i.test(this.sql)) {
      const [revision, version, updatedAt, editorId, editorUsername, pagesJson, slot, expectedRevision] = this.values;
      const current = this.database.rows.get(String(slot));
      if (!current || current.revision !== expectedRevision) return { success: true, meta: { changes: 0 } };
      this.database.rows.set("previous", { ...current, slot: "previous" });
      this.database.rows.set(String(slot), {
        slot,
        revision,
        version,
        updated_at: updatedAt,
        updated_by_id: editorId,
        updated_by_username: editorUsername,
        pages_json: pagesJson,
      } as StoredRow);
      return { success: true, meta: { changes: 1 } };
    }

    throw new Error(`Unexpected run SQL: ${this.sql}`);
  }
}

class FakeD1Database implements D1DatabaseLike {
  readonly rows = new Map<string, StoredRow>();

  prepare(sql: string) {
    return new FakeStatement(this, sql);
  }
}

const admin = { id: 1, username: "root" };

test("D1WebsiteContentStore returns an empty document when D1 has no current row", async () => {
  const store = new D1WebsiteContentStore(new FakeD1Database());
  assert.deepEqual((await store.read()).pages, {});
});

test("D1WebsiteContentStore updates current and retains exactly one previous document", async () => {
  const database = new FakeD1Database();
  const store = new D1WebsiteContentStore(database);

  await store.writeScope("home", { "hero-primary": "one" }, admin);
  await store.writeScope("home", { "hero-primary": "two" }, admin);

  assert.equal((await store.read()).pages.home["hero-primary"], "two");
  assert.equal(JSON.parse(database.rows.get("previous")!.pages_json).home["hero-primary"], "one");
});

test("D1WebsiteContentStore removes explicit null resets", async () => {
  const store = new D1WebsiteContentStore(new FakeD1Database());
  await store.writeScope("home", { "hero-primary": "one", "hero-lead": "lead" }, admin);
  const document = await store.writeScope("home", { "hero-primary": null }, admin);
  assert.deepEqual(document.pages.home, { "hero-lead": "lead" });
});

test("D1WebsiteContentStore refuses to overwrite corrupt pages JSON", async () => {
  const database = new FakeD1Database();
  database.rows.set("current", {
    slot: "current",
    revision: 1,
    version: 1,
    updated_at: new Date(0).toISOString(),
    updated_by_id: null,
    updated_by_username: null,
    pages_json: "{broken",
  });
  const store = new D1WebsiteContentStore(database);

  await assert.rejects(() => store.read(), ContentStoreCorruptError);
  await assert.rejects(
    () => store.writeScope("home", { "hero-primary": "replacement" }, admin),
    ContentStoreCorruptError,
  );
  assert.equal(database.rows.get("current")!.pages_json, "{broken");
});
