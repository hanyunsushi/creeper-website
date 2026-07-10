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
    defaults[field.id] = element.text().replace(/\s+/g, " ").trim();
  }

  return defaults;
}
