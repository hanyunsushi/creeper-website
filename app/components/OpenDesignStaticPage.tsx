import Script from "next/script";
import { DocsArticleSlug } from "../lib/docsArticles";
import { OpenDesignPageName, parseOpenDesignPage } from "../lib/openDesignPage";
import { getInitialTopbarUser } from "../lib/auth/topbar-session";
import { isContentScope, type ContentScope } from "../lib/content/types";
import OpenDesignAuthRuntime from "./OpenDesignAuthRuntime";
import OpenDesignInlineContentEditor from "./OpenDesignInlineContentEditor";
import OpenDesignStaticPageRuntime from "./OpenDesignStaticPageRuntime";

export type OpenDesignStaticPageName = Exclude<OpenDesignPageName, "index">;

const contentScopesForPage = (page: OpenDesignStaticPageName): ContentScope[] =>
  isContentScope(page) ? ["global", page] : ["global"];

export default async function OpenDesignStaticPage({
  page,
  docsArticle,
}: {
  page: OpenDesignStaticPageName;
  docsArticle?: DocsArticleSlug;
}) {
  const initialUser = await getInitialTopbarUser();
  const parsed = await parseOpenDesignPage(page, initialUser);

  return (
    <div
      className={`od-static-page od-static-page--${page}`}
      aria-label={parsed.title ?? `Open Design ${page} page`}
      data-od-static-page={page}
      data-docs-article-page={page === "docs" ? docsArticle ?? "handbook" : undefined}
    >
      <OpenDesignStaticPageRuntime page={page} />
      <OpenDesignAuthRuntime page={page} initialUser={initialUser} />
      {initialUser?.role === "admin" ? <OpenDesignInlineContentEditor scopes={contentScopesForPage(page)} initialUser={initialUser} /> : null}
      <link rel="stylesheet" href="/opendesign-landing/css/site.css?v=20260718-2" />
      <Script src="/opendesign-landing/js/lottie.min.js" strategy="beforeInteractive" />
      {parsed.description ? <meta name="description" content={parsed.description} /> : null}
      {parsed.styles.map((style, index) => (
        <style key={`${page}-style-${index}`} dangerouslySetInnerHTML={{ __html: style }} />
      ))}
      <div dangerouslySetInnerHTML={{ __html: parsed.body }} />
      {parsed.externalScripts.map((script, index) => (
        <Script
          key={`${page}-external-script-${index}-${script.src}`}
          src={script.src}
          type={script.type}
          strategy="afterInteractive"
        />
      ))}
      {parsed.inlineScripts.map((script, index) => (
        <Script
          key={`${page}-inline-script-${index}`}
          id={`od-static-${page}-inline-${index}`}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: script.content }}
        />
      ))}
      <Script id={`od-static-${page}-ready`} strategy="afterInteractive">
        {`window.dispatchEvent(new Event("page-component-ready"));`}
      </Script>
    </div>
  );
}
