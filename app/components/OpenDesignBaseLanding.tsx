import Script from "next/script";
import { parseOpenDesignPage } from "../lib/openDesignPage";
import { getInitialTopbarUser } from "../lib/auth/topbar-session";
import OpenDesignAuthRuntime from "./OpenDesignAuthRuntime";
import OpenDesignGlobeScrollBridge from "./OpenDesignGlobeScrollBridge";
import OpenDesignHomeSlots from "./OpenDesignHomeSlots";
import OpenDesignInlineContentEditor from "./OpenDesignInlineContentEditor";
import OpenDesignMethodMotion from "./OpenDesignMethodMotion";
import OpenDesignSmoothScroll from "./OpenDesignSmoothScroll";

const globeDocumentSource =
  process.env.CLOUDFLARE_STATIC_BUILD === "true"
    ? "/opendesign-landing/anthropic-globe/"
    : "/opendesign-landing/anthropic-globe/index.html";

const injectIntoIndexBody = (body: string) => {
  const heroVisualPattern =
    /<div\s+class=(["'])hero-visual\1\s+data-od-id=(["'])hero-visual\2[^>]*>[\s\S]*?<\/div>/;
  const globeVisual = `<div class="hero-visual" data-od-id="hero-visual"><iframe src="${globeDocumentSource}" title="Kreeper &amp; Co globe brand workbench visual" loading="eager" aria-label="Kreeper &amp; Co globe brand workbench visual"></iframe></div>`;

  const withGlobe = body.replace(heroVisualPattern, globeVisual);
  const heroEnd = "</section>";
  const afterHeroIndex = withGlobe.indexOf(heroEnd);
  const withVideo =
    afterHeroIndex >= 0
      ? `${withGlobe.slice(0, afterHeroIndex + heroEnd.length)}<div data-od-react-slot="video"></div>${withGlobe.slice(
          afterHeroIndex + heroEnd.length,
        )}`
      : withGlobe;
  const workStart = withVideo.indexOf('<section class="work-section');

  return workStart >= 0
    ? `${withVideo.slice(0, workStart)}<div data-od-react-slot="whoweare"></div>${withVideo.slice(workStart)}`
    : withVideo;
};

export default async function OpenDesignBaseLanding() {
  const initialUser = await getInitialTopbarUser();
  const parsed = await parseOpenDesignPage("index", initialUser);
  const body = injectIntoIndexBody(parsed.body);

  return (
    <div className="od-base-page" aria-label={parsed.title ?? "Kreeper & Co Open Design landing base"}>
      <Script id="od-home-scroll-restoration" strategy="beforeInteractive">
        {`if ("scrollRestoration" in history) history.scrollRestoration = "manual";`}
      </Script>
      <OpenDesignSmoothScroll />
      <OpenDesignGlobeScrollBridge />
      <OpenDesignAuthRuntime page="index" initialUser={initialUser} />
      <OpenDesignInlineContentEditor scopes={["global", "home"]} initialUser={initialUser} />
      <link rel="stylesheet" href="/opendesign-landing/css/site.css?v=20260718-2" />
      <Script src="/opendesign-landing/js/lottie.min.js" strategy="beforeInteractive" />
      {parsed.description ? <meta name="description" content={parsed.description} /> : null}
      {parsed.styles.map((style, index) => (
        <style key={`index-style-${index}`} dangerouslySetInnerHTML={{ __html: style }} />
      ))}
      <div className="od-export-home" data-od-export-home dangerouslySetInnerHTML={{ __html: body }} />
      <OpenDesignMethodMotion />
      <OpenDesignHomeSlots />
      {parsed.externalScripts.map((script, index) => (
        <Script
          key={`index-external-script-${index}-${script.src}`}
          src={script.src}
          type={script.type}
          strategy="afterInteractive"
        />
      ))}
      {parsed.inlineScripts.map((script, index) => (
        <Script
          key={`index-inline-script-${index}`}
          id={`od-index-inline-${index}`}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: script.content }}
        />
      ))}
      <Script id="od-index-ready" strategy="afterInteractive">
        {`const revealHome = () => {
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  fontsReady.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.classList.remove("od-home-loading");
    const homePage = document.querySelector(".od-base-page");
    homePage?.classList.remove("od-home-loading");
    homePage?.style.removeProperty("visibility");
  })));
};
if (document.readyState === "complete") revealHome();
else window.addEventListener("load", revealHome, { once: true });`}
      </Script>
    </div>
  );
}
