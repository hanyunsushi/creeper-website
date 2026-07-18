#!/usr/bin/env python3
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public/opendesign-landing/assets"
OUTPUT = ASSETS / "method-layers"
MASK_OUTPUT = ROOT / "garden-gpt-image-2/mask/co-creation"
CLEAN_PLATES = ROOT / "garden-gpt-image-2/image/clean-plates"

BASE_FILES = {
    "observe": "co-creation-observe-clean-plate.png",
    "plan": "co-creation-plan-clean-plate.png",
    "produce": "co-creation-produce-clean-plate.png",
    "publish": "co-creation-publish-clean-plate-v2.png",
    "review": "co-creation-review-clean-plate-v2.png",
}


SPECS = {
    "observe": {
        "source": "method-1.png",
        "layers": {
            "collage": [("polygon", [(190, 391), (264, 212), (608, 237), (632, 445), (659, 475), (588, 557), (450, 591), (258, 624), (192, 493)])],
            "signal": [("ellipse", (184, 198, 258, 273))],
            "note": [("polygon", [(553, 540), (648, 540), (650, 636), (554, 638)])],
        },
    },
    "plan": {
        "source": "method-2.png",
        "layers": {
            "workspace": [("polygon", [(207, 181), (658, 195), (656, 590), (207, 544)])],
            "tokens": [("polygon", [(292, 556), (440, 556), (503, 587), (501, 680), (409, 698), (296, 656)])],
            "left-hand": [("polygon", [(0, 318), (137, 270), (221, 285), (312, 341), (291, 392), (208, 410), (0, 510)])],
            "right-hand": [("polygon", [(574, 340), (663, 300), (816, 322), (816, 520), (706, 477), (631, 432), (574, 407)])],
        },
        "subtract": {"workspace": ["left-hand", "right-hand"]},
    },
    "produce": {
        "source": "method-3.png",
        "layers": {
            "camera": [("polygon", [(68, 269), (219, 260), (251, 448), (69, 480)])],
            "film": [
                ("polygon", [(201, 350), (600, 350), (600, 421), (201, 421)]),
                ("polygon", [(321, 275), (491, 275), (491, 471), (321, 471)]),
            ],
            "papers": [
                ("polygon", [(550, 253), (758, 257), (759, 507), (550, 489)]),
                ("polygon", [(329, 501), (582, 507), (582, 606), (329, 606)]),
                ("polygon", [(198, 487), (341, 478), (348, 624), (211, 638)]),
            ],
            "tokens": [("polygon", [(542, 512), (677, 511), (677, 651), (542, 651)])],
        },
        "subtract": {"film": ["camera", "papers"]},
    },
    "publish": {
        "source": "method-4.png",
        "layers": {
            "portal": [("polygon", [(244, 119), (499, 151), (526, 498), (228, 522)])],
            "branch": [("polygon", [(111, 230), (242, 226), (244, 536), (111, 538)])],
            "papers": [
                ("polygon", [(272, 514), (454, 493), (454, 588), (268, 596)]),
                ("polygon", [(236, 604), (325, 611), (311, 692), (238, 686)]),
            ],
            "nodes": [
                ("ellipse", (644, 230, 715, 299)),
                ("polygon", [(647, 338), (711, 339), (710, 402), (649, 401)]),
                ("ellipse", (645, 432, 716, 500)),
            ],
            "hand-token": [("ellipse", (490, 535, 590, 645))],
            "hand": [("polygon", [(494, 545), (766, 526), (782, 748), (642, 779), (498, 648)])],
        },
        "subtract": {"hand-token": ["hand"]},
    },
    "review": {
        "source": "cta.png",
        "layers": {
            "wheel": [("ellipse", (255, 237, 759, 752))],
            "hand-token": [("ellipse", (465, 440, 575, 555))],
            "hand": [("polygon", [(498, 411), (873, 391), (883, 806), (746, 810), (566, 615)])],
            "growth": [("polygon", [(378, 714), (813, 716), (816, 1024), (374, 975)])],
            "marker": [("ellipse", (824, 166, 889, 231))],
        },
        "subtract": {
            "wheel": ["hand", "hand-token"],
            "hand-token": ["hand"],
            "growth": ["hand"],
        },
    },
}

