import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "cheerio";

const digest = (source) => createHash("sha256").update(source).digest("hex").slice(0, 12);

export function transformFlight(stream, transform, transformNode = (value) => value) {
  const input = Buffer.from(stream);
  const result = [];
  let offset = 0;
  while (offset < input.length) {
    if (input[offset] === 10) {
      result.push("\n");
      offset++;
      continue;
    }
    const colon = input.indexOf(58, offset);
    if (colon < offset) throw new Error("Invalid Flight row");
    const prefix = input.subarray(offset, colon + 1).toString();
    if (input[colon + 1] === 84) {
      const comma = input.indexOf(44, colon + 2);
      const length = Number.parseInt(input.subarray(colon + 2, comma).toString(), 16);
      const value = input.subarray(comma + 1, comma + 1 + length).toString();
      const next = transform(value);
      result.push(`${prefix}T${Buffer.byteLength(next).toString(16)},${next}`);
      offset = comma + 1 + length;
    } else {
      const newline = input.indexOf(10, colon + 1);
      if (newline < 0) throw new Error("Unterminated Flight row");
      const row = input.subarray(colon + 1, newline).toString();
      const marker = row.match(/^[A-Z]+/)?.[0] ?? "";
      const walk = (value) => transformNode(typeof value === "string" ? transform(value)
        : Array.isArray(value) ? value.map(walk)
          : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, walk(item)])) : value);
      result.push(`${prefix}${marker}${JSON.stringify(walk(JSON.parse(row.slice(marker.length))))}\n`);
      offset = newline + 1;
    }
  }
  return result.join("");
}

export function transformDocument(source, transform, transformStream = (value) => value) {
  const pattern = /<script>self\.__next_f\.push\(([\s\S]*?)\)<\/script>/g;
  const rows = [...source.matchAll(pattern)].map((match) => JSON.parse(match[1]));
  const stream = rows.filter((entry) => entry[0] === 1).map((entry) => entry[1]).join("");
  const transformed = transformStream(transformFlight(stream, transform));
  let inserted = false;
  const document = source.replace(pattern, (script, json) => {
    if (JSON.parse(json)[0] !== 1) return script;
    if (inserted) return "";
    inserted = true;
    return "__DOCS_FLIGHT_PAYLOAD__";
  });
  return transform(document).replace("__DOCS_FLIGHT_PAYLOAD__", () => `<script>self.__next_f.push(${JSON.stringify([1, transformed]).replace(/</g, "\\u003c")})</script>`);
}

async function htmlFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(filename));
    else if (entry.name.endsWith(".html")) files.push(filename);
  }
  return files;
}

