import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { unstable_noStore as noStore } from "next/cache";
import { notFound } from "next/navigation";
import { getSub2PublicUrl } from "./sub2/client";
import { applyContentOverrides, extractContentDefaults } from "./content/render";
import { ContentStoreCorruptError, websiteContentStore } from "./content/store";
import type { ContentOverrides, ContentScope } from "./content/types";

const OPEN_DESIGN_PUBLIC_DIR = path.join(process.cwd(), "public", "opendesign-landing");

export const openDesignPages = {
  index: "index.html",
  contact: "contact.html",
  team: "team.html",
  docs: "docs.html",
  pricing: "pricing.html",
  "pricing-v1": "pricing-v1.html",
  login: "login.html",
  register: "register.html",
  example: "example.html",
  globe: "globe.html",
} as const;

export type OpenDesignPageName = keyof typeof openDesignPages;

const routeByFile: Record<string, string> = {
  "index.html": "/",
  "contact.html": "/contact",
  "team.html": "/team",
  "docs.html": "/docs",
  "pricing.html": "/pricing",
  "pricing-v1.html": "/pricing-v1",
  "login.html": "/login",
  "register.html": "/register",
  "example.html": "/example",
  "globe.html": "/globe",
};

export type ExternalScript = {
  src: string;
  type?: string;
};

export type InlineScript = {
  content: string;
};

export type ParsedOpenDesignPage = {
  title?: string;
  description?: string;
  styles: string[];
  body: string;
  externalScripts: ExternalScript[];
  inlineScripts: InlineScript[];
};

const extractAll = (source: string, regexp: RegExp) => Array.from(source.matchAll(regexp));

export const CANONICAL_TOPBAR = `<header class="topbar" data-topbar data-system-header="claude-anthropic" data-od-id="topbar">
  <div class="page-wrapper topbar-inner">
    <a class="brand brand-motion" href="/" data-kreeper-brand aria-label="Kreeper &amp; Co">
      <span class="brand-motion__lottie" data-kreeper-brand-lottie aria-hidden="true"></span>
      <span class="brand-motion__label" data-od-id="brand-link" data-kreeper-brand-label>Kreeper &amp; Co</span>
    </a>
    <nav class="nav" aria-label="主导航" data-od-id="main-nav">
      <div class="nav-demo" data-od-id="nav-services">
        <a class="nav-item" href="/#services" aria-haspopup="true" aria-expanded="false" data-od-id="nav-services-trigger">
          <span data-od-id="nav-services-label">服务</span>
          <span class="caret" aria-hidden="true"></span>
        </a>
        <div class="nav-demo-panel" data-od-id="nav-services-panel">
          <div class="mega mega-single">
            <div class="mega-list">
              <a class="mega-card" href="/pricing" data-od-id="nav-service-sprint">
                <strong data-od-id="nav-service-sprint-title">影像制作</strong>
              </a>
              <a class="mega-card" href="/pricing" data-od-id="nav-service-system">
                <strong data-od-id="nav-service-system-title">品牌与 IP 运营</strong>
              </a>
              <a class="mega-card" href="/contact" data-od-id="nav-service-partner">
                <strong data-od-id="nav-service-partner-title">内容创意与运营</strong>
              </a>
            </div>
          </div>
        </div>
      </div>
      <a class="nav-item" href="/#method" data-od-id="nav-method">共创机制</a>
      <a class="nav-item" href="/pricing" data-od-id="nav-pricing">方案价格</a>
      <a class="nav-item" href="/docs" data-od-id="nav-docs">文档</a>
      <a class="nav-item" href="/contact" data-od-id="nav-contact">联系</a>
    </nav>
    <div class="nav-actions" data-od-id="nav-actions">
      <a class="nav-item nav-login" href="/login" data-od-id="nav-login">登陆</a>
      <div class="split-cta split-menu" aria-label="开始合作" data-split-menu data-od-id="header-split-cta">
        <a href="/contact" data-od-id="nav-register-label">开始合作</a>
        <div class="split-menu-control" data-split-menu-control>
          <button class="split-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="collaboration-menu" aria-label="打开开始合作菜单"><span class="caret" aria-hidden="true"></span></button>
          <div class="split-menu-panel" role="menu" aria-label="开始合作入口" aria-hidden="true" id="collaboration-menu">
            <div class="dropdown is-action-menu">
              <div class="action-menu-group">
                <div class="action-menu-label">关于我们</div>
                <ul class="action-menu-list" role="none"><li role="none"><a href="/team" role="menuitem" tabindex="-1">团队介绍</a></li></ul>
              </div>
              <div class="action-menu-group">
                <div class="action-menu-label">合作</div>
                <ul class="action-menu-list" role="none">
                  <li role="none"><a href="/pricing" role="menuitem" tabindex="-1">方案价格</a></li>
                  <li role="none"><a href="/contact" role="menuitem" tabindex="-1">联系团队</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <button class="nav-toggle" type="button" aria-label="展开菜单" aria-expanded="false" data-nav-toggle data-od-id="nav-toggle"><span></span></button>
  </div>
</header>`;

