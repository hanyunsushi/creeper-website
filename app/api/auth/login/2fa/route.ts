import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestCookie, parseJson, routeError, WebsiteRequestError } from "../../../../lib/auth/route-utils";
import {
  clearTwoFactorCookie,
  SESSION_COOKIE_NAMES,
  writeSessionCookies,
  type CookieWriter,
} from "../../../../lib/auth/session";
import { requestSub2 } from "../../../../lib/sub2/client";
import type { Sub2AuthResponse } from "../../../../lib/sub2/types";

const twoFactorInput = z.object({
  totp_code: z.string().trim().min(6).max(8),
  remember: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, twoFactorInput);
    const tempToken = getRequestCookie(request, SESSION_COOKIE_NAMES.twoFactor);
    if (!tempToken) throw new WebsiteRequestError(401, "Two-factor session expired");
    const result = await requestSub2<Sub2AuthResponse>("/auth/login/2fa", {
      method: "POST",
      body: { temp_token: tempToken, totp_code: input.totp_code },
    });
    const response = NextResponse.json({ authenticated: true, user: result.user });
    const writer = response.cookies as unknown as CookieWriter;
    writeSessionCookies(writer, result, input.remember);
    clearTwoFactorCookie(writer);
    return response;
  } catch (error) {
    return routeError(error);
  }
}
