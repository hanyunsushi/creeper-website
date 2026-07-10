import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestCookie, parseJson, routeError } from "../../../lib/auth/route-utils";
import {
  getCurrentSub2User,
  SESSION_COOKIE_NAMES,
  writeSessionCookies,
  type CookieWriter,
} from "../../../lib/auth/session";
import { requestSub2 } from "../../../lib/sub2/client";
import type { Sub2User } from "../../../lib/sub2/types";

const usernameInput = z.object({ username: z.string().trim().min(1).max(80) });

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, usernameInput);
    const current = await getCurrentSub2User({
      accessToken: getRequestCookie(request, SESSION_COOKIE_NAMES.access),
      refreshToken: getRequestCookie(request, SESSION_COOKIE_NAMES.refresh),
    });
    const accessToken = current.tokens?.access_token
      ?? getRequestCookie(request, SESSION_COOKIE_NAMES.access);
    const user = await requestSub2<Sub2User>("/user", {
      method: "PUT",
      token: accessToken,
      body: input,
    });
    const response = NextResponse.json({ authenticated: true, user });
    if (current.tokens) {
      writeSessionCookies(response.cookies as unknown as CookieWriter, current.tokens, true);
    }
    return response;
  } catch (error) {
    return routeError(error);
  }
}
