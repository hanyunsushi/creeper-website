import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { parseOpenDesignPage, type OpenDesignPageName } from "../app/lib/openDesignPage";

const expectedAnonymousPageHashes: Record<OpenDesignPageName, string> = {
  index: "00b36ac534448c94fad4308c5dd04800b8647bfed45a9109bdfc84ac8c802b02",
  team: "43cc5f749c56c3d70c16ce6e92034350dbef7ba9a1274325cb1193fc8c12a8b6",
  contact: "9e1518954ca8b701f49292ebc4b8cb88c70ef92e41870bae099e4bc1e2c49d7b",
  pricing: "5b76f7b66242ba86a0f50e9577b4a07f9d4eb4827310b5263949e6bcc0a5a683",
  "pricing-v1": "e5ee7e766b71fc2711c3dde7b1a898ea5eb11566e2db74d4f0fe6d7090593993",
  register: "5022221608189e85f01499829e50acc4ec32fa631c5fd4d0b84a171cccde6482",
  login: "e9e65432bbf1d631731fbf6364ae1df137b8a426b771f54b9873f003da82b7af",
  example: "09690e8423f859436f9c05a1942f9367cc7d7bac98df6905c4b7b4890ec55367",
  globe: "615f4607c221762909e595e6ad498867cfcbc22345dc007d9f63985944e97b5e",
  docs: "35f606b6e72325b735a2be23d9a56c7ae890ce274f20f3c9870f4d461c5812d5",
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
