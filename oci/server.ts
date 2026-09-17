import { createReadStream } from "node:fs";
import { access, readFile, stat } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";

import { GET as getContent, PUT as putContent } from "../app/api/admin/content/[scope]/route";
import { POST as login } from "../app/api/auth/login/route";
import { POST as loginTwoFactor } from "../app/api/auth/login/2fa/route";
import { POST as logout } from "../app/api/auth/logout/route";
import { GET as getSession } from "../app/api/auth/me/route";
import { POST as register } from "../app/api/auth/register/route";
import { POST as sendCode } from "../app/api/auth/send-code/route";
import { GET as getSettings } from "../app/api/auth/settings/route";
import { POST as updateUsername } from "../app/api/auth/username/route";
import { POST as sendEmail } from "../app/api/send-email/route";
import { applyContentOverrides } from "../app/lib/content/render";
import { WebsiteContentStore } from "../app/lib/content/file-store";
import { configureWebsiteContentStore } from "../app/lib/content/store";
import type { ContentScope } from "../app/lib/content/types";
import { configureWebsiteRuntimeEnvironment } from "../app/lib/runtime-env";

const port = Number(process.env.PORT || 3000);
const host = process.env.HOSTNAME || "0.0.0.0";
const staticRoot = path.resolve(process.env.WEBSITE_STATIC_ROOT || path.join(process.cwd(), "app", "static"));
const mediaObjectBaseUrl = (process.env.WEBSITE_MEDIA_OBJECT_BASE_URL || "").replace(/\/+$/, "");
const contentStore = new WebsiteContentStore(
  process.env.WEBSITE_CONTENT_PATH || path.join(process.cwd(), "data", "content-overrides.json"),
);

configureWebsiteContentStore(contentStore);
configureWebsiteRuntimeEnvironment({
  SUB2_API_BASE_URL: process.env.SUB2_API_BASE_URL,
  SUB2_PUBLIC_URL: process.env.SUB2_PUBLIC_URL,
  AUTH_COOKIE_SECURE: process.env.AUTH_COOKIE_SECURE,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  RESEND_API_KEY_FILE: process.env.RESEND_API_KEY_FILE,
  RESEND_FROM: process.env.RESEND_FROM,
  RESEND_FROM_NAME: process.env.RESEND_FROM_NAME,
  CONTACT_EMAIL_TO: process.env.CONTACT_EMAIL_TO,
});

type ApiHandler = (request: Request) => Promise<Response>;

const apiRoutes = new Map<string, ApiHandler>([
  ["POST /api/auth/login", login],
  ["POST /api/auth/login/2fa", loginTwoFactor],
  ["POST /api/auth/logout", logout],
  ["GET /api/auth/me", getSession],
  ["POST /api/auth/register", register],
  ["POST /api/auth/send-code", sendCode],
  ["GET /api/auth/settings", () => getSettings()],
  ["POST /api/auth/username", updateUsername],
  ["POST /api/send-email", sendEmail],
]);

const scopeForPath = (pathname: string): ContentScope[] => {
  if (pathname === "/") return ["global", "home"];
  if (pathname === "/login") return ["global", "login"];
  if (pathname === "/register") return ["global", "register"];
  if (pathname === "/team") return ["global", "team"];
  if (pathname === "/contact") return ["global", "contact"];
  if (pathname === "/pricing") return ["global", "pricing"];
  if (pathname === "/pricing-v1") return ["global", "pricing-v1"];
  if (pathname === "/docs" || pathname.startsWith("/docs/")) return ["global", "docs"];
  return ["global"];
};

const injectContent = async (html: string, pathname: string) => {
  const document = await contentStore.read();
  return applyContentOverrides(html, document.pages, scopeForPath(pathname));
};

const mimeTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".glb": "model/gltf-binary",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ktx2": "image/ktx2",
  ".map": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".webp": "image/webp",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
};

const fileForPath = (pathname: string) => {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (!decoded.startsWith("/") || decoded.includes("\0") || decoded.split("/").includes("..")) {
    return null;
  }

  const cleanPath = decoded.replace(/^\/+/, "");
  const candidates = [
    cleanPath ? path.join(staticRoot, cleanPath) : path.join(staticRoot, "index.html"),
    path.join(staticRoot, cleanPath, "index.html"),
    path.join(staticRoot, `${cleanPath}.html`),
  ];
  return candidates;
};