export async function portalUpdates() {
  const sourceRoot = path.resolve("app/static");
  const home = load(await readFile(path.join(sourceRoot, "index.html"), "utf8"));
  const template = load(await readFile("public/opendesign-landing/docs.html", "utf8"));
  const group = template("[data-docs-control-panel]").prop("outerHTML");
  const panel = template("[data-docs-control-panel-view]").prop("outerHTML");
  const labels = ["nav-service-sprint-title", "nav-service-system-title", "nav-service-partner-title", "nav-register-label"];
  const auth = await readFile(path.join(sourceRoot, "_next/static/chunks/3250-40e9f57c9b26424e.js"), "utf8");
  if (/auth-sub2-dashboard|admin\/dashboard/.test(auth)) throw new Error("Account chunk still contains the removed backend link");
  const runtime = await readFile(path.join(sourceRoot, "opendesign-landing/js/site.js"), "utf8");
  const css = await readFile(path.join(sourceRoot, "opendesign-landing/css/site.css"), "utf8");
  const docsLayout = await readFile(path.join(sourceRoot, "_next/static/chunks/app/layout-fcdb5618e5534e8d.js"), "utf8");
  const visualAssets = [
    "_next/static/chunks/app/layout-c7655b8c1aff5e8e.js",
    "_next/static/chunks/app/page-b9ef197b60c8e894.js",
    "_next/static/chunks/app/pricing/page-8ed43470c351df48.js",
    "_next/static/chunks/app/pricing-v1/page-8ed43470c351df48.js",
  ];
  const visualVersions = await Promise.all(visualAssets.map(async (asset) => [asset, digest(await readFile(path.join(sourceRoot, asset), "utf8"))]));
  const updates = new Map();
  const oldAuth = path.join(sourceRoot, "_next/static/chunks/3250-16ded8d0ab842acc.js");
  if (await readFile(oldAuth, "utf8") !== auth) updates.set(oldAuth, auth);
  for (const filename of await htmlFiles(sourceRoot)) {
    const source = await readFile(filename, "utf8");
    if (!source.includes("data-od-id=")) continue;
    const docs = filename.startsWith(path.join(sourceRoot, "docs") + path.sep);
    const transform = (value) => {
      let next = value.replaceAll("文档及后台", "文档").replace(/(3250-(?:16ded8d0ab842acc|40e9f57c9b26424e)\.js)(?:\?[^"\s<]*)?/g, `$1?portal=${digest(auth)}`)
        .replace(/(layout-fcdb5618e5534e8d\.js)(?:\?[^"\s<]*)?/g, `$1?portal=${digest(docsLayout)}`)
        .replace(/(\/opendesign-landing\/js\/site\.js)(?:\?[^"\s<]*)?/g, `$1?portal=${digest(runtime)}`)
        .replace(/(\/opendesign-landing\/css\/site\.css)(?:\?[^"\s<]*)?/g, `$1?portal=${digest(css)}`)
        .replace(/(<a\b[^>]*data-od-id="nav-docs"[^>]*>)[^<]*(<\/a>)/g, "$1文档$2");
      // 项目超链接：Console紧接服务，与普通导航共用文字和悬浮状态。
      next = next.replace(/<a\b[^>]*data-od-id="nav-console"[^>]*>[\s\S]*?<\/a>\s*/g, "")
        .replace(/(<a\b[^>]*data-od-id="nav-method"[^>]*>)/g,
          '<a class="nav-item" href="https://console.kreeper.cc/" data-od-id="nav-console">Console</a>\n      $1');
      next = next.replace(/<a\b([^>]*data-od-id="nav-services-trigger"[^>]*)>([\s\S]*?)<\/a>/g,
        (_match, attributes, body) => `<button${attributes.replace(/\s+href="[^"]*"/, "")} type="button">${body}</button>`);
      for (const [asset, version] of visualVersions) {
        const escaped = asset.replace(/^_next\//, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        next = next.replace(new RegExp(`((?:_next/)?${escaped})(?:\\?[^"\\s<]*)?`, "g"), `$1?portal=${version}`);
      }
      if (!docs) return next;
      next = next.replace(/色彩只用注册调色板：暖象牙底、暖近黑文字、少量<strong>赤陶<\/strong>强调。同一视图(?:通常只保留 0–1 个赤陶焦点|用蓝色表达主要交互)，其余层次靠表面深浅、细边框与留白表达。/g, "色彩遵循第一设计系统：白色页面、中性灰文字与表面、<strong>Apple 蓝</strong>交互强调。同一视图用蓝色表达主要交互，其余层次靠表面深浅、细边框与留白表达。");
      next = next.replace(/(<span\b[^>]*class="topbar-page-title docs-topbar-title"[^>]*>)[^<]*(<\/span>)/g, (_match, open, close) => `${open.replace(/aria-label="[^"]*"/, 'aria-label="文档"')}文档${close}`);
      for (const label of labels) {
        const text = home(`[data-od-id="${label}"]`).first().text();
        next = next.replace(new RegExp(`(<(?:a|strong)\\b[^>]*data-od-id="${label}"[^>]*>)[^<]*(<\\/(?:a|strong)>)`, "g"), (_match, open, close) => `${open}${text}${close}`);
      }
      next = next.replace(/\s*<div\b[^>]*data-docs-control-panel(?:="[^"]*")?(?=[\s>])[^>]*>[\s\S]*?<\/div>\s*/g, "\n")
        .replace(/(<div class="platform-admin-sidebar__scroll">)\s*/g, `$1\n${group}\n`)
        .replace(/\s*<(?:div|section)\b[^>]*data-docs-control-panel-view(?:="[^"]*")?(?=[\s>])[^>]*>[\s\S]*?<\/(?:div|section)>\s*/g, "\n")
        .replace(/(<main\b[^>]*data-od-id="docs-main"[^>]*>)\s*/g, `$1\n${panel}\n`);
      return next;
    };
    const docsRoot = filename === path.join(sourceRoot, "docs/index.html");
    const menuStyles = "/_next/static/css/f831a1b7a053902b.css";
    let result = transformDocument(source, transform, (stream) => {
      if (!docsRoot) return stream;
      const menuImport = `ff:I[5767,["9340","static/chunks/0b0944fb-d57513d939cb95f0.js","582","static/chunks/582-18589da001e7fbe8.js","7177","static/chunks/app/layout-fcdb5618e5534e8d.js?portal=${digest(docsLayout)}"],"default"]`;
      if (stream.includes('ff:I[5767,')) return stream.replace(/^ff:I[^\n]+/m, menuImport);
      const next = transformFlight(stream, (value) => value, (value) => {
        if (!Array.isArray(value)) return value;
        if (value.some((child) => Array.isArray(child) && child[1] === "$L6")) {
          const position = value.findIndex((child) => Array.isArray(child) && child[1] === "$L6");
          return [...value.slice(0, position + 1), ["$", "$Lff", null, {}], ...value.slice(position + 1)];
        }
        if (value[0] === "$" && value[1] === "head") {
          value[3].children.push(["$", "link", null, { rel: "stylesheet", href: menuStyles }]);
        }
        return value;
      });
      return `${menuImport}\n${next}`;
    });
    if (docsRoot && !result.includes(`<link rel="stylesheet" href="${menuStyles}"`)) {
      result = result.replace("</head>", `<link rel="stylesheet" href="${menuStyles}"/><script src="/_next/static/chunks/582-18589da001e7fbe8.js" async=""></script></head>`);
    }
    if (docsRoot && !result.includes('<script src="/_next/static/chunks/0b0944fb-d57513d939cb95f0.js"')) {
      result = result.replace("</head>", '<script src="/_next/static/chunks/0b0944fb-d57513d939cb95f0.js" async=""></script></head>');
    }
    if (result !== source) updates.set(filename, result);
  }
  return updates;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const updates = await portalUpdates();
  if (process.argv.includes("--patch")) {
    process.stdout.write("*** Begin Patch\n");
    for (const [filename, next] of updates) {
      const previous = await readFile(filename, "utf8");
      const lines = (text, prefix) => text.replace(/\n$/, "").split("\n").map((line) => prefix + line).join("\n");
      process.stdout.write(`*** Update File: ${filename}\n@@\n${lines(previous, "-")}\n${lines(next, "+")}\n`);
    }
    process.stdout.write("*** End Patch\n");
  } else {
    if (updates.size) throw new Error(`Docs portal outputs are stale: ${[...updates.keys()].join(", ")}`);
    console.log("All docs routes and account runtime references are synchronized.");
  }
}
