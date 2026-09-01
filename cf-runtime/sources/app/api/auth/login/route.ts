import { z } from "zod";

import { loginWithSub2, toPublicAuthPayload } from "../../../lib/auth/flows";
import { jsonResponse, parseJson, routeError } from "../../../lib/auth/route-utils";
import {
  writeSessionCookies,
  writeTwoFactorCookie,
} from "../../../lib/auth/session";

const loginInput = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  agreement_accepted: z.literal(true),
  turnstile_token: z.string().optional(),
  remember: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const result = await loginWithSub2(await parseJson(request, loginInput));
    const response = jsonResponse(toPublicAuthPayload(result));
    const writer = response.cookies;
    if (result.kind === "two-factor") {
      if (!result.tempToken) throw new Error("Kreeper & AI 未返回临时双重验证凭据");
      writeTwoFactorCookie(writer, result.tempToken);
    } else {
      writeSessionCookies(writer, result.tokens, result.remember);
    }
    return response;
  } catch (error) {
    return routeError(error);
  }
}
