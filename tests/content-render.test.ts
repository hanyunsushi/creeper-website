import assert from "node:assert/strict";
import test from "node:test";

import {
  contentFieldsForScope,
  validateScopeOverrides,
} from "../app/lib/content/schema";
import {
  applyContentOverrides,
  extractContentDefaults,
} from "../app/lib/content/render";
import { CONTENT_SCOPES } from "../app/lib/content/types";
import { getOpenDesignContentDefaults } from "../app/lib/openDesignPage";

test("applyContentOverrides escapes markup and changes only registered text nodes", () => {
  const html = [
    '<nav><a data-od-id="nav-docs">文档</a></nav>',
    '<span data-od-id="hero-title-en">WILL Makes\nIt Happen.</span>',
    '<p data-od-id="unregistered">保留内容</p>',
  ].join("");

  const result = applyContentOverrides(
    html,
    {
      global: { "nav-docs": "资料" },
      home: { "hero-title-en": '<img src=x onerror="alert(1)">\nIt Happen.' },
    },
    ["global", "home"],
  );

  assert.match(result, />资料<\/a>/);
  assert.match(result, /&lt;img src=x onerror="alert\(1\)"&gt;/);
  assert.doesNotMatch(result, /<img/);
  assert.match(result, /data-od-id="unregistered">保留内容/);
});

test("validateScopeOverrides rejects unknown keys and overlong text", () => {
  assert.throws(() => validateScopeOverrides("home", { "unknown-field": "x" }), /Unknown content field/);

  const field = contentFieldsForScope("home")[0];
  assert.throws(
    () => validateScopeOverrides("home", { [field.id]: "x".repeat(field.maxLength + 1) }),
    /too long/,
  );
});

test("homepage rotating titles require exactly two non-empty lines without changing case", () => {
  const fields = contentFieldsForScope("home");
  const english = fields.find((field) => field.id === "hero-title-en");
  const chinese = fields.find((field) => field.id === "hero-title-zh");

  assert.deepEqual(
    { type: english?.type, lineCount: english?.lineCount },
    { type: "multi", lineCount: 2 },
  );
  assert.deepEqual(
    { type: chinese?.type, lineCount: chinese?.lineCount },
    { type: "multi", lineCount: 2 },
  );
  assert.deepEqual(
    validateScopeOverrides("home", {
      "hero-title-en": "WILL Makes\nIt Happen.",
      "hero-title-zh": "志所在，\n事竟成。",
    }),
    {
      "hero-title-en": "WILL Makes\nIt Happen.",
      "hero-title-zh": "志所在，\n事竟成。",
    },
  );
  assert.throws(
    () => validateScopeOverrides("home", { "hero-title-en": "WILL Makes It Happen." }),
    /exactly 2 non-empty lines/,
  );
  assert.throws(
    () => validateScopeOverrides("home", { "hero-title-en": "WILL Makes\n\nIt Happen." }),
    /exactly 2 non-empty lines/,
  );
  assert.throws(
    () => validateScopeOverrides("home", { "hero-title-zh": "志所在，\n事竟成。\n继续" }),
    /exactly 2 non-empty lines/,
  );
});

test("extractContentDefaults reads current source text for the admin editor", () => {
  const html = '<a data-od-id="hero-primary">  当前默认按钮  </a>';
  const defaults = extractContentDefaults(html, "home");

  assert.equal(defaults["hero-primary"], "当前默认按钮");
});

test("extractContentDefaults preserves line breaks for fixed-line title fields", () => {
  const html = [
    '<span data-od-id="hero-title-en">WILL Makes\nIt Happen.</span>',
    '<span data-od-id="hero-title-zh">志所在，\n事竟成。</span>',
  ].join("");
  const defaults = extractContentDefaults(html, "home");

  assert.equal(defaults["hero-title-en"], "WILL Makes\nIt Happen.");
  assert.equal(defaults["hero-title-zh"], "志所在，\n事竟成。");
});

test("every registered admin field has a source default on its page", async () => {
  for (const scope of CONTENT_SCOPES) {
    const defaults = await getOpenDesignContentDefaults(scope);
    const missing = contentFieldsForScope(scope)
      .map((field) => field.id)
      .filter((id) => !Object.hasOwn(defaults, id));

    assert.deepEqual(missing, [], `${scope} has fields without source defaults`);
  }
});
