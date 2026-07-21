import { execFile } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import { parseContentDocument } from "../app/lib/content/store";

const run = promisify(execFile);
const database = process.env.CLOUDFLARE_CONTENT_DATABASE || "kreeper-website-content";
const outputPath = path.join(process.cwd(), ".wrangler", "content-build.json");
const query = `
  SELECT version, updated_at, updated_by_id, updated_by_username, pages_json
  FROM website_content_documents
  WHERE slot = 'current'
`;

const main = async () => {
  const { stdout } = await run(
    "pnpm",
    ["exec", "wrangler", "d1", "execute", database, "--remote", "--json", "--command", query],
    {
      cwd: process.cwd(),
      env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" },
      maxBuffer: 4 * 1024 * 1024,
    },
  );
  const batches = JSON.parse(stdout) as Array<{ results?: Array<Record<string, unknown>> }>;
  const row = batches.flatMap((batch) => batch.results ?? [])[0];
  if (!row) throw new Error(`D1 database ${database} has no current content document`);

  const document = parseContentDocument({
    version: row.version,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by_id === null || row.updated_by_username === null
      ? null
      : { id: row.updated_by_id, username: row.updated_by_username },
    pages: JSON.parse(String(row.pages_json)),
  }, `D1:${database}`);

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(document, null, 2)}\n`, { mode: 0o600 });
  process.stdout.write(`${outputPath}\n`);
};

void main();
