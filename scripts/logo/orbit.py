"""Each swoosh fitted on its own: (outer ellipse − inner ellipse) ∩ its two straight cuts."""
import json, math
import numpy as np
from shapely.geometry import box
from shapely.ops import unary_union
from shapes import ellipse, opt
from geo import raster

import os
sw = np.load('swoosh.npy') if os.path.exists('swoosh.npy') else None  # from prepare.py
REG = {'upper': (240, 30, 466, 125), 'lower': (2, 150, 262, 234)}


def swoosh_geom(kind, v):
    Eo = ellipse(*v[:5], n=1440); Ei = ellipse(*v[5:10], n=1440)
    if not (Eo.is_valid and Ei.is_valid): return None
    a, b = v[10], v[11]
    if kind == 'upper':   # keep y < a (tip cut) or x > b (thick end cut); region above the letters
        M = unary_union([box(-50, -50, 600, a), box(b, -50, 600, 400)]).intersection(box(*REG['upper']))
    else:                 # keep y > a (tip cut) or (y > b and x < 150) (thick end cut)
        M = unary_union([box(-50, a, 600, 400), box(-50, b, 150, 400)]).intersection(box(*REG['lower']))
    return Eo.difference(Ei).intersection(M)


if __name__ == '__main__':
    v_ring = np.array(json.load(open('orbit-ring.json'))['v'])
    out = {}
    for kind, cuts in (('upper', v_ring[10:12]), ('lower', v_ring[12:14])):
        bb = REG[kind]; tgt = sw[bb[1]:bb[3], bb[0]:bb[2]]
        f = lambda v: (lambda g: 1e6 if g is None or g.is_empty else float(((raster(g, bb) - tgt) ** 2).sum()))(swoosh_geom(kind, v))
        v0 = np.r_[v_ring[:10], cuts]
        v, e = opt(f, v0, n=3, fev=15000)
        cx, cy, A, B, th = v[:5]
        xr = cx + math.sqrt(A * A * math.cos(th) ** 2 + B * B * math.sin(th) ** 2)
        print(kind, f'{100 * e / tgt.sum():.2f}% (start {100 * f(v0) / tgt.sum():.2f}%)', 'outer xmax', round(xr, 2), np.round(v, 3))
        out[kind] = v.tolist()
    json.dump(out, open('orbit.json', 'w'), indent=1)
