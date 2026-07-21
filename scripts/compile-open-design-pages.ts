import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { load } from "cheerio";

import { contentFieldsForScope } from "../app/lib/content/schema";
import { extractContentDefaults } from "../app/lib/content/render";
import type { ContentScope } from "../app/lib/content/types";
import {
  CANONICAL_TOPBAR,
  OPEN_DESIGN_ACCOUNT_MARKER,
  OPEN_DESIGN_SUB2_URL_MARKER,
  OPEN_DESIGN_TOPBAR_MARKER,
  defaultBodyForPage,
  extractAll,
  getCanonicalTopbarMarkup,
  getPageTopbarMarkup,
  openDesignPages,
  pageScope,
  rewriteOpenDesignHtml,
  rewriteOpenDesignPath,
  scopeDocumentSelectors,
  type CanonicalTopbarUser,
  type CompiledOpenDesignPage,
  type OpenDesignPageName,
} from "../app/lib/openDesignPage";

const sourceDirectory = path.join(process.cwd(), "public", "opendesign-landing");
const outputDirectory = path.join(process.cwd(), "app", "generated", "compiled-open-design");

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const addContentMarkers = (html: string, scopes: ContentScope[]) => {
  let result = html;
  for (const scope of scopes) {
    for (const field of contentFieldsForScope(scope)) {
      const id = escapeRegExp(field.id);
      const element = new RegExp(
        `(<([a-z][\\w:-]*)\\b[^>]*\\bdata-od-id=(["'])${id}\\3[^>]*>)([\\s\\S]*?)(<\\/\\2>)`,
        "gi",
      );
      result = result.replace(
        element,
        `$1<!--OD_CONTENT:${scope}:${field.id}-->$4<!--/OD_CONTENT-->$5`,
      );
    }
  }
  return result;
};

const serializeFragment = (html: string) => load(html, {}, false).html();

const templateUser = (role: CanonicalTopbarUser["role"]): CanonicalTopbarUser => ({
  id: 0,
  username: OPEN_DESIGN_ACCOUNT_MARKER,
  email: "",
  role,
});

const compileTopbar = (page: OpenDesignPageName, user?: CanonicalTopbarUser) =>
  addContentMarkers(
    serializeFragment(getPageTopbarMarkup(
      page,
      getCanonicalTopbarMarkup(user, OPEN_DESIGN_SUB2_URL_MARKER),
    )),
    ["global"],
  );

const compilePage = async (page: OpenDesignPageName): Promise<CompiledOpenDesignPage> => {
  const html = await readFile(path.join(sourceDirectory, openDesignPages[page]), "utf8");
  const head = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
  const rawBody = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? html;
  const title = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const description = head.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["'][^>]*>/i)?.[1]?.trim();
  const rawStyles = [
    ...extractAll(head, /<style[^>]*>([\s\S]*?)<\/style>/gi),
    ...extractAll(rawBody, /<style[^>]*>([\s\S]*?)<\/style>/gi),
  ].map((match) => match[1]);
  const styles = rawStyles.map((style) => scopeDocumentSelectors(rewriteOpenDesignHtml(style), page));
  const externalScripts = [
    ...extractAll(head, /<script\b([^>]*)\bsrc=["']([^"']+)["'][^>]*><\/script>/gi),
    ...extractAll(rawBody, /<script\b([^>]*)\bsrc=["']([^"']+)["'][^>]*><\/script>/gi),
  ].map((match) => ({
    src: rewriteOpenDesignPath(match[2]),
    type: match[1].match(/\btype=["']([^"']+)["']/i)?.[1],
  }));
  const inlineScripts = extractAll(
    rawBody,
    /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi,
  ).map((match) => ({ content: match[1] }));

  const anonymousTopbar = serializeFragment(getPageTopbarMarkup(page, CANONICAL_TOPBAR));
  const serializedBody = serializeFragment(defaultBodyForPage(page, rawBody));
  const scope = pageScope(page);
  const scopes: ContentScope[] = scope ? ["global", scope] : ["global"];
  const defaults: CompiledOpenDesignPage["defaults"] = {};
  const defaultBody = defaultBodyForPage(page, rawBody);
  for (const contentScope of scopes) {
    defaults[contentScope] = extractContentDefaults(defaultBody, contentScope);
  }

  return {
    title,
    description,
    styles,
    externalScripts,
    inlineScripts,
    bodyTemplate: addContentMarkers(
      serializedBody.includes(anonymousTopbar)
        ? serializedBody.replace(anonymousTopbar, OPEN_DESIGN_TOPBAR_MARKER)
        : serializedBody,
      scopes,
    ),
    topbars: {
      anonymous: compileTopbar(page),
      user: compileTopbar(page, templateUser("user")),
      admin: compileTopbar(page, templateUser("admin")),
    },
    defaults,
  };
};

const main = async () => {
  await mkdir(outputDirectory, { recursive: true });
  const contentDefaults: Partial<Record<ContentScope, Record<string, string>>> = {};
  for (const page of Object.keys(openDesignPages) as OpenDesignPageName[]) {
    const compiled = await compilePage(page);
    for (const [scope, defaults] of Object.entries(compiled.defaults)) {
      if (defaults) {
        contentDefaults[scope as ContentScope] = {
          ...(contentDefaults[scope as ContentScope] ?? {}),
          ...defaults,
        };
      }
    }
    const output = `${JSON.stringify(compiled)}\n`;
    await writeFile(path.join(outputDirectory, `${page}.json`), output, "utf8");
  }
  await writeFile(
    path.join(outputDirectory, "content-defaults.json"),
    `${JSON.stringify(contentDefaults)}\n`,
    "utf8",
  );
};

void main();
