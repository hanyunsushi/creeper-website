# Three Pillars Image Series Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate, approve, integrate, verify, and publish three coordinated `3:4` documentary photographs for cultural insight, technology application, and doctor-led short-video co-creation.

**Architecture:** Keep one prompt and one final versioned source image per pillar. Use the current provider's native Responses `image_generation` path, validate each bitmap independently, copy the approved sources to the stable production `lab-*.png` paths, and position them over the approved clue-board background.

**Tech Stack:** Garden GPT Image 2 prompt workflow, host-native `imagegen`, local image metadata inspection.

---

### Task 1: Persist The Three Final Prompts

**Files:**
- Create: `garden-gpt-image-2/prompt/three-pillars-cultural-insight-20260717.md`
- Create: `garden-gpt-image-2/prompt/three-pillars-tech-application-20260717.md`
- Create: `garden-gpt-image-2/prompt/three-pillars-doctor-cocreation-20260717.md`

- [x] **Step 1: Write one complete `photorealistic-natural` prompt per approved scene**

Each prompt must include scene, subject, composition, natural light, realistic long-exposure behavior, `3:4` format, and a scene-specific avoid list.

- [x] **Step 2: Check prompt completeness**

Run:

```bash
rg -n "Use case:|Aspect ratio:|Motion:|Constraints:|Avoid:" garden-gpt-image-2/prompt/three-pillars-*-20260717.md
```

Expected: every prompt contains all five required labels.

### Task 2: Generate Versioned Candidates

**Files:**
- Create: `garden-gpt-image-2/image/three-pillars-cultural-insight-20260717-v2.png`
- Create: `garden-gpt-image-2/image/three-pillars-tech-application-20260717-v2.png`
- Create: `garden-gpt-image-2/image/three-pillars-doctor-cocreation-20260717.png`

- [x] **Step 1: Generate each distinct scene with a separate native image call**

Use the matching prompt file for each call. Do not use one generic prompt with multiple outputs because the three assets have different subjects and environments.

- [x] **Step 2: Copy each generated bitmap into its exact versioned workspace path**

After user approval, copy the three final sources to the production `public/opendesign-landing/assets/lab-*.png` paths.

### Task 3: Validate And Present The Set

**Files:**
- Inspect: `garden-gpt-image-2/image/three-pillars-*-20260717.png`

- [x] **Step 1: Verify format and ratio**

Run:

```bash
file garden-gpt-image-2/image/three-pillars-*-20260717.png
sips -g pixelWidth -g pixelHeight garden-gpt-image-2/image/three-pillars-*-20260717.png
```

Expected: three readable raster images with a portrait ratio close to `3:4`.

- [x] **Step 2: Inspect all three candidates visually**

Confirm sharp main actions, realistic restrained motion blur, correct people and environments, no readable private or branded text, and no severe hand or face artifacts.

- [x] **Step 3: Apply the user's final image corrections**

Strengthen the cultural image's real long-exposure effect and regenerate the technology image with sharply focused monitoring screens. Keep the approved doctor image unchanged.

### Task 4: Integrate The Approved Layout And Hero Fix

**Files:**
- Modify: `public/opendesign-landing/index.html`
- Modify: `app/globals.css`
- Modify: `tests/homepage-visual-source.test.ts`
- Create: `public/opendesign-landing/assets/three-pillars-layout-reference.png`

- [x] **Step 1: Use the approved layout image as the visual container background**
- [x] **Step 2: Fit the three replaceable images into the exact photo windows**
- [x] **Step 3: Remove duplicate HTML/CSS pins, threads, borders, and shadows**
- [x] **Step 4: Reduce only the English rotating hero title to `.82em`**
- [x] **Step 5: Add source contracts for layout, image dimensions, hashes, alt text, and title sizing**

### Task 5: Verify And Release

- [x] **Step 1: Verify desktop default, three activation states, and portrait layout with Playwright**
- [x] **Step 2: Run source tests, color-system verification, JavaScript check, TypeScript, build, and diff check**
- [ ] **Step 3: Commit and push the complete release scope**
- [ ] **Step 4: Back up production content data and tag the previous image for rollback**
- [ ] **Step 5: Build and recreate only the Dockerized `website` service on port `3000`**
- [ ] **Step 6: Verify production content integrity, routes, asset hashes, health, logs, and public rendering**
- [ ] **Step 7: Update the canonical project state document with final release facts**
