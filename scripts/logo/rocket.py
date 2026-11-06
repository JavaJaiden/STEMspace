"""Parametric, mirror-symmetric rocket (canonical frame: u along the axis toward the
nose, v across). Fitted to the original artwork through the axis transform."""
import math, json, sys
import numpy as np
from scipy.optimize import minimize
from shapely.geometry import Polygon, Point
from shapely import affinity
from shapely.ops import unary_union
from geo import raster

P0 = dict(
    ang=-36.14, ox=243.33, oy=25.97,          # axis transform (u=0,v=0 → screen point)
    un=20.5,                                    # nose tip
    cu=-8.75, cv=25.32,                         # ogive centre for the upper edge (mirror for lower)
    gc=20.6, r1=8.0, r2=10.3,                   # nose-cone gap: annulus around (gc, 0)
    w1u=0.3, w1r=5.48, w2u=-11.8, w2r=2.93,     # windows on the axis
    gu=-11.1,                                   # groove end on the ogive
    fu=-5.4, fv=15.2, tu=-9.4, tv=20.2, bu=-36.35, bv=14.5,   # fin corners (|v|)
    nu=-26.4, nv=7.6,                           # notch apex (|v|)
    Tu=-36.9, Rt=17.5,                          # tail tip and nub arc radius
)
F0 = dict(fm0=-38.7, hm=2.5, fm1=-66.0, fo0=-35.1, fov=8.9, ho=2.3, fo1=-55.8)


def arc_pts(c, r, p_from, p_to, n=40, ccw=None):
    a0 = math.atan2(p_from[1] - c[1], p_from[0] - c[0]); a1 = math.atan2(p_to[1] - c[1], p_to[0] - c[0])
    da = a1 - a0
    while da > math.pi: da -= 2 * math.pi
    while da < -math.pi: da += 2 * math.pi
    return [(c[0] + r * math.cos(a0 + da * k / n), c[1] + r * math.sin(a0 + da * k / n)) for k in range(1, n + 1)]


def tail_center(p):
    """Centre of the arc through the notch apex (nu, -nv) and tail tip (Tu, 0) with radius Rt,
    on the side that makes the nub bulge outward (centre below the upper edge, v > 0)."""
    ax, ay = p['nu'], -p['nv']; bx, by = p['Tu'], 0.0
    mx, my = (ax + bx) / 2, (ay + by) / 2
    dx, dy = bx - ax, by - ay; d = math.hypot(dx, dy)
    if p['Rt'] <= d / 2: return None
    h = math.sqrt(p['Rt'] ** 2 - (d / 2) ** 2)
    nx, ny = -dy / d, dx / d
    c1 = (mx + nx * h, my + ny * h); c2 = (mx - nx * h, my - ny * h)
    return c1 if c1[1] > c2[1] else c2


def upper_outline(p):
    """Points from the nose tip back to the tail tip along the upper (v<0) side."""
    R = math.hypot(p['un'] - p['cu'], 0 - p['cv'])
    c = (p['cu'], p['cv'])
    gv = p['cv'] - math.sqrt(max(R * R - (p['gu'] - p['cu']) ** 2, 0))
    G = (p['gu'], gv)
    pts = [(p['un'], 0.0)] + arc_pts(c, R, (p['un'], 0.0), G)
    pts += [(p['fu'], -p['fv']), (p['tu'], -p['tv']), (p['bu'], -p['bv']), (p['nu'], -p['nv'])]
    tc = tail_center(p)
    if tc is None: return None
    pts += arc_pts(tc, p['Rt'], (p['nu'], -p['nv']), (p['Tu'], 0.0), n=24)
    return pts


def hull(p):
    up = upper_outline(p)
    if up is None: return None
    low = [(u, -v) for u, v in reversed(up)][1:-1]
    poly = Polygon(up + low)
    return poly if poly.is_valid else poly.buffer(0)