CORRECTION_MASKS = {
    "publish": [("polygon", [(735, 775), (1218, 785), (1228, 1230), (964, 1245), (735, 1004)])],
    "review": [("ellipse", (990, 178, 1110, 300))],
}


def scale_point(point, sx, sy):
    return round(point[0] * sx), round(point[1] * sy)


def draw_shapes(size, shapes, source_size):
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    sx, sy = size[0] / source_size[0], size[1] / source_size[1]
    for kind, data in shapes:
        if kind == "polygon":
            draw.polygon([scale_point(point, sx, sy) for point in data], fill=255)
        else:
            x1, y1 = scale_point((data[0], data[1]), sx, sy)
            x2, y2 = scale_point((data[2], data[3]), sx, sy)
            draw.ellipse((x1, y1, x2, y2), fill=255)
    return mask


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    MASK_OUTPUT.mkdir(parents=True, exist_ok=True)
    for mode, spec in SPECS.items():
        source = Image.open(ASSETS / spec["source"]).convert("RGBA")
        source_size = (816, 816) if source.width == 816 else (1024, 1024)
        mode_dir = OUTPUT / mode
        mode_dir.mkdir(parents=True, exist_ok=True)

        raw_masks = {
            name: draw_shapes(source.size, shapes, source_size)
            for name, shapes in spec["layers"].items()
        }
        for name in raw_masks:
            refined_path = MASK_OUTPUT / mode / f"{name}-alpha.png"
            if refined_path.exists():
                raw_masks[name] = Image.open(refined_path).convert("L").resize(source.size, Image.Resampling.LANCZOS)
        for name, subtract_names in spec.get("subtract", {}).items():
            mask = raw_masks[name]
            for subtract_name in subtract_names:
                cut = raw_masks[subtract_name]
                mask = Image.composite(Image.new("L", source.size, 0), mask, cut)
            raw_masks[name] = mask

        union = Image.new("L", source.size, 0)
        for mask in raw_masks.values():
            union = ImageChops.lighter(union, mask)
        expanded = union.filter(ImageFilter.MaxFilter(17))
        edit_mask = Image.new("RGBA", source.size, (255, 255, 255, 255))
        edit_mask.putalpha(Image.eval(expanded, lambda value: 255 - value))
        mask_dir = MASK_OUTPUT / mode
        mask_dir.mkdir(parents=True, exist_ok=True)
        edit_mask.save(mask_dir / "edit-mask.png", optimize=True)

        for name, mask in raw_masks.items():
            alpha = mask.filter(ImageFilter.GaussianBlur(1.2))
            refined_rgba = MASK_OUTPUT / mode / f"{name}-rgba.png"
            layer_source = Image.open(refined_rgba).convert("RGBA") if refined_rgba.exists() else source
            layer = Image.new("RGBA", source.size, (0, 0, 0, 0))
            layer.paste(layer_source, (0, 0), alpha)
            layer.save(mode_dir / f"{name}.png", optimize=True)

    for mode, shapes in CORRECTION_MASKS.items():
        size = (1254, 1254)
        correction = draw_shapes(size, shapes, size).filter(ImageFilter.MaxFilter(13))
        mask = Image.new("RGBA", size, (255, 255, 255, 255))
        mask.putalpha(Image.eval(correction, lambda value: 255 - value))
        mask_dir = MASK_OUTPUT / mode
        mask_dir.mkdir(parents=True, exist_ok=True)
        mask.save(mask_dir / "base-correction-mask.png", optimize=True)

    for mode, filename in BASE_FILES.items():
        source = Image.open(CLEAN_PLATES / filename).convert("RGB")
        source.save(OUTPUT / mode / "base.webp", "WEBP", quality=84, method=6)


if __name__ == "__main__":
    main()
