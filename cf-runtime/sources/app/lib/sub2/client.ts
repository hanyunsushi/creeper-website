import type { Sub2Envelope } from "./types";
import { getWebsiteRuntimeValue } from "../runtime-env";

export type Sub2Fetch = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response>;

export type Sub2RequestOptions = {
  baseUrl?: string;
  method?: string;
  body?: unknown;
  token?: string;
  headers?: HeadersInit;
  timeoutMs?: number;
  fetchImpl?: Sub2Fetch;
};

export class Sub2RequestError extends Error {
  readonly status: number;
  readonly reason?: string;
  readonly metadata?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    reason?: string,
    metadata?: Record<string, string>,
  ) {
    super(message);
    this.name = "Sub2RequestError";
    this.status = status;
    this.reason = reason;
    this.metadata = metadata;
  }
}

export const getSub2ApiBaseUrl = () =>
  (getWebsiteRuntimeValue("SUB2_API_BASE_URL") || "http://127.0.0.1:8080/api/v1").replace(/\/$/, "");

export const getSub2PublicUrl = () =>
  (getWebsiteRuntimeValue("SUB2_PUBLIC_URL") || "http://127.0.0.1:8080").replace(/\/$/, "");

export async function requestSub2<T>(
  path: string,
  options: Sub2RequestOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined) {
    headers.set("content-type", "application/json");
  }
  if (options.token) {
    headers.set("authorization", `Bearer ${options.token}`);
  }

  let response: Response;
  try {
    response = await (options.fetchImpl ?? fetch)(
      `${options.baseUrl ?? getSub2ApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`,
      {
        method: options.method ?? (options.body === undefined ? "GET" : "POST"),
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        cache: "no-store",
        signal: AbortSignal.timeout(options.timeoutMs ?? 10_000),
      },
    );
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Kreeper & AI 服务请求超时"
      : "Kreeper & AI 服务暂不可用";
    throw new Sub2RequestError(503, message);
  }

  let envelope: Sub2Envelope<T> | undefined;
  try {
    envelope = (await response.json()) as Sub2Envelope<T>;
  } catch {
    throw new Sub2RequestError(
      response.ok ? 502 : response.status,
      response.ok ? "Kreeper & AI 服务返回无效响应" : "Kreeper & AI 服务请求失败",
    );
  }

  if (!response.ok || envelope.code !== 0 || envelope.data === undefined) {
    throw new Sub2RequestError(
      response.status,
      envelope.message || "Kreeper & AI 服务请求失败",
      envelope.reason,
      envelope.metadata,
    );
  }

  return envelope.data;
}
