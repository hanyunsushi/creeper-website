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
    '<h1 data-od-id="hero-title">默认标题</h1>',
    '<p data-od-id="unregistered">保留内容</p>',
  ].join("");

  const result = applyContentOverrides(
    html,
    {
      global: { "nav-docs": "资料" },
      home: { "hero-title": '<img src=x onerror="alert(1)">' },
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

test("extractContentDefaults reads current source text for the admin editor", () => {
  const html = '<h1 data-od-id="hero-title">  当前默认标题  </h1>';
  const defaults = extractContentDefaults(html, "home");

  assert.equal(defaults["hero-title"], "当前默认标题");
});

test("every registered admin field has a source default on its page", () => {
  for (const scope of CONTENT_SCOPES) {
    const defaults = getOpenDesignContentDefaults(scope);
    const missing = contentFieldsForScope(scope)
      .map((field) => field.id)
      .filter((id) => !Object.hasOwn(defaults, id));

    assert.deepEqual(missing, [], `${scope} has fields without source defaults`);
  }
});
