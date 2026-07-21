import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

test("obsolete report pipelines and dead components stay removed", () => {
  for (const path of [
    "scripts/enrich-commercial-reports.mjs",
    "scripts/restructure-commercial-reports.mjs",
    "scripts/rewrite-commercial-report-narratives.mjs",
    "scripts/rebuild-commercial-reports-v4.mjs",
    "tests/commercial-report-v4.test.ts",
    "app/components/AtelierZeroRooms.tsx",
    "app/components/BtnLink.tsx",
    "app/components/Copy.tsx",
    "app/components/Copy.css",
    "app/components/DataShowcase.tsx",
    "app/components/DiagonalSlider.tsx",
    "app/components/HeroSection.tsx",
    "app/components/LogoBar.tsx",
    "app/components/MuteButton.tsx",
    "app/components/ProcessCards.tsx",
    "app/components/StatsSection.tsx",
    "app/components/StudioFooter.tsx",
    "app/components/Testimonial.tsx",
    "app/components/VideoScrollPlayer.tsx",
    "components/ui/use-toast.ts",
  ]) {
    assert.equal(existsSync(path), false, `${path} should be removed`);
  }
});

test("unused heavyweight dependencies and runtime assets stay removed", () => {
  const pkg = readFileSync("package.json", "utf8");
  for (const dependency of [
    "@hookform/resolvers",
    "@react-spring/three",
    "@react-spring/web",
    "@react-three/drei",
    "@react-three/fiber",
    "react-hook-form",
    "react-icons",
    "styled-components",
    "three",
  ]) {
    assert.doesNotMatch(pkg, new RegExp(`"${dependency.replaceAll("/", "\\/")}"`));
  }

  for (const path of [
    "public/opendesign-landing/assets/kimi-k3-intelligent-frontier-1080p.mp4",
    "public/opendesign-landing/assets/three-pillars-layout-reference.png",
    "public/opendesign-landing/assets/three-pillars-white-wood.jpg",
  ]) {
    assert.equal(existsSync(path), false, `${path} should be removed`);
  }
});

test("the retained co-creation generator keeps only its reproducible source inputs", () => {
  const generator = readFileSync("scripts/generate-co-creation-layers.py", "utf8");
  assert.match(generator, /sys\.argv\[1\] == "--verify"/);

  for (const path of [
    "garden-gpt-image-2/image/clean-plates/co-creation-observe-clean-plate.png",
    "garden-gpt-image-2/image/clean-plates/co-creation-plan-clean-plate.png",
    "garden-gpt-image-2/image/clean-plates/co-creation-produce-clean-plate.png",
    "garden-gpt-image-2/image/clean-plates/co-creation-publish-clean-plate-v2.png",
    "garden-gpt-image-2/image/clean-plates/co-creation-review-clean-plate-v2.png",
    "garden-gpt-image-2/mask/co-creation/plan/left-hand-alpha.png",
    "garden-gpt-image-2/mask/co-creation/plan/left-hand-rgba.png",
    "garden-gpt-image-2/mask/co-creation/plan/right-hand-alpha.png",
    "garden-gpt-image-2/mask/co-creation/plan/right-hand-rgba.png",
    "garden-gpt-image-2/mask/co-creation/publish/hand-alpha.png",
    "garden-gpt-image-2/mask/co-creation/publish/hand-token-alpha.png",
    "garden-gpt-image-2/mask/co-creation/review/hand-alpha.png",
    "garden-gpt-image-2/mask/co-creation/vision/plan-left-hand.png",
    "garden-gpt-image-2/mask/co-creation/vision/plan-right-hand.png",
    "garden-gpt-image-2/mask/co-creation/vision/publish-hand.png",
    "garden-gpt-image-2/mask/co-creation/vision/review-hand.png",
  ]) {
    assert.equal(existsSync(path), true, `${path} is required by the retained generator`);
  }

  for (const path of [
    "garden-gpt-image-2/mask/co-creation/observe/edit-mask.png",
    "garden-gpt-image-2/mask/co-creation/plan/edit-mask.png",
    "garden-gpt-image-2/mask/co-creation/produce/edit-mask.png",
    "garden-gpt-image-2/mask/co-creation/publish/edit-mask.png",
    "garden-gpt-image-2/mask/co-creation/review/edit-mask.png",
    "garden-gpt-image-2/mask/co-creation/publish/base-correction-mask.png",
    "garden-gpt-image-2/mask/co-creation/review/base-correction-mask.png",
  ]) {
    assert.equal(existsSync(path), false, `${path} should remain a discarded scratch artifact`);
  }
});
