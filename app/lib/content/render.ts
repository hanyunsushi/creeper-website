import { load } from "cheerio";

import { contentFieldsForScope } from "./schema";
import type { ContentOverrides, ContentScope } from "./types";

export function applyContentOverrides(
  html: string,
  overrides: ContentOverrides,
  scopes: ContentScope[],
) {
  const $ = load(html, {}, false);

  for (const scope of scopes) {
    const values = overrides[scope] ?? {};
    for (const field of contentFieldsForScope(scope)) {
      if (!Object.hasOwn(values, field.id)) continue;
      $(`[data-od-id="${field.id}"]`).text(values[field.id]);
    }
  }

  return $.html();
}

export function extractContentDefaults(html: string, scope: ContentScope) {
  const $ = load(html, {}, false);
  const defaults: Record<string, string> = {};

  for (const field of contentFieldsForScope(scope)) {
    const element = $(`[data-od-id="${field.id}"]`).first();
    if (!element.length) continue;
    const text = element.text().replace(/\r\n?/g, "\n").trim();
    defaults[field.id] = field.lineCount
      ? text.split("\n").map((line) => line.trim()).join("\n")
      : text.replace(/\s+/g, " ");
  }

  return defaults;
}
