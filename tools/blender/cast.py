"""The other ten figures, and everyone's special things to throw. Built from toykit; rendered by toys.py.
A figure is dict(legs, torso, head, sleeve, skin, long, base, holds). Feet at y 0, head centred at y 7.2."""
from toykit import *

WHITE = lambda: toy("#f7f5ee")
BLACK = lambda: toy("#1b1a22")


def neck(e, skin): tube(skin, P(0, 5.4, 0), P(0, 5.95, 0), 0.46, 0.46, e)
def ears(e, skin): [ball(skin, P(s * 1.6, 7.1, -0.05), (0.26, 0.42, 0.34), e) for s in (-1, 1)]
def skull(e, skin, mood, brow, lips="#8c2230"): ball(skin, P(0, 7.2, 0), (1.62, 1.62, 1.52), e); face(e, mood, skin, None, brow, lips); ears(e, skin)
def lumps(e, m, n, size, low=0.05, y=7.9, spread=(1.62, 1.2, 1.36)):
    for i in range(n): a, b = R.uniform(0, 6.3), R.uniform(low, 1.4); ball(m, P(math.cos(a) * math.cos(b) * spread[0], y + math.sin(b) * spread[1], -0.42 + math.sin(a) * math.cos(b) * spread[2]), size, e)


def swept(e, m, part=-0.3, low=7.75):
    """Hair combed to both sides of a parting, so no forehead goes bald."""
    for s in (-1, 1):
        for i in range(7): t = i / 6; tube(m, P(part, 8.82 - t * 0.28, -0.4 + t * 1.42), P(s * 1.6, low + 0.45 - t * 0.2, -0.5 + t * 1.2), 0.34, 0.3, e)


def pair(e, m, shoe=None, sole=None, r=(0.7, 0.62), to=0.95, skin=None, knee=None, sock=None, stripe=None):
    """Two legs and a pelvis. knee = where shorts end; sock = colour for tall socks; shoe and sole = colours."""
    for s, z in ((-1, 0.1), (1, 0.25)):
        x = s * 0.9; a, b = P(s * 0.72, 2.8, 0), P(x, to, z)
        if knee:
            k = a.lerp(b, knee); tube(skin, a, b, r[1], r[1] * 0.86, e); tube(m, a, k, r[0], r[0] * 1.08, e, cap=False)
            if sock: c = a.lerp(b, 0.62); tube(sock, c, b, r[1] * 1.04, r[1] * 0.98, e); [tube(stripe, a.lerp(b, t), a.lerp(b, t + 0.05), r[1] * 1.08, r[1] * 1.08, e, cap=False) for t in (0.64, 0.74)] if stripe else None
        else: tube(m, a, b, r[0], r[1] * 1.1, e)
        if shoe: rb(shoe, P(x, 0.48, z + 0.42), (1.2, 2.1, 0.7), 0.3, parent=e); rb(sole or shoe, P(x, 0.15, z + 0.42), (1.3, 2.24, 0.28), 0.1, parent=e)
    rb(m, P(0, 2.95, 0), (2.45, 1.58, 0.95), 0.36, parent=e)


def curve(e, m, pts, r):
    q = [Vector(p) for p in pts]; [tube(m, q[i], q[i + 1], r, r, e) for i in range(len(q) - 1)]


def shades(e, frame, lens, wide=0.5, high=0.32, flat=False):
    if flat: rb(lens, P(0, 7.36, 1.42), (2.5, 0.5, 0.62), 0.22, parent=e); [tube(frame, P(s * 1.2, 7.4, 1.3), P(s * 1.62, 7.35, 0), 0.07, 0.07, e) for s in (-1, 1)]; return
    for s in (-1, 1): shape("ring", frame, P(s * 0.64, 7.36, 1.58), (wide * 2.2, high * 3.4, 1.8), (pi / 2 + 0.05, 0, s * 0.3), e); tube(frame, P(s * 1.15, 7.42, 1.3), P(s * 1.6, 7.35, 0), 0.06, 0.06, e)
    tube(frame, P(-0.12, 7.44, 1.68), P(0.12, 7.44, 1.68), 0.07, 0.07, e)


def goth():
    skin, blk, pur, hair, pin = toy("#f1e4e2"), toy("#24212c"), toy("#7a3fc0"), toy("#15131c", 0.2, 0.6), PIN()
    def legs(e):
        for s, z in ((-1, 0.1), (1, 0.25)):
            x = s * 0.85; tube(blk, P(x, 1.9, z), P(x, 0.9, z), 0.62, 0.66, e); rb(blk, P(x, 0.95, z + 0.35), (1.2, 1.9, 0.6), 0.25, parent=e); rb(toy("#3a3547"), P(x, 0.36, z + 0.35), (1.35, 2.15, 0.72), 0.1, parent=e)
            for y in (1.2, 1.55): rb(pin, P(x, y, z + 0.68), (0.62, 0.12, 0.16), 0.04, parent=e)
        rb(blk, P(0, 2.55, 0), (2.3, 1.6, 2.0), 0.3, parent=e, taper=1.55)
        for i in range(13): a = i / 13 * 2 * pi; ball(pur, P(math.cos(a) * 1.72, 1.6, math.sin(a) * 1.2), 0.2, e)
        shape("ring", pin, P(0, 3.35, 0), (2.5, 1.75, 2.2), parent=e)
    def torso(e):
        rb(blk, P(0, 4.5, 0), (2.6, 1.6, 2.25), 0.5, parent=e, taper=0.78); neck(e, skin); shape("ring", BLACK(), P(0, 5.72, 0.02), (1.05, 1.05, 3.4), parent=e); ball(pin, P(0, 5.6, 0.56), 0.16, e)
        for i in range(4): [tube(pur, P(-0.32 * s, 3.8 + i * 0.4, 0.84), P(0.32 * s, 4.15 + i * 0.4, 0.86), 0.05, 0.05, e) for s in (-1, 1)]
    def head(e, m):
        skull(e, skin, m, hair, "#2a1020"); ball(hair, P(0, 7.85, -0.4), (1.78, 1.3, 1.5), e)
        for x, z, c in ((-1.62, 0.1, hair), (-1.45, -0.7, hair), (-0.8, -1.3, hair), (0, -1.45, hair), (0.8, -1.3, hair), (1.45, -0.7, hair), (1.62, 0.1, pur)): tube(c, P(x, 7.9, z), P(x * 1.1, 5.2, z * 1.1), 0.5, 0.26, e)
        for x in (-1.0, -0.5, 0, 0.5, 1.0): tube(hair, P(x, 8.45, 0.8), P(x * 1.12, 7.98 - abs(x) * 0.15, 1.42 - abs(x) * 0.25), 0.32, 0.22, e)
        for s in (-1, 1): tube(BLACK(), P(s * 0.75, 8.8, -0.1), P(s * 1.15, 9.75, -0.1), 0.32, 0.03, e)
    return dict(legs=legs, torso=torso, head=head, sleeve=blk, skin=skin, long=True, base="#7a3fc0", holds="poetry")


def dialup():
    skin, tee, shorts, hair = toy("#f6c6a2"), toy("#19a59a"), toy("#c8ab72", 0.6, 0.1), toy("#d8692a")
    def legs(e): pair(e, shorts, WHITE(), toy("#2b7fd6"), r=(0.86, 0.46), skin=skin, knee=0.55, sock=WHITE(), stripe=toy("#e22c1c")); [rb(shorts, P(s * 1.5, 2.1, 0.1), (0.3, 0.8, 0.7), 0.08, parent=e) for s in (-1, 1)]
    def torso(e):
        rb(tee, P(0, 4.5, 0), (2.5, 1.6, 2.3), 0.5, parent=e, taper=0.95); neck(e, skin); rb(toy("#d9caa9"), P(0, 4.6, 0.8), (1.35, 0.16, 1.1), 0.1, parent=e); rb(toy("#163a2c"), P(0, 4.66, 0.9), (1.02, 0.08, 0.72), 0.04, parent=e); text(":)", mat("#4dff6a", glow=1), P(0, 4.66, 0.96), 0.62, parent=e, depth=0.01, font="black")
    def head(e, m):
        skull(e, skin, m, hair); ball(hair, P(0, 7.95, -0.15), (1.85, 1.25, 1.72), e); tube(hair, P(0, 7.72, -0.12), P(0, 8.1, -0.12), 1.84, 1.8, e, 40, False)
        shades(e, BLACK(), None, 0.54, 0.34)
        curve(e, PIN(), [P(math.sin(a) * 2.0, 6.5, math.cos(a) * 1.95) for a in [i / 12 * 3.4 - 1.7 for i in range(13)]], 0.06); tube(PIN(), P(0, 6.5, 1.95), P(0.02, 6.42, 1.45), 0.06, 0.06, e)
    return dict(legs=legs, torso=torso, head=head, sleeve=tee, skin=skin, long=False, base="#17a82f", holds="discs")


