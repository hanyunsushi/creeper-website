import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { parseOpenDesignPage, type OpenDesignPageName } from "../app/lib/openDesignPage";

const expectedAnonymousPageHashes: Record<OpenDesignPageName, string> = {
  index: "c76ac3a604e190436d47e4e4ba48433b2fc324e97db341a2cfc84ea1cb93a95e",
  team: "b3ea50cbd0e1a5c1e6013bd286d204575b5adc553afc8363828fb030853bb5b4",
  contact: "3d069a6cd8f7257aa9fbff09a9e520ad8002bdb62b6457d2d5ce3a33b571c765",
  pricing: "86a2246776bf5e1019de61fbc0e866a7a89e3d96d9d8a1713f46170c22ee79d9",
  "pricing-v1": "6484c0aa0df8a2f3b664933abf192ffd037b41339a1bdeea4f2031193c34a63a",
  register: "53bdd730b9dbac473a1ae20f07ca89b25cd1d3439d63493d6e114e91f8b4a914",
  login: "6dc3b3c96f1470ac52cc78235b7ee443cd49d4338a57d42ae77994d1d9f6576a",
  example: "ded84ad2399b3cf50c1a0d395352501c3b1c0a0fcb933002ba58f1e66a78cd4e",
  globe: "615f4607c221762909e595e6ad498867cfcbc22345dc007d9f63985944e97b5e",
  docs: "8a1e90da10d0e52de5d0d26a7bb18dc8afd8c146e1a02a9959cb31dd74d48d0d",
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
