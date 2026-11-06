import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { parseOpenDesignPage, type OpenDesignPageName } from "../app/lib/openDesignPage";

const expectedAnonymousPageHashes: Record<OpenDesignPageName, string> = {
  index: "b153da21746bc13deb83aa817e6ea06f7f91cebc240af60bb98b134bbf8d841e",
  team: "d452a1ed56bcd034740088ab9992a57b58d9a56413e1eb41d20dae62c348cb16",
  contact: "ea5344a335ae6fe17143c0e3ab57a73f31b513c5f0f1d1bfcb9b49c0684b9d55",
  pricing: "1494fcb431228325d433ceb38c3ad8f2ee23c8539d9ec4e319e9334ccca80d02",
  "pricing-v1": "3b32effd9687ee13daa59937f1581b45d323351962c3c72bd6fa63eef704b891",
  register: "f8b881bdf05b6b13fd6cd432519f3186eb132dd4fa8c63993b5c040066107258",
  login: "e71557c600ad3712ded1e0e8bfbc37dad25f56ab9fc5bd438ecef5a38dcfa913",
  example: "ce149fa2efd9ac1ba4ce791092ce8de7b6e7c6fcbd6723c2073629f862fb611d",
  globe: "615f4607c221762909e595e6ad498867cfcbc22345dc007d9f63985944e97b5e",
  docs: "bcefa85fa65c72db96e593aa0490c9a0bb424ec5ece606c2e54d9157d8ff3cb9",
};

test("compiled Open Design pages preserve the exact anonymous parser output", async () => {
  for (const [page, expectedHash] of Object.entries(expectedAnonymousPageHashes)) {
    const parsed = await parseOpenDesignPage(page as OpenDesignPageName);
    const hash = createHash("sha256").update(JSON.stringify(parsed)).digest("hex");
    assert.equal(hash, expectedHash, `${page} parser output changed`);
  }
});

test("the Worker Open Design runtime has no filesystem or Cheerio dependency", async () => {
  const source = await readFile("app/lib/openDesignPage.ts", "utf8");
  assert.doesNotMatch(source, /node:fs|cheerio/);
  assert.match(source, /compiled-open-design/);
});
