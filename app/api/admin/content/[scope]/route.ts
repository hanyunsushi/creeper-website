import { NextResponse } from "next/server";
import { z } from "zod";

import { getLiveAdminFromRequest } from "../../../../lib/auth/admin";
import { parseJson, routeError, WebsiteRequestError } from "../../../../lib/auth/route-utils";
import { writeSessionCookies, type CookieWriter } from "../../../../lib/auth/session";
import { contentFieldsForScope } from "../../../../lib/content/schema";
import { websiteContentStore } from "../../../../lib/content/store";
import { isContentScope } from "../../../../lib/content/types";
import { getOpenDesignContentDefaults } from "../../../../lib/openDesignPage";

type RouteContext = { params: Promise<{ scope: string }> };

const updateInput = z.object({
  overrides: z.record(z.string(), z.union([z.string(), z.null()])),
});

const resolveScope = async (context: RouteContext) => {
  const { scope } = await context.params;
  if (!isContentScope(scope)) throw new WebsiteRequestError(404, "Unknown content scope");
  return scope;
};

const contentPayload = async (scope: Awaited<ReturnType<typeof resolveScope>>) => {
  const document = await websiteContentStore.read();
  const defaults = getOpenDesignContentDefaults(scope);
  const overrides = document.pages[scope] ?? {};
  return {
    scope,
    fields: contentFieldsForScope(scope).map((field) => ({
      ...field,
      defaultValue: defaults[field.id] ?? "",
      overrideValue: Object.hasOwn(overrides, field.id) ? overrides[field.id] : null,
      value: Object.hasOwn(overrides, field.id) ? overrides[field.id] : defaults[field.id] ?? "",
    })),
    updatedAt: document.updatedAt,
    updatedBy: document.updatedBy,
  };
};

const withRotatedCookies = (
  response: NextResponse,
  tokens: Awaited<ReturnType<typeof getLiveAdminFromRequest>>["tokens"],
) => {
  if (tokens) {
    writeSessionCookies(response.cookies as unknown as CookieWriter, tokens, true);
  }
  return response;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const scope = await resolveScope(context);
    const admin = await getLiveAdminFromRequest(request);
    return withRotatedCookies(NextResponse.json(await contentPayload(scope)), admin.tokens);
  } catch (error) {
    return routeError(error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const scope = await resolveScope(context);
    const input = await parseJson(request, updateInput);
    const admin = await getLiveAdminFromRequest(request);
    await websiteContentStore.writeScope(scope, input.overrides, {
      id: admin.user.id,
      username: admin.user.username,
    });
    return withRotatedCookies(NextResponse.json(await contentPayload(scope)), admin.tokens);
  } catch (error) {
    return routeError(error);
  }
}