def rocket_canon(p):
    h = hull(p)
    if h is None or h.is_empty: return None
    C = Point(p['gc'], 0)
    cap = h.intersection(C.buffer(p['r1'], quad_segs=48))
    body = h.difference(C.buffer(p['r2'], quad_segs=48))
    body = body.difference(Point(p['w1u'], 0).buffer(p['w1r'], quad_segs=32)).difference(Point(p['w2u'], 0).buffer(p['w2r'], quad_segs=32))
    return unary_union([body, cap])


def flames_canon(f):
    mid = Polygon([(f['fm0'], -f['hm']), (f['fm0'], f['hm']), (f['fm1'], 0)])
    up = Polygon([(f['fo0'], -f['fov'] - f['ho']), (f['fo0'], -f['fov'] + f['ho']), (f['fo1'], -f['fov'])])
    low = affinity.scale(up, 1, -1, origin=(0, 0))
    return unary_union([mid, up, low])


def to_screen(g, p):
    g = affinity.rotate(g, p['ang'], origin=(0, 0))
    return affinity.translate(g, p['ox'], p['oy'])


BB = (186, 2, 268, 72)


def fit_rocket():
    blue = np.load('blue.npy')
    tgt = blue[BB[1]:BB[3], BB[0]:BB[2]].copy()
    # only the rocket: ignore anything outside the rocket's blob (none of the other blue items fall in BB)
    keys = list(P0)

    def f(v):
        p = dict(zip(keys, v))
        if min(p['r1'], p['r2'] - p['r1'], p['w1r'], p['w2r']) <= 0: return 1e6
        g = rocket_canon(p)
        if g is None or g.is_empty: return 1e6
        return float(((raster(to_screen(g, p), BB) - tgt) ** 2).sum())
    v = np.array([P0[k] for k in keys])
    best = f(v)
    for _ in range(3):
        r = minimize(f, v, method='Powell', options=dict(xtol=1e-3, ftol=1e-7, maxfev=20000))
        r = minimize(f, r.x, method='Nelder-Mead', options=dict(xatol=1e-3, fatol=1e-7, maxfev=20000, adaptive=True))
        if r.fun < best - 1e-6: v, best = r.x, r.fun
        else: break
    p = dict(zip(keys, map(float, v)))
    return p, best, float(tgt.sum())


def fit_flames(p):
    pink = np.load('pink.npy')
    tgt = pink[BB[1]:BB[3], BB[0]:BB[2]].copy()
    tgt[:, 268 - BB[0] - 30:] *= 0  # keep only the flame area (exclude the swoosh at the right)
    tgt[:28, :] *= 0               # exclude the triangle above
    keys = list(F0)

    def f(v):
        q = dict(zip(keys, v))
        g = to_screen(flames_canon(q), p)
        img = raster(g, BB)
        img[:, 268 - BB[0] - 30:] *= 0; img[:28, :] *= 0
        return float(((img - tgt) ** 2).sum())
    v = np.array([F0[k] for k in keys]); best = f(v)
    for _ in range(3):
        r = minimize(f, v, method='Powell', options=dict(xtol=1e-3, ftol=1e-7, maxfev=10000))
        r = minimize(f, r.x, method='Nelder-Mead', options=dict(xatol=1e-3, fatol=1e-7, maxfev=10000, adaptive=True))
        if r.fun < best - 1e-6: v, best = r.x, r.fun
        else: break
    return dict(zip(keys, map(float, v))), best, float(tgt.sum())


if __name__ == '__main__':
    p, e, m = fit_rocket()
    print(f'rocket: {100 * e / m:.2f}% of ink')
    print({k: round(v, 2) for k, v in p.items()})
    fl, e2, m2 = fit_flames(p)
    print(f'flames: {100 * e2 / m2:.2f}% of ink')
    print({k: round(v, 2) for k, v in fl.items()})
    json.dump(dict(rocket=p, flames=fl), open('rocket.json', 'w'), indent=1)
