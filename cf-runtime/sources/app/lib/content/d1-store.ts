import type { ContentOverrides, ContentScope } from "./types";
import {
  emptyContentDocument,
  parseContentDocument,
  updateContentDocument,
  type ContentDocument,
  type ContentEditor,
  type ContentStore,
} from "./store";

export type D1ResultLike = {
  success: boolean;
  meta?: { changes?: number };
};

export type D1StatementLike = {
  bind(...values: unknown[]): D1StatementLike;
  first<T>(): Promise<T | null>;
  run(): Promise<D1ResultLike>;
};

export type D1DatabaseLike = {
  prepare(sql: string): D1StatementLike;
};

type ContentRow = {
  slot: "current" | "previous";
  revision: number;
  version: number;
  updated_at: string;
  updated_by_id: number | null;
  updated_by_username: string | null;
  pages_json: string;
};

const SELECT_SLOT = `
  SELECT slot, revision, version, updated_at, updated_by_id, updated_by_username, pages_json
  FROM website_content_documents
  WHERE slot = ?
`;

const INSERT_CURRENT = `
  INSERT OR IGNORE INTO website_content_documents
    (slot, revision, version, updated_at, updated_by_id, updated_by_username, pages_json)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`;

const UPDATE_CURRENT = `
  UPDATE website_content_documents
  SET revision = ?, version = ?, updated_at = ?, updated_by_id = ?, updated_by_username = ?, pages_json = ?
  WHERE slot = ? AND revision = ?
`;

const documentFromRow = (row: ContentRow | null): ContentDocument => {
  if (!row) return emptyContentDocument();

  let pages: unknown;
  try {
    pages = JSON.parse(row.pages_json);
  } catch {
    return parseContentDocument(undefined, "D1:WEBSITE_CONTENT");
  }

  return parseContentDocument({
    version: row.version,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by_id === null || row.updated_by_username === null
      ? null
      : { id: row.updated_by_id, username: row.updated_by_username },
    pages,
  }, "D1:WEBSITE_CONTENT");
};

const valuesForDocument = (
  slot: "current",
  revision: number,
  document: ContentDocument,
) => [
  slot,
  revision,
  document.version,
  document.updatedAt,
  document.updatedBy?.id ?? null,
  document.updatedBy?.username ?? null,
  JSON.stringify(document.pages),
] as const;

export class D1WebsiteContentStore implements ContentStore {
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(private readonly database: D1DatabaseLike) {}

  private readRow(slot: "current" | "previous") {
    return this.database.prepare(SELECT_SLOT).bind(slot).first<ContentRow>();
  }

  async read() {
    return documentFromRow(await this.readRow("current"));
  }

  async readOverrides(): Promise<ContentOverrides> {
    return (await this.read()).pages as ContentOverrides;
  }

  writeScope(scope: ContentScope, updates: Record<string, unknown>, editor: ContentEditor) {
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
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const row = await this.readRow("current");
      const current = documentFromRow(row);
      const next = updateContentDocument(current, scope, updates, editor);

      if (!row) {
        const result = await this.database
          .prepare(INSERT_CURRENT)
          .bind(...valuesForDocument("current", 0, next))
          .run();
        if (result.success && result.meta?.changes === 1) return next;
        continue;
      }

      const [slot, revision, version, updatedAt, editorId, editorUsername, pagesJson] =
        valuesForDocument("current", row.revision + 1, next);
      const result = await this.database
        .prepare(UPDATE_CURRENT)
        .bind(revision, version, updatedAt, editorId, editorUsername, pagesJson, slot, row.revision)
        .run();
      if (result.success && result.meta?.changes === 1) return next;
    }

    throw new Error("Website content changed concurrently; retry the update");
  }
}
