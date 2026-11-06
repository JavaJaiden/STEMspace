"""Fit the parametric letters to the original logo's blue coverage map.

Stage 1 fits every letter independently. Stage 2 enforces shared design
constants per word (stroke width, cap height, baseline, corner radius) and
refits only the positional parameters, so the result is a consistent system.
"""
import json, os, sys, time
import numpy as np
from scipy.optimize import minimize
from geo import raster
from letters import MODELS, geom

blue = np.load('blue.npy') if os.path.exists('blue.npy') else None  # from prepare.py
PAD = 3

# bbox from connected components (exclusive end), initial guesses per letter
L = {
    'S': dict(kind='S', bb=(16, 80, 99, 147)),
    'T': dict(kind='T', bb=(112, 80, 191, 147)),
    'E': dict(kind='E', bb=(205, 80, 289, 147)),
    'M': dict(kind='M', bb=(311, 80, 410, 147)),
    's': dict(kind='S', bb=(83, 161, 112, 185)),
    'p': dict(kind='P', bb=(142, 161, 171, 185)),
    'a': dict(kind='A', bb=(196, 161, 228, 185)),
    'c': dict(kind='C', bb=(256, 161, 285, 185)),
    'e': dict(kind='E', bb=(314, 161, 344, 185)),
}


def init(name):
    k = L[name]['kind']; x0, y0, x1, y1 = L[name]['bb']
    H = y1 - y0; w = 9.6 if H > 40 else 4.6
    base = dict(w=w, yT=y0, yB=y1)
    if k == 'S':
        base.update(xl=x0 + 0.1 * (x1 - x0), x_tr=x1 - 0.08 * (x1 - x0), xr=x1, x_bl=x0, ys_l=y0 + 0.45 * H, ys_r=y0 + 0.55 * H,
                    r1=0.25 * H, r2=0.12 * H, r3=0.12 * H, r4=0.25 * H)
    elif k == 'T':
        base.update(xa=x0, xb=x1, xc=(x0 + x1) / 2)
    elif k == 'E':
        base.update(xl=x0, x_te=x1, x_be=x1, x_me=x1, ym=(y0 + y1) / 2, r=0.25 * H)
    elif k == 'C':
        base.update(xl=x0, x_te=x1, x_be=x1, r=0.3 * H)
    elif k == 'M':
        base.update(xm0=x0, xm1=x1, k=w * 0.6, xv=(x0 + x1) / 2, yv=y0 + 0.78 * H)
    elif k == 'A':
        base.update(xb0=x0 + w * 0.6, xb1=x1 - w * 0.6, xap=(x0 + x1) / 2, yap=y0 + w * 0.5, ycb=y0 + 0.62 * H, wcb=w * 0.9)
    elif k == 'P':
        base.update(xp=x0, xr=x1, yb=y0 + 0.62 * H, r=0.3 * H)
    return base


def loss_for(name, params, keys, fixed):
    k = L[name]['kind']; x0, y0, x1, y1 = L[name]['bb']
    bb = (x0 - PAD, y0 - PAD, x1 + PAD, y1 + PAD)
    tgt = blue[bb[1]:bb[3], bb[0]:bb[2]]

    def f(v):
        p = dict(fixed); p.update(dict(zip(keys, v)))
        if p['w'] <= 1 or any(p.get(r, 1) < 0 for r in ('r', 'r1', 'r2', 'r3', 'r4')): return 1e6
        try:
            parts = MODELS[k](p)
        except Exception:
            return 1e6
        if not parts: return 1e6
        g = geom(parts)
        if g.is_empty: return 1e6
        img = raster(g, bb)
        return float(((img - tgt) ** 2).sum())
    return f


def fit(name, p0, free=None, rounds=2):
    keys = [k for k in p0 if (free is None or k in free)]
    fixed = {k: v for k, v in p0.items() if k not in keys}
    f = loss_for(name, p0, keys, fixed)
    v = np.array([p0[k] for k in keys], dtype=float)
    best = f(v)
    for _ in range(rounds):
        r = minimize(f, v, method='Powell', options=dict(xtol=1e-3, ftol=1e-6, maxfev=6000))
        r = minimize(f, r.x, method='Nelder-Mead', options=dict(xatol=1e-3, fatol=1e-6, maxfev=6000, adaptive=True))
        if r.fun < best - 1e-6: v, best = r.x, r.fun
        else: break
    p = dict(fixed); p.update(dict(zip(keys, map(float, v))))
    return p, best


