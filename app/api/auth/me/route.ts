import { NextResponse } from "next/server";

import { getRequestCookie, routeError } from "../../../lib/auth/route-utils";
import {
  clearSessionCookies,
  getCurrentSub2User,
  SESSION_COOKIE_NAMES,
  writeSessionCookies,
  type CookieWriter,
} from "../../../lib/auth/session";
import { Sub2RequestError } from "../../../lib/sub2/client";

export async function GET(request: Request) {
  try {
    const result = await getCurrentSub2User({
      accessToken: getRequestCookie(request, SESSION_COOKIE_NAMES.access),
      refreshToken: getRequestCookie(request, SESSION_COOKIE_NAMES.refresh),
    });
    const response = NextResponse.json({ authenticated: true, user: result.user });
    if (result.tokens) {
      writeSessionCookies(response.cookies as unknown as CookieWriter, result.tokens, true);
    }
    return response;
  } catch (error) {
    const response = routeError(error);
    if (error instanceof Sub2RequestError && error.status === 401) {
      clearSessionCookies(response.cookies as unknown as CookieWriter);
    }
    return response;
  }
}
