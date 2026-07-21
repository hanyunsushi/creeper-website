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
import { contentFieldsForScope } from "../app/lib/content/schema";
import { configureWebsiteContentStore, type ContentStore } from "../app/lib/content/store";
import { D1WebsiteContentStore, type D1DatabaseLike } from "../app/lib/content/d1-store";
import type { ContentScope } from "../app/lib/content/types";
import { configureWebsiteRuntimeEnvironment } from "../app/lib/runtime-env";

type WorkerEnvironment = CloudflareEnv & {
  RESEND_API_KEY?: string;
};

type HtmlRewriterElement = {
  setInnerContent(content: string): void;
};

type HtmlRewriterInstance = {
  on(selector: string, handlers: { element(element: HtmlRewriterElement): void }): HtmlRewriterInstance;
  transform(response: Response): Response;
};

declare const HTMLRewriter: { new(): HtmlRewriterInstance };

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

const VIDEO_ASSET_PATH =
  "/opendesign-landing/assets/kimi-k3-intelligent-frontier-1080p-silent.mp4";
const VIDEO_ASSET_KEY = "kimi-k3-intelligent-frontier-1080p-silent.mp4";

let configuredDatabase: D1DatabaseLike | undefined;
let contentStore: ContentStore | undefined;

const configureBindings = (environment: WorkerEnvironment) => {
  const database: D1DatabaseLike = environment.WEBSITE_CONTENT;
  if (configuredDatabase !== database || !contentStore) {
    configuredDatabase = database;
    contentStore = new D1WebsiteContentStore(database);
    configureWebsiteContentStore(contentStore);
  }
  configureWebsiteRuntimeEnvironment({
    SUB2_API_BASE_URL: environment.SUB2_API_BASE_URL,
    SUB2_PUBLIC_URL: environment.SUB2_PUBLIC_URL,
    AUTH_COOKIE_SECURE: environment.AUTH_COOKIE_SECURE,
    RESEND_API_KEY: environment.RESEND_API_KEY,
    RESEND_FROM: environment.RESEND_FROM,
    RESEND_FROM_NAME: environment.RESEND_FROM_NAME,
    CONTACT_EMAIL_TO: environment.CONTACT_EMAIL_TO,
  });
  return contentStore;
};

const scopesForPath = (pathname: string): ContentScope[] => {
  if (pathname === "/") return ["global", "home"];
  if (pathname === "/login") return ["global", "login"];
  if (pathname === "/register") return ["global", "register"];
  if (pathname === "/contact") return ["global", "contact"];
  if (pathname === "/pricing") return ["global", "pricing"];
  if (pathname === "/pricing-v1") return ["global", "pricing-v1"];
  if (pathname === "/docs" || pathname.startsWith("/docs/")) return ["global", "docs"];
  return ["global"];
};

const injectCurrentContent = async (
  request: Request,
  response: Response,
  store: ContentStore,
) => {
  if (request.method === "HEAD" || !response.ok) return response;
  if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("text/html")) {
    return response;
  }

  const document = await store.read();
  let rewriter = new HTMLRewriter();
  for (const scope of scopesForPath(new URL(request.url).pathname)) {
    const values = document.pages[scope] ?? {};
    for (const field of contentFieldsForScope(scope)) {
      if (!Object.hasOwn(values, field.id)) continue;
      const value = values[field.id];
      rewriter = rewriter.on(`[data-od-id="${field.id}"]`, {
        element(element) {
          element.setInnerContent(value);
        },
      });
    }
  }

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.set("cache-control", "private, no-cache, no-store, max-age=0, must-revalidate");
  headers.set("x-kreeper-runtime", "cloudflare-static");
  return rewriter.transform(new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  }));
};

const copySetCookies = (source: Headers, target: Headers) => {
  const values = (source as Headers & { getSetCookie?: () => string[] }).getSetCookie?.()
    ?? (source.get("set-cookie") ? [source.get("set-cookie") as string] : []);
  for (const value of values) target.append("set-cookie", value);
};

const legacyAdminRedirect = async (request: Request) => {
  const sessionResponse = await getSession(request);
  let location = "/login?next=%2F%3Fedit%3Dcontent";
  if (sessionResponse.ok) {
    const payload = await sessionResponse.clone().json() as { user?: { role?: string } };
    location = payload.user?.role === "admin" ? "/?edit=content" : "/";
  }
  const headers = new Headers({ location });
  copySetCookies(sessionResponse.headers, headers);
  return new Response(null, { status: 307, headers });
};