export type CanonicalTopbarUser = {
  id: number;
  username: string;
  email: string;
  role: "admin" | "user";
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] ?? character);

const authenticatedNavActions = (user: CanonicalTopbarUser) => {
  const accountName = escapeHtml(user.username || user.email);
  const adminAction = user.role === "admin"
    ? `<a class="mega-card" href="/?edit=content" role="menuitem" tabindex="-1" data-testid="auth-admin-link"><strong>编辑网站文案</strong></a>
              <a class="mega-card" href="${escapeHtml(`${getSub2PublicUrl()}/admin/dashboard`)}" target="_blank" rel="noreferrer" role="menuitem" tabindex="-1" data-testid="auth-sub2-dashboard"><strong>Kreeper &amp; AI 后台</strong></a>`
    : "";

  return `<div class="nav-actions" data-od-id="nav-actions">
      <div class="auth-session-actions" data-testid="auth-session-actions">
        <div class="auth-account-menu">
          <button class="nav-item auth-account-trigger" type="button" aria-haspopup="menu" aria-expanded="false" data-testid="auth-account-trigger">
            <span data-testid="auth-session-name">${accountName}</span>
            <span class="caret" aria-hidden="true"></span>
          </button>
          <div class="auth-account-panel" role="menu" aria-label="账户操作" aria-hidden="true" data-testid="auth-account-menu">
            <div class="mega mega-single auth-account-paper">
              ${adminAction}
              <button class="mega-card" type="button" role="menuitem" tabindex="-1" data-testid="auth-logout"><strong>退出登录</strong></button>
            </div>
          </div>
        </div>
      </div>
      <div class="split-cta split-menu" aria-label="开始合作" data-split-menu data-testid="auth-collaboration-cta" data-od-id="header-split-cta">
        <a href="/contact" data-od-id="nav-register-label">开始合作</a>
        <div class="split-menu-control" data-split-menu-control>
          <button class="split-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="collaboration-menu-auth" aria-label="打开开始合作菜单"><span class="caret" aria-hidden="true"></span></button>
          <div class="split-menu-panel" role="menu" aria-label="开始合作入口" aria-hidden="true" id="collaboration-menu-auth">
            <div class="dropdown is-action-menu">
              <div class="action-menu-group">
                <div class="action-menu-label">关于我们</div>
                <ul class="action-menu-list" role="none"><li role="none"><a href="/team" role="menuitem" tabindex="-1">团队介绍</a></li></ul>
              </div>
              <div class="action-menu-group">
                <div class="action-menu-label">合作</div>
                <ul class="action-menu-list" role="none">
                  <li role="none"><a href="/pricing" role="menuitem" tabindex="-1">方案价格</a></li>
                  <li role="none"><a href="/contact" role="menuitem" tabindex="-1">联系团队</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
};

export const getCanonicalTopbarMarkup = (user?: CanonicalTopbarUser | null) =>
  user
    ? CANONICAL_TOPBAR.replace(/<div class="nav-actions" data-od-id="nav-actions">[\s\S]*?<\/div>\n    <button class="nav-toggle"/, `${authenticatedNavActions(user)}\n    <button class="nav-toggle"`)
    : CANONICAL_TOPBAR;

const readContentOverrides = async (): Promise<ContentOverrides> => {
  try {
    return await websiteContentStore.readOverrides();
  } catch (error) {
    if (!(error instanceof ContentStoreCorruptError)) throw error;
    console.error("Website content overrides are corrupt; rendering source defaults.");
    return {};
  }
};

export const getCanonicalTopbar = async (user?: CanonicalTopbarUser | null) => {
  noStore();
  return applyContentOverrides(getCanonicalTopbarMarkup(user), await readContentOverrides(), ["global"]);
};

export const CANONICAL_FOOTER = `<footer class="site-footer footer-wrap" data-od-id="footer">
  <div class="footer-contain">
    <nav class="footer-grid" aria-label="页脚导航">
      <div class="footer-grid-logo">
        <span class="footer-logo-mark" aria-hidden="true"><img src="/footer-logo.png?v=1" alt=""></span>
        <div class="footer-bottom-contain">
          <div class="footer-bottom-text"><span>© 2026 Kreeper &amp; Co</span><br><span data-od-id="footer-tagline">WILL makes it happen · 志所在，事竟成</span></div>
          <ul class="footer-bottom-list" aria-label="常用入口">
            <li><a href="/contact" class="footer-bottom-link" aria-label="联系"><svg viewBox="0 0 32 32" fill="none"><path d="M5 9.5C5 8.12 6.12 7 7.5 7h17C25.88 7 27 8.12 27 9.5v13c0 1.38-1.12 2.5-2.5 2.5h-17A2.5 2.5 0 0 1 5 22.5v-13Z" stroke="currentColor" stroke-width="2"/><path d="m7 10 9 7 9-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a></li>
            <li><a href="/docs" class="footer-bottom-link" aria-label="文档"><svg viewBox="0 0 32 32" fill="none"><path d="M9 5h10l4 4v18H9V5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M19 5v5h5M12 15h8M12 20h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></a></li>
            <li><a href="/pricing" class="footer-bottom-link" aria-label="价格方案"><svg viewBox="0 0 32 32" fill="none"><path d="M7 8h18v16H7V8Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M11 13h10M11 18h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></a></li>
          </ul>
        </div>
      </div>
      <div class="footer-grid-content">
        <section class="footer-group-wrap">
          <div class="footer-group-block">
            <h3 class="footer-group-title" data-od-id="footer-service-title">服务</h3>
            <ul class="footer-group-list">
              <li><a href="/pricing" class="footer-link" data-od-id="footer-service-sprint">影像制作</a></li>
              <li><a href="/pricing" class="footer-link" data-od-id="footer-service-system">品牌与 IP 运营</a></li>
              <li><a href="/contact" class="footer-link" data-od-id="footer-service-partner">内容创意与运营</a></li>
            </ul>
          </div>
          <div class="footer-group-block">
            <h3 class="footer-group-title" data-od-id="footer-scenes-title">场景</h3>
            <ul class="footer-group-list">
              <li><a href="/#pillars" class="footer-link" data-od-id="footer-scene-pillars">三支柱</a></li>
              <li><a href="/#services" class="footer-link" data-od-id="footer-scene-services">合作框架</a></li>
              <li><a href="/#work" class="footer-link" data-od-id="footer-scene-work">共创场景</a></li>
            </ul>
          </div>
        </section>
        <section class="footer-group-wrap">
          <div class="footer-group-block">
            <h3 class="footer-group-title" data-od-id="footer-method-title">方法</h3>
            <ul class="footer-group-list">
              <li><a href="/#method" class="footer-link" data-od-id="footer-method-brief">Co-brief</a></li>
              <li><a href="/#method" class="footer-link" data-od-id="footer-method-create">Co-create</a></li>
              <li><a href="/#method" class="footer-link" data-od-id="footer-method-build">Co-build</a></li>
              <li><a href="/#method" class="footer-link" data-od-id="footer-method-launch">Co-launch</a></li>
              <li><a href="/#method" class="footer-link" data-od-id="footer-method-grow">Co-grow</a></li>
            </ul>
          </div>
        </section>
        <section class="footer-group-wrap">
          <div class="footer-group-block">
            <h3 class="footer-group-title" data-od-id="footer-resources-title">资源</h3>
            <ul class="footer-group-list">
              <li><a href="/docs" class="footer-link" data-od-id="footer-resource-docs">文档中心</a></li>
              <li><a href="/docs#faq" class="footer-link" data-od-id="footer-resource-faq">常见问题</a></li>
              <li><a href="/contact" class="footer-link" data-od-id="footer-resource-diagnosis">品牌诊断</a></li>
            </ul>
          </div>
          <div class="footer-group-block">
            <h3 class="footer-group-title" data-od-id="footer-account-title">账户</h3>
            <ul class="footer-group-list">
              <li><a href="/login" class="footer-link" data-od-id="footer-account-login">登录</a></li>
              <li><a href="/contact" class="footer-link" data-od-id="footer-account-register">开始合作</a></li>
              <li><a href="/contact" class="footer-link" data-od-id="footer-account-contact">联系我们</a></li>
            </ul>
          </div>
        </section>
      </div>
    </nav>
  </div>
</footer>`;

export const rewriteOpenDesignPath = (value: string) => {
  if (value.startsWith("./assets/")) {
    return value.replace("./assets/", "/opendesign-landing/assets/");
  }

  if (value.startsWith("./css/")) {
    return value.replace("./css/", "/opendesign-landing/css/");
  }

  if (value.startsWith("./js/")) {
    return value.replace("./js/", "/opendesign-landing/js/");
  }

  const htmlRoute = value.match(/^\.\/([A-Za-z0-9-]+\.html)(#[^"'\s<>]*)?$/);
  if (htmlRoute) {
    return `${routeByFile[htmlRoute[1]] ?? value}${htmlRoute[2] ?? ""}`;
  }

  return value;
};

export const rewriteOpenDesignHtml = (source: string) =>
  source
    .replace(/(href|src)=("|\')\.\/([^"\']+)(\2)/g, (_match, attr: string, quote: string, rest: string) => {
      const rewritten = rewriteOpenDesignPath(`./${rest}`);
      return `${attr}=${quote}${rewritten}${quote}`;
    })
    .replace(/url\(("|\')?\.\/assets\//g, (_match, quote = "") => `url(${quote}/opendesign-landing/assets/`);

const replaceFooter = (source: string) =>
  source.replace(/<footer\b[^>]*data-od-id=(["'])footer\1[^>]*>[\s\S]*?<\/footer>/i, CANONICAL_FOOTER);

const replaceTopbar = (source: string, topbarMarkup: string) =>
  source.replace(/<(header|div)\b[^>]*data-od-id=(["'])topbar\2[^>]*>[\s\S]*?<\/\1>/i, topbarMarkup);

export const addTopbarPageTitle = (topbarMarkup: string, title: string, modifierClass: string) =>
  topbarMarkup.replace(
    '<div class="page-wrapper topbar-inner">',
    `<span class="topbar-page-title ${modifierClass}" aria-label="${escapeHtml(title)}">${escapeHtml(title)}</span>\n  <div class="page-wrapper topbar-inner">`,
  );

const getPageTopbarMarkup = (page: OpenDesignPageName, topbarMarkup: string) =>
  page === "docs"
    ? addTopbarPageTitle(topbarMarkup, "文档", "docs-topbar-title")
    : topbarMarkup;

const scopeDocumentSelectors = (css: string, page: OpenDesignPageName) => {
  const scope = page === "index" ? ".od-base-page" : `.od-static-page--${page}`;

  return css
    .replace(/:root\b/g, scope)
    .replace(/(^|[},]\s*)html\s*,\s*body(?=\s*\{)/gm, `$1${scope}`)
    .replace(/(^|[},]\s*)html(?=\s*\{)/gm, `$1${scope}`)
    .replace(/(^|[},]\s*)body(?=[\s:.[#{>+~]|,)/gm, `$1${scope}`);
};

const pageScope = (page: OpenDesignPageName): ContentScope | undefined => {
  if (page === "index") return "home";
  if (["login", "register", "contact", "pricing", "pricing-v1", "docs"].includes(page)) {
    return page as ContentScope;
  }
  return undefined;
};

const defaultBodyForPage = (page: OpenDesignPageName, rawBody: string, topbarMarkup = CANONICAL_TOPBAR) =>
  rewriteOpenDesignHtml(
    replaceFooter(replaceTopbar(rawBody, getPageTopbarMarkup(page, topbarMarkup)))
      .replace(/<script\b[\s\S]*?<\/script>/gi, "")
      .replace(/<style\b[\s\S]*?<\/style>/gi, ""),
  );

export const getOpenDesignContentDefaults = (scope: ContentScope) => {
  const page: OpenDesignPageName = scope === "global" || scope === "home" ? "index" : scope;
  const file = path.join(OPEN_DESIGN_PUBLIC_DIR, openDesignPages[page]);
  const html = readFileSync(file, "utf8");
  const rawBody = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? html;
  return extractContentDefaults(defaultBodyForPage(page, rawBody), scope);
};

export const parseOpenDesignPage = async (
  page: OpenDesignPageName,
  user?: CanonicalTopbarUser | null,
): Promise<ParsedOpenDesignPage> => {
  noStore();
  const file = path.join(OPEN_DESIGN_PUBLIC_DIR, openDesignPages[page]);
  if (!existsSync(file)) {
    notFound();
  }

  const html = readFileSync(file, "utf8");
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
  const inlineScripts = extractAll(rawBody, /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi).map((match) => ({
    content: match[1],
  }));
  const overrides = await readContentOverrides();
  const scope = pageScope(page);
  const body = applyContentOverrides(
    defaultBodyForPage(page, rawBody, getCanonicalTopbarMarkup(user)),
    overrides,
    scope ? ["global", scope] : ["global"],
  );

  return {
    title,
    description,
    styles,
    body,
    externalScripts,
    inlineScripts,
  };
};
