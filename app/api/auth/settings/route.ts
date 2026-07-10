import { NextResponse } from "next/server";

import { getSub2PublicUrl, requestSub2 } from "../../../lib/sub2/client";
import type { Sub2PublicSettings } from "../../../lib/sub2/types";
import { routeError } from "../../../lib/auth/route-utils";

export async function GET() {
  try {
    const settings = await requestSub2<Sub2PublicSettings>("/settings/public");
    return NextResponse.json({ ...settings, sub2_public_url: getSub2PublicUrl() });
  } catch (error) {
    return routeError(error);
  }
}
