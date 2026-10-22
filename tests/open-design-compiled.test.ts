import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { parseOpenDesignPage, type OpenDesignPageName } from "../app/lib/openDesignPage";

const expectedAnonymousPageHashes: Record<OpenDesignPageName, string> = {
  index: "32d928f10aa5cb1effaf6d62d11dbcdb814ad5df43c86d27dab58a869c01ca80",
  team: "b89180cec4ef50671a3b62e029fde99c7a13b427566c56b845980829faa6b2f5",
  contact: "68fef6d97880211120368f8970c2b8068fac17c763a690366ff94bd8bd1af754",
  pricing: "013ad2dda6645f4c37602827ea0e11283920adf5f54c35e23fbe535837a446ea",
  "pricing-v1": "28a6a3dfc9d78a4538eff6a644d06431fd260fc4b93ae9c9336a4558ea9cfd45",
  register: "36bf7605e33fb7d4eb43a2d1a7049221fcec41e7da302d88a2c2529456b4f900",
  login: "bd9b8df0e8070d327f0c518c71d102fd22f7672b8cb423867610bd605af1941f",
  example: "c1024e87c7d2e33229e12e5120493fb3a9caa774f247a3085b227f811a46a9d7",
  globe: "615f4607c221762909e595e6ad498867cfcbc22345dc007d9f63985944e97b5e",
  docs: "0756ec98b25442fc4bcc14466520e2d2a3a77e887c5b1b60609bd7df1fb8576d",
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
