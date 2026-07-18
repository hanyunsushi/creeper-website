#!/usr/bin/env python3
from pathlib import Path
import sys

import cv2
import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public/opendesign-landing/assets"
MASK_ROOT = ROOT / "garden-gpt-image-2/mask/co-creation"
LAYER_ROOT = ASSETS / "method-layers"


CONFIGS = {
    ("plan", "left-hand"): {
        "source": "method-2.png",
        "crop": (0, 235, 340, 545),
        "vision_mask": "plan-left-hand.png",
        "clip_to_coarse": True,
        "coarse": [(0, 395), (125, 295), (190, 275), (255, 305), (315, 335), (305, 385), (250, 405), (205, 430), (0, 520)],
        "foreground": [
            [(0, 425), (85, 390), (145, 340), (190, 310), (215, 318), (210, 345), (160, 380), (90, 425), (0, 478)],
            [(185, 325), (230, 312), (292, 340), (280, 365), (230, 375), (198, 355)],
        ],
        "exclude": [
            [(0, 270), (135, 250), (188, 270), (130, 315), (55, 360), (0, 380)],
            [(205, 275), (330, 330), (310, 405), (285, 395), (295, 335), (220, 310)],
        ],
        "tip_extension": {
            "ellipse": (286, 336, 302, 372),
            "mirror_x": 294,
        },
    },
    ("plan", "right-hand"): {
        "source": "method-2.png",
        "crop": (540, 270, 816, 555),
        "vision_mask": "plan-right-hand.png",
        "clip_to_coarse": True,
        "coarse": [(560, 355), (620, 330), (685, 315), (745, 325), (816, 350), (816, 525), (715, 500), (665, 460), (610, 430), (560, 405)],
        "foreground": [
            [(816, 382), (740, 345), (690, 330), (650, 345), (650, 382), (700, 420), (816, 475)],
            [(585, 365), (625, 340), (685, 345), (685, 378), (640, 402), (595, 392)],
        ],
        "exclude": [
            [(660, 285), (816, 300), (816, 345), (735, 325), (685, 315)],
            [(555, 325), (610, 320), (585, 360), (570, 405), (555, 410)],
        ],
        "tip_extension": {
            "ellipse": (570, 354, 590, 397),
            "mirror_x": 582,
        },
    },
    ("publish", "hand"): {
        "source": "method-4.png",
        "crop": (470, 500, 816, 805),
        "vision_mask": "publish-hand.png",
        "remove_saturated_above": 90,
        "hard_exclude": [
            [(470, 515), (562, 515), (562, 578), (540, 570), (510, 555), (470, 555)],
            [(470, 515), (568, 515), (568, 580), (470, 580)],
        ],
        "coarse": [(550, 570), (615, 545), (690, 535), (755, 555), (790, 610), (790, 710), (745, 765), (685, 775), (635, 720), (615, 655), (570, 635)],
        "foreground": [
            [(675, 575), (730, 560), (765, 585), (775, 675), (735, 720), (690, 700), (660, 640)],
            [(565, 585), (625, 565), (675, 590), (660, 620), (610, 635), (575, 615)],
        ],
        "exclude": [
            [(485, 530), (570, 530), (585, 645), (485, 655)],
            [(625, 725), (650, 795), (720, 780), (705, 740)],
            [(760, 510), (790, 510), (810, 760), (785, 725)],
        ],
    },
    ("review", "hand"): {
        "source": "cta.png",
        "crop": (470, 360, 910, 850),
        "vision_mask": "review-hand.png",
        "remove_saturated_above": 90,
        "hard_exclude": [[
            (470, 490), (505, 478), (530, 486), (552, 502),
            (578, 518), (602, 526), (585, 542), (558, 540),
            (535, 526), (520, 510), (495, 510), (478, 522),
        ], [(450, 495), (535, 495), (535, 565), (450, 565)]],
        "coarse": [(510, 440), (575, 420), (645, 420), (705, 440), (755, 465), (800, 520), (830, 640), (875, 760), (845, 810), (785, 800), (730, 710), (675, 625), (610, 575), (545, 550), (510, 515)],
        "foreground": [
            [(700, 465), (770, 455), (820, 500), (845, 650), (820, 755), (770, 770), (700, 620)],
            [(535, 465), (605, 440), (675, 465), (670, 510), (610, 540), (550, 520)],
        ],
        "exclude": [
            [(490, 395), (560, 395), (540, 445), (510, 500), (490, 500)],
            [(660, 395), (885, 380), (900, 450), (820, 430), (730, 440)],
            [(555, 625), (650, 720), (705, 825), (735, 825), (690, 640)],
        ],
    },
}


