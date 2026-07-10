import { NextResponse } from "next/server";
import { z } from "zod";

import { registerWithSub2 } from "../../../lib/auth/flows";
import { parseJson, routeError } from "../../../lib/auth/route-utils";
import { writeSessionCookies, type CookieWriter } from "../../../lib/auth/session";

const registerInput = z
  .object({
    username: z.string().trim().min(1).max(80),
    email: z.string().trim().email(),
    password: z.string().min(6),
    confirm: z.string().min(6),
    verify_code: z.string().trim().optional(),
    turnstile_token: z.string().optional(),
    promo_code: z.string().trim().optional(),
    invitation_code: z.string().trim().optional(),
    aff_code: z.string().trim().optional(),
    remember: z.boolean().default(true),
  })
  .refine((value) => value.password === value.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

export async function POST(request: Request) {
  try {
    const { confirm: _confirm, ...input } = await parseJson(request, registerInput);
    const result = await registerWithSub2(input);
    const response = NextResponse.json({
      authenticated: true,
      user: result.user,
      username_sync_pending: result.usernameSyncPending,
      ...(result.usernameSyncPending ? { requested_username: result.requestedUsername } : {}),
    });
    writeSessionCookies(
      response.cookies as unknown as CookieWriter,
      result.tokens,
      result.remember,
    );
    return response;
  } catch (error) {
    return routeError(error);
  }
}
