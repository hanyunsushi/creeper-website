# Three Pillars Image Series Design

## Goal

Create three coordinated `3:4` realistic documentary photographs, then use all three photographs and the approved layout reference to generate one complete Three Pillars evidence-board bitmap for production.

## Shared Photography Language

- Template: `Realistic Photography / 写实摄影` (`realistic-photography`, example case 377).
- Real East Asian people in credible working environments.
- Portrait `3:4`, eye-level documentary framing, natural available light, realistic skin and materials.
- A clear, sharply resolved main action against optically plausible long-exposure background movement.
- Motion intensity is scene-specific: the cultural image uses a clearly visible `1` to `2` second pedestrian flow, while the technology and medical scenes keep motion secondary to the working relationship.
- Natural color independent of the website design system; no teal-orange grade, plastic skin, artificial bokeh, logos, readable text, or watermarks.
- The three source photographs contain no printed borders. The final generated board owns the physical white paper borders, pins, red thread, shadows, and continuous white-wood surface.

## Image 1: Cultural Insight

- A cultural or brand researcher pauses in a lived-in neighborhood market or street.
- The researcher remains sharp in a natural side or three-quarter profile, observing people rather than posing.
- Multiple pedestrians crossing the foreground and background form strong directional long-exposure trails across roughly one third to one half of the frame while the researcher remains fully sharp.
- The image communicates noticing stable patterns while culture keeps moving.

## Image 2: Technology Application

- A real digital content producer works at a practical content-operations desk with a computer and video-monitoring equipment.
- The producer and their primary interaction with the workstation remain sharp.
- Collaborators moving through the background carry mild time-lapse blur.
- Monitoring screens, thumbnails, waveforms, and editing timelines remain sharply focused and structurally clear while containing no readable text or private data.
- Only a collaborator away from the workstation may carry mild time-lapse blur; motion must never soften the screens.
- The image communicates technology coordinating content, operations, distribution, and measurement rather than technology as spectacle.

## Image 3: Co-Creation

- A doctor in a white coat is the clear on-camera subject while recording a short educational video in a real clinic room or hospital corridor.
- One creator operates a smartphone or compact camera on a small support rig; another project partner checks the script or framing nearby.
- The doctor, camera operator, and essential filming relationship remain readable and natural.
- Secondary movement in the background may carry restrained long-exposure blur.
- Avoid staged handshakes, everyone looking at the camera, fake medical drama, visible patient data, readable signage, or exaggerated hospital sterility.

## Composition And Acceptance

- Each image contains one immediately readable main action at thumbnail size.
- Important faces and hands remain structurally correct and outside motion trails.
- The three images feel related through lens, light, realism, and restrained motion, while remaining clearly different in setting and activity.
- Final generated sources are `three-pillars-cultural-insight-20260717-v2.png`, `three-pillars-tech-application-20260717-v2.png`, and `three-pillars-doctor-cocreation-20260717.png` under `garden-gpt-image-2/image/`.
- The approved layout source remains `three-pillars-layout-reference-20260716-v2.png`; its byte-identical public copy is `public/opendesign-landing/assets/three-pillars-layout-reference.png`.
- The final complete board is `garden-gpt-image-2/image/three-pillars-complete-board-20260717-v3.png`; its byte-identical production copy is `public/opendesign-landing/assets/three-pillars-complete-board.png`.
- The upper-left photograph is pinned at its lower-right corner, the right photograph at its lower-left corner, and the doctor photograph at its upper-right corner. All three red segments remain continuously visible in the central wood area and connect pin center to pin center without passing behind paper.
- Production renders only the complete board bitmap. The original `lab-1.png`, `lab-2.png`, and `lab-3.png` remain source inputs rather than independently positioned DOM overlays.
- The original moving-board interaction remains: the scene translates and scales to `1.7`. Translation endpoints are constrained to `34% / 32%`, `-34% / 4%`, and `31% / -34%`, keeping every transformed edge inside the square viewport while preserving the established motion.
- Source tests lock the final `1254x1254` board hash, single-image DOM structure, `1.7` moving-scene interaction, safe translation bounds, and removal of the independent overlay-image geometry.