def fifth():
    skin, sat, sil, hair, tip = toy("#e0a274"), toy("#f4f6fb", 0.18, 0.8), mat("#b9c4d6", 0.22, 0.85), toy("#6b4423"), toy("#ffe9a0")
    def legs(e): pair(e, sat, WHITE(), sil, r=(0.8, 0.84)); [tube(sil, P(s * 1.42, 2.9, 0.1), P(s * 1.72, 1.0, 0.2), 0.1, 0.1, e) for s in (-1, 1)]; rb(sil, P(0, 3.38, 0), (2.4, 1.56, 0.24), 0.08, parent=e); rb(toy("#ffc21f"), P(0, 3.38, 0.82), (0.75, 0.12, 0.42), 0.08, parent=e)
    def torso(e):
        rb(sat, P(0, 4.5, 0), (2.5, 1.5, 2.2), 0.4, parent=e, taper=0.86); neck(e, skin)
        for y in (3.85, 4.4, 4.95): [rb(sil, P(s * 0.95, y, 0.05), (1.2, 1.95, 0.6), 0.26, parent=e) for s in (-1, 1)]
        curve(e, PIN(), [P(-0.5 + i * 0.1, 5.35 - math.sin(i / 10 * pi) * 0.9, 0.95) for i in range(11)], 0.06); rb(mat("#e0b040", 0.15, 1), P(0, 4.3, 1.0), (0.46, 0.12, 0.46), 0.04, (0, pi / 4, 0), e); text("5", BLACK(), P(0, 4.3, 1.09), 0.4, parent=e, depth=0.01, font="black")
    def head(e, m):
        skull(e, skin, m, hair); ball(hair, P(0, 7.85, -0.42), (1.7, 1.2, 1.42), e)
        for s in (-1, 1):
            for i in range(4): a = P(s * 0.06, 8.95 - i * 0.12, 0.35 + i * 0.22); b = P(s * (0.95 + i * 0.12), 8.62 - i * 0.16, 0.8 + i * 0.1); c = P(s * (1.5 + i * 0.03), 7.75 - i * 0.05, 0.75 + i * 0.12); tube(tip, a, b, 0.2, 0.26, e); tube(tip, b, c, 0.26, 0.08, e)
        (m == "ok") and shades(e, sil, toy("#37b7ff", 0.06, 1), flat=True)
        (m != "ok") and rb(toy("#37b7ff", 0.06, 1), P(0, 8.35, 1.28), (2.4, 0.4, 0.5), 0.2, (-0.5, 0, 0), e)
        tube(hair, P(-0.02, 5.98, 1.1), P(0.02, 5.8, 1.0), 0.18, 0.12, e); ball(BLACK(), P(-1.72, 7.05, 0.05), 0.36, e); curve(e, BLACK(), [P(-1.8, 6.9, 0.25), P(-1.55, 6.4, 1.0), P(-0.8, 6.15, 1.62)], 0.07); ball(BLACK(), P(-0.74, 6.16, 1.68), 0.22, e)
    return dict(legs=legs, torso=torso, head=head, sleeve=sat, skin=skin, long=True, base="#37b7ff", holds="teddy")


def sleepover():
    skin, pj, hair, dots, teal = toy("#a9683f"), toy("#ff7fb4", 0.5, 0.1), toy("#2a1712", 0.3, 0.4), toy("#fff1a8", 0.5, 0.1), toy("#25c7c0")
    def spots(e, a, b, r):
        for i in range(12): t, q = (i * 0.37) % 1, i * 1.9; c = a.lerp(b, t); ball(dots, c + Vector((math.cos(q) * r, math.sin(q) * r, 0)), 0.14, e)
    def legs(e):
        pair(e, pj, r=(0.72, 0.74))
        for s, z in ((-1, 0.1), (1, 0.25)): x = s * 0.9; spots(e, P(s * 0.72, 2.8, 0), P(x, 1, z), 0.74); [tube(c, P(x, 0.5, z - 0.3 + i * 0.36), P(x, 0.47, z + 0.0 + i * 0.36), 0.5, 0.5 - (i == 4) * 0.08, e) for i, c in enumerate((teal, WHITE(), teal, WHITE(), teal))]
    def torso(e):
        rb(pj, P(0, 4.45, 0), (2.6, 1.66, 2.4), 0.5, parent=e, taper=1.0); neck(e, skin); [rb(WHITE(), P(s * 0.45, 5.4, 0.62), (0.85, 0.46, 0.28), 0.1, (0, s * 0.45, 0), e) for s in (-1, 1)]; [ball(dots, P(0, 3.75 + i * 0.5, 0.85), 0.13, e) for i in range(3)]
        for s in (-1, 1): ball(toy("#e22c5c"), P(0.62 + s * 0.12, 4.75, 0.84), (0.2, 0.2, 0.1), e)
        rb(toy("#e22c5c"), P(0.62, 4.6, 0.84), (0.28, 0.14, 0.28), 0.04, (0, pi / 4, 0), e)
    def head(e, m):
        skull(e, skin, m, hair, "#b03058"); ball(hair, P(0, 7.9, -0.4), (1.72, 1.2, 1.45), e)
        shape("donut", teal, P(-0.9, 9.1, -0.3), (0.8, 0.8, 1.0), (0, -0.6, 0), e); curve(e, hair, [P(-0.9, 9.1, -0.3), P(-1.7, 9.8, -0.3), P(-2.35, 9.3, -0.2), P(-2.5, 8.3, -0.1)], 0.44)
        rb(toy("#8a5ae0"), P(0.05, 8.42, 1.0), (2.5, 0.35, 0.72), 0.25, (-0.55, 0, 0), e); [curve(e, WHITE(), [P(s * 0.55 - 0.25 + i * 0.17, 8.5 - math.sin(i / 3 * pi) * 0.14, 1.28) for i in range(4)], 0.05) for s in (-1, 1)]
        for x, y, z, c in ((1.35, 8.65, 0.3, "#ffd23f"), (0.9, 9.0, -0.2, "#25c7c0"), (-1.5, 8.35, 0.4, "#ff4f9a")): [ball(toy(c), P(x + k * 0.2, y + 0.06, z + 0.2), (0.24, 0.17, 0.1), e, (0, k * 0.5, 0)) for k in (-1, 1)]
    return dict(legs=legs, torso=torso, head=head, sleeve=pj, skin=skin, long=True, base="#ff4f9a", holds="phone")


def gymteacher():
    skin, polo, shorts, hair, red = toy("#eaa983"), toy("#aab4be", 0.6, 0.1), toy("#d8281f"), toy("#6d4526"), toy("#1d4fb0")
    def legs(e): pair(e, shorts, WHITE(), red, r=(0.92, 0.6), skin=skin, knee=0.32, sock=WHITE(), stripe=red); [tube(WHITE(), P(s * 1.58, 2.9, 0), P(s * 1.72, 2.2, 0.1), 0.09, 0.09, e) for s in (-1, 1)]
    def torso(e):
        rb(polo, P(0, 4.55, 0), (2.9, 1.8, 2.2), 0.5, parent=e, taper=0.98); ball(polo, P(0, 4.05, 0.42), (1.32, 0.95, 0.95), e); neck(e, skin); [rb(WHITE(), P(s * 0.45, 5.42, 0.7), (0.85, 0.5, 0.26), 0.1, (0, s * 0.45, 0), e) for s in (-1, 1)]
        curve(e, red, [P(-0.55, 5.45, 0.95), P(-0.25, 4.8, 1.22), P(0.05, 4.3, 1.45)], 0.06); curve(e, red, [P(0.55, 5.45, 0.95), P(0.3, 4.8, 1.22), P(0.05, 4.3, 1.45)], 0.06); ball(PIN(), P(0.05, 4.1, 1.5), 0.26, e); rb(PIN(), P(0.32, 4.2, 1.5), (0.4, 0.16, 0.18), 0.05, parent=e)
    def head(e, m):
        skull(e, skin, m, hair); ball(hair, P(0, 7.55, -0.5), (1.66, 1.0, 1.32), e); [ball(hair, P(s * 1.55, 6.95, 0.25), (0.14, 0.5, 0.2), e) for s in (-1, 1)]
        ball(red, P(0, 8.15, -0.15), (1.74, 1.22, 1.68), e); rb(red, P(0.05, 8.08, 1.75), (2.2, 1.5, 0.16), 0.07, (-0.12, 0, 0), e); rb(WHITE(), P(0, 8.68, 1.3), (1.15, 0.2, 0.75), 0.08, (-0.5, 0, 0), e); text("PE", red, P(0, 8.74, 1.46), 0.6, (pi / 2 - 0.5, 0, 0), parent=e, depth=0.02, font="black")
        for s in (-1, 1): tube(hair, P(0.03, 6.72, 1.62), P(s * 0.62 + 0.03, 6.52, 1.42), 0.22, 0.1, e)
    return dict(legs=legs, torso=torso, head=head, sleeve=polo, skin=skin, long=False, base="#d8281f", holds="stopwatch")