def polygon(points):
    return np.array(points, dtype=np.int32)


def extend_occluded_tip(source, alpha, extension):
    extension_mask = np.zeros(alpha.shape, dtype=np.uint8)
    x1, y1, x2, y2 = extension["ellipse"]
    cv2.ellipse(
        extension_mask,
        ((x1 + x2) // 2, (y1 + y2) // 2),
        ((x2 - x1) // 2, (y2 - y1) // 2),
        0,
        0,
        360,
        255,
        -1,
    )
    mirror_x = extension["mirror_x"]

    original_alpha = alpha.copy()
    paint_mask = cv2.dilate(extension_mask, np.ones((7, 7), np.uint8))
    paint_mask[original_alpha > 16] = 0
    extended_source = source.copy()
    for y in np.where(np.any(paint_mask > 0, axis=1))[0]:
        known_x = np.where(original_alpha[y] > 16)[0]
        if not len(known_x):
            continue
        for x in np.where(paint_mask[y] > 0)[0]:
            reflected_x = int(round(2 * mirror_x - x))
            if reflected_x < 0 or reflected_x >= alpha.shape[1] or original_alpha[y, reflected_x] <= 16:
                reflected_x = int(known_x[np.argmin(np.abs(known_x - reflected_x))])
            extended_source[y, x] = source[y, reflected_x]

    alpha[extension_mask > 0] = 255
    return extended_source, alpha


def refine(mode, name, config):
    source_path = ASSETS / config["source"]
    source = cv2.imread(str(source_path), cv2.IMREAD_COLOR)
    if source is None:
        raise RuntimeError(f"Unable to read {source_path}")

    mask = np.full(source.shape[:2], cv2.GC_BGD, dtype=np.uint8)
    cv2.fillPoly(mask, [polygon(config["coarse"])], cv2.GC_PR_FGD)
    for shape in config["foreground"]:
        cv2.fillPoly(mask, [polygon(shape)], cv2.GC_FGD)
    for shape in config.get("exclude", []):
        cv2.fillPoly(mask, [polygon(shape)], cv2.GC_BGD)

    background_model = np.zeros((1, 65), np.float64)
    foreground_model = np.zeros((1, 65), np.float64)
    cv2.grabCut(source, mask, None, background_model, foreground_model, 8, cv2.GC_INIT_WITH_MASK)

    grabcut_alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    x1, y1, x2, y2 = config["crop"]
    crop_mask = Image.open(MASK_ROOT / "vision" / config["vision_mask"]).convert("L")
    crop_mask = crop_mask.resize((x2 - x1, y2 - y1), Image.Resampling.LANCZOS)
    alpha = np.zeros(source.shape[:2], dtype=np.uint8)
    alpha[y1:y2, x1:x2] = np.array(crop_mask)
    if config.get("clip_to_coarse"):
        coarse_alpha = np.zeros(source.shape[:2], dtype=np.uint8)
        cv2.fillPoly(coarse_alpha, [polygon(config["coarse"])], 255)
        alpha = cv2.bitwise_and(alpha, coarse_alpha)
        alpha = cv2.bitwise_and(alpha, cv2.dilate(grabcut_alpha, np.ones((5, 5), np.uint8)))
    alpha = np.where(alpha >= 48, 255, 0).astype(np.uint8)
    if "remove_saturated_above" in config:
        saturation = cv2.cvtColor(source, cv2.COLOR_BGR2HSV)[:, :, 1]
        alpha[saturation > config["remove_saturated_above"]] = 0
    for shape in config.get("hard_exclude", []):
        cv2.fillPoly(alpha, [polygon(shape)], 0)
    component_count, labels, stats, _ = cv2.connectedComponentsWithStats(alpha, connectivity=8)
    if component_count > 1:
        largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        alpha = np.where(labels == largest, 255, 0).astype(np.uint8)
    alpha = cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    alpha = cv2.GaussianBlur(alpha, (0, 0), 0.7)
    if "remove_saturated_above" in config:
        alpha[saturation > config["remove_saturated_above"]] = 0
    for shape in config.get("hard_exclude", []):
        cv2.fillPoly(alpha, [polygon(shape)], 0)

    layer_source = source
    if "tip_extension" in config:
        layer_source, alpha = extend_occluded_tip(source, alpha, config["tip_extension"])

    mask_dir = MASK_ROOT / mode
    mask_dir.mkdir(parents=True, exist_ok=True)
    Image.fromarray(alpha, mode="L").save(mask_dir / f"{name}-alpha.png", optimize=True)

    rgba = cv2.cvtColor(layer_source, cv2.COLOR_BGR2RGBA)
    rgba[:, :, 3] = alpha
    rgba[alpha == 0, :3] = 0
    if "tip_extension" in config:
        Image.fromarray(rgba, mode="RGBA").save(mask_dir / f"{name}-rgba.png", optimize=True)
    layer_dir = LAYER_ROOT / mode
    layer_dir.mkdir(parents=True, exist_ok=True)
    Image.fromarray(rgba, mode="RGBA").save(layer_dir / f"{name}.png", optimize=True)


def refine_publish_hand_token():
    source_path = ASSETS / "method-4.png"
    source = np.array(Image.open(source_path).convert("RGBA"))
    red, green, blue = source[:, :, 0], source[:, :, 1], source[:, :, 2]
    alpha = np.where(
        ((red.astype(np.int16) - green.astype(np.int16)) > 45)
        & ((red.astype(np.int16) - blue.astype(np.int16)) > 70),
        255,
        0,
    ).astype(np.uint8)
    geometry = np.zeros(alpha.shape, dtype=np.uint8)
    cv2.ellipse(geometry, (540, 590), (55, 60), 0, 0, 360, 255, -1)
    alpha = cv2.bitwise_and(alpha, geometry)
    hand_alpha = np.array(Image.open(MASK_ROOT / "publish/hand-alpha.png").convert("L"))
    alpha[hand_alpha > 16] = 0
    alpha = cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    alpha = cv2.GaussianBlur(alpha, (0, 0), 0.55)

    mask_path = MASK_ROOT / "publish/hand-token-alpha.png"
    Image.fromarray(alpha, mode="L").save(mask_path, optimize=True)
    source[:, :, 3] = alpha
    source[alpha == 0, :3] = 0
    Image.fromarray(source, mode="RGBA").save(LAYER_ROOT / "publish/hand-token.png", optimize=True)


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "--verify":
        missing = [
            str(MASK_ROOT / mode / f"{name}-alpha.png")
            for mode, name in CONFIGS
            if not (MASK_ROOT / mode / f"{name}-alpha.png").exists()
        ]
        if not (MASK_ROOT / "publish/hand-token-alpha.png").exists():
            missing.append(str(MASK_ROOT / "publish/hand-token-alpha.png"))
        for config in CONFIGS.values():
            vision_path = MASK_ROOT / "vision" / config["vision_mask"]
            if not vision_path.exists():
                missing.append(str(vision_path))
        for mode, name in (("plan", "left-hand"), ("plan", "right-hand")):
            rgba_path = MASK_ROOT / mode / f"{name}-rgba.png"
            if not rgba_path.exists():
                missing.append(str(rgba_path))
        if missing:
            raise SystemExit("Missing refined hand masks:\n" + "\n".join(missing))
        return

    for (mode, name), config in CONFIGS.items():
        refine(mode, name, config)
    refine_publish_hand_token()


if __name__ == "__main__":
    main()
