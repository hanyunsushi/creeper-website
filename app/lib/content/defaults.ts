import type { ContentScope } from "./types";

export const getOpenDesignContentDefaults = async (scope: ContentScope) => {
  const contentDefaults = (await import("../../generated/compiled-open-design/content-defaults.json"))
    .default as Partial<Record<ContentScope, Record<string, string>>>;
  return contentDefaults[scope] ?? {};
};