def parent():
    skin, top, leg, hair, sling = toy("#f0bf9c"), toy("#8fae8b", 0.55, 0.1), toy("#39404e", 0.5, 0.1), toy("#a5642f"), toy("#34508a", 0.7, 0.05)
    def legs(e):
        pair(e, leg, r=(0.64, 0.5))
        for s, z in ((-1, 0.1), (1, 0.25)): x = s * 0.9; c = toy("#f0873c"); ball(c, P(x, 0.46, z + 0.42), (0.72, 0.46, 1.14), e); rb(c, P(x, 0.16, z + 0.4), (1.3, 2.1, 0.28), 0.12, parent=e); [ball(toy("#8a3f12"), P(x + k * 0.24, 0.86 - abs(k) * 0.08, z + 0.75), 0.08, e) for k in (-1, 0, 1)]
    def torso(e):
        rb(top, P(0, 4.45, 0), (2.7, 1.6, 2.4), 0.5, parent=e, taper=1.02); neck(e, skin); ball(toy("#ffb38a"), P(-0.95, 5.0, 0.66), (0.26, 0.34, 0.1), e); ball(toy("#f4f1dc"), P(0.98, 5.1, 0.66), (0.3, 0.2, 0.1), e)
        for s in (-1, 1): curve(e, sling, [P(s * 0.95, 5.5, 0.35), P(s * 0.9, 4.9, 0.85), P(s * 0.72, 4.2, 1.0)], 0.17)
        rb(sling, P(0, 3.95, 1.05), (1.65, 0.95, 1.35), 0.4, parent=e); b = toy("#f7cdae"); ball(b, P(0, 4.95, 1.35), 0.62, e); tube(toy("#a5642f"), P(0, 5.5, 1.3), P(0.12, 5.75, 1.35), 0.1, 0.03, e)
        for s in (-1, 1): ball(BLACK(), P(s * 0.22, 5.02, 1.92), 0.08, e); tube(toy("#ffe07a", 0.5), P(s * 0.45, 3.5, 1.35), P(s * 0.6, 3.05, 1.5), 0.22, 0.2, e)
        ball(toy("#ff6b8a"), P(0, 4.78, 1.95), 0.17, e)
    def head(e, m):
        skull(e, skin, m, hair, "#b5525a"); swept(e, hair, 0.4); ball(hair, P(0, 7.85, -0.42), (1.7, 1.22, 1.45), e); ball(hair, P(0.1, 9.35, -0.5), (0.78, 0.66, 0.75), e); shape("ring", toy("#ff7fb4"), P(0.08, 8.95, -0.48), (1.0, 1.0, 3), parent=e); tube(toy("#ffd23f"), P(-0.9, 9.5, -0.2), P(1.1, 9.2, -0.6), 0.08, 0.08, e)
        for x, y, z, a, b, c in ((-1.3, 8.3, 0.7, -1.9, 7.3, 1.0), (1.35, 8.2, 0.6, 1.95, 7.0, 0.7), (0.2, 9.0, 0.4, 0.6, 8.2, 1.65), (-0.3, 9.8, -0.4, -0.6, 10.4, -0.2), (0.6, 9.8, -0.6, 1.1, 10.2, -0.6)): tube(hair, P(x, y, z), P(a, b, c), 0.13, 0.03, e)
        if m == "ok": [curve(e, toy("#9a6f8a"), [P(s * 0.62 - 0.28 + i * 0.14, 6.93 - math.sin(i / 4 * pi) * 0.1, 1.46) for i in range(5)], 0.055) for s in (-1, 1)]
    return dict(legs=legs, torso=torso, head=head, sleeve=top, skin=skin, long=True, base="#8fae8b", holds="bricks")


def leafy(e, m, at, n, size, up=0.5):
    at = Vector(at)
    for i in range(n):
        a = i * 2.4; r = size * (0.7 + (i * 7 % 5) / 10); d = Vector((math.cos(a), math.sin(a), up + (i % 3) * 0.35)).normalized(); tube(toy("#2f7a3a"), at, at + d * r * 0.6, 0.05, 0.04, e); o = ball(m if i % 2 else toy("#7cc650"), at + d * r, (size * 0.42, size * 0.1, size * 0.22), e); o.rotation_euler = d.to_track_quat("X", "Z").to_euler()


def plant():
    skin, shirt, dun, hair, straw, leaf = toy("#c98a5e"), toy("#f3ead2"), toy("#3f8f55", 0.5, 0.15), toy("#3a2418"), toy("#e8c46a", 0.65, 0.05), toy("#3fa24a")
    def legs(e): pair(e, dun, toy("#f2b21f"), toy("#f2b21f"), r=(0.76, 0.74)); [tube(toy("#f2b21f"), P(s * 0.9, 1.35, z), P(s * 0.9, 0.7, z), 0.72, 0.68, e, cap=False) for s, z in ((-1, 0.1), (1, 0.25))]; ball(toy("#c8704a"), P(-0.85, 1.9, 0.85), (0.34, 0.3, 0.1), e)
    def torso(e):
        rb(shirt, P(0, 4.5, 0), (2.65, 1.6, 2.3), 0.5, parent=e, taper=0.95); neck(e, skin); rb(dun, P(0, 4.15, 0.45), (1.9, 0.95, 1.7), 0.2, parent=e); rb(toy("#2f7043", 0.5), P(0, 4.15, 0.95), (1.1, 0.18, 0.75), 0.08, parent=e)
        for s in (-1, 1): curve(e, dun, [P(s * 0.75, 4.9, 0.85), P(s * 0.85, 5.45, 0.55), P(s * 0.85, 5.55, -0.2)], 0.15); ball(mat("#e0b040", 0.15, 1), P(s * 0.75, 4.88, 1.0), 0.13, e)
        tube(toy("#c8704a"), P(0, 4.3, 1.1), P(0, 4.6, 1.1), 0.24, 0.32, e, cap=False); leafy(e, leaf, P(0, 4.65, 1.12), 7, 0.5, 0.9)
    def head(e, m):
        skull(e, skin, m, hair); ball(hair, P(0, 7.7, -0.48), (1.7, 1.1, 1.36), e); shades(e, mat("#e0b040", 0.15, 1), None, 0.5, 0.32)
        for i in range(11): a = -1.5 + i * 0.3; tube(hair, P(math.sin(a) * 1.45, 6.5, math.cos(a) * 1.22), P(math.sin(a) * 1.0, 5.65 + abs(a) * 0.25, math.cos(a) * 1.35), 0.32, 0.16, e)
        [tube(hair, P(0.04, 6.72, 1.6), P(s * 0.66, 6.5, 1.38), 0.17, 0.1, e) for s in (-1, 1)]
        shape("cyl", straw, P(0, 8.35, -0.1), (5.0, 4.8, 0.16), (0.1, 0, 0), e); ball(straw, P(0, 8.5, -0.15), (1.5, 1.1, 1.45), e); shape("ring", toy("#d8452f"), P(0, 8.62, -0.15), (3.0, 2.9, 2.4), parent=e); leafy(e, leaf, P(0.1, 9.4, -0.1), 13, 1.1, 0.7)
    return dict(legs=legs, torso=torso, head=head, sleeve=shirt, skin=skin, long=True, base="#3f8f55", holds="fern")


