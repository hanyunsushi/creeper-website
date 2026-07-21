import { readFile, writeFile } from "node:fs/promises";

import {
  contentDocumentSchema,
  type ContentDocument,
} from "../app/lib/content/store";

const [, , currentPath, previousPath, outputPath] = process.argv;

if (!currentPath || !previousPath || !outputPath) {
  throw new Error(
    "Usage: create-d1-content-import <current.json> <previous.json> <output.sql>",
  );
}

const readDocument = async (file: string) =>
  contentDocumentSchema.parse(JSON.parse(await readFile(file, "utf8")));

const sqlText = (value: string) => `'${value.replaceAll("'", "''")}'`;

const rowValues = (slot: "current" | "previous", document: ContentDocument) => [
  sqlText(slot),
  "0",
  String(document.version),
  sqlText(document.updatedAt),
  document.updatedBy ? String(document.updatedBy.id) : "NULL",
  document.updatedBy ? sqlText(document.updatedBy.username) : "NULL",
  sqlText(JSON.stringify(document.pages)),
].join(", ");

const main = async () => {
  const [current, previous] = await Promise.all([
    readDocument(currentPath),
    readDocument(previousPath),
  ]);
  const sql = [
    "DELETE FROM website_content_documents;",
    `INSERT INTO website_content_documents (slot, revision, version, updated_at, updated_by_id, updated_by_username, pages_json) VALUES (${rowValues("previous", previous)});`,
    `INSERT INTO website_content_documents (slot, revision, version, updated_at, updated_by_id, updated_by_username, pages_json) VALUES (${rowValues("current", current)});`,
    "SELECT slot, version, updated_at, updated_by_id, updated_by_username, json_valid(pages_json) AS pages_valid, length(pages_json) AS pages_bytes FROM website_content_documents ORDER BY slot;",
    "",
  ].join("\n");
  await writeFile(outputPath, sql, { encoding: "utf8", mode: 0o600 });
};

void main();
