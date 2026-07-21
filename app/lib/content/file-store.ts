import {
  copyFile,
  mkdir,
  open,
  readFile,
  rename,
  unlink,
} from "node:fs/promises";
import path from "node:path";

import {
  ContentStoreCorruptError,
  emptyContentDocument,
  parseContentDocument,
  updateContentDocument,
  type ContentDocument,
  type ContentEditor,
  type ContentStore,
} from "./store";
import type { ContentOverrides, ContentScope } from "./types";

const previousPathFor = (contentPath: string) => {
  const extension = path.extname(contentPath);
  const basename = path.basename(contentPath, extension);
  return path.join(path.dirname(contentPath), `${basename}.previous${extension || ".json"}`);
};

export class WebsiteContentStore implements ContentStore {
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
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyContentDocument();
      throw error;
    }

    try {
      return parseContentDocument(JSON.parse(source), this.contentPath);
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
    const current = await this.read();
    const next = updateContentDocument(current, scope, updates, editor);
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
