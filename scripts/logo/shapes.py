"""Fit the logo's simple shapes: dots, stars, the triangle and the two orbit swooshes."""
import math, json
import numpy as np
from scipy.optimize import minimize
from skimage import measure
from skimage.measure import EllipseModel
from shapely.geometry import Point, Polygon
from shapely import affinity
from geo import raster

import os
blue = np.load('blue.npy') if os.path.exists('blue.npy') else None  # from prepare.py
pink = np.load('pink.npy') if os.path.exists('pink.npy') else None


def opt(f, v, n=3, fev=8000):
    best = f(v)
    for _ in range(n):
        r = minimize(f, v, method='Powell', options=dict(xtol=1e-4, ftol=1e-8, maxfev=fev))
        r = minimize(f, r.x, method='Nelder-Mead', options=dict(xatol=1e-4, fatol=1e-8, maxfev=fev, adaptive=True))
        if r.fun < best - 1e-7: v, best = r.x, r.fun
        else: break
    return np.asarray(v, float), best


def fit_region(cov, bb, make, v0):
    x0, y0, x1, y1 = bb
    tgt = cov[y0:y1, x0:x1]
    f = lambda v: (lambda g: 1e6 if g is None or g.is_empty else float(((raster(g, bb) - tgt) ** 2).sum()))(make(v))
    v, e = opt(f, np.array(v0, float))
    return v, e / max(tgt.sum(), 1e-6)


def circle(v):
    return Point(v[0], v[1]).buffer(abs(v[2]), quad_segs=64)


def star(v):
    cx, cy, R, k, rot = v
    pts = []
    for i in range(10):
        r = R if i % 2 == 0 else R * k
        a = math.radians(rot) + i * math.pi / 5 - math.pi / 2
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return Polygon(pts)


def star_pts(v):
    return list(star(v).exterior.coords)[:-1]


def tri(v):
    p = Polygon([(v[0], v[1]), (v[2], v[3]), (v[4], v[5])])
    return p if p.is_valid else None


def ellipse(cx, cy, a, b, th, n=720):
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)
    c, s = math.cos(th), math.sin(th)
    x = cx + a * np.cos(t) * c - b * np.sin(t) * s
    y = cy + a * np.cos(t) * s + b * np.sin(t) * c
    return Polygon(np.c_[x, y])


def lune(v):
    Eo = ellipse(*v[:5]); Ei = ellipse(*v[5:])
    if not (Eo.is_valid and Ei.is_valid): return None
    return Eo.difference(Ei)


if __name__ == '__main__':
    out = {}
    pad = lambda b, k=3: (b[0] - k, b[1] - k, b[2] + k, b[3] + k)
    # dots
    dots = {'b1': ('blue', (138, 9, 150, 22)), 'b2': ('blue', (150, 41, 178, 69)), 'b3': ('blue', (416, 151, 436, 171)),
            'b4': ('blue', (348, 192, 368, 212)), 'p1': ('pink', (273, 33, 285, 46)), 'p2': ('pink', (403, 185, 413, 195))}
    for k, (col, bb) in dots.items():
        cov = blue if col == 'blue' else pink
        v0 = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, (bb[2] - bb[0]) / 2]
        v, rel = fit_region(cov, pad(bb), circle, v0)
        out[k] = dict(kind='circle', color=col, v=v.tolist(), rel=rel)
        print(k, np.round(v, 2), f'{100 * rel:.2f}%')
    # stars
    for k, bb in {'s1': (103, 36, 135, 66), 's2': (366, 156, 397, 187)}.items():
        best = None
        for rot in (0, 36, 18, -18):
            v0 = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2 + 1.5, (bb[2] - bb[0]) / 2 * 1.02, 0.45, rot]
            v, rel = fit_region(pink, pad(bb), star, v0)
            if best is None or rel < best[1]: best = (v, rel)
        out[k] = dict(kind='star', color='pink', v=best[0].tolist(), rel=best[1])
        print(k, np.round(best[0], 2), f'{100 * best[1]:.2f}%')
    # triangle
    bb = (171, 5, 196, 27)
    v0 = [183.5, 5.5, 196, 26.5, 171, 26.5]
    v, rel = fit_region(pink, pad(bb), tri, v0)
    out['t1'] = dict(kind='tri', color='pink', v=v.tolist(), rel=rel)
    print('t1', np.round(v, 2), f'{100 * rel:.2f}%')
    json.dump(out, open('shapes.json', 'w'), indent=1)
