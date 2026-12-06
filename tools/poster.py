"""Turns a render into an old fold-out playset poster: painted, printed, folded, loved.
python tools/poster.py in.png out.jpg"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, uniform_filter, map_coordinates, zoom

src, out = sys.argv[1:3]
a = np.asarray(Image.open(src).convert("RGB"), np.float32) / 255
H, W, _ = a.shape
K = W / 2400
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
rnd = np.random.default_rng(3)
B = lambda im, s: blur(im, (s, s, 0)) if im.ndim == 3 else blur(im, s)
lum = lambda im: im @ np.array([0.3, 0.59, 0.11], np.float32)
noise = lambda s: (lambda n: (n - n.mean()) / n.std())(blur(rnd.standard_normal((H, W)).astype(np.float32), s))

# airbrush glow, light shafts, richer colour
hot = np.clip(a - 0.72, 0, 1) * 2.2
a = 1 - (1 - a) * (1 - 0.55 * B(hot, 9 * K)) * (1 - 0.6 * B(hot, 46 * K))
u = (xx + yy * 0.62) / (190 * K)
shaft = np.clip(np.sin(u) * 0.6 + np.sin(u * 2.3 + 1) * 0.4, 0, 1) ** 1.5 * np.clip(1 - yy / (H * 0.85), 0, 1) * np.exp(-((xx - W * 0.5) / (W * 0.33)) ** 2)
a = 1 - (1 - a) * (1 - shaft[..., None] * np.array([0.26, 0.2, 0.12], np.float32))
l = lum(a)[..., None]
a = np.clip(l + (a - l) * 1.08, 0, 1)
a = a * 0.65 + 0.35 * (a * a * (3 - 2 * a))

# paint: flatten into dabs (Kuwahara), then drag bristle marks along the edges
def kuwahara(im, r):
    g = lum(im); best = None; res = np.zeros_like(im)
    o = r // 2 + r % 2
    m = np.stack([uniform_filter(im[..., c], r + 1) for c in range(3)], -1); v = uniform_filter(g * g, r + 1) - uniform_filter(g, r + 1) ** 2
    for dy in (-o, o):
        for dx in (-o, o):
            vv = np.roll(v, (dy, dx), (0, 1)); mm = np.roll(m, (dy, dx), (0, 1))
            if best is None: best, res = vv.copy(), mm.copy()
            else: k = vv < best; best[k] = vv[k]; res[k] = mm[k]
    return res
p = kuwahara(a, max(2, round(3 * K)))
p = p * 0.62 + a * 0.38
g = blur(lum(p), 2.5 * K); gy, gx = np.gradient(g)
jxx, jyy, jxy = blur(gx * gx, 7 * K), blur(gy * gy, 7 * K), blur(gx * gy, 7 * K)
th = 0.5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2
n = blur(rnd.standard_normal((H, W)).astype(np.float32), 0.8); s = np.zeros_like(n)
for t in np.linspace(-11, 11, 13) * K: s += map_coordinates(n, [yy + np.sin(th) * t, xx + np.cos(th) * t], order=1, mode="reflect")
s /= s.std()
coh = np.sqrt((jxx - jyy) ** 2 + 4 * jxy ** 2) / (jxx + jyy + 2e-6); s *= np.clip(coh, 0, 1) * np.clip((jxx + jyy) * 4e4, 0, 1)  # no swirls on flat areas
p *= 1 + s[..., None] * 0.034
g = lum(p); line = np.clip((blur(g, 2.4 * K) - blur(g, 0.9 * K)) * 5 - 0.1, 0, 0.5); p *= 1 - line[..., None] * np.array([0.75, 0.9, 0.8], np.float32)  # dark accents
edge = np.clip((blur(g, 0.8 * K) - blur(g, 2.6 * K)) * 3.2 - 0.08, 0, 0.35); p += edge[..., None] * np.array([1, 0.95, 0.8], np.float32)  # airbrushed highlights

# print: slight misregistration, rosette dots, yellowed stock
p = np.clip(p, 0, 1)
p[..., 0] = np.roll(p[..., 0], max(1, round(K)), 1)
for c, ang in ((0, 0.26), (1, 1.31), (2, 0.0)):
    q = 2 * np.pi / (4.6 * K); X, Y = xx * np.cos(ang) + yy * np.sin(ang), yy * np.cos(ang) - xx * np.sin(ang)
    v = p[..., c]; p[..., c] = v + (np.cos(X * q) * np.cos(Y * q)) * 0.085 * np.sqrt(np.clip(v * (1 - v), 0, 1)) * 2
p = p * np.array([0.97, 0.95, 0.89], np.float32) + np.array([0.035, 0.028, 0.02], np.float32)

# folds: 3 down, 1 across. Each panel catches the light differently; ink has cracked off along the creases
wob = noise(60 * K) * 1.2 * K
light = np.ones((H, W), np.float32); white = np.zeros((H, W), np.float32); crack = noise(1.1 * K) * 0.6 + noise(5 * K) * 0.8
for pos, axis, sgn in ((0.25, 1, 1), (0.5, 1, -1), (0.75, 1, 1), (0.5, 0, 1)):
    d = ((xx - W * pos) if axis else (yy - H * 0.47)) + wob
    light += sgn * np.sign(d) * 0.075 * np.exp(-np.abs(d) / (95 * K)) + sgn * -0.16 * np.exp(-((d - 2.4 * K) / (2.6 * K)) ** 2) + sgn * 0.14 * np.exp(-((d + 2.4 * K) / (2.6 * K)) ** 2)
    white = np.maximum(white, np.exp(-(d / (2.3 * K)) ** 2) * np.clip(0.34 + crack * 0.5, 0, 1))
for q in (0.25, 0.5, 0.75): r = np.hypot(xx - W * q, (yy - H * 0.47)) / (17 * K); white = np.maximum(white, np.clip(1.25 - r + crack * 0.35, 0, 1))
e = np.minimum(np.minimum(xx, W - xx), np.minimum(yy, H - yy)) / (3 * K); white = np.maximum(white, np.clip(0.8 - e + crack * 0.4, 0, 1))
light += noise(120 * K) * 0.012
p = p * light[..., None]
p = p * (1 - white[..., None] * 0.85) + np.array([0.95, 0.91, 0.82], np.float32) * white[..., None] * 0.85
p *= 1 - 0.2 * np.clip(np.hypot((xx / W - 0.5) * 1.25, yy / H - 0.5) * 1.5 - 0.45, 0, 1)[..., None]
Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).save(out, quality=88)
