import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { parseOpenDesignPage, type OpenDesignPageName } from "../app/lib/openDesignPage";

const expectedAnonymousPageHashes: Record<OpenDesignPageName, string> = {
  index: "537ca9fa40ab405a364a93264ec3c4004f039466c64be3c5f8a7f4450a30cf3c",
  team: "fb8d13232dd56be762c998ce7b01dc5a888d816dedfb7098cf23bc26a05908cb",
  contact: "026a8446ffc540d7292600c5b17cee7fbab4b73fc0e7f7ff7a2249ffbc0e625c",
  pricing: "fba195f0d2fd2a6843fc010a342a4cbe7256dee19cb855d9465895231798d8a7",
  "pricing-v1": "348cbcc8df1476c2aa8b7bb2d0c95758f39b6abc7827fc89f1dc6dfba0ebbf7a",
  register: "2da97cf77c9654429e66b798b007f83f57fca2ab2d32075c96b0377d7b6ca1f7",
  login: "1eb0f3a7ad13548abb2bce8f0996f9e94f063c63e8042171c9b74c8a38615b81",
  example: "4cf16adbeadc01342450b52cbaeabaca8b1db259310697ef70ca45f1426c5790",
  globe: "615f4607c221762909e595e6ad498867cfcbc22345dc007d9f63985944e97b5e",
  docs: "18bf89e17f6d9075a93164fb3f49103dbf16edf52d317b90a7ca6ad33397ca67",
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
