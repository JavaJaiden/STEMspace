"""Parametric letter models for STEM / SPACE, fitted to the original artwork."""
import math
from shapely.geometry import LineString, box
from shapely.ops import unary_union
from geo import rounded_polyline, stroke_geom, stroke_outline_d, poly_d, rect

BIG = 1e9


def S_parts(p):
    w, yT, yB = p['w'], p['yT'], p['yB']
    pts = [(p['x_tr'], yT + w / 2), (p['xl'] + w / 2, yT + w / 2), (p['xl'] + w / 2, p['ys_l']),
           (p['xr'] - w / 2, p['ys_r']), (p['xr'] - w / 2, yB - w / 2), (p['x_bl'], yB - w / 2)]
    segs = rounded_polyline(pts, [p['r1'], p['r2'], p['r3'], p['r4']])
    return [('stroke', segs, w)] if segs else None


def T_parts(p):
    w, yT, yB = p['w'], p['yT'], p['yB']
    return [('poly', rect(p['xa'], yT, p['xb'], yT + w)), ('poly', rect(p['xc'] - w / 2, yT, p['xc'] + w / 2, yB))]


def E_parts(p, middle=True):
    w, yT, yB = p['w'], p['yT'], p['yB']
    pts = [(p['x_te'], yT + w / 2), (p['xl'] + w / 2, yT + w / 2), (p['xl'] + w / 2, yB - w / 2), (p['x_be'], yB - w / 2)]
    segs = rounded_polyline(pts, [p['r'], p['r']])
    if not segs: return None
    parts = [('stroke', segs, w)]
    if middle:
        wm = p.get('wm', w)
        parts.append(('poly', rect(p['xl'] + w / 2, p['ym'] - wm / 2, p['x_me'], p['ym'] + wm / 2)))
    return parts


def C_parts(p):
    return E_parts(p, middle=False)


def _band(p0, p1, wd, side):
    """Long band whose one edge runs through p0→p1; `side` (+1/-1) picks which side it grows."""
    ux, uy = p1[0] - p0[0], p1[1] - p0[1]
    n = math.hypot(ux, uy); ux, uy = ux / n, uy / n
    nx, ny = -uy * side, ux * side
    a = (p0[0] - ux * 80, p0[1] - uy * 80); b = (p0[0] + ux * 160, p0[1] + uy * 160)
    from shapely.geometry import Polygon
    return Polygon([a, b, (b[0] + nx * wd, b[1] + ny * wd), (a[0] + nx * wd, a[1] + ny * wd)])


def M_parts(p):
    """Verticals with flat tops; each diagonal's upper edge leaves the cap line `dd` px in from
    the outer edge and meets its twin at the inner V apex (xv, yvi). Bands of width wd."""
    w, yT, yB = p['w'], p['yT'], p['yB']
    wd = p.get('wd', w)
    lv = rect(p['xm0'], yT, p['xm0'] + w, yB)
    rv = rect(p['xm1'] - w, yT, p['xm1'], yB)
    Vi = (p['xv'], p['yvi'])
    left = _band((p['xm0'] + p['dd'], yT), Vi, wd, +1).intersection(box(p['xm0'], yT, p['xv'], yB))
    right = _band((p['xm1'] - p['dd'], yT), Vi, wd, -1).intersection(box(p['xv'], yT, p['xm1'], yB))
    shape = unary_union([lv, rv, left, right])
    if 'yvb' in p:  # the V is cut flat at the bottom in the original
        shape = shape.intersection(box(p['xm0'], yT, p['xm1'], p['yvb'])).union(unary_union([lv, rv]))
    return [('poly', shape)]


def A_parts(p):
    w, yT, yB = p['w'], p['yT'], p['yB']
    line = LineString([(p['xb0'], yB + 12), (p['xap'], p['yap']), (p['xb1'], yB + 12)])
    legs = line.buffer(w / 2, cap_style='flat', join_style='mitre', mitre_limit=50)
    clip = box(p['xb0'] - 30, yT, p['xb1'] + 30, yB)
    legs = legs.intersection(clip)
    hull = legs.convex_hull
    bar = rect(p['xb0'] - 30, p['ycb'] - p['wcb'] / 2, p['xb1'] + 30, p['ycb'] + p['wcb'] / 2).intersection(hull)
    return [('poly', unary_union([legs, bar]))]


def P_parts(p):
    w, yT, yB = p['w'], p['yT'], p['yB']
    stem = rect(p['xp'], yT, p['xp'] + w, yB)
    pts = [(p['xp'] + w / 2, yT + w / 2), (p['xr'] - w / 2, yT + w / 2), (p['xr'] - w / 2, p['yb'] - w / 2), (p['xp'] + w / 2, p['yb'] - w / 2)]
    segs = rounded_polyline(pts, [p['r'], p['r']])
    if not segs: return None
    return [('poly', stem), ('stroke', segs, w)]


MODELS = {'S': S_parts, 'T': T_parts, 'E': E_parts, 'M': M_parts, 'A': A_parts, 'C': C_parts, 'P': P_parts}


def geom(parts):
    gs = []
    for pt in parts:
        if pt[0] == 'stroke':
            gs.append(stroke_geom(pt[1], pt[2]))
        else:
            gs.append(pt[1])
    return unary_union(gs)


def svg_d(parts):
    out = []
    for pt in parts:
        if pt[0] == 'stroke':
            out.append(stroke_outline_d(pt[1], pt[2]))
        else:
            out.append(poly_d(pt[1]))
    return out
