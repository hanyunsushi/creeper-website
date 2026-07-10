import { NextResponse } from "next/server";

import { getRequestCookie, parseJson, routeError } from "../../../lib/auth/route-utils";
import {
  clearSessionCookies,
  SESSION_COOKIE_NAMES,
  type CookieWriter,
} from "../../../lib/auth/session";
import { requestSub2 } from "../../../lib/sub2/client";
import { z } from "zod";

export async function POST(request: Request) {
  try {
    await parseJson(request, z.object({}).passthrough());
    const refreshToken = getRequestCookie(request, SESSION_COOKIE_NAMES.refresh);
    if (refreshToken) {
      try {
        await requestSub2("/auth/logout", {
          method: "POST",
          body: { refresh_token: refreshToken },
        });
      } catch {
        // Local logout must still complete when Sub2 is temporarily unavailable.
      }
    }
    const response = NextResponse.json({ authenticated: false });
    clearSessionCookies(response.cookies as unknown as CookieWriter);
    return response;
  } catch (error) {
    return routeError(error);
  }
}
