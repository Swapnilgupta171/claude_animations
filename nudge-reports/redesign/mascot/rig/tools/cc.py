"""Small image helpers for the build tools (Pillow + numpy only, no scipy).
label(mask)            -> (labels int32, n)  8-connected components via run-length union-find
fill_holes(mask)       -> mask with enclosed holes filled
dilate/erode(mask, r)  -> morphology with a disc-ish kernel (Pillow Max/Min filter)
hull_mask(mask)        -> filled convex hull
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def label(mask):
    mask = np.asarray(mask, bool)
    H, W = mask.shape
    parent = [0]

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    runs_prev = []
    all_runs = []
    for y in range(H):
        row = mask[y]
        if not row.any():
            runs_prev = []
            continue
        d = np.diff(np.concatenate(([0], row.view(np.int8), [0])))
        starts = np.where(d == 1)[0]; ends = np.where(d == -1)[0]  # [s, e)
        runs = []
        j = 0
        for s, e in zip(starts.tolist(), ends.tolist()):
            lab = 0
            # 8-connectivity: prev run overlaps [s-1, e+1)
            while j < len(runs_prev) and runs_prev[j][1] < s:  # prev end (exclusive) < s  -> no touch (8-conn needs pe >= s)
                j += 1
            k = j
            while k < len(runs_prev) and runs_prev[k][0] <= e:  # prev start <= e  (8-conn)
                pl = runs_prev[k][2]
                if lab == 0:
                    lab = find(pl)
                else:
                    a, b = find(lab), find(pl)
                    if a != b:
                        parent[max(a, b)] = min(a, b); lab = min(a, b)
                k += 1
            if lab == 0:
                lab = len(parent); parent.append(lab)
            runs.append((s, e, lab))
            all_runs.append((y, s, e, lab))
        runs_prev = runs
    # flatten
    roots = {}
    out = np.zeros((H, W), np.int32)
    n = 0
    for y, s, e, lab in all_runs:
        r = find(lab)
        if r not in roots:
            n += 1; roots[r] = n
        out[y, s:e] = roots[r]
    return out, n


def fill_holes(mask):
    mask = np.asarray(mask, bool)
    bg = ~mask
    lab, n = label(bg)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])).tolist()) - {0}
    keep = np.isin(lab, list(border))
    return mask | (bg & ~keep)


def _filt(mask, r, f):
    im = Image.fromarray((np.asarray(mask, bool) * 255).astype(np.uint8))
    size = 2 * r + 1
    # chain small filters (Pillow caps kernel cost); approximate disc by alternating square/cross passes
    while size > 1:
        s = min(size, 9)
        im = im.filter(f(s))
        size -= (s - 1)
    return np.asarray(im) > 127


def dilate(mask, r):
    return _filt(mask, r, ImageFilter.MaxFilter)


def erode(mask, r):
    return _filt(mask, r, ImageFilter.MinFilter)


def soft_dilate(mask, r):
    """Round dilation via blur + threshold (better shapes than the square Max filter)."""
    im = Image.fromarray((np.asarray(mask, bool) * 255).astype(np.uint8))
    b = np.asarray(im.filter(ImageFilter.GaussianBlur(r * 0.6))).astype(np.float32)
    return b > 255 * 0.08


def hull_mask(mask):
    ys, xs = np.where(mask)
    pts = sorted(set(zip(xs.tolist(), ys.tolist())))
    if len(pts) < 3:
        return np.asarray(mask, bool)

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lower, upper = [], []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0: lower.pop()
        lower.append(p)
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0: upper.pop()
        upper.append(p)
    hull = lower[:-1] + upper[:-1]
    im = Image.new('L', (mask.shape[1], mask.shape[0]), 0)
    ImageDraw.Draw(im).polygon(hull, fill=255, outline=255)
    return np.asarray(im) > 127


def bbox(mask):
    ys, xs = np.where(mask)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