def homeowner():
    skin, red, jean, hair, hat, tan = toy("#8f5a38"), checker("#c8322a", "#3a1518", 2.4, 0.6, 0.05), toy("#5f86b5", 0.6, 0.05), toy("#1d1512"), toy("#ffc400", 0.25, 0.6), toy("#a8682f", 0.6, 0.1)
    def legs(e):
        pair(e, jean, toy("#a8682f"), toy("#3a2a20"), r=(0.76, 0.74)); [ball(WHITE(), P(x, y, 0.82), (a, b, 0.1), e) for x, y, a, b in ((-0.9, 2.1, 0.2, 0.26), (0.8, 1.6, 0.14, 0.3), (1.1, 2.3, 0.13, 0.13), (-0.5, 1.4, 0.1, 0.1))]
        rb(tan, P(0, 3.3, 0), (2.62, 1.76, 0.4), 0.12, parent=e); rb(PIN(), P(0, 3.3, 0.92), (0.5, 0.12, 0.42), 0.05, parent=e); rb(tan, P(-1.25, 2.8, 0.45), (0.5, 0.9, 0.9), 0.14, parent=e); rb(tan, P(1.3, 2.8, 0.45), (0.5, 0.9, 0.9), 0.14, parent=e)
        tube(toy("#ff7a2e"), P(1.3, 3.1, 0.6), P(1.4, 3.9, 0.6), 0.13, 0.15, e); tube(PIN(), P(-1.3, 3.1, 0.6), P(-1.4, 3.8, 0.6), 0.08, 0.08, e); shape("cyl", toy("#ffe14a"), P(-0.72, 3.05, 0.98), (0.6, 0.6, 0.26), (pi / 2, 0, 0), e)
    def torso(e):
        rb(red, P(0, 4.5, 0), (2.75, 1.65, 2.3), 0.5, parent=e, taper=0.95); neck(e, skin)
        [rb(red, P(s * 0.42, 5.44, 0.64), (0.85, 0.44, 0.28), 0.1, (0, s * 0.45, 0), e) for s in (-1, 1)]
    def head(e, m):
        skull(e, skin, m, hair); ball(hair, P(0, 7.6, -0.5), (1.66, 1.0, 1.3), e)
        for i in range(44): a, y = R.uniform(-1.5, 1.5), R.uniform(5.95, 6.75); r = math.sqrt(max(0.1, 1 - ((y - 7.2) / 1.66) ** 2)); (abs(a) > 0.45 or y < 6.15) and ball(hair, P(math.sin(a) * 1.6 * r, y, math.cos(a) * 1.52 * r), 0.17, e)
        ball(hat, P(0, 8.25, -0.1), (1.82, 1.3, 1.78), e); shape("cyl", hat, P(0, 8.2, 0.12), (4.2, 4.5, 0.18), (0.06, 0, 0), e); curve(e, hat, [P(0, 8.3 + math.cos(a) * 1.3, math.sin(a) * 1.75 - 0.1) for a in [i / 8 * 2.6 - 1.3 for i in range(9)]], 0.2)
        rb(BLACK(), P(0, 8.75, 1.35), (2.2, 0.4, 0.75), 0.25, (-0.45, 0, 0), e); rb(toy("#9fe6ff", 0.05, 1), P(0, 8.78, 1.5), (1.85, 0.3, 0.5), 0.2, (-0.45, 0, 0), e)
    return dict(legs=legs, torso=torso, head=head, sleeve=red, skin=skin, long=True, base="#ffc400", holds="hammer")


def guru():
    skin, robe, lil, hair, gold = toy("#e8b08a"), toy("#f6cfc6", 0.7, 0.05), toy("#b79af0", 0.5, 0.15), toy("#e3b85e", 0.35, 0.3), mat("#e8b84a", 0.16, 1)
    def legs(e):
        for s, z in ((-1, 0.3), (1, 0.45)): ball(skin, P(s * 0.72, 0.3, z + 0.75), (0.52, 0.28, 0.75), e); rb(toy("#9a6a3a"), P(s * 0.72, 0.1, z + 0.65), (1.15, 1.9, 0.2), 0.08, parent=e); tube(toy("#9a6a3a"), P(s * 0.72 - 0.45, 0.42, z + 0.95), P(s * 0.72 + 0.45, 0.42, z + 0.95), 0.12, 0.12, e)
        rb(robe, P(0, 1.95, 0), (2.4, 1.6, 2.9), 0.3, parent=e, taper=1.32); [tube(toy("#dfa89e", 0.7, 0.05), P(x * 0.75, 3.0, 0.82), P(x, 0.7, 1.08), 0.05, 0.09, e) for x in (-1.1, -0.5, 0.15, 0.8, 1.3)]; rb(lil, P(0, 3.3, 0), (2.5, 1.7, 0.45), 0.14, parent=e); tube(lil, P(0.6, 3.3, 0.9), P(0.8, 1.7, 1.12), 0.2, 0.26, e)
    def torso(e):
        rb(robe, P(0, 4.5, 0), (2.7, 1.62, 2.3), 0.5, parent=e, taper=0.92); neck(e, skin); [tube(lil, P(s * 0.62, 5.45, 0.6), P(-s * 0.0 + s * 0.05, 3.9, 0.92), 0.16, 0.16, e) for s in (-1, 1)]
        for i in range(17): a = i / 16 * pi; ball(toy(("#8a5326", "#19a59a", "#c98a3a")[i % 3]), P(math.cos(a) * 0.95, 5.35 - math.sin(a) * 1.35, 0.95 + math.sin(a) * 0.1), 0.15, e)
        rb(toy("#9d7bff", 0.05, 1), P(0, 3.75, 1.12), (0.4, 0.3, 0.75), 0.1, parent=e, taper=0.4)
    def head(e, m):
        skull(e, skin, m, hair); swept(e, hair, 0); ball(hair, P(0, 7.8, -0.45), (1.7, 1.2, 1.42), e); ball(hair, P(0, 9.35, -0.3), (0.62, 0.66, 0.62), e); shape("ring", gold, P(0, 8.98, -0.3), (0.95, 0.95, 3), parent=e)
        for x, z in ((-1.6, 0), (-1.3, -0.9), (-0.5, -1.4), (0.5, -1.4), (1.3, -0.9), (1.6, 0)): tube(hair, P(x, 7.8, z), P(x * 1.12, 4.9, z * 1.15), 0.42, 0.2, e)
        curve(e, lil, [P(math.sin(a) * 1.75, 8.2, math.cos(a) * 1.5) for a in [i / 10 * 3.2 - 1.6 for i in range(11)]], 0.26)
        for s in (-1, 1): shape("ring", gold, P(s * 1.78, 6.45, 0), 0.6, (pi / 2, 0, 0), e)
    return dict(legs=legs, torso=torso, head=head, sleeve=robe, skin=skin, long=True, base="#b79af0", holds="candle")


def marathon():
    skin, neon, short, hair, pink, foil = toy("#5f3a25"), toy("#d4ff2e"), toy("#1f2430"), toy("#14100e"), toy("#ff3d8a"), mat("#e8c765", 0.3, 0.75)
    def legs(e): pair(e, short, pink, neon, r=(0.72, 0.5), skin=skin, knee=0.25, sock=neon); [rb(BLACK(), P(s * 0.8, 2.0, z + 0.36), (0.75, 0.3, 0.5), 0.12, parent=e) for s, z in ((1, 0.2),)]
    def torso(e):
        rb(neon, P(0, 4.45, 0), (2.3, 1.45, 2.3), 0.45, parent=e, taper=0.86); neck(e, skin); rb(WHITE(), P(0, 4.35, 0.76), (1.6, 0.08, 1.15), 0.03, parent=e); text("0437", BLACK(), P(0, 4.32, 0.82), 0.66, parent=e, depth=0.01, font="black", width=1.4); rb(pink, P(0, 4.8, 0.82), (1.6, 0.04, 0.22), 0.01, parent=e)
        n = 12; pts = []  # a foil blanket worn as a cape
        for j in range(8):
            for i in range(n + 1): a = -1.45 + i / n * 2.9; t = j / 7; r = 1.15 + t * 1.15 + R.uniform(-0.1, 0.1); pts.append(P(math.sin(a) * r * 1.12, 5.5 - t * 4.2, -math.cos(a) * r * 0.85 - 0.25 + R.uniform(-0.08, 0.08)))
        d = bpy.data.meshes.new("foil"); d.from_pydata(pts, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(7) for i in range(n)]); d.materials.append(foil); put(d, (0, 0, 0), parent=e); curve(e, foil, [P(-1.0, 5.45, 0.3), P(0, 5.3, 0.85), P(1.0, 5.45, 0.3)], 0.14)
    def head(e, m):
        skull(e, skin, m, hair, "#b0405a"); ball(hair, P(0, 7.8, -0.42), (1.68, 1.16, 1.4), e); lumps(e, hair, 30, 0.2)
        curve(e, pink, [P(math.sin(a) * 1.68, 8.08, math.cos(a) * 1.5 - 0.05) for a in [i / 12 * 4 - 2 for i in range(13)]], 0.22); ball(hair, P(-0.3, 8.9, -1.4), 0.6, e); lumps(e, hair, 0, 0)
        for i in range(16): a = i * 2.4; ball(hair, P(-0.3 + math.cos(a) * 0.55, 8.95 + math.sin(a) * 0.5, -1.5 - (i % 4) * 0.12), 0.26, e)
        for s in (-1, 1): ball(WHITE(), P(s * 1.78, 6.95, 0.2), 0.2, e); tube(WHITE(), P(s * 1.78, 6.9, 0.25), P(s * 1.74, 6.5, 0.35), 0.07, 0.06, e)
        for x, y in ((1.12, 7.75), (-1.25, 6.9)): ball(toy("#9fdcff", 0.05, 1), P(x, y, 1.12), (0.11, 0.17, 0.1), e)
    return dict(legs=legs, torso=torso, head=head, sleeve=skin, skin=skin, long=False, base="#ff3d8a", holds="watch")


