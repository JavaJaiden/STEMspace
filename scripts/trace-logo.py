#!/usr/bin/env python3
"""Trace the STEM Space logo into SVG from the largest copy on the live site.

The logo file on thestemspace.org is a 197x100 screenshot, too small to trace
cleanly. The Space Research Team flyer (1545 px wide) carries the same logo at
~450 px wide; this script crops it, separates the blue and pink artwork,
upscales 6x, smooths the edges (more for the blue letters and rocket, less for
the pink so the swoosh and flame tips survive) and traces each colour with
potrace (potracer). Defaults overlap the original artwork by ~96% in both
colours.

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
SCALE = 6                    # default upscale before tracing (see --scale)


def coverage_maps(img):
    """Soft blue/pink coverage (0..1) from an anti-aliased logo on white."""
    a = np.asarray(img).astype(np.float32)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    blue_dom = (B - R) > 18
    pink_dom = ((R - G) > 45) & ((R - B) > 15)
    blue = np.clip((255 - R) / (255 - 8), 0, 1) * blue_dom
    pink = np.clip((255 - G) / (255 - 50), 0, 1) * pink_dom
    return blue, pink


def trace(mask, turdsize, alphamax=1.0, opttolerance=0.2):
    bm = potrace.Bitmap(~mask)  # potracer treats True as white paper, so invert
    return bm.trace(turdsize=turdsize, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=alphamax, opticurve=True, opttolerance=opttolerance)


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
    global SCALE
    ap = argparse.ArgumentParser()
    ap.add_argument("--src")
    ap.add_argument("--out", default=os.path.join(ROOT, "docs", "assets", "brand"))
    ap.add_argument("--blur", type=float, default=0.45, help="edge smoothing, in source pixels")
    ap.add_argument("--blur-blue", type=float, default=0.75, help="smoothing for the blue artwork (letters, rocket, dots)")
    ap.add_argument("--blur-pink", type=float, help="override --blur for the pink artwork (swoosh, flames, stars)")
    ap.add_argument("--alphamax", type=float, default=1.15, help="potrace corner threshold (higher = rounder)")
    ap.add_argument("--opttolerance", type=float, default=0.5, help="curve simplification, in source pixels")
    ap.add_argument("--scale", type=int, default=SCALE, help="upscale factor before tracing")
    args = ap.parse_args()
    SCALE = args.scale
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
    smooth = lambda m, r: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(SCALE * r))) / 255.0
    bb = args.blur if args.blur_blue is None else args.blur_blue
    bp = args.blur if args.blur_pink is None else args.blur_pink
    blue_m, pink_m = smooth(blue_c, bb) > 0.5, smooth(pink_c, bp) > 0.5
    turd = SCALE * SCALE * 6  # drop specks under ~6 source px (smallest real dot is ~28 px)
    tol = args.opttolerance * SCALE  # potrace measures tolerance in traced-bitmap pixels
    t_blue = trace(blue_m, turd, args.alphamax, tol)
    t_pink = trace(pink_m, turd, args.alphamax, tol)
    # Size the canvas from points ON the traced curves (Bezier control points can
    # sit well outside the drawn shape), plus a 2 px margin.
    xs, ys = [], []
    for plist in (t_blue, t_pink):
        for curve in plist:
            prev = curve.start_point
            for seg in curve.segments:
                if seg.is_corner:
                    pts = [seg.c, seg.end_point]
                else:
                    p0, c1, c2, p3 = prev, seg.c1, seg.c2, seg.end_point
                    pts = []
                    for i in range(1, 17):
                        t = i / 16; u = 1 - t
                        pts.append(type("P", (), {
                            "x": u**3 * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t**3 * p3.x,
                            "y": u**3 * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t**3 * p3.y})())
                for q in pts:
                    xs.append(q.x / SCALE); ys.append(q.y / SCALE)
                prev = seg.end_point
    m = 2.0
    ox, oy = min(xs) - m, min(ys) - m
    w, h = max(xs) - min(xs) + 2 * m, max(ys) - min(ys) + 2 * m
    d_blue, d_pink = path_d(t_blue, SCALE, ox, oy), path_d(t_pink, SCALE, ox, oy)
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
