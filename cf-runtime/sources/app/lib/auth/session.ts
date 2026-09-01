import { requestSub2, Sub2RequestError, type Sub2RequestOptions } from "../sub2/client";
import type { Sub2TokenPair, Sub2User } from "../sub2/types";
import { getWebsiteRuntimeValue } from "../runtime-env";

export const SESSION_COOKIE_NAMES = {
  access: "cc_access_token",
  refresh: "cc_refresh_token",
  twoFactor: "cc_2fa_token",
} as const;

export type CookieOptions = {
  httpOnly: boolean;
  sameSite: "lax";
  secure: boolean;
  path: string;
  maxAge?: number;
};

export type CookieWriter = {
  set(name: string, value: string, options: CookieOptions): void;
};

export type CookieReader = {
  get(name: string): { value: string } | undefined;
};

export type Sub2Transport = <T>(path: string, options?: Sub2RequestOptions) => Promise<T>;

const refreshes = new Map<string, Promise<Sub2TokenPair>>();

const cookieOptions = (maxAge?: number): CookieOptions => ({
  httpOnly: true,
  sameSite: "lax",
  secure: getWebsiteRuntimeValue("AUTH_COOKIE_SECURE") === "true",
  path: "/",
  ...(maxAge === undefined ? {} : { maxAge }),
});

export function writeSessionCookies(
  writer: CookieWriter,
  tokens: Sub2TokenPair,
  remember: boolean,
) {
  writer.set(
    SESSION_COOKIE_NAMES.access,
    tokens.access_token,
    cookieOptions(remember ? tokens.expires_in : undefined),
  );
  if (tokens.refresh_token) {
    writer.set(
      SESSION_COOKIE_NAMES.refresh,
      tokens.refresh_token,
      cookieOptions(remember ? 60 * 60 * 24 * 30 : undefined),
    );
  }
}

export function clearSessionCookies(writer: CookieWriter) {
  writer.set(SESSION_COOKIE_NAMES.access, "", cookieOptions(0));
  writer.set(SESSION_COOKIE_NAMES.refresh, "", cookieOptions(0));
  writer.set(SESSION_COOKIE_NAMES.twoFactor, "", cookieOptions(0));
}

export function writeTwoFactorCookie(writer: CookieWriter, tempToken: string) {
  writer.set(SESSION_COOKIE_NAMES.twoFactor, tempToken, cookieOptions(300));
}

export function clearTwoFactorCookie(writer: CookieWriter) {
  writer.set(SESSION_COOKIE_NAMES.twoFactor, "", cookieOptions(0));
}

export function readSessionCookies(reader: CookieReader) {
  return {
    accessToken: reader.get(SESSION_COOKIE_NAMES.access)?.value,
    refreshToken: reader.get(SESSION_COOKIE_NAMES.refresh)?.value,
    twoFactorToken: reader.get(SESSION_COOKIE_NAMES.twoFactor)?.value,
  };
}

export function refreshSub2Tokens(
  refreshToken: string,
  transport: Sub2Transport = requestSub2,
) {
  const existing = refreshes.get(refreshToken);
  if (existing) return existing;

  const pending = transport<Sub2TokenPair>("/auth/refresh", {
    method: "POST",
    body: { refresh_token: refreshToken },
  }).finally(() => refreshes.delete(refreshToken));
  refreshes.set(refreshToken, pending);
  return pending;
}

export async function getCurrentSub2User({
  accessToken,
  refreshToken,
  transport = requestSub2,
}: {
  accessToken?: string;
  refreshToken?: string;
  transport?: Sub2Transport;
}): Promise<{ user: Sub2User; tokens?: Sub2TokenPair }> {
  if (!accessToken) {
    if (!refreshToken) {
      throw new Sub2RequestError(401, "Not authenticated");
    }
    const tokens = await refreshSub2Tokens(refreshToken, transport);
    const user = await transport<Sub2User>("/auth/me", { token: tokens.access_token });
    return { user, tokens };
  }

  try {
    const user = await transport<Sub2User>("/auth/me", { token: accessToken });
    return { user };
  } catch (error) {
    if (!(error instanceof Sub2RequestError) || error.status !== 401 || !refreshToken) {
      throw error;
    }
  }

  const tokens = await refreshSub2Tokens(refreshToken, transport);
  const user = await transport<Sub2User>("/auth/me", { token: tokens.access_token });
  return { user, tokens };
}
