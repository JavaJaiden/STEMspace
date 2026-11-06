#!/usr/bin/env python3
"""Trace the STEM Space logo into SVG from the largest copy on the live site.

The logo file on thestemspace.org is a 197x100 screenshot, too small to trace
cleanly. The Space Research Team flyer (1545 px wide) carries the same logo at
~450 px wide; this script crops it, separates the blue and pink artwork,
upscales for smooth curves, and traces each colour with potrace (potracer).

    pip install potracer pillow numpy
    python3 scripts/trace-logo.py [--src FLYER.png] [--out docs/assets/brand]
"""
import argparse
import os
import re
import urllib.request

import numpy as np
import potrace
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLYER_URL = "https://www.thestemspace.org/uploads/1/1/9/6/119606850/s402267848640700394_p8_i2_w1545.png"
CROP = (234, 25, 690, 259)  # logo region in the flyer (stops above the flyer's pink banner)
SCALE = 6                    # upscale before tracing for smooth outlines


def coverage_maps(img):
    """Soft blue/pink coverage (0..1) from an anti-aliased logo on white."""
    a = np.asarray(img).astype(np.float32)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    blue_dom = (B - R) > 18
    pink_dom = ((R - G) > 45) & ((R - B) > 15)
    blue = np.clip((255 - R) / (255 - 8), 0, 1) * blue_dom
    pink = np.clip((255 - G) / (255 - 50), 0, 1) * pink_dom
    return blue, pink


def trace(mask, turdsize, alphamax=1.0):
    bm = potrace.Bitmap(~mask)  # potracer treats True as white paper, so invert
    return bm.trace(turdsize=turdsize, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=alphamax, opticurve=True, opttolerance=0.2)


def path_d(plist, s, ox, oy):
    f = lambda p: f"{(p.x / s) - ox:.2f} {(p.y / s) - oy:.2f}"
    out = []
    for curve in plist:
        out.append("M" + f(curve.start_point))
        for seg in curve.segments:
            if seg.is_corner:
                out.append("L" + f(seg.c) + "L" + f(seg.end_point))
            else:
                out.append("C" + f(seg.c1) + " " + f(seg.c2) + " " + f(seg.end_point))
        out.append("Z")
    return "".join(out)


def bbox(*masks):
    m = np.zeros_like(masks[0], dtype=bool)
    for k in masks:
        m |= k
    ys, xs = np.where(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def median_color(img, mask):
    a = np.asarray(img).reshape(-1, 3)[mask.reshape(-1)]
    r, g, b = np.median(a, axis=0).astype(int)
    return f"#{r:02X}{g:02X}{b:02X}"


def svg(d_blue, d_pink, w, h, blue, pink, hole=None, title="STEM Space"):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" role="img" aria-labelledby="t">'
            f'<title id="t">{title}</title>'
            f'<path fill="{pink}" d="{d_pink}"/><path fill="{blue}" d="{d_blue}"/></svg>')


def subpaths(d):
    out = []
    for sp in ("M" + x for x in d.split("M") if x):
        nums = [float(n) for n in re.findall(r"-?\d+\.\d+", sp)]
        xs, ys = nums[0::2], nums[1::2]
        out.append((sp, min(xs), min(ys), max(xs), max(ys)))
    return out


