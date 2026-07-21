import { z } from "zod";

import { validateScopeOverrides } from "./schema";
import type { ContentOverrides, ContentScope } from "./types";

export const contentDocumentSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string(),
  updatedBy: z
    .object({
      id: z.number(),
      username: z.string(),
    })
    .nullable(),
  pages: z.record(z.string(), z.record(z.string(), z.string())),
});

export type ContentDocument = z.infer<typeof contentDocumentSchema>;
export type ContentEditor = { id: number; username: string };
export type ContentStore = {
  read(): Promise<ContentDocument>;
  readOverrides(): Promise<ContentOverrides>;
  writeScope(
    scope: ContentScope,
    updates: Record<string, unknown>,
    editor: ContentEditor,
  ): Promise<ContentDocument>;
};

export class ContentStoreCorruptError extends Error {
  constructor(readonly contentPath: string) {
    super("Website content storage is corrupt and was not overwritten");
    this.name = "ContentStoreCorruptError";
  }
}

export const emptyContentDocument = (): ContentDocument => ({
  version: 1,
  updatedAt: new Date(0).toISOString(),
  updatedBy: null,
  pages: {},
});

export const parseContentDocument = (value: unknown, source: string) => {
  try {
    return contentDocumentSchema.parse(value);
  } catch {
    throw new ContentStoreCorruptError(source);
  }
};

export const updateContentDocument = (
  current: ContentDocument,
  scope: ContentScope,
  updates: Record<string, unknown>,
  editor: ContentEditor,
) => {
  const validated = validateScopeOverrides(scope, updates);
  const page = { ...(current.pages[scope] ?? {}) };
  for (const [id, value] of Object.entries(validated)) {
    if (value === null) delete page[id];
    else page[id] = value;
  }

  const pages = { ...current.pages };
  if (Object.keys(page).length) pages[scope] = page;
  else delete pages[scope];

  return {
    version: 1 as const,
    updatedAt: new Date().toISOString(),
    updatedBy: editor,
    pages,
  };
};

let configuredContentStore: ContentStore | undefined;
let fileContentStore: ContentStore | undefined;

export const configureWebsiteContentStore = (store: ContentStore) => {
  configuredContentStore = store;
};

const resolveContentStore = async (): Promise<ContentStore> => {
  if (configuredContentStore) return configuredContentStore;
  if (!fileContentStore) {
    const { WebsiteContentStore } = await import("./file-store");
    fileContentStore = new WebsiteContentStore();
  }
  return fileContentStore;
};

export const websiteContentStore: ContentStore = {
  async read() {
    return (await resolveContentStore()).read();
  },
  async readOverrides() {
    return (await resolveContentStore()).readOverrides();
  },
  async writeScope(scope, updates, editor) {
    return (await resolveContentStore()).writeScope(scope, updates, editor);
  },
};