type FileStat = {
  size: number;
  mtimeMs: number;
  isFile(): boolean;
};

const safeStat = async (filePath: string): Promise<FileStat | null> => {
  try {
    const file = await stat(filePath);
    if (!file.isFile() || !path.resolve(filePath).startsWith(`${staticRoot}${path.sep}`)) return null;
    return {
      size: Number(file.size),
      mtimeMs: file.mtimeMs,
      isFile: () => true,
    };
  } catch {
    return null;
  }
};

const headerValue = (request: IncomingMessage, name: string) => {
  const value = request.headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
};

const requestFromNode = async (request: IncomingMessage, body: Buffer) => {
  const protocol = headerValue(request, "x-forwarded-proto") || "http";
  const originalHost = headerValue(request, "x-forwarded-host") || headerValue(request, "host") || `127.0.0.1:${port}`;
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (value === undefined || name === "content-length") continue;
    headers.set(name, Array.isArray(value) ? value.join(", ") : value);
  }
  headers.set("x-forwarded-proto", protocol);
  headers.set("x-forwarded-host", originalHost);
  const url = `${protocol}://${originalHost}${request.url || "/"}`;
  return new Request(url, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : body,
  });
};

const readRequestBody = (request: IncomingMessage) => new Promise<Buffer>((resolve, reject) => {
  const chunks: Buffer[] = [];
  request.on("data", (chunk: Buffer | string) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
  request.on("end", () => resolve(Buffer.concat(chunks)));
  request.on("error", reject);
});

const writeResponse = async (nodeResponse: ServerResponse, response: Response) => {
  nodeResponse.statusCode = response.status;
  response.headers.forEach((value, name) => nodeResponse.setHeader(name, value));
  nodeResponse.setHeader("x-kreeper-runtime", "oci-node");
  const cookies = (response.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.();
  if (cookies?.length) nodeResponse.setHeader("set-cookie", cookies);
  if (response.body && response.status !== 204) {
    nodeResponse.end(Buffer.from(await response.arrayBuffer()));
  } else {
    nodeResponse.end();
  }
};

const serveFile = async (request: IncomingMessage, response: ServerResponse, filePath: string, fileStat: FileStat) => {
  const extension = path.extname(filePath).toLowerCase();
  const headers: Record<string, string> = {
    "accept-ranges": "bytes",
    "cache-control": extension === ".html"
      ? "private, no-cache, no-store, max-age=0, must-revalidate"
      : filePath.includes(`${path.sep}_next${path.sep}static${path.sep}`)
        ? "public, max-age=31536000, immutable"
        : "public, max-age=0, must-revalidate",
    "content-type": mimeTypes[extension] || "application/octet-stream",
    etag: `W/\"${fileStat.size.toString(16)}-${Math.floor(fileStat.mtimeMs).toString(16)}\"`,
    "x-kreeper-runtime": "oci-node",
  };

  const range = headerValue(request, "range");
  let start = 0;
  let end = fileStat.size - 1;
  if (range) {
    const match = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!match || (!match[1] && !match[2]) || (!match[1] && Number(match[2]) <= 0)) {
      response.writeHead(416, { "accept-ranges": "bytes", "content-range": `bytes */${fileStat.size}` });
      response.end();
      return;
    }
    if (!match[1] && match[2]) {
      const suffixLength = Number(match[2]);
      start = Math.max(fileStat.size - suffixLength, 0);
    } else {
      start = Number(match[1]);
      if (match[2]) end = Number(match[2]);
    }
    end = Math.min(end, fileStat.size - 1);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start > end || start >= fileStat.size) {
      response.writeHead(416, { "accept-ranges": "bytes", "content-range": `bytes */${fileStat.size}` });
      response.end();
      return;
    }
    headers["content-range"] = `bytes ${start}-${end}/${fileStat.size}`;
    headers["content-length"] = String(end - start + 1);
    response.writeHead(206, headers);
  } else {
    headers["content-length"] = String(fileStat.size);
    response.writeHead(200, headers);
  }

  if (request.method === "HEAD") {
    response.end();
    return;
  }
  const stream = createReadStream(filePath, range ? { start, end } : undefined);
  response.on("close", () => stream.destroy());
  stream.on("error", () => response.destroy());
  stream.pipe(response);
};