const routeApi = async (request: Request, pathname: string) => {
  const contentMatch = pathname.match(/^\/api\/admin\/content\/([^/]+)$/);
  if (contentMatch) {
    const context = { params: Promise.resolve({ scope: decodeURIComponent(contentMatch[1]) }) };
    if (request.method === "GET") return getContent(request, context);
    if (request.method === "PUT") return putContent(request, context);
    return new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, PUT" } });
  }

  const handler = apiRoutes.get(`${request.method} ${pathname}`);
  if (handler) return handler(request);
  if (pathname.startsWith("/api/")) return new Response("Not Found", { status: 404 });
  return null;
};

const normalizedObjectRange = (
  range: { offset?: number; length?: number; suffix?: number } | undefined,
  size: number,
) => {
  if (!range) return null;
  if (range.suffix !== undefined) {
    const length = Math.min(range.suffix, size);
    return { offset: size - length, length };
  }
  const offset = range.offset ?? 0;
  return { offset, length: range.length ?? size - offset };
};

const videoHeaders = (object: {
  size: number;
  httpEtag: string;
  writeHttpMetadata(headers: Headers): void;
}) => {
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("content-type", "video/mp4");
  headers.set("etag", object.httpEtag);
  return headers;
};

const rangeNotSatisfiable = async (environment: WorkerEnvironment) => {
  const object = await environment.WEBSITE_MEDIA.head(VIDEO_ASSET_KEY);
  const headers = new Headers({ "accept-ranges": "bytes" });
  if (object) headers.set("content-range", `bytes */${object.size}`);
  return new Response(null, { status: 416, headers });
};

const serveVideoAsset = async (request: Request, environment: WorkerEnvironment) => {
  if (request.method === "HEAD") {
    const object = await environment.WEBSITE_MEDIA.head(VIDEO_ASSET_KEY);
    if (!object) return new Response("Not Found", { status: 404 });
    const headers = videoHeaders(object);
    headers.set("content-length", String(object.size));
    return new Response(null, { headers });
  }

  const requestedRange = request.headers.get("range");
  let object;
  try {
    object = await environment.WEBSITE_MEDIA.get(
      VIDEO_ASSET_KEY,
      requestedRange ? { range: request.headers } : undefined,
    );
  } catch (error) {
    if (requestedRange) return rangeNotSatisfiable(environment);
    throw error;
  }
  if (!object) return new Response("Not Found", { status: 404 });

  const headers = videoHeaders(object);
  const range = normalizedObjectRange(object.range, object.size);
  if (requestedRange && range) {
    headers.set("content-length", String(range.length));
    headers.set(
      "content-range",
      `bytes ${range.offset}-${range.offset + range.length - 1}/${object.size}`,
    );
  } else {
    headers.set("content-length", String(object.size));
  }

  return new Response(object.body, {
    status: requestedRange && range ? 206 : 200,
    headers,
  });
};

const assetRequestFor = (request: Request) => {
  const url = new URL(request.url);
  const wantsRsc = request.headers.get("rsc") === "1" || url.searchParams.has("_rsc");
  if (!wantsRsc) return request;
  url.pathname = url.pathname === "/"
    ? "/index.rsc"
    : `${url.pathname.replace(/\/$/, "")}.rsc`;
  url.search = "";
  return new Request(url, { method: "GET", headers: request.headers });
};

export default {
  async fetch(request: Request, environment: WorkerEnvironment): Promise<Response> {
    const activeContentStore = configureBindings(environment);
    const url = new URL(request.url);
    const apiResponse = await routeApi(request, url.pathname);
    if (apiResponse) return apiResponse;
    if (url.pathname === "/admin") return legacyAdminRedirect(request);
    if (url.pathname === VIDEO_ASSET_PATH && (request.method === "GET" || request.method === "HEAD")) {
      return serveVideoAsset(request, environment);
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    }
    const assetResponse = await environment.ASSETS.fetch(assetRequestFor(request));
    return injectCurrentContent(request, assetResponse, activeContentStore);
  },
};
