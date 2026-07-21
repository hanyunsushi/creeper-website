import "server-only";

import { cookies } from "next/headers";

import { getCurrentSub2User, SESSION_COOKIE_NAMES } from "./session";
import type { Sub2User } from "../sub2/types";
import { isCloudflareStaticBuild } from "../cloudflare-static-build";

export type InitialTopbarUser = Pick<Sub2User, "id" | "username" | "email" | "role">;

export async function getInitialTopbarUser(): Promise<InitialTopbarUser | null> {
  if (isCloudflareStaticBuild) return null;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(SESSION_COOKIE_NAMES.access)?.value;
  const refreshToken = cookieStore.get(SESSION_COOKIE_NAMES.refresh)?.value;

  if (!accessToken && !refreshToken) return null;

  try {
    const { user } = await getCurrentSub2User({ accessToken, refreshToken });
    const { id, username, email, role } = user;
    return { id, username, email, role };
  } catch {
    return null;
  }
}
