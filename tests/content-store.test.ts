import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { ContentStoreCorruptError } from "../app/lib/content/store";
import { WebsiteContentStore } from "../app/lib/content/file-store";

const admin = { id: 1, username: "root" };

const makeStore = async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "website-content-"));
  const contentPath = path.join(directory, "content-overrides.json");
  return { contentPath, store: new WebsiteContentStore(contentPath) };
};

test("WebsiteContentStore returns empty overrides when no runtime file exists", async () => {
  const { store } = await makeStore();
  const document = await store.read();

  assert.equal(document.version, 1);
  assert.deepEqual(document.pages, {});
});

test("WebsiteContentStore writes atomically and retains one previous version", async () => {
  const { contentPath, store } = await makeStore();

  await store.writeScope("home", { "hero-primary": "one" }, admin);
  await store.writeScope("home", { "hero-primary": "two" }, admin);

  const current = JSON.parse(await readFile(contentPath, "utf8"));
  const previous = JSON.parse(
    await readFile(path.join(path.dirname(contentPath), "content-overrides.previous.json"), "utf8"),
  );
  assert.equal(current.pages.home["hero-primary"], "two");
  assert.equal(previous.pages.home["hero-primary"], "one");
  assert.equal(current.updatedBy.username, "root");
});

test("WebsiteContentStore removes explicit null resets", async () => {
  const { store } = await makeStore();
  await store.writeScope("home", { "hero-primary": "one", "hero-lead": "lead" }, admin);

  const document = await store.writeScope("home", { "hero-primary": null }, admin);

  assert.deepEqual(document.pages.home, { "hero-lead": "lead" });
});

test("WebsiteContentStore refuses to overwrite corrupt runtime content", async () => {
  const { contentPath, store } = await makeStore();
  await writeFile(contentPath, "{broken", "utf8");

  await assert.rejects(() => store.read(), ContentStoreCorruptError);
  await assert.rejects(
    () => store.writeScope("home", { "hero-primary": "replacement" }, admin),
    ContentStoreCorruptError,
  );
  assert.equal(await readFile(contentPath, "utf8"), "{broken");
});