if __name__ == '__main__':
    stage = sys.argv[1] if len(sys.argv) > 1 else '1'
    if stage == '1':
        out = {}
        for name in L:
            t = time.time()
            p, e = fit(name, init(name))
            tgt_mass = float((blue[L[name]['bb'][1]:L[name]['bb'][3], L[name]['bb'][0]:L[name]['bb'][2]]).sum())
            out[name] = dict(params=p, err=e, rel=e / tgt_mass)
            print(f"{name}: err {e:.2f} ({100 * e / tgt_mass:.2f}% of ink) in {time.time() - t:.1f}s  " +
                  ' '.join(f"{k}={v:.2f}" for k, v in p.items()), flush=True)
        json.dump(out, open('letters-stage1.json', 'w'), indent=1)


# ── stage 2: shared constants per word, positional refit ─────────────────────
SHARED = {'big': dict(w=10.1, yT=80.15, yB=146.5), 'small': dict(w=4.36, yT=161.4, yB=184.38)}
STAGE2 = {
    'S': (dict(rc=13.77, rs=11.39), ['xl', 'x_tr', 'xr', 'x_bl', 'ys_l', 'ys_r']),
    'T': ({}, ['xa', 'xb', 'xc']),
    'E': (dict(r=21.76), ['xl', 'x_te', 'x_be', 'x_me', 'ym']),
    'M': ({}, ['xm0', 'xm1', 'dd', 'xv', 'yvi', 'wd', 'yvb']),
    's': ({}, ['xl', 'x_tr', 'xr', 'x_bl', 'ys_l', 'ys_r', 'rc', 'rs']),
    'p': ({}, ['xp', 'xr', 'yb', 'r']),
    'a': ({}, ['xb0', 'xb1', 'xap', 'yap', 'ycb', 'wcb']),
    'c': (dict(r=6.92), ['xl', 'x_te', 'x_be']),
    'e': (dict(r=6.92), ['xl', 'x_te', 'x_be', 'x_me', 'ym']),
}
MANUAL_INIT = {
    'M': dict(xm0=311.75, xm1=409.53, dd=13.65, xv=360.81, yvi=121.27, wd=10.18, yvb=133.2),
    'p': dict(xp=142.0, xr=168.5, yb=177.0, r=4.0),
    'a': dict(xb0=191.8, xb1=234.2, xap=213.0, yap=161.5, ycb=176.35, wcb=4.3),
    's': dict(xl=84.6, x_tr=110.3, xr=112.0, x_bl=83.0, ys_l=171.6, ys_r=174.2, rc=4.4, rs=3.6),
}


def expand(p):
    """S models take r1..r4; stage 2 ties them as rc (outer corners) and rs (spine fillets)."""
    if 'rc' in p:
        p = dict(p); p.update(r1=p['rc'], r4=p['rc'], r2=p['rs'], r3=p['rs'])
    return p


def fit2(name, start):
    consts, free = STAGE2[name]
    shared = SHARED['big' if name.isupper() else 'small']
    p0 = dict(start); p0.update(shared); p0.update(consts); p0.update(MANUAL_INIT.get(name, {}))
    keys = free
    fixed = {k: v for k, v in p0.items() if k not in keys}
    k = L[name]['kind']; x0, y0, x1, y1 = L[name]['bb']
    bb = (x0 - PAD, y0 - PAD, x1 + PAD, y1 + PAD)
    tgt = blue[bb[1]:bb[3], bb[0]:bb[2]]

    def f(v):
        p = dict(fixed); p.update(dict(zip(keys, v))); p = expand(p)
        try:
            parts = MODELS[k](p)
        except Exception:
            return 1e6
        if not parts: return 1e6
        g = geom(parts)
        if g.is_empty: return 1e6
        return float(((raster(g, bb) - tgt) ** 2).sum())
    v = np.array([p0[q] for q in keys], dtype=float)
    best = f(v)
    for _ in range(3):
        r = minimize(f, v, method='Powell', options=dict(xtol=1e-3, ftol=1e-7, maxfev=8000))
        r = minimize(f, r.x, method='Nelder-Mead', options=dict(xatol=1e-3, fatol=1e-7, maxfev=8000, adaptive=True))
        if r.fun < best - 1e-6: v, best = r.x, r.fun
        else: break
    p = dict(fixed); p.update(dict(zip(keys, map(float, v))))
    return expand(p), best, float(tgt.sum())


if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == '2':
    f1 = json.load(open('letters-stage1.json'))
    out = {}
    for name in L:
        t = time.time()
        p, e, mass = fit2(name, f1[name]['params'])
        out[name] = dict(params=p, err=e, rel=e / mass)
        print(f"{name}: {100 * e / mass:.2f}% of ink in {time.time() - t:.1f}s  " + ' '.join(f"{k}={p[k]:.2f}" for k in STAGE2[name][1]), flush=True)
    json.dump(out, open('letters.json', 'w'), indent=1)
