import { z } from "zod";

import { jsonResponse, parseJson, routeError } from "../../../lib/auth/route-utils";
import { requestSub2 } from "../../../lib/sub2/client";

const sendCodeInput = z.object({
  email: z.string().trim().email(),
  turnstile_token: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, sendCodeInput);
    const result = await requestSub2<{ message: string; countdown: number }>(
      "/auth/send-verify-code",
      { method: "POST", body: input },
    );
    return jsonResponse(result);
  } catch (error) {
    return routeError(error);
  }
}
