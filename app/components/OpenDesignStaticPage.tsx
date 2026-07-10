import Script from "next/script";
import { OpenDesignPageName, parseOpenDesignPage } from "../lib/openDesignPage";
import OpenDesignAuthRuntime from "./OpenDesignAuthRuntime";
import OpenDesignStaticPageRuntime from "./OpenDesignStaticPageRuntime";

export type OpenDesignStaticPageName = Exclude<OpenDesignPageName, "index">;

export default async function OpenDesignStaticPage({ page }: { page: OpenDesignStaticPageName }) {
  const parsed = await parseOpenDesignPage(page);

  return (
    <div
      className={`od-static-page od-static-page--${page}`}
      aria-label={parsed.title ?? `Open Design ${page} page`}
      data-od-static-page={page}
    >
      <OpenDesignStaticPageRuntime page={page} />
      <OpenDesignAuthRuntime page={page} />
      <link rel="stylesheet" href="/opendesign-landing/css/site.css" />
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