CAST = dict(goth=goth, dialup=dialup, fifth=fifth, sleepover=sleepover, gymteacher=gymteacher, parent=parent, plant=plant, homeowner=homeowner, guru=guru, marathon=marathon)


# ---- specials: about 2 units across, centred on the origin (x right, -y towards the viewer, z up)
def specials():
    k = toy; Z = (pi / 2, 0, 0); disc = lambda e, m, r, y, d=0.1, x=0, z=0: shape("cyl", m, (x, y, z), (r * 2, r * 2, d), Z, e)
    W = lambda: k("#fbfaf5"); K = lambda: k("#1c1b22")
    def eyes(e, x, y, z, r=0.16, gap=0.3):
        for s in (-1, 1): ball(W(), (x + s * gap, y, z), r, e); ball(K(), (x + s * gap + 0.04, y - r * 0.75, z - 0.02), r * 0.5, e)
    def boot(e):
        rb(K(), (-0.35, 0, 0.5), (0.95, 0.85, 1.5), 0.2, parent=e); rb(K(), (0.2, 0, -0.2), (2.0, 0.85, 0.65), 0.25, parent=e); rb(k("#4a4358"), (0.15, 0, -0.72), (2.15, 0.95, 0.6), 0.08, parent=e); [rb(PIN(), (-0.3, -0.44, 0.95 - i * 0.4), (0.8, 0.1, 0.14), 0.03, parent=e) for i in range(3)]
    def page(e): rb(k("#f6eed8", 0.7, 0), (0, 0, 0), (1.4, 0.08, 1.8), 0.03, (0, 0.15, 0), e); [tube(k("#5d3a80"), (-0.5 + i * 0.1, -0.08, 0.55 - i * 0.3), (0.35 + (i % 2) * 0.15, -0.08, 0.62 - i * 0.3), 0.035, 0.035, e) for i in range(4)]
    def poetry(e):
        rb(k("#2d2438"), (0, 0, 0), (1.75, 0.5, 2.1), 0.07, parent=e); rb(k("#f6eed8"), (0.1, 0, 0), (1.7, 0.36, 1.95), 0.03, parent=e); rb(k("#2d2438"), (0, -0.22, 0), (1.75, 0.1, 2.1), 0.04, parent=e); m = k("#d0224a")
        for s in (-1, 1): ball(m, (s * 0.22, -0.3, 0.2), (0.3, 0.3, 0.1), e)
        rb(m, (0, -0.3, 0.0), (0.56, 0.14, 0.56), 0.06, (0, pi / 4, 0), e); curve(e, K(), [(-0.02, -0.42, 0.42), (0.1, -0.42, 0.15), (-0.08, -0.42, -0.02), (0.02, -0.42, -0.35)], 0.04)
    def pigeon(e):
        g = k("#8d97a8"); ball(g, (-0.1, 0, -0.1), (0.95, 0.6, 0.55), e, (0, -0.15, 0)); ball(k("#5f6f88"), (0.75, 0, 0.5), 0.42, e); ball(k("#3fa283", 0.2, 1), (0.6, 0, 0.18), (0.38, 0.3, 0.36), e); tube(k("#ffb020"), (1.1, 0, 0.5), (1.45, 0, 0.42), 0.12, 0.02, e); eyes(e, 0.85, -0.36, 0.58, 0.12, 0)
        ball(k("#6d788c"), (-0.3, -0.55, 0.25), (0.75, 0.42, 0.14), e, (0.5, -0.4, 0)); ball(k("#6d788c"), (-0.3, 0.55, 0.45), (0.75, 0.5, 0.14), e, (-0.5, -0.4, 0)); rb(k("#4a5366"), (-1.1, 0, -0.1), (0.8, 0.6, 0.14), 0.05, (0, 0.2, 0), e); tube(K(), (-0.0, -0.2, -0.5), (0.1, -0.2, -0.85), 0.05, 0.05, e)
    def monitor(e):
        b = k("#d9caa9"); rb(b, (0, -0.1, 0.15), (2.2, 0.7, 1.75), 0.14, parent=e); rb(b, (0, 0.6, 0.15), (1.7, 1.0, 1.35), 0.2, parent=e); rb(k("#143a2c", 0.08, 1), (0, -0.45, 0.22), (1.7, 0.1, 1.2), 0.1, parent=e); rb(b, (0, 0, -0.9), (1.3, 0.9, 0.22), 0.06, parent=e); text("C:\\>_", mat("#4dff6a", glow=1.5), (-0.1, -0.53, 0.4), 0.42, parent=e, depth=0.01, font="black"); ball(mat("#4dff6a", glow=2), (0.85, -0.46, -0.6), 0.06, e)
    def discy(e): disc(e, mat("#e6ecf7", 0.2, coat=1), 0.98, 0, 0.07); [disc(e, mat(c, 0.2, coat=1), r, d, 0.03) for r, c, d in ((0.82, "#ff9ac8", -0.045), (0.68, "#8fe0ff", -0.055), (0.54, "#ffe98a", -0.065))]; disc(e, W(), 0.34, -0.08, 0.05); disc(e, K(), 0.13, -0.11, 0.05)
    def discs(e): [discy(empty((x, y, z), (0, 0, 0), 0.72, e)) for x, y, z in ((-0.5, 0.2, 0.42), (0.45, 0.0, 0.2), (-0.1, -0.2, -0.45))]
    def download(e):
        g = k("#c9c9c4"); rb(g, (0, 0, 0), (2.5, 0.3, 1.6), 0.05, parent=e); rb(k("#2246a8"), (0, -0.13, 0.6), (2.36, 0.1, 0.3), 0.02, parent=e); rb(W(), (0, -0.13, -0.3), (2.1, 0.08, 0.42), 0.02, parent=e); [rb(k("#2246a8"), (-0.86 + i * 0.28, -0.18, -0.3), (0.22, 0.06, 0.3), 0.02, parent=e) for i in range(6)]; text("99%", K(), (0, -0.17, 0.15), 0.46, parent=e, depth=0.02, font="black"); rb(g, (1.05, -0.2, 0.6), (0.2, 0.06, 0.2), 0.02, parent=e)
    def gel(e): shape("cyl", mat("#3fc4f0", 0.05, coat=1), (0, 0, -0.2), (1.7, 1.7, 1.4), parent=e); shape("cyl", W(), (0, 0, 0.68), (1.85, 1.85, 0.42), parent=e); text("GEL", W(), (0, -0.88, -0.2), 0.68, parent=e, depth=0.04, font="black"); [ball(W(), (x, -0.82, z), 0.07, e) for x, z in ((-0.5, 0.25), (0.4, 0.3), (0.1, -0.7))]
    def teddy(e):
        b, t = k("#b87a45", 0.8, 0), k("#f0d3a6", 0.8, 0); ball(b, (0, 0, -0.5), (0.62, 0.6, 0.5), e); ball(b, (0, 0, 0.35), 0.6, e); [ball(b, (s * 0.45, 0, 0.85), 0.24, e) for s in (-1, 1)]; [ball(b, (s * 0.65, -0.1, -0.35), (0.34, 0.2, 0.2), e, (0, s * 0.5, 0)) for s in (-1, 1)]; [ball(b, (s * 0.4, -0.35, -0.95), (0.25, 0.25, 0.4), e) for s in (-1, 1)]
        ball(t, (0, -0.5, 0.22), (0.28, 0.22, 0.2), e); ball(K(), (0, -0.7, 0.3), 0.09, e); [ball(K(), (s * 0.22, -0.53, 0.5), 0.08, e) for s in (-1, 1)]; [rb(k("#e22c5c"), (s * 0.2, -0.5, -0.15), (0.35, 0.14, 0.28), 0.05, (0, s * 0.4, 0), e) for s in (-1, 1)]
    def pyro(e):
        q = empty(rot=(0, 0.7, 0), parent=e); tube(k("#e22c1c"), (0, 0, -0.75), (0, 0, 0.45), 0.4, 0.4, q, 28, False); tube(k("#ffd23f"), (0, 0, -0.35), (0, 0, 0.1), 0.42, 0.42, q, 28, False); tube(k("#2b7fd6"), (0, 0, 0.45), (0, 0, 1.15), 0.55, 0.02, q, 28, False); tube(W(), (0, 0, -0.75), (0, 0, -1.5), 0.06, 0.06, q); [ball(mat("#ffe98a", glow=3), (math.cos(i * 1.3) * 0.25, math.sin(i * 1.3) * 0.25, -0.95 - i * 0.06), 0.12, q) for i in range(5)]
    def bracelet(e):
        q = empty(rot=(0, 0.25, 0), parent=e); rb(k("#c4ff2e"), (0, 0, 0), (2.8, 0.14, 0.66), 0.06, parent=q); [rb(k("#ff3d8a"), (-1.05 + i * 0.42, -0.06, 0), (0.15, 0.1, 0.62), 0.02, (0, 0.5, 0), q) for i in range(6)]
    def phone(e):
        c = mat("#8fe6f4", 0.06, coat=1); rb(c, (0, 0, -0.35), (2.2, 1.0, 0.9), 0.22, parent=e); [rb(k(q), (-0.36 + (i % 3) * 0.36, -0.5, -0.12 - (i // 3) * 0.28), (0.24, 0.12, 0.18), 0.04, parent=e) for i, q in enumerate(("#ff5fa2", "#ffd23f", "#34c759", "#ff7a2e", "#7a4fe0", "#ff5fa2"))]; p = k("#ff5fa2"); curve(e, p, [(-0.95, -0.05, 0.3), (-0.75, -0.05, 0.68), (0, -0.05, 0.8), (0.75, -0.05, 0.68), (0.95, -0.05, 0.3)], 0.24)
        curve(e, p, [(-1.05 + math.sin(i * 1.5) * 0.12, 0.1, -0.3 - i * 0.07) for i in range(10)], 0.05)
    def pizza(e):
        v = [(-0.95, 0.12, 0.7), (0.95, 0.12, 0.7), (0, 0.12, -1.1), (-0.95, -0.12, 0.7), (0.95, -0.12, 0.7), (0, -0.12, -1.1)]; d = bpy.data.meshes.new("pz"); d.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); d.materials.append(k("#ffd04a", 0.35)); put(d, (0, 0, 0), parent=e); tube(k("#c98738", 0.6, 0.1), (-0.95, 0, 0.78), (0.95, 0, 0.78), 0.24, 0.24, e); [disc(e, k("#cf3427"), 0.22, -0.14, 0.08, x, z) for x, z in ((-0.4, 0.3), (0.35, 0.35), (0.0, -0.25))]
    def order(e): [(rb(W(), (0, 0, -0.75 + i * 0.42), (2.2, 1.8, 0.36), 0.04, (0, 0, i * 0.12), e), rb(k("#d8281f"), (0, -0.92, -0.75 + i * 0.42), (1.0, 0.06, 0.2), 0.01, parent=e)) for i in range(4)]; pizza(empty((0, -0.1, 1.05), (-1.1, 0, 0), 0.6, e))
    def medicine(e): ball(k("#8a5a34", 0.55, 0.1), (0, 0, 0), 1.0, e); [shape("ring", k("#53321a", 0.6), (0, 0, 0), (1.93, 1.93, 0.6), r, e) for r in ((0, 0, 0.3), (0, pi / 2, 0.3))]; text("50", k("#f3e2c0"), (0.36, -0.95, 0.4), 0.5, (pi / 2, 0, 0.35), parent=e, depth=0.02, font="black")
    def kickball(e): ball(k("#ff7a1f", 0.4), (0, 0, 0), 1.0, e); [tube(W(), (math.cos(a) * 0.5, -0.85, math.sin(a) * 0.5), (math.cos(a + 2.513) * 0.5, -0.85, math.sin(a + 2.513) * 0.5), 0.11, 0.11, e) for a in [i * 1.2566 + pi / 2 for i in range(5)]]
    def stopwatch(e): disc(e, PIN(), 0.95, 0, 0.4, 0, -0.15); disc(e, W(), 0.76, -0.2, 0.08, 0, -0.15); tube(PIN(), (0, 0, 0.8), (0, 0, 1.1), 0.14, 0.14, e); rb(k("#d8281f"), (0, 0, 1.18), (0.5, 0.36, 0.24), 0.08, parent=e); tube(k("#d8281f"), (0, -0.28, -0.15), (0.4, -0.28, 0.3), 0.06, 0.04, e); [ball(K(), (math.cos(i * 0.5236) * 0.62, -0.25, -0.15 + math.sin(i * 0.5236) * 0.62), 0.05, e) for i in range(12)]; curve(e, k("#2b7fd6"), [(-0.2, 0, 1.2), (-0.7, 0, 1.35), (-1.1, 0, 0.9), (-1.2, 0, 0.3)], 0.08)
    def brick(e, c="#ffcf1f"): rb(k(c), (0, 0, -0.1), (2.0, 1.0, 0.8), 0.06, parent=e); [shape("cyl", k(c), (-0.72 + i * 0.48, y, 0.4), (0.32, 0.32, 0.24), parent=e) for i in range(4) for y in (-0.24, 0.24)]
    def bricks(e): [brick(empty(p, (0.1, a, b), 0.62, e), c) for p, a, b, c in (((-0.6, 0, -0.65), 0.1, 0.2, "#e22c1c"), ((0.65, 0.1, -0.6), -0.1, -0.3, "#2b7fd6"), ((0.0, 0, 0.05), 0.15, 0.1, "#ffcf1f"), ((0.1, 0, 0.75), -0.35, 0.4, "#34c759"))]
    def stroller(e):
        g = k("#5f9a92", 0.6, 0.1); rb(g, (0.05, 0, -0.05), (1.6, 1.0, 0.7), 0.28, parent=e, taper=0.7); [tube(g, (-0.05, y, 0.2), (-0.05, y, 0.9), 0.05, 0.05, e) for y in ()]; ball(k("#7fc0b6", 0.6, 0.1), (-0.35, 0, 0.45), (0.68, 0.62, 0.52), e); ball(K(), (0.28, -0.1, 0.4), (0.3, 0.4, 0.36), e); tube(PIN(), (0.7, -0.35, -0.2), (1.35, -0.35, 0.95), 0.07, 0.07, e); tube(K(), (1.35, -0.5, 0.95), (1.35, 0.4, 0.95), 0.1, 0.1, e)
        [(shape("donut", K(), (x, y, -0.8), 0.55, Z, e), ball(PIN(), (x, y - 0.1, -0.8), 0.14, e)) for x in (-0.65, 0.7) for y in (-0.5, 0.45)]; [tube(PIN(), (x, -0.4, -0.75), (x * 0.4, -0.4, -0.25), 0.06, 0.06, e) for x in (-0.65, 0.7)]
    def feelings(e):
        m = k("#e8342a"); ball(m, (0, 0, 0), 0.92, e); [tube(k("#ff7a2e"), Vector((math.cos(i * 0.6283), 0.2, math.sin(i * 0.6283))) * 0.8, Vector((math.cos(i * 0.6283), 0.2, math.sin(i * 0.6283))) * 1.28, 0.22, 0.03, e) for i in range(10)]
        for s in (-1, 1): tube(K(), (s * 0.55, -0.82, 0.5), (s * 0.15, -0.95, 0.28), 0.08, 0.08, e); ball(K(), (s * 0.34, -0.9, 0.08), 0.11, e); ball(k("#7fd4ff", 0.05, 1), (s * 0.6, -0.8, -0.12), (0.12, 0.1, 0.2), e)
        ball(k("#5c0f18"), (0, -0.86, -0.36), (0.36, 0.14, 0.26), e)
    def vine(e): curve(e, k("#3f8a3d"), [(math.sin(i * 0.5) * 0.75, -0.1, 1.2 - i * 0.17) for i in range(15)], 0.1); [(lambda o: None)(ball(k("#5fc04e" if i % 2 else "#2f9a45"), (math.sin(i * 0.5) * 0.75 + (0.4 if i % 2 else -0.4), -0.2, 1.2 - i * 0.17), (0.4, 0.1, 0.24), e, (0, 0.6 if i % 2 else -0.6, 0))) for i in range(15)]
    def soil(e): rb(k("#7a4f30", 0.5), (0, 0, 0), (1.8, 0.85, 2.2), 0.2, parent=e, taper=1.1); rb(W(), (0, -0.42, 0), (1.4, 0.12, 1.0), 0.04, parent=e); text("SOIL", k("#2f7a3a"), (0, -0.5, 0), 0.62, parent=e, depth=0.02, font="black", width=1.2); rb(k("#4c2f1a"), (0, 0, 1.08), (1.8, 0.4, 0.2), 0.05, parent=e)
    def fern(e): tube(k("#c8643c"), (0, 0, -1.1), (0, 0, -0.35), 0.5, 0.72, e, 36, False); tube(k("#d8784c"), (0, 0, -0.45), (0, 0, -0.2), 0.8, 0.82, e, 36, False); eyes(e, 0.0, -0.66, -0.62, 0.14, 0.22); leafy(e, k("#3fa24a"), (0, 0, -0.2), 18, 1.0, 0.6)
    def hammer(e): q = empty(rot=(0, 0.6, 0), parent=e); tube(k("#d89a52"), (0, 0, -1.3), (0, 0, 0.6), 0.16, 0.14, q); tube(k("#e22c1c"), (0, 0, -1.3), (0, 0, -0.6), 0.2, 0.18, q); m = mat("#8a94a2", 0.2, 1); rb(m, (0, 0, 0.75), (1.0, 0.42, 0.42), 0.08, parent=q); shape("cyl", m, (0.68, 0, 0.75), (0.56, 0.56, 0.4), (0, pi / 2, 0), q); curve(q, m, [(-0.4, 0, 0.78), (-0.85, 0, 0.8), (-1.15, 0, 0.55)], 0.13)
    def leak(e): m = mat("#3fa8ee", 0.04, coat=1); ball(m, (0, 0, -0.35), 0.85, e); tube(m, (0, 0, 0.1), (0, 0, 1.2), 0.66, 0.04, e); text("$$$", W(), (0, -0.86, -0.3), 0.6, parent=e, depth=0.04, font="black"); ball(W(), (-0.4, -0.62, 0.2), (0.1, 0.08, 0.2), e)
    def plank(e): rb(k("#e6c48c", 0.5), (0, 0, 0), (2.4, 0.3, 0.6), 0.04, parent=e); [disc(e, k("#8a6a3e"), 0.09, -0.16, 0.05, x) for x in (-0.95, 0.95)]
    def flatpack(e): rb(k("#c99a60", 0.8, 0), (0, 0, 0), (2.4, 0.5, 1.8), 0.04, parent=e); rb(k("#e0bd85", 0.5), (0, -0.25, 0), (0.28, 0.04, 1.8), 0.01, parent=e); text("?", k("#4a2f18"), (0.72, -0.28, 0), 1.1, parent=e, depth=0.01, font="black"); [tube(k("#4a2f18"), a, b, 0.035, 0.035, e) for a, b in (((-1.0, -0.28, 0.5), (-0.35, -0.28, 0.5)), ((-1.0, -0.28, -0.5), (-0.35, -0.28, -0.5)), ((-1.0, -0.28, 0.5), (-1.0, -0.28, -0.5)), ((-0.35, -0.28, 0.5), (-0.35, -0.28, -0.5)), ((-0.67, -0.28, 0.5), (-0.67, -0.28, -0.5)))]
    def gong(e): g = mat("#e0aa3a", 0.22, 1); disc(e, g, 1.02, 0, 0.16); shape("ring", mat("#a8741f", 0.25, 1), (0, -0.06, 0), (1.95, 1.95, 2.4), Z, e); ball(g, (0, -0.1, 0), (0.4, 0.22, 0.4), e); shape("ring", mat("#a8741f", 0.25, 1), (0, -0.1, 0), (1.2, 1.2, 1), Z, e)
    def oil(e): m = mat("#a05a22", 0.06, coat=1); tube(m, (0, 0, -1.0), (0, 0, 0.2), 0.62, 0.62, e, 32, False); ball(m, (0, 0, 0.2), (0.62, 0.62, 0.3), e); tube(K(), (0, 0, 0.4), (0, 0, 1.1), 0.34, 0.28, e, 24, False); rb(W(), (0, -0.52, -0.4), (0.95, 0.28, 0.8), 0.06, parent=e); ball(k("#4fa05a"), (0, -0.68, -0.4), (0.32, 0.06, 0.17), e, (0, -0.6, 0))
    def drop(e): m = mat("#c79bff", 0.04, coat=1); ball(m, (0, 0, -0.3), 0.66, e); tube(m, (0, 0, 0), (0, 0, 0.95), 0.52, 0.03, e)
    def candle(e): shape("cyl", k("#fbe6ee", 0.3), (0, 0, -0.35), (1.5, 1.5, 1.3), parent=e); rb(k("#b79af0"), (0, -0.7, -0.35), (1.1, 0.2, 0.62), 0.05, parent=e); text("VIBES", W(), (0, -0.82, -0.35), 0.4, parent=e, depth=0.02, font="black", width=0.95); ball(mat("#ffa02e", glow=2.5), (0, 0, 0.72), (0.24, 0.24, 0.46), e); ball(mat("#fff3b0", glow=4), (0, -0.14, 0.6), (0.13, 0.13, 0.25), e)
    def foamroller(e): q = empty(rot=(0, 0, 0.5), parent=e); shape("cyl", k("#1fa8d8", 0.6, 0.1), (0, 0, 0), (1.7, 1.7, 1.5), Z, q); disc(q, K(), 0.42, -0.76, 0.06); [ball(k("#7fe0ff", 0.5), (math.cos(i * 0.785) * 0.85, -0.5 + j * 0.34, math.sin(i * 0.785) * 0.85), 0.15, q) for i in range(8) for j in range(4)]; [ball(k("#7fe0ff", 0.5), (math.cos(i * 0.785) * 0.63, -0.75, math.sin(i * 0.785) * 0.63), 0.1, q) for i in range(8)]
    def shoe(e): p = k("#ff3d8a"); rb(p, (-0.55, 0, 0.2), (0.95, 0.8, 0.95), 0.25, parent=e); rb(p, (0.15, 0, -0.1), (2.1, 0.85, 0.6), 0.28, parent=e); rb(k("#d4ff2e"), (0.1, 0, -0.5), (2.4, 0.95, 0.36), 0.14, parent=e); [tube(W(), (-0.1 + i * 0.22, -0.4, 0.35 - i * 0.12), (0.05 + i * 0.22, 0.1, 0.42 - i * 0.12), 0.06, 0.06, e) for i in range(4)]; tube(W(), (-0.6, -0.45, -0.15), (0.3, -0.45, 0.0), 0.09, 0.05, e)
    def watch(e): s = k("#2d3550", 0.6); rb(s, (0, 0.1, 0.85), (0.85, 0.25, 0.9), 0.1, parent=e); rb(s, (0, 0.1, -0.85), (0.85, 0.25, 0.9), 0.1, parent=e); rb(K(), (0, 0, 0), (1.6, 0.45, 1.35), 0.22, parent=e); rb(mat("#0d1420", 0.05, coat=1), (0, -0.2, 0), (1.35, 0.1, 1.1), 0.12, parent=e); text("STAND", mat("#57ff9a", glow=1.5), (0, -0.27, 0.18), 0.42, parent=e, depth=0.01, font="black", width=1.1); text("UP!", mat("#57ff9a", glow=1.5), (0, -0.27, -0.24), 0.42, parent=e, depth=0.01, font="black")
    L = dict(locals()); L["disc"] = discy
    return {n: L[n] for n in "boot poetry page pigeon monitor discs disc download gel teddy pyro bracelet phone order pizza medicine kickball stopwatch bricks brick stroller feelings vine soil fern hammer leak flatpack plank gong oil drop candle foamroller shoe watch".split()}


def refills():
    """One health refill each, plus the shaken soda that stands about waiting to be hit."""
    k = toy; Z = (pi / 2, 0, 0); W = lambda: k("#fbfaf5"); K = lambda: k("#1c1b22"); disc = lambda e, m, r, y, d=0.1, x=0, z=0: shape("cyl", m, (x, y, z), (r * 2, r * 2, d), Z, e)
    cyl = lambda e, m, z0, z1, r0, r1=None, x=0: tube(m, (x, 0, z0), (x, 0, z1), r0, r1 or r0, e, 36, False)
    say = lambda e, t, c, y, z, s=0.5, w=1.2, f="black", x=0: text(t, k(c), (x, y, z), s, parent=e, depth=0.02, font=f, width=w)
    def burrito(e): q = empty(rot=(0, 0.6, 0), parent=e); tube(k("#eccb94", 0.7, 0.1), (0, 0, -0.6), (0, 0, 0.75), 0.6, 0.6, q); [ball(k("#b98240", 0.8, 0), (x, -0.5, z), (0.16, 0.08, 0.12), q) for x, z in ((0.1, 0.6), (-0.2, 0.2), (0.25, 0.1))]; cyl(q, mat("#c9d2dc", 0.25, 0.9), -1.25, -0.1, 0.66, 0.68); ball(k("#8a4a22"), (0, -0.2, 1.22), (0.3, 0.25, 0.14), q); ball(k("#ffb020"), (0.15, -0.3, 1.25), 0.1, q)
    def eyeliner(e): q = empty(rot=(0, 0.7, 0), parent=e); cyl(q, K(), -1.3, 0.75, 0.3); cyl(q, k("#d8a878"), 0.75, 1.1, 0.3, 0.14); cyl(q, K(), 1.1, 1.3, 0.14, 0.03); cyl(q, k("#c9224f"), -0.2, 0.0, 0.32); cyl(q, k("#8c8c98", 0.2), -1.4, -1.2, 0.32); curve(e, K(), [(-1.2 + i * 0.28, -0.4, -0.95 + math.sin(i * 1.5) * 0.14) for i in range(8)], 0.07)
    def puffs(e): rb(k("#ff7a1f", 0.25, 0.8), (0, 0, -0.2), (1.9, 0.75, 1.9), 0.18, parent=e); [tube(k("#ffa02e", 0.8, 0), (x, -0.1, z), (x + d, -0.2, z + 0.4), 0.17, 0.17, e) for x, z, d in ((-0.65, 0.8, -0.1), (-0.2, 0.9, 0.15), (0.3, 0.85, -0.1), (0.65, 0.75, 0.15))]; rb(k("#2246a8"), (0, -0.36, -0.2), (1.6, 0.1, 0.8), 0.05, parent=e); say(e, "PUFFS", "#ffe14a", -0.43, -0.2, 0.6, 1.45)
    def tea(e): cyl(e, W(), -0.9, 0.5, 0.65, 0.78); cyl(e, k("#c9822e", 0.1), 0.42, 0.52, 0.7); shape("ring", W(), (0.85, 0, -0.15), (0.75, 0.75, 1.6), Z, e); disc(e, k("#ffe14a"), 0.42, -0.3, 0.12, -0.35, 0.65); disc(e, k("#fff6b0"), 0.33, -0.37, 0.04, -0.35, 0.65); tube(W(), (0.25, -0.6, 0.5), (0.3, -0.78, -0.05), 0.02, 0.02, e); rb(k("#e8a21f"), (0.3, -0.8, -0.25), (0.36, 0.06, 0.42), 0.03, parent=e)
    def dough(e): cyl(e, k("#3fb8c8"), -0.95, 0.2, 0.62, 1.05); ball(k("#e9c48c", 0.8, 0), (0, 0, 0.25), (0.98, 0.98, 0.42), e); [ball(k("#4a2814"), (x, y, z), 0.11, e) for x, y, z in ((-0.5, -0.6, 0.45), (0.1, -0.75, 0.45), (0.5, -0.45, 0.55), (-0.1, -0.35, 0.65), (0.75, -0.4, 0.4))]; tube(PIN(), (0.2, 0, 0.5), (0.85, 0.1, 1.45), 0.08, 0.1, e)
    def icepack(e): rb(mat("#5fc4f2", 0.08, coat=1), (0, 0, 0), (2.2, 0.8, 1.5), 0.32, (0, -0.15, 0), e); say(e, "ICE", "#ffffff", -0.44, 0, 0.85, 1.6); [ball(mat("#e6faff", 0.05, coat=1), p, 0.12, e) for p in ((-0.8, -0.3, 0.55), (0.75, -0.3, -0.45), (0.85, -0.3, 0.3))]; rb(W(), (-0.0, 0, 0.82), (0.8, 0.5, 0.3), 0.08, (0, -0.15, 0), e)
    def coffee(e): cyl(e, W(), -1.15, 0.65, 0.55, 0.78); cyl(e, k("#8a5a34", 0.8, 0), -0.6, 0.2, 0.67, 0.75); cyl(e, K(), 0.65, 0.85, 0.85); cyl(e, K(), 0.85, 1.0, 0.72, 0.66); say(e, "No. 3", "#ffffff", -0.78, -0.2, 0.42, 1.1)
    def nuggets(e):
        g = k("#d9942e", 0.8, 0); disc(e, k("#8fe0ff"), 1.15, 0.25, 0.1); disc(e, k("#d6f4ff"), 0.95, 0.18, 0.06)
        for x, z, a in ((-0.35, 0.35, 0.2), (0.35, -0.4, -0.3)): q = empty((x, -0.1, z), (0, a, 0), 0.85, e); ball(g, (0, 0, 0), (0.55, 0.2, 0.36), q); tube(g, (0.35, 0, 0.15), (0.6, 0, 0.62), 0.17, 0.15, q); ball(g, (0.72, 0, 0.68), (0.22, 0.16, 0.15), q); tube(g, (-0.4, 0, 0), (-0.95, 0, 0.1), 0.18, 0.05, q); [tube(g, (d, 0, -0.2), (d, 0, -0.5), 0.14, 0.13, q) for d in (-0.25, 0.25)]
        ball(k("#c9201c", 0.15, 1), (0.6, 0.05, 0.6), (0.24, 0.12, 0.2), e)
    def mister(e): cyl(e, mat("#7fd8b0", 0.08, coat=1), -1.2, 0.0, 0.62); ball(mat("#7fd8b0", 0.08, coat=1), (0, 0, 0), (0.62, 0.62, 0.35), e); cyl(e, W(), 0.25, 0.7, 0.22); rb(W(), (0.15, 0, 0.85), (1.1, 0.4, 0.4), 0.1, parent=e); tube(W(), (0.35, 0, 0.6), (0.5, 0, 0.1), 0.09, 0.08, e); [ball(mat("#8fdcff", 0.05, coat=1), (0.95 + i * 0.16, -0.1, 0.85 + (i % 3 - 1) * 0.16 * (i + 1) / 2), 0.07, e) for i in range(4)]; ball(k("#2f9a45"), (0, -0.6, -0.6), (0.32, 0.06, 0.18), e, (0, -0.6, 0))
    def ducttape(e): m = k("#a8b0ba", 0.3); [shape("donut", m, (0, d, 0), (1.5, 1.5, 1.0), Z, e) for d in (-0.2, 0, 0.2)]; shape("ring", k("#c99a60", 0.8, 0), (0, -0.28, 0), (1.05, 1.05, 2), Z, e); rb(m, (0.75, 0, -0.95), (0.9, 0.5, 0.08), 0.02, (0, 0.2, 0), e)
    def juice(e): cyl(e, mat("#5fb52e", 0.08, coat=1), -1.1, 0.55, 0.5, 0.68); cyl(e, k("#a8e05f"), 0.5, 0.62, 0.69); tube(W(), (0.1, 0, 0.4), (0.45, 0, 1.45), 0.08, 0.08, e); ball(k("#2f8f3f"), (-0.3, -0.1, 0.85), (0.22, 0.08, 0.38), e, (0, -0.4, 0)); rb(W(), (0, -0.56, -0.3), (0.8, 0.14, 0.5), 0.04, parent=e); say(e, "$19", "#2f7a3a", -0.66, -0.3, 0.42, 0.7)
    def energygel(e): rb(k("#ff3d8a", 0.2, 1), (0, 0, -0.15), (1.2, 0.4, 2.0), 0.12, parent=e, taper=1.15); rb(mat("#d8dee6", 0.2, 1), (0.1, 0, 1.0), (0.6, 0.2, 0.4), 0.05, (0, 0.3, 0), e); rb(k("#d4ff2e"), (0, -0.2, 0.1), (1.1, 0.1, 0.62), 0.03, parent=e); say(e, "GOO", "#1c1b22", -0.27, 0.1, 0.52, 0.95); ball(k("#ffb0d0", 0.05, 1), (0.35, -0.05, 1.3), (0.18, 0.14, 0.22), e)
    def shaken(e): m = mat("#ff8a1f", 0.05, coat=1); cyl(e, m, -1.3, 0.5, 0.62); ball(m, (0, 0, 0.5), (0.62, 0.62, 0.5), e); cyl(e, m, 0.8, 1.15, 0.22); cyl(e, W(), 1.15, 1.42, 0.28); cyl(e, k("#e0301e"), -0.75, 0.2, 0.65); say(e, "SHAKEN", "#ffffff", -0.67, -0.28, 0.44, 1.1); [ball(k("#ffe0a8"), (x, -0.5, z), 0.06, e) for x, z in ((-0.3, 0.5), (0.2, 0.62), (0.0, 0.4), (0.35, -1.0), (-0.25, -1.1))]
    L = dict(locals())
    return {n: L[n] for n in "burrito eyeliner puffs tea dough icepack coffee nuggets mister ducttape juice energygel shaken".split()}