const handle = async (request: IncomingMessage, response: ServerResponse) => {
  const parsedUrl = new URL(request.url || "/", `http://${headerValue(request, "host") || `127.0.0.1:${port}`}`);
  const pathname = parsedUrl.pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";

  if (mediaObjectBaseUrl && /\.(?:mp4|webm|glb|ktx2)$/i.test(pathname) && (request.method === "GET" || request.method === "HEAD")) {
    response.writeHead(302, {
      "cache-control": "public, max-age=300",
      location: `${mediaObjectBaseUrl}/${pathname.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}`,
      "x-kreeper-runtime": "oci-node",
    });
    response.end();
    return;
  }

  if (pathname === "/healthz") {
    response.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-kreeper-runtime": "oci-node" });
    response.end(JSON.stringify({ ok: true, runtime: "oci-node", staticRoot: path.relative(process.cwd(), staticRoot) }));
    return;
  }

  const body = request.method === "GET" || request.method === "HEAD" ? Buffer.alloc(0) : await readRequestBody(request);
  const webRequest = await requestFromNode(request, body);
  const contentMatch = pathname.match(/^\/api\/admin\/content\/([^/]+)$/);
  if (contentMatch) {
    const context = { params: Promise.resolve({ scope: decodeURIComponent(contentMatch[1]) }) };
    const apiResponse = request.method === "GET"
      ? await getContent(webRequest, context)
      : request.method === "PUT"
        ? await putContent(webRequest, context)
        : new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, PUT" } });
    await writeResponse(response, apiResponse);
    return;
  }

  const apiHandler = apiRoutes.get(`${request.method} ${pathname}`);
  if (apiHandler) {
    await writeResponse(response, await apiHandler(webRequest));
    return;
  }

  if (pathname === "/admin") {
    const session = await getSession(webRequest);
    let location = "/login?next=%2F%3Fedit%3Dcontent";
    if (session.ok) {
      const payload = await session.clone().json() as { user?: { role?: string } };
      location = payload.user?.role === "admin" ? "/?edit=content" : "/";
    }
    const redirect = new Response(null, { status: 307, headers: { location } });
    const sessionCookies = (session.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.() || [];
    for (const cookie of sessionCookies) redirect.headers.append("set-cookie", cookie);
    await writeResponse(response, redirect);
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    await writeResponse(response, new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, HEAD" } }));
    return;
  }

  const candidates = fileForPath(pathname);
  if (!candidates) {
    response.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
    response.end("Bad Request");
    return;
  }
  let filePath: string | undefined;
  let fileStat: FileStat | null = null;
  for (const candidate of candidates) {
    const candidateStat = await safeStat(candidate);
    if (candidateStat) {
      filePath = candidate;
      fileStat = candidateStat;
      break;
    }
  }
  if (!filePath || !fileStat) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8", "x-kreeper-runtime": "oci-node" });
    response.end("Not Found");
    return;
  }

  if (path.extname(filePath).toLowerCase() === ".html" && request.method === "GET") {
    const html = await injectContent(await readFile(filePath, "utf8"), pathname);
    const headers = {
      "cache-control": "private, no-cache, no-store, max-age=0, must-revalidate",
      "content-type": "text/html; charset=utf-8",
      "content-length": Buffer.byteLength(html).toString(),
      "x-kreeper-runtime": "oci-node",
    };
    response.writeHead(200, headers);
    response.end(html);
    return;
  }
  await serveFile(request, response, filePath, fileStat);
};

const start = async () => {
  await access(staticRoot);
  const server = createServer((request, response) => {
    void handle(request, response).catch((error) => {
      console.error("OCI website request failed", error);
      if (!response.headersSent) response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: "Internal server error" }));
    });
  });
  server.listen(port, host, () => {
    const address = server.address();
    console.log(`Kreeper website OCI runtime listening on ${host}:${typeof address === "object" && address ? address.port : port}`);
    console.log(`Static frontend: ${staticRoot}`);
  });
};

void start();
