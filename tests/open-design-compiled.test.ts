import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { parseOpenDesignPage, type OpenDesignPageName } from "../app/lib/openDesignPage";

const expectedAnonymousPageHashes: Record<OpenDesignPageName, string> = {
  index: "c8f61c4619f3ca8a11d2cf04aa74e1200a35030eda9448748f91c922802d3337",
  team: "1386ab8e353e6402c3bd09608534cc3b13c0b11ac6e327fbafc6c5b601a8a9d8",
  contact: "6f61ccab51896242bf9c0b75c002448c6fb12ceecfaea64b822ebe53103e1450",
  pricing: "364945f48290a42f8a0e8c71afec069960e5e2b6cbc9dedde8c0ab3e02caa9ea",
  "pricing-v1": "2c1ddb9496959af5ef88c04e42493e0aeb5b70b58f27567fa20ef5017ecba8ef",
  register: "0c97990191e7eda4e318997f135f27d307d64f09d7b8c5a48bac8bd3d2513fc4",
  login: "c91a824babe81701d7f11316810e0bb1d91e55c4856b93b9fd712de4cff6b0f1",
  example: "09690e8423f859436f9c05a1942f9367cc7d7bac98df6905c4b7b4890ec55367",
  globe: "615f4607c221762909e595e6ad498867cfcbc22345dc007d9f63985944e97b5e",
  docs: "4aca83dca40a62848d5ead42257940345357beaa094e383bfebe46df5e508981",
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
