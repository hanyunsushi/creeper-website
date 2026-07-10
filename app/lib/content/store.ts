import {
  copyFile,
  mkdir,
  open,
  readFile,
  rename,
  unlink,
} from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

import { validateScopeOverrides } from "./schema";
import type { ContentOverrides, ContentScope } from "./types";

const contentDocumentSchema = z.object({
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

export class ContentStoreCorruptError extends Error {
  constructor(readonly contentPath: string) {
    super("Website content storage is corrupt and was not overwritten");
    this.name = "ContentStoreCorruptError";
  }
}

const emptyDocument = (): ContentDocument => ({
  version: 1,
  updatedAt: new Date(0).toISOString(),
  updatedBy: null,
  pages: {},
});

const previousPathFor = (contentPath: string) => {
  const extension = path.extname(contentPath);
  const basename = path.basename(contentPath, extension);
  return path.join(path.dirname(contentPath), `${basename}.previous${extension || ".json"}`);
};

export class WebsiteContentStore {
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(
    readonly contentPath = process.env.WEBSITE_CONTENT_PATH
      || path.join(process.cwd(), "data", "content-overrides.json"),
  ) {}

  async read(): Promise<ContentDocument> {
    let source: string;
    try {
      source = await readFile(this.contentPath, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyDocument();
      throw error;
    }

    try {
      return contentDocumentSchema.parse(JSON.parse(source));
    } catch {
      throw new ContentStoreCorruptError(this.contentPath);
    }
  }

  writeScope(
    scope: ContentScope,
    updates: Record<string, unknown>,
    editor: ContentEditor,
  ) {
    const operation = this.writeQueue.then(() => this.writeScopeNow(scope, updates, editor));
    this.writeQueue = operation.then(
      () => undefined,
      () => undefined,
    );
    return operation;
  }

  private async writeScopeNow(
    scope: ContentScope,
    updates: Record<string, unknown>,
    editor: ContentEditor,
  ) {
    const validated = validateScopeOverrides(scope, updates);
    const current = await this.read();
    const page = { ...(current.pages[scope] ?? {}) };
    for (const [id, value] of Object.entries(validated)) {
      if (value === null) delete page[id];
      else page[id] = value;
    }

    const pages = { ...current.pages };
    if (Object.keys(page).length) pages[scope] = page;
    else delete pages[scope];

    const next: ContentDocument = {
      version: 1,
      updatedAt: new Date().toISOString(),
      updatedBy: editor,
      pages,
    };
    await this.atomicWrite(next);
    return next;
  }

  private async atomicWrite(document: ContentDocument) {
    const directory = path.dirname(this.contentPath);
    const nonce = `${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}`;
    const temporaryPath = `${this.contentPath}.${nonce}.tmp`;
    const previousPath = previousPathFor(this.contentPath);
    const previousTemporaryPath = `${previousPath}.${nonce}.tmp`;
    await mkdir(directory, { recursive: true });

    let temporaryCreated = false;
    let previousTemporaryCreated = false;
    try {
      const handle = await open(temporaryPath, "wx", 0o600);
      temporaryCreated = true;
      try {
        await handle.writeFile(`${JSON.stringify(document, null, 2)}\n`, "utf8");
        await handle.sync();
      } finally {
        await handle.close();
      }

      try {
        await copyFile(this.contentPath, previousTemporaryPath);
        previousTemporaryCreated = true;
        await rename(previousTemporaryPath, previousPath);
        previousTemporaryCreated = false;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }

      await rename(temporaryPath, this.contentPath);
      temporaryCreated = false;

      try {
        const directoryHandle = await open(directory, "r");
        try {
          await directoryHandle.sync();
        } finally {
          await directoryHandle.close();
        }
      } catch {
        // Some filesystems do not support syncing directory handles.
      }
    } finally {
      if (temporaryCreated) await unlink(temporaryPath).catch(() => undefined);
      if (previousTemporaryCreated) {
        await unlink(previousTemporaryPath).catch(() => undefined);
      }
    }
  }

  async readOverrides(): Promise<ContentOverrides> {
    return (await this.read()).pages as ContentOverrides;
  }
}

export const websiteContentStore = new WebsiteContentStore();
