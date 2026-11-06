import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const join = (file) => path.join(root, file);
const read = (file) => readFileSync(join(file), "utf8");

const checkOrder = (source, snippets) =>
  snippets.every((snippet) => source.includes(snippet)) &&
  snippets.every((snippet, index) => index === 0 || source.indexOf(snippets[index - 1]) < source.indexOf(snippet));

const openDesignRoutes = [
  ["contact", "contact.html"],
  ["team", "team.html"],
  ["docs", "docs.html"],
  ["pricing", "pricing.html"],
  ["pricing-v1", "pricing-v1.html"],
  ["login", "login.html"],
  ["register", "register.html"],
  ["example", "example.html"],
  ["globe", "globe.html"],
];

const routePageFile = (route) => `app/${route}/page.tsx`;

const landingHtmlFiles = [
  "public/opendesign-landing/index.html",
  ...openDesignRoutes.map(([, file]) => `public/opendesign-landing/${file}`),
];

const extractTopbar = (source) =>
  source.match(/<(header|div)\b[^>]*data-od-id=(["'])topbar\2[^>]*>[\s\S]*?<\/\1>/i)?.[0] ?? "";

const globeAssetPaths = (html) => ({
  script: html.match(/<script[^>]+src="\.\/assets\/([^"'?]+\.js)(?:\?[^"']*)?"/)?.[1],
  stylesheet: html.match(/<link[^>]+href="\.\/assets\/([^"'?]+\.css)(?:\?[^"']*)?"/)?.[1],
});

const checks = [
  {
    name: "homepage is directly based on the Open Design landing component",
    pass: () => {
      const page = read("app/page.tsx");
      return (
        page.includes('import OpenDesignBaseLanding from "./components/OpenDesignBaseLanding"') &&
        page.includes("return OpenDesignBaseLanding()") &&
        !page.includes("OpenDesignLandingSections") &&
        !page.includes("VideoScrollPlayer") &&
        !page.includes("CinematicLandingLead") &&
        !page.includes("StudioFooter") &&
        !page.includes("AnthropicHomeSections")
      );
    },
  },
  {
    name: "full Open Design export is copied into public assets",
    pass: () =>
      [
        "public/opendesign-landing/index.html",
        "public/opendesign-landing/contact.html",
        "public/opendesign-landing/team.html",
        "public/opendesign-landing/docs.html",
        "public/opendesign-landing/pricing.html",
        "public/opendesign-landing/pricing-v1.html",
        "public/opendesign-landing/login.html",
        "public/opendesign-landing/register.html",
        "public/opendesign-landing/example.html",
        "public/opendesign-landing/globe.html",
        "public/opendesign-landing/css/site.css",
        "public/opendesign-landing/js/site.js",
        "public/opendesign-landing/assets/hero.png",
        "public/opendesign-landing/assets/about.png",
        "public/opendesign-landing/assets/capabilities.png",
        "public/opendesign-landing/assets/work-1.png",
        "public/opendesign-landing/assets/work-2.png",
      ].every((file) => existsSync(join(file))),
  },
  {
    name: "Open Design static renderer reads exported pages and rewrites resources",
    pass: () => {
      const renderer = read("app/components/OpenDesignStaticPage.tsx");
      const parser = read("app/lib/openDesignPage.ts");
      const compiler = read("scripts/compile-open-design-pages.ts");
      return (
        compiler.includes('"public", "opendesign-landing"') &&
        parser.includes("contact: \"contact.html\"") &&
        parser.includes("\"pricing-v1\": \"pricing-v1.html\"") &&
        compiler.includes("readFile") &&
        compiler.includes("rewriteOpenDesignHtml") &&
        parser.includes("compiled-open-design") &&
        !parser.includes("node:fs") &&
        renderer.includes("dangerouslySetInnerHTML") &&
        renderer.includes("next/script") &&
        renderer.includes("page-component-ready")
      );
    },
  },
  {
    name: "all exported Open Design pages replace their Next routes",
    pass: () =>
      openDesignRoutes.every(([route]) => {
        const source = read(routePageFile(route));
        return source.includes("OpenDesignStaticPage") && source.includes(`page: "${route}"`);
      }),
  },
  {
    name: "team page uses the Open Design static route without the old project structure",
    pass: () => {
      const source = read("app/team/page.tsx");
      return (
        source.includes("OpenDesignStaticPage") &&
        source.includes('page: "team"') &&
        !source.includes("redirect(") &&
        !source.includes("DiagonalSlider") &&
        !source.includes("ProcessCards") &&
        !source.includes("StudioFooter")
      );
    },
  },
  {
    name: "legacy React header system is removed from the global layout",
    pass: () => {
      const source = read("app/layout.tsx");
      return (
        !existsSync(join("app/components/HeaderWrapper.tsx")) &&
        !existsSync(join("app/components/Header.tsx")) &&
        !source.includes("HeaderWrapper") &&
        !source.includes("HeaderVisibilityProvider")
      );
    },
  },
  {
    name: "Open Design base keeps exported landing sections",
    pass: () => {
      const source = read("app/components/OpenDesignBaseLanding.tsx");
      const exported = read("public/opendesign-landing/index.html");
      return (
        source.includes('parseOpenDesignPage("index", initialUser)') &&
        source.includes("getInitialTopbarUser") &&
        source.includes('href="/opendesign-landing/css/site.css?v=20260718-2"') &&
        source.includes("dangerouslySetInnerHTML") &&
        source.includes("data-od-react-slot=\"video\"") &&
        source.includes("data-od-react-slot=\"whoweare\"") &&
        [
          'data-od-id="hero"',
          'data-od-id="stance"',
          'data-od-id="pillars"',
          'data-od-id="services"',
          'data-od-id="method"',
          'data-od-id="work"',
          'data-od-id="cta-band"',
          'data-od-id="footer"',
        ].every((snippet) => exported.includes(snippet))
      );
    },
  },
  {
    name: "homepage Open Design links route through Next pages instead of raw html files",
    pass: () => {
      const source = read("app/lib/openDesignPage.ts");
      return (
        source.includes('"pricing.html": "/pricing"') &&
        source.includes('"login.html": "/login"') &&
        source.includes('"register.html": "/register"') &&
        !source.includes("`/opendesign-landing/${name}`;")
      );
    },
  },
  {
    name: "Open Design routes share one canonical nav while page titles align with their left rails",
    pass: () => {
      const parser = read("app/lib/openDesignPage.ts");
      const topbarStart = parser.indexOf("const CANONICAL_TOPBAR");
      const topbarEnd = parser.indexOf("const CANONICAL_FOOTER");
      const topbar = topbarStart >= 0 && topbarEnd > topbarStart ? parser.slice(topbarStart, topbarEnd) : "";
      const sourceTopbars = landingHtmlFiles.map((file) => extractTopbar(read(file))).filter(Boolean);
      return (
        parser.includes("const CANONICAL_TOPBAR") &&
        topbar.includes('href="/#method"') &&
        /<button\b(?=[^>]*type="button")(?=[^>]*data-od-id="nav-services-trigger")[^>]*>/.test(topbar) &&
        topbar.includes('href="/pricing"') &&
        topbar.includes('href="/docs"') &&
        topbar.includes('href="/contact"') &&
        topbar.includes('href="/login"') &&
        topbar.includes("登陆") &&
        topbar.includes('href="/contact" data-od-id="nav-register-label"') &&
        topbar.includes("开始合作") &&
        topbar.includes("nav-demo") &&
        topbar.includes("mega-card") &&
        topbar.includes("服务") &&
        topbar.indexOf('data-od-id="nav-services"') >= 0 &&
        topbar.indexOf('data-od-id="nav-method"') >= 0 &&
        topbar.indexOf('data-od-id="nav-services"') < topbar.indexOf('data-od-id="nav-method"') &&
        !topbar.includes("我的服务") &&
        !topbar.includes("docs-topbar-title") &&
        parser.includes('topbar-page-title ${modifierClass}') &&
        parser.includes('addTopbarPageTitle(topbarMarkup, "文档", "docs-topbar-title")') &&
        parser.includes("getPageTopbarMarkup") &&
        parser.includes("replaceTopbar(rawBody, getPageTopbarMarkup(page, topbarMarkup))") &&
        !read("public/opendesign-landing/docs.html").includes("docs-article-rail__title") &&
        read("public/opendesign-landing/css/site.css").includes("left: clamp(20px, 2.5vw, 40px)") &&
        parser.includes("authenticatedNavActions(user, sub2PublicUrl)") &&
        parser.includes("<(header|div)\\b") &&
        read("public/opendesign-landing/css/site.css").includes("z-index: 120 !important") &&
        !topbar.includes("nav-pillars") &&
        !topbar.includes("三支柱") &&
        sourceTopbars.length >= 8 &&
        sourceTopbars.every((sourceTopbar) =>
          sourceTopbar.includes("共创机制") &&
          sourceTopbar.includes("方案价格") &&
          sourceTopbar.includes("文档") &&
          sourceTopbar.includes("联系") &&
          sourceTopbar.includes("登陆") &&
          sourceTopbar.includes("开始合作") &&
          !sourceTopbar.includes("nav-pillars") &&
          !sourceTopbar.includes("三支柱"),
        )
      );
    },
  },
  {
    name: "login page matches the latest auth header treatment and keeps SSO extras removed",
    pass: () => {
      const login = read("public/opendesign-landing/login.html");
      return (
        !login.includes("还没有账户") &&
        !login.includes("divider-or") &&
        !login.includes("企业邮箱") &&
        login.includes('class="auth-view-header"') &&
        login.includes('data-od-id="login-sub-copy">使用你的工作台邮箱登录。</span>没有账户？') &&
        login.includes('href="./register.html">创建账户</a>') &&
        login.includes('data-auth-form="login"') &&
        login.includes('data-testid="login-turnstile"') &&
        login.includes("grid-template-columns: minmax(340px, .9fr) minmax(360px, 1.1fr)") &&
        login.includes("auth-points { display: grid; gap: 0; border-top: 1px solid color-mix(in srgb, var(--page) 22%, transparent); }") &&
        login.includes("border-bottom: 1px solid") &&
        login.includes(".auth-point:hover, .auth-point:focus-within") &&
        login.includes(".auth-point .numeric { color: color-mix(in srgb, var(--page) 55%, transparent);") &&
        !login.includes(".auth-point .numeric { color: var(--accent); }") &&
        !login.includes("auth-points { display: grid; gap: 1px; border-radius")
      );
    },
  },
  {
    name: "register page uses the Sub2 username and has no separate name or company fields",
    pass: () => {
      const register = read("public/opendesign-landing/register.html");
      return (
        register.includes('class="auth-view-header"') &&
        register.includes("grid-template-columns: minmax(340px, .9fr) minmax(360px, 1.1fr)") &&
        register.includes("auth-points { display: grid; gap: 0; border-top: 1px solid color-mix(in srgb, var(--page) 22%, transparent); }") &&
        register.includes("border-bottom: 1px solid") &&
        register.includes(".auth-point:hover, .auth-point:focus-within") &&
        register.includes(".auth-point .numeric { color: color-mix(in srgb, var(--page) 55%, transparent);") &&
        !register.includes(".auth-point .numeric { color: var(--accent); }") &&
        !register.includes("auth-points { display: grid; gap: 1px; border-radius") &&
        register.includes('data-auth-form="register"') &&
        register.includes('name="username"') &&
        register.includes('data-od-id="register-username"') &&
        register.includes('data-testid="register-turnstile"') &&
        !register.includes("品牌 / 公司") &&
        !register.includes('id="company"') &&
        !register.includes('name="name"') &&
        !register.includes("register-company") &&
        !register.includes("register-name")
      );
    },
  },
  {
    name: "brand workbench visual is replaced by the anthropic globe output",
    pass: () => {
      const base = read("app/components/OpenDesignBaseLanding.tsx");
      const globeHtml = read("public/opendesign-landing/anthropic-globe/index.html");
      const globeAssets = globeAssetPaths(globeHtml);
      return (
        base.includes('process.env.CLOUDFLARE_STATIC_BUILD === "true"') &&
        base.includes('? "/opendesign-landing/anthropic-globe/"') &&
        base.includes(': "/opendesign-landing/anthropic-globe/index.html"') &&
        base.includes('iframe src="${globeDocumentSource}"') &&
        base.includes("Kreeper &amp; Co globe brand workbench visual") &&
        !base.includes('img src={asset("hero.png")}') &&
        globeHtml.includes(".wordmark") &&
        globeHtml.includes("display: none !important") &&
        existsSync(join("public/opendesign-landing/anthropic-globe/index.html")) &&
        Boolean(globeAssets.script) &&
        Boolean(globeAssets.stylesheet) &&
        existsSync(join(`public/opendesign-landing/anthropic-globe/assets/${globeAssets.script}`)) &&
        existsSync(join(`public/opendesign-landing/anthropic-globe/assets/${globeAssets.stylesheet}`)) &&
        existsSync(join("public/opendesign-landing/anthropic-globe/worldTopoJson.json"))
      );
    },
  },
  {
    name: "anthropic globe assets are self-contained under Open Design resources",
    pass: () => {
      const html = read("public/opendesign-landing/anthropic-globe/index.html");
      const assets = globeAssetPaths(html);
      if (!assets.script || !assets.stylesheet) return false;
      const js = read(`public/opendesign-landing/anthropic-globe/assets/${assets.script}`);
      const css = read(`public/opendesign-landing/anthropic-globe/assets/${assets.stylesheet}`);
      const landingCss = read("public/opendesign-landing/css/site.css");
      return (
        js.includes('fetch("./worldTopoJson.json")') &&
        html.includes('<link rel="preload" href="./worldTopoJson.json" as="fetch" crossorigin />') &&
        js.includes("is-behind") &&
        js.includes("--globe-radius") &&
        js.includes("clipAngle(null)") &&
        js.includes("globe-labels-inside-mask") &&
        js.includes("globe-labels-outside-mask") &&
        css.includes("city-svg-label--muted") &&
        !html.includes(".city-location.is-behind") &&
        css.includes("url(../fonts/69971a00a3295036497e1a28_AnthropicSans-Roman-Web.woff2)") &&
        landingCss.includes("transform: scale(1)") &&
        landingCss.includes("transform-origin: 50% 50%")
      );
    },
  },
  {
    name: "four-panel video showcase is inserted as the second visible homepage component",
    pass: () => {
      const base = read("app/components/OpenDesignBaseLanding.tsx");
      const slots = read("app/components/OpenDesignHomeSlots.tsx");
      return (
        slots.includes('import OpenDesignVideoShowcase from "./OpenDesignVideoShowcase"') &&
        slots.includes("createPortal(<OpenDesignVideoShowcase />") &&
        base.includes("afterHeroIndex") &&
        base.includes('data-od-react-slot="video"') &&
        base.includes('<section class="work-section')
      );
    },
  },
  {
    name: "preserved video showcase uses one local silent looping Kimi K3 film",
    pass: () => {
      const showcase = read("app/components/OpenDesignVideoShowcase.tsx");
      const homepageContent = read("app/lib/homepageContent.ts");
      return (
        showcase.includes("<video") &&
        showcase.includes("src={homepageContent.video.src}") &&
        showcase.includes("poster={homepageContent.video.poster || undefined}") &&
        homepageContent.includes("/opendesign-landing/assets/kimi-k3-intelligent-frontier-1080p-silent.mp4") &&
        homepageContent.includes("/opendesign-landing/assets/kimi-k3-intelligent-frontier-poster-41485e61e507b196.jpg") &&
        showcase.includes('className="lead-showcase od-video-showcase"') &&
        !showcase.includes("服务") &&
        !showcase.includes("我的服务") &&
        !showcase.includes("od-video-showcase__eyebrow") &&
        showcase.includes("AUTO_ROTATE_MS = 10000") &&
        showcase.includes("window.setInterval") &&
        showcase.includes("data-auto-rotate-ms={AUTO_ROTATE_MS}") &&
        showcase.includes("video.autoplay = true") &&
        showcase.includes("muted") &&
        showcase.includes("\n              loop") &&
        showcase.includes("playsInline") &&
        (showcase.match(/<video/g) || []).length === 1 &&
        !showcase.includes("LOOP_CROSSFADE") &&
        !showcase.includes("od-video-showcase__film--active") &&
        showcase.includes("video.defaultMuted = true") &&
        showcase.includes("video.muted = true") &&
        showcase.includes("video.volume = 0") &&
        showcase.includes("video.play()") &&
        showcase.includes("new IntersectionObserver") &&
        showcase.includes('rootMargin: "25% 0px"') &&
        !showcase.includes("onCanPlay=") &&
        !showcase.includes("onTimeUpdate=") &&
        !showcase.includes("onEnded=") &&
        showcase.includes("onVolumeChange=") &&
        showcase.includes('preload="metadata"') &&
        showcase.includes('video.preload = "auto"') &&
        showcase.includes("od-video-showcase__launch-stage") &&
        showcase.includes("od-video-showcase__launch-shell") &&
        showcase.includes("od-video-showcase__player") &&
        showcase.includes("lead-showcase__panels") &&
        showcase.includes("lead-showcase__tabs-nav") &&
        !showcase.includes("IntroVideoPreview") &&
        !showcase.includes("frameOverride") &&
        !showcase.includes("MONTAGE_END_FRAME") &&
        !showcase.includes("requestAnimationFrame") &&
        !showcase.includes("VIDEO_STORIES") &&
        !showcase.includes("lead-video-story-card")
      );
    },
  },
  {
    name: "deprecated standalone VideoScrollPlayer is not rendered by the homepage base",
    pass: () => {
      const page = read("app/page.tsx");
      const base = read("app/components/OpenDesignBaseLanding.tsx");
      return (
        !page.includes("VideoScrollPlayer") &&
        !base.includes("VideoScrollPlayer") &&
        !base.includes("dify-media-section") &&
        !base.includes("media-scale-target")
      );
    },
  },
  {
    name: "horizontal WhoWeAre component is inserted as the fourth component from the end",
    pass: () => {
      const base = read("app/components/OpenDesignBaseLanding.tsx");
      const slots = read("app/components/OpenDesignHomeSlots.tsx");
      return (
        slots.includes('import WhoWeAre from "./WhoWeAre"') &&
        slots.includes("createPortal(<WhoWeAre />") &&
        base.includes('<section class="work-section') &&
        base.includes('data-od-react-slot="whoweare"') &&
        base.includes("withVideo.slice(0, workStart)") &&
        checkOrder(read("public/opendesign-landing/index.html"), [
          'class="method-section flow-section"',
          'class="work-section flow-section"',
          'class="cta-band"',
          'class="site-footer"',
        ])
      );
    },
  },
  {
    name: "Open Design base allows preserved full-width components to break out of the shell",
    pass: () => {
      const source = read("public/opendesign-landing/css/site.css");
      return (
        source.includes(".od-base-page .od-video-showcase") &&
        source.includes(".od-base-page .whoweare") &&
        source.includes("width: 100vw") &&
        source.includes("margin-inline: calc(50% - 50vw)")
      );
    },
  },
  {
    name: "static Open Design pages are isolated from legacy docs and auth global overrides",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes("Open Design full-route replacement") &&
        css.includes(".od-static-page .docs-main") &&
        css.includes(".od-static-page .docs-topbar") &&
        css.includes(".od-static-page .auth") &&
        css.includes(".od-static-page iframe")
      );
    },
  },
  {
    name: "pricing, contact, docs, and team Open Design pages keep the document scroll root unlocked",
    pass: () => {
      const renderer = read("app/components/OpenDesignStaticPage.tsx");
      const runtime = read("app/components/OpenDesignStaticPageRuntime.tsx");
      const css = read("public/opendesign-landing/css/site.css");
      return (
        renderer.includes("OpenDesignStaticPageRuntime") &&
        renderer.includes("<OpenDesignStaticPageRuntime page={page} />") &&
        runtime.includes('new Set(["pricing", "contact", "docs", "team"])') &&
        runtime.includes("od-static-scroll-route") &&
        runtime.includes('root.classList.remove("od-smooth-scroll")') &&
        css.includes("html.od-static-scroll-route") &&
        css.includes("body.od-static-scroll-route") &&
        css.includes("overflow-y: auto !important") &&
        css.includes("overflow-y: visible !important") &&
        css.includes(".od-static-page--pricing") &&
        css.includes(".od-static-page--contact") &&
        css.includes(".od-static-page--docs")
      );
    },
  },
  {
    name: "admin copy editing uses the rendered Open Design pages and stable controls",
    pass: () => {
      const page = read("app/admin/page.tsx");
      const editor = read("app/components/OpenDesignInlineContentEditor.tsx");
      const base = read("app/components/OpenDesignBaseLanding.tsx");
      const staticPage = read("app/components/OpenDesignStaticPage.tsx");
      const css = read("app/globals.css");
      return (
        page.includes('import { redirect } from "next/navigation"') &&
        page.includes("const initialUser = await getInitialTopbarUser()") &&
        page.includes('redirect("/?edit=content")') &&
        base.includes('<OpenDesignInlineContentEditor scopes={["global", "home"]} initialUser={initialUser} />') &&
        staticPage.includes("<OpenDesignInlineContentEditor") &&
        editor.includes('data-testid="inline-content-editor"') &&
        editor.includes('data-testid="inline-edit-save"') &&
        editor.includes('data-testid="inline-edit-reset"') &&
        editor.includes('data-testid="inline-edit-cancel"') &&
        editor.includes('data-testid="inline-edit-exit"') &&
        editor.includes('className="btn primary"') &&
        editor.includes('className="btn tiny"') &&
        editor.includes("/api/admin/content/${active.field.scope}") &&
        css.includes('html.od-content-editing [data-content-editable="true"]') &&
        css.includes("outline-color: var(--focus)") &&
        css.includes(".od-inline-editor") &&
        css.includes("border: 1px solid var(--border-subtle)") &&
        css.includes("border-radius: 16px") &&
        !css.includes(".admin-root")
      );
    },
  },
  {
    name: "Sub2 owns live roles and browser-visible auth never stores tokens",
    pass: () => {
      const admin = read("app/lib/auth/admin.ts");
      const session = read("app/lib/auth/session.ts");
      const runtime = read("app/components/OpenDesignAuthRuntime.tsx");
      const layout = read("app/layout.tsx");
      return (
        admin.includes("getCurrentSub2User") &&
        admin.includes('user.role !== "admin"') &&
        session.includes("httpOnly: true") &&
        session.includes('sameSite: "lax"') &&
        runtime.includes("/api/auth/me") &&
        runtime.includes("/api/auth/logout") &&
        runtime.includes("useLayoutEffect") &&
        !runtime.includes("localStorage") &&
        !runtime.includes("sessionStorage") &&
        !layout.includes("HeaderWrapper")
      );
    },
  },
  {
    name: "page copy overrides are text-only, curated, dynamic, and atomically persisted",
    pass: () => {
      const parser = read("app/lib/openDesignPage.ts");
      const render = read("app/lib/content/render.ts");
      const schema = read("app/lib/content/schema.ts");
      const fileStore = read("app/lib/content/file-store.ts");
      const d1Store = read("app/lib/content/d1-store.ts");
      const migration = read("migrations/0001_website_content.sql");
      return (
        parser.includes("unstable_noStore") &&
        parser.includes("renderContentMarkers") &&
        parser.includes("escapeHtmlText") &&
        render.includes('from "cheerio"') &&
        render.includes(".text(values[field.id])") &&
        schema.includes("Unknown content field") &&
        fileStore.includes("copyFile(this.contentPath, previousTemporaryPath)") &&
        fileStore.includes("rename(temporaryPath, this.contentPath)") &&
        d1Store.includes("UPDATE website_content_documents") &&
        d1Store.includes("parseContentDocument") &&
        migration.includes("CREATE TRIGGER website_content_retain_previous")
      );
    },
  },
  {
    name: "obsolete React full-screen menu has been removed",
    pass: () => !existsSync(join("app/components/FullScreenMenu.tsx")),
  },
  {
    name: "first design system uses white page and neutral surface layers",
    pass: () => {
      const css = read("public/opendesign-landing/css/first-design-system.css");
      return css.includes("--anth-bg: #fff !important") && css.includes("--anth-section: #fafafa !important") && css.includes("--anth-panel: #f2f2f7 !important");
    },
  },
  {
    name: "first design system uses neutral text roles",
    pass: () => {
      const css = read("public/opendesign-landing/css/first-design-system.css");
      return css.includes("--anth-fg: oklch(21% 0 0) !important") && css.includes("--anth-muted: oklch(37% 0 0) !important") && css.includes("--anth-faint: oklch(55.6% 0 0) !important");
    },
  },
  {
    name: "first design system uses Apple blue with distinct status colors",
    pass: () => {
      const css = read("public/opendesign-landing/css/first-design-system.css");
      return css.includes("--anth-accent: #0088ff !important") && css.includes("--success: #34c759") && css.includes("--warning: #ff8d28") && css.includes("--danger: #ff383c");
    },
  },
  {
    name: "global CSS defines guide font stacks",
    pass: () => {
      const css = read("app/globals.css");
      return css.includes("--font-sans-guide") && css.includes("--font-serif-guide") && css.includes("--font-mono-guide");
    },
  },
  {
    name: "first design system adapter is synchronized and imported by source and canonical styles",
    pass: () => {
      const adapter = read("public/opendesign-landing/css/first-design-system.css");
      return adapter === read("app/static/opendesign-landing/css/first-design-system.css") &&
        read("app/globals.css").startsWith('@import "../public/opendesign-landing/css/first-design-system.css";') &&
        ["public", "app/static"].every((prefix) => read(`${prefix}/opendesign-landing/css/site.css`).startsWith('@import url("./first-design-system.css?v=')) &&
        adapter.includes('--font-body-stack: "Inter", "Resource Han Rounded CN", sans-serif !important') &&
        adapter.includes('--font-display: "Fraunces", "Source Han Serif SC", serif !important') &&
        adapter.includes('--font-mono: "Courier Prime", "Resource Han Rounded CN", monospace !important');
    },
  },
  {
    name: "Guizang effect retains token-based color and its original visual intensity",
    pass: () => !read("app/components/GuizangAsciiBackground.tsx").includes("rgba(255,255,255"),
  },
  {
    name: "Guizang effect pauses when offscreen",
    pass: () => {
      const source = read("app/components/GuizangAsciiBackground.tsx");
      return source.includes("IntersectionObserver") && source.includes("isVisibleRef");
    },
  },
  {
    name: "Guizang effect auto-plays at a capped rate while visible",
    pass: () => {
      const source = read("app/components/GuizangAsciiBackground.tsx");
      return (
        source.includes("scheduleAutoFrame") &&
        source.includes("autoFrameTimeoutRef") &&
        source.includes("animationInterval") &&
        source.includes("document.hidden")
      );
    },
  },
  {
    name: "Guizang effect preserves the original visual density and contrast",
    pass: () => {
      const source = read("app/components/GuizangAsciiBackground.tsx");
      return (
        source.includes("compact ? 13 : 16") &&
        source.includes("value < 0.23") &&
        source.includes("Math.min(0.62") &&
        source.includes("value - 0.22") &&
        source.includes("Math.min(window.devicePixelRatio || 1, 2)")
      );
    },
  },
  {
    name: "horizontal gallery keeps its original full-viewport frame",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes(".whoweare-frame,") &&
        css.includes("width: 100vw !important") &&
        css.includes("max-width: none !important")
      );
    },
  },
  {
    name: "Open Design video showcase keeps a static player and timed left carousel",
    pass: () => {
      const showcase = read("app/components/OpenDesignVideoShowcase.tsx");
      const css = read("app/globals.css");
      return (
        showcase.includes("AUTO_ROTATE_MS = 10000") &&
        showcase.includes("setActiveTab((current) => (current + 1) % SHOWCASE_TABS.length)") &&
        showcase.includes("onMouseEnter={() => setActiveTab(index)}") &&
        !showcase.includes("onClick={() => setActiveTab(index)}") &&
        showcase.includes("lead-showcase__panel-head") &&
        !showcase.includes("startMediaRef") &&
        !showcase.includes("getStartRect") &&
        !showcase.includes("setVideoFrame") &&
        !showcase.includes("expandStartScrollY") &&
        !showcase.includes("TAB_START_PROGRESS") &&
        css.includes(".lead-showcase") &&
        css.includes("height: auto !important;") &&
        css.includes("min-height: 100svh !important;") &&
        css.includes("grid-template-columns: minmax(0, 1fr) !important;") &&
        css.includes(".od-video-showcase .lead-showcase__panels {\n  grid-column: 1 !important;") &&
        css.includes(".od-video-showcase .lead-showcase__tabs-nav {\n  grid-column: 1 !important;") &&
        css.includes(".od-video-showcase__launch-shell") &&
        css.includes(".od-video-showcase__launch-stage") &&
        css.includes(".od-video-showcase__player") &&
        css.includes("z-index: 120 !important") &&
        css.includes("grid-template-columns: auto minmax(0, 1fr) !important;") &&
        css.includes("color: rgba(255, 250, 240, 0.56) !important;") &&
        css.includes("od-showcase-tab-fill 10s linear both") &&
        !css.includes(".lead-video-story-card")
      );
    },
  },
  {
    name: "homepage Open Design base mounts the smooth scroll controller",
    pass: () => {
      const base = read("app/components/OpenDesignBaseLanding.tsx");
      return (
        base.includes('import OpenDesignSmoothScroll from "./OpenDesignSmoothScroll"') &&
        base.includes("<OpenDesignSmoothScroll />") &&
        base.indexOf("<OpenDesignSmoothScroll />") < base.indexOf('href="/opendesign-landing/css/site.css?v=20260718-2"')
      );
    },
  },
  {
    name: "homepage smooth scroll uses Lenis and keeps ScrollTrigger in sync",
    pass: () => {
      const source = read("app/components/OpenDesignSmoothScroll.tsx");
      return (
        source.includes('import Lenis from "lenis"') &&
        source.includes('import { ScrollTrigger } from "gsap/ScrollTrigger"') &&
        source.includes('window.matchMedia("(prefers-reduced-motion: reduce)")') &&
        source.includes("new Lenis") &&
        source.includes('lenis.on("scroll"') &&
        source.includes("ScrollTrigger.update()") &&
        source.includes("ScrollTrigger.refresh()") &&
        source.includes("lenis?.resize()") &&
        source.includes("lenis?.raf(time)") &&
        source.includes("lenis?.destroy()")
      );
    },
  },
  {
    name: "homepage anchor navigation is handled by smooth scroll instead of native hash jumps",
    pass: () => {
      const source = read("app/components/OpenDesignSmoothScroll.tsx");
      const css = read("public/opendesign-landing/css/site.css");
      return (
        source.includes('document.addEventListener("click", handleAnchorClick)') &&
        source.includes("event.preventDefault()") &&
        source.includes("window.history.pushState") &&
        source.includes("window.location.hash") &&
        source.includes("scrollToHash(window.location.hash, true)") &&
        source.includes("getTopbarOffset") &&
        css.includes("html.od-smooth-scroll") &&
        css.includes("scroll-behavior: auto !important")
      );
    },
  },
  {
    name: "horizontal gallery remeasures its scroll width when ScrollTrigger refreshes",
    pass: () => {
      const source = read("app/components/WhoWeAre.tsx");
      return (
        source.includes("const measureScrollWidth") &&
        source.includes("whoweareScroll.scrollWidth") &&
        source.includes("whoweareViewport.clientWidth") &&
        source.includes("onRefresh: (self)") &&
        source.includes("getScrollDistance") &&
        source.includes("invalidateOnRefresh: true")
      );
    },
  },
  {
    name: "local Anthropic fonts remain available for the site and copied landing base",
    pass: () =>
      [
        "public/fonts/anthropic/69971a00a3295036497e1a28_AnthropicSans-Roman-Web.woff2",
        "public/fonts/anthropic/69971a1551eb6cda0d656e8a_AnthropicSerif-Roman-Web.woff2",
        "public/fonts/anthropic/69971a2e55d24d61bc045b1a_AnthropicMono-Roman-Web.woff2",
        "public/opendesign-landing/assets/fonts/69971a00a3295036497e1a28_AnthropicSans-Roman-Web.woff2",
        "public/opendesign-landing/assets/fonts/69971a1551eb6cda0d656e8a_AnthropicSerif-Roman-Web.woff2",
        "public/opendesign-landing/assets/fonts/69971a2e55d24d61bc045b1a_AnthropicMono-Roman-Web.woff2",
      ].every((file) => existsSync(join(file))),
  },
  {
    name: "homepage has a dedicated component motion layer",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes("Component motion layer") &&
        css.includes("@keyframes creeper-plate-float") &&
        css.includes("@keyframes creeper-media-scan") &&
        css.includes("@keyframes creeper-glyph-draw")
      );
    },
  },
  {
    name: "Grainient has a no-WebGL fallback instead of crashing the page",
    pass: () => {
      const source = read("app/components/Grainient.tsx");
      const css = read("app/components/Grainient.css") + read("app/globals.css");
      return (
        source.includes('container.dataset.webgl = "unavailable"') &&
        source.includes('probe.getContext("webgl2")') &&
        css.includes('.grainient-container[data-webgl="unavailable"]') &&
        css.includes("--grainient-fallback-1")
      );
    },
  },
  {
    name: "component motion respects reduced-motion without disabling Guizang autoplay",
    pass: () => {
      const css = read("app/globals.css");
      return css.includes("@media (prefers-reduced-motion: reduce)") && css.includes("animation: none !important");
    },
  },
  {
    name: "small cards have viewport-entry reveal animation",
    pass: () => {
      const controller = read("app/components/CardRevealController.tsx");
      const layout = read("app/layout.tsx");
      const css = read("app/globals.css");
      return (
        controller.includes("IntersectionObserver") &&
        controller.includes("MutationObserver") &&
        controller.includes("card-reveal") &&
        layout.includes("<CardRevealController />") &&
        css.includes(".card-reveal") &&
        css.includes(".card-reveal.is-in")
      );
    },
  },
];

const failures = checks.filter((check) => !check.pass());

if (failures.length > 0) {
  console.error("Design-system landing verification failed:");
  for (const failure of failures) {
    console.error(`- ${failure.name}`);
  }
  process.exit(1);
}

console.log(`Design-system landing verification passed (${checks.length}/${checks.length}).`);
