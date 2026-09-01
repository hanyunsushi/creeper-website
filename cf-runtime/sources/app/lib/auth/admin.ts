import type { Sub2User } from "../sub2/types";
import { getRequestCookie, WebsiteRequestError } from "./route-utils";
import {
  getCurrentSub2User,
  SESSION_COOKIE_NAMES,
} from "./session";

export function requireAdminUser(user: Sub2User) {
  if (user.role !== "admin") {
    throw new WebsiteRequestError(403, "Administrator access required");
  }
  return user;
}

export async function getLiveAdminFromRequest(request: Request) {
  const current = await getCurrentSub2User({
    accessToken: getRequestCookie(request, SESSION_COOKIE_NAMES.access),
    refreshToken: getRequestCookie(request, SESSION_COOKIE_NAMES.refresh),
  });
  return { ...current, user: requireAdminUser(current.user) };
}
