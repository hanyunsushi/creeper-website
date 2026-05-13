import { readFileSync } from "node:fs";

const component = readFileSync("app/components/IntroAnimation.tsx", "utf8");
const styles = readFileSync("app/components/IntroAnimation.css", "utf8");
const videoPlayer = readFileSync("app/components/VideoScrollPlayer.tsx", "utf8");
const page = readFileSync("app/page.tsx", "utf8");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

const checks = [
  {
    name: "uses Remotion primitives with deterministic frame driver",
    pass:
      component.includes("AbsoluteFill") &&
      component.includes("interpolate") &&
      component.includes("Easing") &&
      component.includes("requestAnimationFrame") &&
      component.includes("setCurrentFrame") &&
      component.includes("CreeperIntroVisual"),
  },
  {
    name: "shows Creeper & Co",
    pass: component.includes("Creeper & Co"),
  },
  {
    name: "uses expanded Animstats-inspired kinetic word sequence",
    pass:
      component.includes("kineticScenes") &&
      component.includes("TypographySequence") &&
      component.includes("KineticWord") &&
      component.includes("motion-typography") &&
      component.includes("fadeWindow") &&
      component.includes("filter: `blur(") &&
      component.includes("Are you") &&
      component.includes("ready") &&
      component.includes("Grab more") &&
      component.includes("Introducing") &&
      component.includes("to") &&
      component.includes("attention") &&
      component.includes("Creeper & Co"),
  },
  {
    name: "uses varied kinetic motion styles",
    pass:
      component.includes('mode: "letter"') &&
      component.includes('mode: "impact"') &&
      component.includes('mode: "micro"') &&
      component.includes('mode: "track"') &&
      component.includes('mode: "slice"') &&
      component.includes('mode: "resolve"') &&
      styles.includes("motion-accent") &&
      styles.includes("motion-slice-rule"),
  },
  {
    name: "matches reference-length 60fps Remotion timing",
    pass:
      component.includes("const INTRO_FPS = 60") &&
      component.includes("INTRO_DURATION_SECONDS = 76.42") &&
      component.includes("INTRO_DURATION_FRAMES = Math.round(INTRO_DURATION_SECONDS * INTRO_FPS)") &&
      component.includes("INTRO_TIMELINE_FPS = 30") &&
      component.includes("timelineFrame"),
  },
  {
    name: "uses Vaulk-style loader for page entry without reusing player film",
    pass:
      component.includes("VaulkStyleLoader") &&
      component.includes("LOADER_DURATION_SECONDS = 1.8") &&
      component.includes("LOADER_FADE_MS = 160") &&
      component.includes("vaulk-progress-frame") &&
      component.includes("vaulk-loader-meta") &&
      component.includes("LOADING") &&
      component.includes("/ 100") &&
      component.includes("[0, 0.03, 0.52, 0.94, 1]") &&
      component.includes("backdropOpacity") &&
      component.includes("LOADER_DURATION_FRAMES") &&
      !component.includes("introCoverScale") &&
      component.includes("scaleX(${progress})") &&
      styles.includes("overflow: hidden") &&
      styles.includes("vaulk-loader") &&
      styles.includes("vaulk-progress-frame") &&
      styles.includes("repeating-linear-gradient"),
  },
  {
    name: "uses website interface operation demo",
    pass:
      component.includes("DeviceDemo") &&
      component.includes("WebsiteScreen") &&
      component.includes("scrollY") &&
      component.includes("cursorX") &&
      component.includes("cursorY") &&
      component.includes("defaultHomepageContent") &&
      component.includes("即刻出发") &&
      component.includes("dataShowcase") &&
      component.includes("teamImages") &&
      styles.includes("device-shell") &&
      styles.includes("demo-cursor") &&
      styles.includes("demo-click-ring"),
  },
  {
    name: "keeps the website demo clean and center-safe",
    pass:
      styles.includes("width: 1120px") &&
      styles.includes("height: 670px") &&
      styles.includes("height: 100%") &&
      styles.includes(".device-camera {\n  display: grid;\n  place-items: center;") &&
      component.includes("[0, -18, -4, 28, -24, 20, 0]") &&
      component.includes("[1.04, 0.97, 1.01, 1.04, 1, 1.05, 1.02]") &&
      component.includes("[900, 650, 650, 780, 850, 910, 590, 930, 780]") &&
      !component.includes("device-topbar") &&
      !component.includes("device-url") &&
      !component.includes("Live operation") &&
      !styles.includes(".device-topbar") &&
      !styles.includes(".device-url") &&
      !styles.includes(".device-status"),
  },
  {
    name: "uses faster varied website demo beats",
    pass:
      component.includes("demo-metric-stack") &&
      component.includes("demo-image-stack") &&
      component.includes("deviceRotateZ") &&
      component.includes("deviceX") &&
      component.includes("[374, 432, 510, 602, 720, 846]") &&
      component.includes("fadeWindow(frame, 242, 1000") &&
      component.includes("fadeWindow(frame, 1004, 1448") &&
      component.includes('start: 1016') &&
      styles.includes(".demo-metric-stack") &&
      styles.includes(".demo-image-stack"),
  },
  {
    name: "uses final brand resolve",
    pass:
      component.includes("FinalResolve") &&
      styles.includes("final-resolve") &&
      styles.includes("final-title") &&
      component.includes("Culture promotion") &&
      component.includes("Creator operations"),
  },
  {
    name: "fills mid-late timeline with signal montage",
    pass:
      component.includes("SignalMontage") &&
      component.includes("fadeWindow(frame, 1452, 2116") &&
      styles.includes(".signal-montage") &&
      styles.includes(".signal-dashboard") &&
      styles.includes(".signal-filmstrip"),
  },
  {
    name: "uses web-video-presentation rhythm without visible chrome",
    pass:
      component.includes("presentationBeats") &&
      component.includes("signal-beat-stage") &&
      component.includes("signal-flow-visual") &&
      component.includes("signal-proof-visual") &&
      !component.includes('className="timeline-rail"') &&
      !component.includes("motion-meta-left") &&
      !component.includes("signal-progress") &&
      !styles.includes(".timeline-rail") &&
      !styles.includes(".motion-meta-left") &&
      !styles.includes(".signal-progress"),
  },
  {
    name: "uses layered camera movement instead of flat entrance motion",
    pass:
      component.includes("cameraValue") &&
      component.includes("device-camera") &&
      component.includes("signal-camera") &&
      component.includes("rackFocus") &&
      component.includes("signal-depth-plane") &&
      component.includes("demo-focus-frame") &&
      styles.includes(".device-camera") &&
      styles.includes(".signal-camera") &&
      styles.includes(".signal-depth-plane") &&
      styles.includes(".demo-focus-frame"),
  },
  {
    name: "embeds intro film in homepage player fallback",
    pass:
      component.includes("IntroVideoPreview") &&
      component.includes("intro-video-preview") &&
      component.includes("ResizeObserver") &&
      videoPlayer.includes("IntroVideoPreview") &&
      videoPlayer.includes("homepageContent={homepageContent}") &&
      !component.includes("intro-video-controls") &&
      !component.includes("intro-video-toggle") &&
      !component.includes("lucide-react"),
  },
  {
    name: "keeps page loader isolated from embedded video player",
    pass:
      component.includes("export const IntroVideoPreview") &&
      component.includes("<CreeperIntroVisual") &&
      component.includes("<VaulkStyleLoader frame={currentFrame} />") &&
      videoPlayer.includes("IntroVideoPreview") &&
      !videoPlayer.includes("VaulkStyleLoader"),
  },
  {
    name: "removes logo artwork from intro",
    pass:
      !component.includes("VectorLogoMark") &&
      !component.includes("logoVectorPaths") &&
      !component.includes("site-logo.png") &&
      !component.includes("remotion-intro-logo") &&
      !styles.includes("remotion-intro-logo"),
  },
  {
    name: "keeps intro completion contract",
    pass:
      component.includes("onComplete") &&
      component.includes("sessionStorage.setItem(\"intro-played\""),
  },
  {
    name: "uses live homepage content in intro visual",
    pass:
      component.includes("type HomepageContent") &&
      component.includes("homepageContent?: HomepageContent") &&
      component.includes("homepageContent={homepageContent}") &&
      page.includes("homepageContent={homepageContent}"),
  },
  {
    name: "does not wait on window load to complete",
    pass:
      !component.includes("pageLoadedRef") &&
      !component.includes("addEventListener(\"load\""),
  },
  {
    name: "uses player-driven completion with generous safety fallback",
    pass:
      component.includes("nextFrame >= LOADER_DURATION_FRAMES - 2") &&
      component.includes("completeIntro();") &&
      component.includes("cancelAnimationFrame") &&
      !component.includes("addEventListener(\"ended\"") &&
      !component.includes("durationMs + 1800"),
  },
  {
    name: "allows explicit replay for review",
    pass:
      component.includes("replayIntro") &&
      component.includes("reduceMotion && !replayIntro"),
  },
  {
    name: "does not use CSS keyframe animation",
    pass: !/@keyframes|animation\s*:|animation-delay\s*:/.test(styles),
  },
  {
    name: "keeps intro CSS scoped and composition-stable",
    pass:
      !/\.site-[a-z-]/.test(styles) &&
      !/className=\"site-[a-z-]/.test(component) &&
      !/@media\s*\(max-width/.test(styles),
  },
  {
    name: "keeps entry loader in Vaulk-style dark monochrome",
    pass:
      styles.includes("background: #111312") &&
      styles.includes("font-family: \"DM Mono\"") &&
      styles.includes("rgba(240, 240, 236, 0.36)") &&
      !styles.includes("#0033ff") &&
      !styles.includes("#0060ff") &&
      !styles.includes("rgba(217, 119, 87"),
  },
  {
    name: "declares Remotion dependencies",
    pass:
      Boolean(pkg.dependencies?.remotion) &&
      Boolean(pkg.dependencies?.["@remotion/player"]),
  },
  {
    name: "does not pre-skip intro during server render",
    pass:
      !page.includes("const shouldPlayAnimation =") &&
      !page.includes("shouldPlayAnimation={shouldPlayAnimation}"),
  },
  {
    name: "supports explicit body preview without replaying intro",
    pass:
      page.includes("skipIntro") &&
      page.includes("sessionStorage.setItem(\"intro-played\"") &&
      page.includes("skipIntro || (hasPlayed && !replayIntro)"),
  },
];

const failed = checks.filter((check) => !check.pass);

if (failed.length > 0) {
  console.error("Intro animation validation failed:");
  for (const check of failed) {
    console.error(`- ${check.name}`);
  }
  process.exit(1);
}

console.log("Intro animation validation passed.");