def rocket_mark(d_blue, d_pink, w, h, blue, pink):
    """App icon / favicon: the traced rocket and its three flames on a brand-blue tile."""
    blues, pinks = subpaths(d_blue), subpaths(d_pink)
    # rocket body = biggest blue shape in the top band, near the horizontal centre
    cands = [b for b in blues if b[2] < 0.3 * h and 0.35 * w < (b[1] + b[3]) / 2 < 0.65 * w]
    body = max(cands, key=lambda b: (b[3] - b[1]) * (b[4] - b[2]))
    bx0, by0, bx1, by1 = body[1:]
    bw, bh = bx1 - bx0, by1 - by0
    parts = [b for b in blues if b[1] >= bx0 - 4 and b[2] >= by0 - 4 and b[3] <= bx1 + 4 and b[4] <= by1 + 4]
    flames = [p for p in pinks if p[1] >= bx0 - 16 and p[3] <= bx0 + 0.35 * bw and p[2] >= by0 + 0.45 * bh and p[4] <= by1 + 8]
    if len(flames) != 3:
        raise SystemExit(f"expected 3 rocket flames, found {len(flames)}; adjust the selection")
    x0 = min(b[1] for b in parts + flames); y0 = min(b[2] for b in parts + flames)
    x1 = max(b[3] for b in parts + flames); y1 = max(b[4] for b in parts + flames)
    k = 46 / max(x1 - x0, y1 - y0)
    tx, ty = 32 - (x0 + x1) / 2 * k, 32 - (y0 + y1) / 2 * k
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="{blue}"/>'
            f'<g transform="translate({tx:.2f} {ty:.2f}) scale({k:.4f})">'
            f'<path fill="{pink}" d="{"".join(f[0] for f in flames)}"/><path fill="#FFFFFF" d="{"".join(b[0] for b in parts)}"/></g></svg>')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src")
    ap.add_argument("--out", default=os.path.join(ROOT, "docs", "assets", "brand"))
    ap.add_argument("--blur", type=float, default=0.45, help="edge smoothing, in source pixels")
    ap.add_argument("--alphamax", type=float, default=1.15, help="potrace corner threshold (higher = rounder)")
    args = ap.parse_args()
    src = args.src
    if not src:
        src = os.path.join(ROOT, ".cache", "space-team-flyer.png")
        if not os.path.exists(src):
            os.makedirs(os.path.dirname(src), exist_ok=True)
            req = urllib.request.Request(FLYER_URL, headers={"User-Agent": "Mozilla/5.0 (STEM Space build)"})
            with urllib.request.urlopen(req, timeout=60) as r, open(src, "wb") as f:
                f.write(r.read())
    flyer = Image.open(src).convert("RGB")
    logo = flyer.crop(CROP)
    big = logo.resize((logo.width * SCALE, logo.height * SCALE), Image.LANCZOS)
    blue_c, pink_c = coverage_maps(big)
    # light smoothing of the coverage before thresholding removes stair-steps
    smooth = lambda m: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(SCALE * args.blur))) / 255.0
    blue_m, pink_m = smooth(blue_c) > 0.5, smooth(pink_c) > 0.5
    x0, y0, x1, y1 = bbox(blue_m, pink_m)
    pad = 2 * SCALE
    ox, oy = (x0 - pad) / SCALE, (y0 - pad) / SCALE
    w, h = (x1 - x0 + 2 * pad) / SCALE, (y1 - y0 + 2 * pad) / SCALE
    turd = SCALE * SCALE * 6  # drop specks under ~6 source px (smallest real dot is ~28 px)
    d_blue = path_d(trace(blue_m, turd, args.alphamax), SCALE, ox, oy)
    d_pink = path_d(trace(pink_m, turd, args.alphamax), SCALE, ox, oy)
    # size the canvas from the traced shapes (ignores stray pixels in the masks)
    nums = [float(n) for n in re.findall(r"-?\d+\.\d+", d_blue + d_pink)]
    xs, ys = nums[0::2], nums[1::2]
    m = 2.0
    sx, sy = min(xs) - m, min(ys) - m
    w, h = max(xs) - min(xs) + 2 * m, max(ys) - min(ys) + 2 * m
    shift = lambda d: re.sub(r"(-?\d+\.\d+) (-?\d+\.\d+)", lambda mm: f"{float(mm.group(1)) - sx:.2f} {float(mm.group(2)) - sy:.2f}", d)
    d_blue, d_pink = shift(d_blue), shift(d_pink)
    # brand colours sampled from solid (fully covered) logo pixels in the source
    solid_blue = coverage_maps(logo)[0] > 0.97
    solid_pink = coverage_maps(logo)[1] > 0.97
    BLUE, PINK = median_color(logo, solid_blue), median_color(logo, solid_pink)
    os.makedirs(args.out, exist_ok=True)
    files = {
        "stem-space-logo.svg": svg(d_blue, d_pink, w, h, BLUE, PINK),
        "stem-space-logo-white.svg": svg(d_blue, d_pink, w, h, "#FFFFFF", PINK),
        "stem-space-logo-mono-navy.svg": svg(d_blue, d_pink, w, h, "#0A2E40", "#0A2E40"),
    }
    files["stem-space-mark.svg"] = rocket_mark(d_blue, d_pink, w, h, BLUE, PINK)
    for name, content in files.items():
        with open(os.path.join(args.out, name), "w") as f:
            f.write(content)
    print(f"traced {CROP} x{SCALE} → viewBox 0 0 {w:.1f} {h:.1f}; blue {BLUE}, pink {PINK}; "
          f"{len(d_blue) // 1024} KB blue path, {len(d_pink) // 1024} KB pink path → {os.path.relpath(args.out, ROOT)}")


if __name__ == "__main__":
    main()
