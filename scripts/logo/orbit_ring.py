"""Orbit swooshes = one tapered elliptical ring (outer ellipse minus inner ellipse) clipped by
four axis-aligned cuts: keep y<ct (upper-left tip), x>cr (upper-right cut), y>cb (lower-right tip),
and (y>cl and x<150) (lower-left cut)."""
import math, json
import numpy as np
from scipy.optimize import least_squares, minimize
from skimage import measure
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from geo import raster
from shapes import ellipse, opt

sw = np.load('swoosh.npy')
BB = (2, 34, 466, 234)


def ring_geom(v):
    Eo = ellipse(*v[:5], n=1440); Ei = ellipse(*v[5:10], n=1440)
    if not (Eo.is_valid and Ei.is_valid): return None
    ct, cr, cb, cl = v[10:14]
    M = unary_union([box(-50, -50, 600, ct), box(cr, -50, 600, 400), box(-50, cb, 600, 400), box(-50, cl, 150, 400)])
    return Eo.difference(Ei).intersection(M)


def init():
    # contour points + outward normals from the coverage gradient
    gy, gx = np.gradient(sw)
    pts_o, pts_i = [], []
    c0 = np.array([231.0, 135.0])
    for c in measure.find_contours(np.pad(sw, 2), 0.5):
        if len(c) < 100: continue
        q = c[:, ::-1] - 2
        for x, y in q:
            ix, iy = int(round(x)), int(round(y))
            if not (0 <= iy < sw.shape[0] and 0 <= ix < sw.shape[1]): continue
            n = -np.array([gx[iy, ix], gy[iy, ix]])
            if np.linalg.norm(n) < 1e-3: continue
            n /= np.linalg.norm(n)
            r = np.array([x, y]) + 0.5 - c0; r /= np.linalg.norm(r)
            d = n @ r
            if d > 0.6: pts_o.append((x + 0.5, y + 0.5))
            elif d < -0.6: pts_i.append((x + 0.5, y + 0.5))
    def fit(P):
        P = np.array(P)
        def res(v):
            cx, cy, a, b, th = v
            c, s = math.cos(th), math.sin(th)
            X, Y = P[:, 0] - cx, P[:, 1] - cy
            xr, yr = X * c + Y * s, -X * s + Y * c
            return (np.sqrt((xr / a) ** 2 + (yr / b) ** 2) - 1) * min(a, b)
        return least_squares(res, [231, 135, 225, 95, math.radians(-10)]).x
    return fit(pts_o), fit(pts_i)


if __name__ == '__main__':
    eo, ei = init()
    print('init outer', np.round(eo, 3), 'inner', np.round(ei, 3))
    v0 = np.r_[eo, ei, [66.7, 418.0, 193.3, 160.0]]
    tgt = sw[BB[1]:BB[3], BB[0]:BB[2]]
    f = lambda v: (lambda g: 1e6 if g is None or g.is_empty else float(((raster(g, BB) - tgt) ** 2).sum()))(ring_geom(v))
    v, e = opt(f, v0, n=3, fev=12000)
    print('orbit', np.round(v, 3), f'{100 * e / tgt.sum():.2f}% of ink')
    json.dump(dict(v=v.tolist(), rel=e / float(tgt.sum())), open('orbit-ring.json', 'w'))
