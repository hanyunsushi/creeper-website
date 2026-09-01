import { ZodError, type ZodType } from "zod";

import { Sub2RequestError } from "../sub2/client";
import type { CookieOptions, CookieWriter } from "./session";

export type WebsiteJsonResponse = Response & { cookies: CookieWriter };

const serializeCookie = (name: string, value: string, options: CookieOptions) => {
  const attributes = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${options.path}`,
    options.httpOnly ? "HttpOnly" : "",
    options.secure ? "Secure" : "",
    `SameSite=${options.sameSite[0].toUpperCase()}${options.sameSite.slice(1)}`,
    options.maxAge === undefined ? "" : `Max-Age=${Math.max(0, Math.floor(options.maxAge))}`,
  ];
  return attributes.filter(Boolean).join("; ");
};

export function jsonResponse(
  body: unknown,
  init: ResponseInit = {},
): WebsiteJsonResponse {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json; charset=utf-8");
  const response = new Response(JSON.stringify(body), { ...init, headers }) as WebsiteJsonResponse;
  response.cookies = {
    set(name, value, options) {
      response.headers.append("set-cookie", serializeCookie(name, value, options));
    },
  };
  return response;
}

export class WebsiteRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "WebsiteRequestError";
  }
}

const firstForwardedValue = (value: string | null) =>
  value?.split(",", 1)[0]?.trim() || undefined;

const requestOrigins = (request: Request) => {
  const url = new URL(request.url);
  const origins = new Set([url.origin]);
  const protocol = firstForwardedValue(request.headers.get("x-forwarded-proto"))
    || url.protocol.replace(/:$/, "");
  const hosts = [
    firstForwardedValue(request.headers.get("x-forwarded-host")),
    request.headers.get("host")?.trim() || undefined,
  ];

  for (const host of hosts) {
    if (!host) continue;
    try {
      origins.add(new URL(`${protocol}://${host}`).origin);
    } catch {
      // Invalid proxy headers never become an allowed origin.
    }
  }
  return origins;
};

export function assertSameOriginJson(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new WebsiteRequestError(415, "JSON request required");
  }

  const origin = request.headers.get("origin");
  if (origin && !requestOrigins(request).has(origin)) {
    throw new WebsiteRequestError(403, "Cross-origin request rejected");
  }
}

export async function parseJson<T>(request: Request, schema: ZodType<T>) {
  assertSameOriginJson(request);
  return schema.parse(await request.json());
}

export function getRequestCookie(request: Request, name: string) {
  const raw = request.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === name) {
      return decodeURIComponent(part.slice(separator + 1).trim());
    }
  }
  return undefined;
}

export function routeError(error: unknown) {
  if (error instanceof Sub2RequestError) {
    return jsonResponse(
      {
        error: error.message,
        ...(error.reason ? { reason: error.reason } : {}),
        ...(error.metadata ? { metadata: error.metadata } : {}),
      },
      { status: error.status >= 400 && error.status <= 599 ? error.status : 502 },
    );
  }
  if (error instanceof WebsiteRequestError) {
    return jsonResponse({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError || error instanceof SyntaxError) {
    return jsonResponse({ error: "Invalid request" }, { status: 400 });
  }
  return jsonResponse({ error: "Internal server error" }, { status: 500 });
}
