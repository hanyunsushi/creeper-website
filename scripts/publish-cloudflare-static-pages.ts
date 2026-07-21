import { cp, mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const sourceRoot = path.join(process.cwd(), ".next", "server", "app");
const targetRoot = path.join(process.cwd(), ".open-next", "assets");

const publishDirectory = async (directory: string) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const source = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await publishDirectory(source);
      continue;
    }
    if (!entry.isFile() || (!entry.name.endsWith(".html") && !entry.name.endsWith(".rsc"))) {
      continue;
    }
    const target = path.join(targetRoot, path.relative(sourceRoot, source));
    await mkdir(path.dirname(target), { recursive: true });
    await cp(source, target);
  }
};

void publishDirectory(sourceRoot);
