import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => readFileSync(path.join(root, file), "utf8");
const hash = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const sourceColorGuide = "/Users/hinaw/Downloads/creeper-co-color-system.html";
const projectColorGuide = path.join(root, "public/docs/creeper-co-color-system.html");

const checks = [
  {
    name: "homepage does not import LogoBar",
    pass: () => !/import\s+LogoBar\b/.test(read("app/page.tsx")),
  },
  {
    name: "homepage does not render LogoBar",
    pass: () => !/<LogoBar\s*\/>/.test(read("app/page.tsx")),
  },
  {
    name: "Dify external menu link has been removed",
    pass: () => !read("app/components/FullScreenMenu.tsx").includes("172.31.192.1/signin"),
  },
  {
    name: "Full screen menu links to docs",
    pass: () => read("app/components/FullScreenMenu.tsx").includes('href: "/docs"'),
  },
  {
    name: "homepage imports the Guizang effect for the first module",
    pass: () => read("app/page.tsx").includes('import GuizangAsciiBackground from "./components/GuizangAsciiBackground"'),
  },
  {
    name: "homepage renders the Guizang effect in the hero only",
    pass: () => read("app/page.tsx").includes('className="hero-pattern-bg"'),
  },
  {
    name: "footer renders the Guizang effect in the last module",
    pass: () => read("app/components/StudioFooter.tsx").includes('className="footer-pattern-bg"'),
  },
  {
    name: "homepage keeps framed components inset instead of forcing 100vw",
    pass: () => {
      const page = read("app/page.tsx");
      return page.includes("--dify-frame-width") && !page.includes('"100vw"');
    },
  },
  {
    name: "docs page exists",
    pass: () => existsSync(path.join(root, "app/docs/page.tsx")),
  },
  {
    name: "docs page includes the color guide as first document",
    pass: () => {
      if (!existsSync(path.join(root, "app/docs/page.tsx"))) return false;
      const docs = read("app/docs/page.tsx");
      const guide = read("public/docs/creeper-co-color-system.html");
      return (
        docs.includes("Color System") &&
        docs.indexOf('id: "color-system"') < docs.indexOf('id: "site-application"') &&
        docs.includes('src="/docs/creeper-co-color-system.html"') &&
        guide.includes("#002FA7") &&
        guide.includes("Klein Blue")
      );
    },
  },
  {
    name: "docs color guide is a byte-for-byte copy of the downloaded source",
    pass: () => {
      return (
        existsSync(sourceColorGuide) &&
        existsSync(projectColorGuide) &&
        hash(sourceColorGuide) === hash(projectColorGuide)
      );
    },
  },
  {
    name: "docs embedded source guide includes every original section and reveal script",
    pass: () => {
      const guide = read("public/docs/creeper-co-color-system.html");
      return [
        "I — Cover · 封面",
        "II — Specimen · 样张",
        "III — Hierarchy · 层级",
        "IV — Pairings · 配对",
        "V — Semantics · 语义",
        "VI — Discipline · 纪律",
        "VII — Output · 输出",
        "One <em>blue</em>",
        "data-reveal",
        "IntersectionObserver",
      ].every((snippet) => guide.includes(snippet));
    },
  },
  {
    name: "docs page signals page readiness for client navigation",
    pass: () => read("app/docs/page.tsx").includes('window.dispatchEvent(new Event("page-component-ready"))'),
  },
  {
    name: "docs page explicitly allows vertical scrolling",
    pass: () => {
      const css = read("app/globals.css");
      return css.includes("body:has(.docs-page)") && css.includes("body.docs-route") && css.includes("overflow-y: visible !important");
    },
  },
  {
    name: "docs route leaves wrapper and main overflow visible for mouse-wheel document scroll",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes("body.docs-route #main-content-wrapper > main") &&
        css.includes("overflow: visible !important") &&
        css.includes("body.docs-route main.overflow-x-hidden") &&
        css.includes("overscroll-behavior: auto !important") &&
        css.includes("html:has(.docs-page)") &&
        css.includes("body.docs-route {") &&
        css.includes("body.docs-route:not(:has(.elliptical-carousel-page))")
      );
    },
  },
  {
    name: "docs sidebar has a full-height rail with an inner sticky navigation",
    pass: () => {
      const docs = read("app/docs/page.tsx");
      const css = read("app/globals.css");
      return docs.includes("docs-sidebar-inner") && css.includes(".docs-sidebar-inner");
    },
  },
  {
    name: "docs mobile layout constrains wide guide surfaces",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes("@media (max-width: 720px)") &&
        css.includes(".docs-main,") &&
        css.includes(".color-guide-doc,") &&
        css.includes("max-width: 100vw !important") &&
        css.includes("overflow-x: clip") &&
        css.includes(".color-semantic-row,") &&
        css.includes(".color-output-row {") &&
        css.includes("grid-template-columns: 1fr")
      );
    },
  },
  {
    name: "docs desktop source guide fills the document column instead of iframe default width",
    pass: () => {
      const css = read("app/globals.css");
      const docsMainBlock = css.match(/\.docs-main\s*\{[\s\S]*?\n\s*\}/)?.[0] ?? "";
      const guideDocBlock = css.match(/\.color-guide-doc\s*\{[\s\S]*?\n\s*\}/)?.[0] ?? "";
      return (
        docsMainBlock.includes("display: block") &&
        guideDocBlock.includes("width: 100%") &&
        guideDocBlock.includes("min-width: 0") &&
        guideDocBlock.includes("overflow: hidden")
      );
    },
  },
  {
    name: "docs page removed the extra in-page brand button",
    pass: () => !read("app/docs/page.tsx").includes("docs-sidebar-brand"),
  },
  {
    name: "global CSS uses the approved warm paper token",
    pass: () => read("app/globals.css").includes("--paper: #f3efe5"),
  },
  {
    name: "global CSS uses the approved ink token",
    pass: () => read("app/globals.css").includes("--ink: #171512"),
  },
  {
    name: "global CSS uses the approved IKB token",
    pass: () => read("app/globals.css").includes("--ikb: #002fa7"),
  },
  {
    name: "global CSS defines guide font stacks",
    pass: () => {
      const css = read("app/globals.css");
      return css.includes("--font-sans-guide") && css.includes("--font-serif-guide") && css.includes("--font-mono-guide");
    },
  },
  {
    name: "global CSS has final color-guide enforcement after legacy blocks",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes("EOF color-guide enforcement") &&
        css.lastIndexOf("EOF color-guide enforcement") > css.lastIndexOf(".atelier-zero-rooms") &&
        css.includes("--light: #f3efe5") &&
        css.includes("--accent-1: #4f6a8c")
      );
    },
  },
  {
    name: "Guizang effect uses color-system warm paper instead of hardcoded blue-white",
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
    name: "footer fills at least one viewport like the hero",
    pass: () => read("app/globals.css").includes("min-height: 100svh") && read("app/globals.css").includes(".footer"),
  },
  {
    name: "middle sections paint full-bleed matching side gutters",
    pass: () => read("app/globals.css").includes("section-surface-fill") && read("app/page.tsx").includes("section-surface-fill"),
  },
  {
    name: "horizontal gallery and process module keep their original full-viewport frames",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes(".whoweare-frame,") &&
        css.includes(".process-integrated-frame") &&
        css.includes("width: 100vw !important") &&
        css.includes("max-width: none !important")
      );
    },
  },
  {
    name: "video player section does not add black side rails",
    pass: () => {
      const css = read("app/globals.css");
      const mediaBlock = css.match(/\.dify-media-section\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
      const targetBlock = css.match(/\.media-scale-target\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
      return (
        !mediaBlock.includes("var(--ink) 0 12px") &&
        !mediaBlock.includes("var(--ink) calc(100% - 12px)") &&
        !targetBlock.includes("background: var(--ink) !important") &&
        !targetBlock.includes("0 0 0 11px var(--ink)")
      );
    },
  },
  {
    name: "fullscreen menu stylesheet uses the guide palette",
    pass: () => {
      const css = read("app/components/FullScreenMenu.css");
      return css.includes("var(--paper") && css.includes("var(--ikb") && css.includes("var(--butter");
    },
  },
  {
    name: "fullscreen menu no longer uses the old black overlay",
    pass: () => !read("app/components/FullScreenMenu.css").includes("rgba(0, 0, 0, 0.85)"),
  },
  {
    name: "homepage keeps all existing primary components while adding Atelier Zero treatment",
    pass: () => {
      const page = read("app/page.tsx");
      return [
        "<HeroSection />",
        "<VideoScrollPlayer />",
        "<DataShowcase />",
        "<WhoWeAre />",
        "<ProcessCards />",
        "<StatsSection />",
        "<Testimonial />",
        "<StudioFooter />",
        "<AtelierZeroRooms />",
      ].every((snippet) => page.includes(snippet));
    },
  },
  {
    name: "hero includes Atelier Zero index and abstract plate language",
    pass: () => {
      const hero = read("app/components/HeroSection.tsx");
      return (
        hero.includes("hero-atelier-panel") &&
        hero.includes("atelier-index-card") &&
        hero.includes("atelier-plate hero-atelier-plate") &&
        hero.includes("atelier-shape")
      );
    },
  },
  {
    name: "Atelier Zero rooms component exists with filters and glyphs",
    pass: () => {
      if (!existsSync(path.join(root, "app/components/AtelierZeroRooms.tsx"))) return false;
      const source = read("app/components/AtelierZeroRooms.tsx");
      return (
        source.includes("atelier-zero-rooms") &&
        source.includes("atelier-room-filter") &&
        source.includes("atelier-glyph-grid") &&
        source.includes("setActiveFilter")
      );
    },
  },
  {
    name: "Atelier Zero styling uses guide palette and no coral token",
    pass: () => {
      const css = read("app/globals.css");
      const hasAtelierCss =
        css.includes(".atelier-zero-rooms") &&
        css.includes(".atelier-plate") &&
        css.includes(".atelier-section-label") &&
        css.includes("var(--ikb)") &&
        css.includes("var(--butter)") &&
        css.includes("var(--paper)");
      return hasAtelierCss && !css.includes("--coral");
    },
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
    name: "hero Atelier plate and index components animate without adding new Guizang layers",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes(".hero-atelier-plate") &&
        css.includes("animation: creeper-plate-float") &&
        css.includes(".atelier-rings div") &&
        css.includes("animation: creeper-ring-breathe") &&
        (read("app/page.tsx").match(/<GuizangAsciiBackground/g)?.length ?? 0) === 1 &&
        (read("app/components/StudioFooter.tsx").match(/<GuizangAsciiBackground/g)?.length ?? 0) === 1
      );
    },
  },
  {
    name: "media and data modules include visible color-guide motion treatments",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes(".media-scale-target::after") &&
        css.includes("animation: creeper-media-scan") &&
        css.includes(".data-showcase-shell .radar-mine-shape") &&
        css.includes("animation: creeper-radar-breathe") &&
        css.includes(".data-showcase-shell .diagnosis-item i::after")
      );
    },
  },
  {
    name: "middle and closing modules have component-level motion affordances",
    pass: () => {
      const css = read("app/globals.css");
      return (
        css.includes(".atelier-lab-card:hover") &&
        css.includes(".whoweare-img:hover img") &&
        css.includes(".process-inline-card.is-active::after") &&
        css.includes(".stat-item::before") &&
        css.includes(".testimonial-copy-cell::before") &&
        css.includes(".footer-cta-link::after")
      );
    },
  },
  {
    name: "component motion respects reduced-motion without disabling Guizang autoplay",
    pass: () => {
      const css = read("app/globals.css");
      const reducedMotionBlock = css.match(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\n  \}/)?.[0] ?? "";
      return (
        reducedMotionBlock.includes(".hero-atelier-plate") &&
        reducedMotionBlock.includes(".process-inline-card.is-active::after") &&
        reducedMotionBlock.includes("animation: none !important") &&
        !reducedMotionBlock.includes("guizang")
      );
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
        controller.includes(".color-token-card") &&
        controller.includes(".atelier-lab-card") &&
        controller.includes(".stat-item") &&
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
  console.error("Color system redesign verification failed:");
  for (const failure of failures) {
    console.error(`- ${failure.name}`);
  }
  process.exit(1);
}

console.log(`Color system redesign verification passed (${checks.length}/${checks.length}).`);
