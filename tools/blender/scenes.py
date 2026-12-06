"""The other five poster scenes (the food court is mall.py). Then run tools/poster.py on the result.
blender -b --factory-startup --python tools/blender/scenes.py -- bedroom|yard|rink|gym|office out.png 2400 1350 140"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
which, out, w, h, spp = sys.argv[sys.argv.index("--") + 1:]
reset()
U, C = R.uniform, R.choice
S = shape
NEON = ["#ff3d9a", "#25e6ff", "#ffe14a", "#8dff5a", "#ff8a2b", "#b07bff"]
CHROME, BRASS, WHITE, DARK = mat("#c9d0da", 0.15, 1), mat("#e0aa45", 0.22, 1), mat("#fbf6ea", 0.45), mat("#1d1c26", 0.4)


def box(c, x, y, z, a, b, d, rot=(0, 0, 0), p=None, kind="box"): return S(kind, mat(c, 0.55) if isinstance(c, str) else c, (x, y, z), (a, b, d), rot, p)
def words(t, c, x, y, z, size, width=None, font="impact", rot=0, glow=0.0, p=None, tilt=0): return text(t, mat(c, 0.5, glow=glow), (x, y, z), size, (pi / 2, tilt, rot), font, 0.01, width, p)
def neon(c, pts, r=0.05, p=None, glow=7): [bar(mat(c, glow=glow), pts[i], pts[i + 1], r, p) for i in range(len(pts) - 1)]


def cloud(x, y, z, s, tint="#fff4ea", n=110):
    for i in range(n): a, r = U(0, 6.3), U(0, 1) ** 0.6; S("ball", mat(tint, 0.9), (x + math.cos(a) * r * 2.2 * s, y + U(-0.5, 0.5) * s, z + abs(math.sin(a)) * r * 0.8 * s), U(0.35, 1.15) * s)


def tree(x, y, z, h, s, cols=("#2f8f3f", "#5bb548", "#1c6b3c"), n=230, blossoms=None, leaf=0.75):
    bar(mat("#7a4f30", 0.9), (x, y, z), (x, y, z + h), 0.16 * s)
    for i in range(6): a = i * 1.05; bar(mat("#7a4f30", 0.9), (x, y, z + h * 0.75), (x + math.cos(a) * 1.1 * s, y + math.sin(a) * 1.1 * s, z + h + 0.5 * s), 0.07 * s)
    g = [mat(c, 0.6) for c in cols]
    for i in range(n): a, b, r = U(0, 6.3), U(-0.6, 1.57), U(0.65, 1); S("ball", (blossoms if blossoms and i % 5 == 0 else g[i % 3]), (x + math.cos(a) * math.cos(b) * r * 1.8 * s, y + math.sin(a) * math.cos(b) * r * 1.8 * s, z + h + 0.7 * s + math.sin(b) * r * 1.4 * s), (U(0.4, 0.8) * s * leaf, U(0.4, 0.8) * s * leaf, U(0.15, 0.3) * s * leaf), (U(0, 3), U(0, 3), 0))


def potted(x, y, z, s, kind=0, pot="#d9694a"):
    S("cup", mat(pot, 0.5), (x, y, z + 0.3 * s), (0.8 * s, 0.8 * s, 0.6 * s))
    if kind == 0: bush(x, y, z + 0.8 * s, 0.8 * s, 40)
    else: [put(frond(mat(C(["#2f8f3f", "#4fae45", "#7cc04f"]), 0.45)), (x, y, z + 0.6 * s), U(0.4, 0.62) * s, (0, U(-1.0, -0.2), i * 2.4)) for i in range(13)]


def lights(a, b, n, sag, cols=("#ffd27a",), r=0.09, glow=8):
    a, b = Vector(a), Vector(b); last = a
    for i in range(1, n + 1):
        t = i / n; p = a.lerp(b, t); p.z -= sag * 4 * t * (1 - t); bar(DARK, last, p, 0.012); last = p
        i < n and S("ball", mat(cols[i % len(cols)], glow=glow), (p.x, p.y, p.z - r), (r * 1.6, r * 1.6, r * 2.2))


def clutter(x0, x1, y, z, deep=0.3, tall=(0.15, 0.5), p=None, kinds=("box", "rbox", "cyl", "ball", "cup")):
    x = x0
    while x < x1 - 0.1: q = U(0.1, 0.4); t = U(*tall); S(C(kinds), mat(C(LOUD), 0.4), (x + q / 2, y, z + t / 2), (q, deep, t), parent=p); x += q + U(0.01, 0.08)


def books(x0, x1, y, z, p=None):
    x = x0
    while x < x1: q = U(0.04, 0.1); t = U(0.28, 0.45); S("box", mat(C(LOUD + ["#23204a", "#0f5f66", "#8a1f5a"]), 0.6), (x + q / 2, y, z + t / 2), (q * 0.93, 0.28, t), (0, U(-0.03, 0.03), 0), p); x += q


def tv(x, y, z, s, turn=0, pic="#25b5d6"):
    e = empty((x, y, z), (0, 0, turn), s); box("#d9caa9", 0, 0, 0.5, 1.3, 0.9, 1.0, p=e, kind="rbox"); box(mat(pic, 0.2, glow=2), 0, -0.45, 0.55, 1.0, 0.05, 0.74, p=e); [S(C(["box", "ball"]), mat(C(NEON), glow=2.5), (U(-0.35, 0.35), -0.49, U(0.3, 0.8)), (U(0.08, 0.2), 0.02, U(0.08, 0.16)), parent=e) for _ in range(7)]; return e


def poster(t, bg, fg, x, y, z, a, b, rot=0, tilt=0, art="ball"):
    e = empty((x, y, z), (0, tilt, rot)); box(bg, 0, 0, 0, a, 0.02, b, p=e)
    for i in range(5): S(art, mat(C(LOUD), 0.5), (U(-0.28, 0.28) * a, -0.02, U(-0.05, 0.3) * b), (U(0.15, 0.4) * a, 0.02, U(0.12, 0.3) * b), (0, U(0, 3), 0), e)
    words(t, fg, 0, -0.04, -0.33 * b, 0.2 * b, a * 0.9, C(["impact", "black", "comic"]), p=e)


def bedroom():
    W, D, H = 7.2, 10, 7.4
    for j in range(38): box(("#c88a55", "#b87a48", "#d29a62")[j % 3], -W + 0.2 + j * 0.39, D / 2 - 4, -0.05, 0.38, D + 12, 0.1)
    wall = [mat("#6fc3cf", 0.8), mat("#86d2da", 0.8)]
    for j in range(36): S("box", wall[j % 2], (-W + 0.2 + j * 0.4, D, H / 2), (0.4, 0.1, H)) if abs(-W + 0.2 + j * 0.4) > 2.15 else (S("box", wall[j % 2], (-W + 0.2 + j * 0.4, D, 1.1), (0.4, 0.1, 2.2)), S("box", wall[j % 2], (-W + 0.2 + j * 0.4, D, 6.7), (0.4, 0.1, 1.6)))
    for s in (-1, 1): [S("box", wall[j % 2], (s * W, -8 + j * 0.4, H / 2), (0.1, 0.4, H)) for j in range(46)]; box(WHITE, s * (W - 0.08), 1, 0.2, 0.08, 18, 0.4); box("#ff8fb8", s * (W - 0.06), 1, 5.9, 0.06, 18, 0.5); [S("ball", mat(NEON[j % 6], 0.5), (s * (W - 0.1), -7 + j * 0.8, 5.9), (0.06, 0.34, 0.34)) for j in range(22)]
    box("#ff8fb8", 0, D - 0.07, 5.9, W * 2, 0.06, 0.5); [S("ball", mat(NEON[j % 6], 0.5), (-W + 0.5 + j * 0.8, D - 0.1, 5.9), (0.34, 0.06, 0.34)) for j in range(18)]; box(WHITE, 0, D - 0.1, 0.2, W * 2, 0.08, 0.4)
    box("#3a3f8f", 0, 1, H, W * 2, 19, 0.1)
    star = raw("star", [(math.sin(k * pi / 5) * (1 if k % 2 == 0 else 0.42), math.cos(k * pi / 5) * (1 if k % 2 == 0 else 0.42), 0) for k in range(10)] + [(0, 0, 0)], [(k, (k + 1) % 10, 10) for k in range(10)], mat("#c9ff9a", glow=1.8))
    for j in range(130): put(star, (U(-W, W), U(-3, D), H - 0.08), U(0.1, 0.34), (0, 0, U(0, 6)))
    # window and the street outside
    for x in (-2.0, 0, 2.0): box(WHITE, x, D - 0.05, 4.05, 0.16, 0.2, 3.8)
    for z in (2.2, 4.05, 5.9): box(WHITE, 0, D - 0.05, z, 4.2, 0.2, 0.16)
    for s in (-1, 1): [bar(mat("#ffd23f" if j % 2 else "#ff7a59", 0.8), (s * (2.1 + j * 0.17), D - 0.35 - (j % 2) * 0.1, 6.2), (s * (2.25 + j * 0.1), D - 0.35 - (j % 2) * 0.1, 1.9), 0.11) for j in range(8)]
    bar(BRASS, (-3.8, D - 0.3, 6.25), (3.8, D - 0.3, 6.25), 0.06); box("#6fb85a", 0, 34, -0.4, 70, 46, 0.1); box("#8a8f9a", 0, 21, -0.3, 70, 3, 0.1)
    for j in range(7): x = -10 + j * 3.5; box(C(["#f2c7a0", "#f7e3b0", "#c8dfe8", "#f0b0b0"]), x, 27, 1.2, 2.7, 2, 3); S("cone", mat("#a8483a", 0.8), (x, 27, 3.3), (4.2, 3.2, 1.5), (0, 0, pi / 4)); box(mat("#ffe6a0", glow=2), x, 25.9, 1.4, 0.8, 0.1, 0.8)
    for x in (-6, -2.5, 3, 7): tree(x, 24, -0.3, 2.2, 1.0, n=60)
    cloud(-5, 60, 8, 2.2, "#fff0e8"); cloud(5, 62, 11, 1.9, "#fff0e8"); box(WHITE, 0, D - 0.45, 1.95, 4.6, 0.7, 0.12); clutter(-2, 2, D - 0.5, 2.02, 0.25, (0.2, 0.6)); [S("cyl", mat(c, 0.1, glow=2.6), (x, D - 0.55, 2.55), (0.26, 0.26, 0.8)) for x, c in ((-1.7, "#ff3d9a"), (1.75, "#8dff5a"))]
    # bunk bed
    bx, by = -4.9, 5.2; red = mat("#e0452f", 0.3, coat=0.4)
    for x in (-1.5, 1.5): [box(red, bx + x, by + y, 2.4, 0.2, 0.2, 4.8) for y in (-2.4, 2.4)]
    for z, c, d in ((1.0, "#7a4fe0", "#ffd23f"), (3.4, "#ff5f9a", "#25c7c0")):
        box(red, bx, by, z - 0.25, 3.1, 5, 0.25); box(WHITE, bx, by, z, 2.8, 4.7, 0.35, kind="rbox"); box(c, bx, by - 0.5, z + 0.12, 3.0, 3.6, 0.35, kind="rbox"); [S("cyl", mat(C([d, "#ffffff", "#ff7a59"]), 0.8), (bx - 1.2 + (j % 5) * 0.6, by - 2 + (j // 5) * 0.65, z + 0.3), (0.4, 0.4, 0.03)) for j in range(30)]; [S("ball", mat(C([d, "#ffffff"]), 0.8), (bx + 1.52, by - 2.1 + j * 0.45, z + 0.06), (0.04, 0.28, 0.28)) for j in range(8)]; box(WHITE, bx, by + 1.8, z + 0.4, 2, 0.9, 0.4, kind="rbox")
        for j in range(8): c2 = mat(C(["#c98a4a", "#ff9ad0", "#f4f0e6", "#8fd67a", "#8a94a2"]), 0.9); x, y = bx + U(-0.2, 1.2), by - 1.9 + j * 0.46; S("ball", c2, (x, y, z + 0.55), (0.4, 0.4, 0.5)); S("ball", c2, (x, y - 0.05, z + 0.92), 0.36); [S("ball", c2, (x + q * 0.14, y, z + 1.08), 0.15) for q in (-1, 1)]; [S("ball", DARK, (x + q * 0.07, y - 0.22, z + 0.95), 0.05) for q in (-1, 1)]
    bar(red, (bx + 1.6, by - 2.5, 4.5), (bx + 1.6, by + 1.5, 4.5), 0.07); [bar(red, (bx + 1.7 + s * 0.02, by - 2.4 + s * 0.8, 0), (bx + 1.7, by - 2.4 + s * 0.8, 4.4), 0.07) for s in (0, 1)]; [bar(red, (bx + 1.7, by - 2.4, 0.5 + j * 0.55), (bx + 1.7, by - 1.6, 0.5 + j * 0.55), 0.05) for j in range(7)]; person(bx + 0.5, by - 1.2, 2.75, 0.9, "sit")
    # posters and the banner
    for t, b, f, x, z, a, d, q in (("SUPER SAD", "#23204a", "#ff5f9a", -3.3, 4.6, 1.0, 1.5, 0.05), ("NU WAVEZ", "#ffd23f", "#23204a", 3.4, 4.7, 1.1, 1.5, -0.06), ("5 GUYS NAMED KYLE", "#25b5d6", "#ffffff", 4.75, 4.5, 1.2, 1.7, 0.04), ("UFO CLUB", "#12332a", "#8dff5a", 6.2, 4.7, 1.0, 1.4, -0.03), ("LAVA!", "#e0301e", "#ffe14a", -4.6, 4.7, 1.1, 1.5, -0.05), ("MATH", "#f4f0e6", "#2b7fd6", -6.1, 4.6, 1.2, 1.6, 0.04)): poster(t, b, f, x, D - 0.1, z, a, d, 0, q)
    for t, b, f, y, z in (("SKATE OR NAP", "#ff6a2b", "#ffffff", 0.2, 4.3), ("HORSES!", "#8fd67a", "#23204a", 2.2, 4.5), ("LASER CATS", "#7a4fe0", "#ffe14a", 4.2, 4.2), ("BAND TOUR 1998", "#1d1c26", "#ff3d9a", 6.4, 4.5)): poster(t, b, f, W - 0.1, y, z, 1.5, 1.9, pi / 2 * -1, U(-0.06, 0.06))
    for t, y, z in (("KEEP OUT", -0.6, 4.4), ("DINOSAURS", 1.6, 5.0)): poster(t, "#ffe14a", "#e0301e", -W + 0.1, y, z, 1.5, 1.6, pi / 2, 0.05)
    box("#ffffff", 0.4, D - 1.0, 6.75, 6.2, 0.04, 0.85); words("MOM & DAD'S GYM", "#e0301e", 0.4, D - 1.05, 6.74, 0.72, 5.8, "comic"); lights((-W, 2.5, 6.9), (W, 2.5, 6.9), 26, 0.7, NEON, 0.1); lights((-W, 7, 6.6), (W, 7, 6.6), 26, 0.4, NEON, 0.08)
    # rug, treadmill, bike, weights
    for j, c in enumerate(("#7a4fe0", "#25b5d6", "#8fd67a", "#ffd23f", "#ff7a59", "#ff5f9a")): S("cyl", mat(c, 0.95), (0, 3.4, 0.01 + j * 0.008), (5.6 - j * 0.85, 5.6 - j * 0.85, 0.02))
    e = empty((2.9, 4.8, 0), (0, 0, 0.5)); box(DARK, 0, 0, 0.3, 1.5, 3.4, 0.35, p=e, kind="rbox"); box("#3a3f4a", 0, -0.2, 0.5, 1.05, 2.8, 0.05, p=e); [bar(CHROME, (s * 0.7, 1.3, 0.3), (s * 0.7, 1.6, 2.5), 0.07, e) for s in (-1, 1)]; box(DARK, 0, 1.55, 2.6, 1.7, 0.25, 0.75, p=e, kind="rbox"); words("0.0 MILES", "#ff5a3a", 0, 1.38, 2.65, 0.3, 1.3, "black", glow=4, p=e)
    for j in range(7): q = -0.75 + j * 0.25; box(LOUD[j], q, 1.2, 2.25 - (j % 3) * 0.1, 0.22, 0.1, 1.1 + (j % 3) * 0.25, (0, 0.06 * (j % 3), 0), e)
    e = empty((5.6, 3.2, 0), (0, 0, 0.9)); S("ring", CHROME, (0, 0.7, 0.75), (1.4, 1.4, 1.4), (0, pi / 2, 0), e); S("cyl", mat("#ff5f9a", 0.3), (0, 0.7, 0.75), (1.1, 1.1, 0.1), (0, pi / 2, 0), e); neon("#ffffff", [(0, 0.7, 0.75), (0, 0.5, 2.2)], 0.07, e, 0); neon("#ffffff", [(0, 0.7, 0.75), (0, -0.7, 0.7), (0, -0.8, 1.7)], 0.07, e, 0); S("ball", DARK, (0, -0.8, 1.8), (0.4, 0.7, 0.18), parent=e); bar(DARK, (-0.45, 0.5, 2.2), (0.45, 0.5, 2.2), 0.06, e)
    for z in (0.5, 1.15, 1.8):
        box(CHROME, 5.6, 8.6, z - 0.2, 2.8, 0.6, 0.08)
        for j in range(7): x = 4.4 + j * 0.4; c = mat(NEON[(j + int(z * 2)) % 6], 0.35); [S("cyl", c, (x, 8.4 + q * 0.26, z), (0.34, 0.34, 0.18), (pi / 2, 0, 0)) for q in (-1, 1)]; bar(CHROME, (x, 8.2, z), (x, 8.7, z), 0.04)
    S("ball", mat("#b07bff", 0.2, coat=0.6), (1.1, 6.9, 0.85), 1.7); S("ball", mat("#25c7c0", 0.2, coat=0.6), (3.6, 7.8, 0.6), 1.2); e = person(0.6, 4.6, 0, 0.2, "wave", 1.75); box("#ff3d9a", 0, -0.04, 1.75, 0.27, 0.3, 0.06, p=e)
    # more of everything: posters, toys on shelves, things hanging up, and what your parents did with the rest
    for j in range(12): poster(["GRUNGE CAT", "SURF", "MOON BOOTS", "DANCE!", "BIKES", "NO FEAR-ISH", "KYLE", "TURBO", "ALIENS", "DOLPHINS", "ROCK CAMP", "TOP SECRET"][j], C(["#23204a", "#ff5f9a", "#ffd23f", "#19a59a", "#e0301e", "#f4f0e6"]), C(["#ffffff", "#8dff5a", "#1d1c26"]), (-1 if j < 6 else 1) * (W - 0.12), 0.2 + (j % 6) * 1.6, 2.6 if j > 5 else 5.0, 1.2, 1.4, (1 if j < 6 else -1) * pi / 2, U(-0.09, 0.09), C(["ball", "box", "cone"]))
    e = empty((W - 0.4, 5.6, 0), (0, 0, -pi / 2)); box(WHITE, 0, 0, 3.35, 8, 0.55, 0.08, p=e); clutter(-3.9, 3.9, 0, 3.4, 0.3, (0.2, 0.6), e); clutter(-W + 0.4, -2.6, D - 0.4, 3.35, 0.3, (0.2, 0.6)); box(WHITE, -5, D - 0.4, 3.3, 4.4, 0.5, 0.08); clutter(2.5, 6.9, D - 0.4, 5.48, 0.3, (0.12, 0.3)) if False else None
    for j in range(13): x, y, z = C((-1, 1)) * U(3.2, 6.4), U(4.5, 9), U(5.6, 6.6); c = C(NEON); bar(WHITE, (x, y, z), (x, y, H), 0.008); q = empty((x, y, z), (U(-0.3, 0.3), U(-0.3, 0.3), U(0, 6)), U(0.7, 1)); (S("ball", mat(c, 0.5), (0, 0, 0), 0.6, parent=q), S("ring", mat("#ffe9a8", 0.5), (0, 0, 0), (0.95, 0.95, 1.2), (0.4, 0, 0), q)) if j % 2 else (box(c, 0, 0, 0, 1.2, 0.22, 0.2, p=q, kind="rbox"), box("#f4f0e6", 0.1, 0, 0.1, 0.3, 1.5, 0.05, p=q), box("#f4f0e6", -0.5, 0, 0.1, 0.18, 0.5, 0.04, p=q), box("#e0301e", -0.52, 0, 0.22, 0.2, 0.04, 0.3, p=q))
    [put(raw(f"flag{j % 6}", [(0, 0, 0), (0.5, 0, 0), (0.25, 0, -0.6)], [(0, 1, 2)], mat(NEON[j % 6], 0.7)), (-W + 0.2 + j * 0.56, 8.6, 6.95)) for j in range(26) if not 7 < j < 19]
    for x, y, t, a, q in ((2.5, 6.6, "DONATE", 0.1, 1.3), (6.0, 5.6, "DONATE?", -0.5, 1.4), (-2.6, 5.2, "ATTIC", -0.12, 1.2), (4.8, 0.9, "TAPES", -0.1, 0)):
        if not q: continue
        e = empty((x, y, 0), (0, 0, a), q); box("#c99a60", 0, 0, 0.45, 1.3, 1, 0.9, p=e); words(t, "#4a2f18", 0, -0.52, 0.45, 0.34, 1.1, "comic", p=e); [box("#b5854c", s * 0.78, 0, 0.95, 0.5, 0.95, 0.03, (0, s * 0.5, 0), e) for s in (-1, 1)]
        for j in range(9): S(C(["ball", "rbox", "cyl", "cone", "donut"]), mat(C(LOUD), 0.4), (U(-0.5, 0.5), U(-0.35, 0.35), U(0.9, 1.2)), U(0.25, 0.45), (U(0, 3), U(0, 3), 0), e)
        b = mat("#c98a4a", 0.9); S("ball", b, (0.1, -0.1, 1.2), (0.5, 0.45, 0.55), parent=e); S("ball", b, (0.1, -0.12, 1.62), 0.46, parent=e); [S("ball", b, (0.1 + k * 0.18, -0.1, 1.83), 0.17, parent=e) for k in (-1, 1)]; [S("ball", DARK, (0.1 + k * 0.09, -0.35, 1.66), 0.06, parent=e) for k in (-1, 1)]
    e = person(5.0, 2.75, 0.75, 0.9, "sit", 1.6); person(3.2, 4.2, 0.5, 2.7, "walk", 1.6)
    # telly corner, desk, shelf, floor mess
    box("#b87a48", -2.1, 8.9, 0.6, 2.2, 1.1, 1.2); tv(-2.1, 8.7, 1.2, 1.25, 0.1); box("#8a94a2", -1.3, 7.7, 0.12, 0.8, 0.6, 0.2); [neon("#222222", [(-1.3, 7.5, 0.1), (-1.0 + s * 0.8, 6.6, 0.06), (-0.8 + s * 1.2, 5.6, 0.08)], 0.02, None, 0) for s in (-1, 0.4)]
    for z in (2.3, 3.0): box(WHITE, 3.4, D - 0.3, z, 2.2, 0.45, 0.07)
    [(S("cone", BRASS, (2.5 + j * 0.3, D - 0.35, 2.55), (0.2, 0.2, 0.36), (pi, 0, 0)), S("ball", BRASS, (2.5 + j * 0.3, D - 0.35, 2.8), 0.16)) for j in range(7)]; books(2.4, 4.4, D - 0.35, 3.04)
    for c, x, y in (("#ff7a59", -2.5, 3.1), ("#25c7c0", 2.0, 1.5)): S("ball", mat(c, 0.9), (x, y, 0.4), (1.8, 1.8, 1.15)); S("ball", mat(c, 0.9), (x, y + 0.5, 0.8), (1.5, 0.9, 1.2))
    for j in range(120): S(C(["box", "rbox", "ball", "cyl"]), mat(C(LOUD), 0.4), (U(-4, 6), U(-1.5, 8), 0.12), (U(0.08, 0.3), U(0.08, 0.3), U(0.04, 0.2)), (0, 0, U(0, 3)))
    for j in range(20): a = j / 20 * 2 * pi; box("#7a4a2a", math.cos(a) * 3.2, 3.4 + math.sin(a) * 3.2, 0.03, 0.1, 0.5, 0.04, (0, 0, a + pi / 2)); (j < 4) and (box(("#e0301e", "#2b7fd6", "#ffc21f", "#34c759")[j], math.cos(a - 1.9) * 3.2, 3.4 + math.sin(a - 1.9) * 3.2, 0.35, 0.8, 0.45, 0.5, (0, 0, a - 1.9 + pi / 2), kind="rbox"))
    sky([(0, "#ffa860"), (0.08, "#f0708a"), (0.2, "#8a6ae0"), (0.6, "#3a6fe0")], 0.8); light("SUN", (0, 0, 30), 6, "#ffc890", 0.03, target=(3, -22, 8)); light("AREA", (0, -4, 6.5), 700, "#ffe8d0", 7, target=(0, 6, 2)); light("POINT", (-2, 7, 6), 160, "#ff9ad0", 0.6); light("POINT", (4, 5, 6), 160, "#ffe0a0", 0.6); light("POINT", (-5, 4.5, 2.8), 40, "#b07bff", 0.4)
    camera((0.2, -6.4, 4.2), (0, 8, 3.7), 23)


def yard():
    box("#5fae45", 0, 14, -0.05, 60, 60, 0.1); g = [mat(c, 0.7) for c in ("#4f9a38", "#79c24e", "#3c8430", "#a3d65c")]; blade = raw("tuft", [v for i in range(7) for v in ((i * 0.05 - 0.2, (i % 3) * 0.05, 0), (i * 0.05 - 0.15, (i % 3) * 0.05, 0), (i * 0.05 - 0.18 + (i - 3) * 0.03, (i % 3) * 0.05, 0.24 + (i % 2) * 0.1))], [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(7)], g[0])
    meshes = [raw("tuft%d" % k, [tuple(v.co) for v in blade.vertices], [tuple(p.vertices) for p in blade.polygons], g[k]) for k in range(4)]
    for j in range(9000): y = -6 + 27 * U(0, 1) ** 1.6; put(meshes[j % 4], (U(-1, 1) * (8 + y * 0.8), y, 0), U(0.7, 1.4), (0, 0, U(0, 3)))
    for j in range(260): y = U(-4, 20); S("ball", mat(C(["#ffffff", "#ffe14a", "#ff9ad0"]), 0.6), (U(-14, 14), y, 0.25), 0.1)
    # fence, neighbours, hills
    for j in range(110): box(("#d99a5a", "#c98848", "#e6ad6c")[j % 3], -22 + j * 0.4, 21, 1.1, 0.36, 0.08, 2.2 + (j % 2) * 0.06)
    for s in (-1, 1): [box(("#d99a5a", "#c98848", "#e6ad6c")[j % 3], s * 15.5, 2 + j * 0.4, 1.1, 0.08, 0.36, 2.2) for j in range(48)]
    for j in range(11):
        x = -25 + j * 5; y = 27 + (j % 2) * 5; c = C(["#f7dfb0", "#c8dfe8", "#f2b8a0", "#e0e8c0", "#f4f0e6"]); box(c, x, y, 2.4, 4, 3.4, 4.8); S("cone", mat(C(["#a8483a", "#5a6a8a", "#7a4f3a"]), 0.8), (x, y, 5.7), (6.4, 5.6, 2.1), (0, 0, pi / 4)); box("#b0604a", x + 1, y, 6.2, 0.5, 0.5, 1.5); [(box(mat("#ffe39a", glow=2.2), x + q, y - 1.75, 3.2, 0.8, 0.06, 1.0), box(WHITE, x + q, y - 1.8, 3.2, 0.07, 0.06, 1.0)) for q in (-1, 1)]
        tree(x + 2.6, y - 2, 0, 3.2, 1.2, n=260, leaf=0.55)
    for x, y, r, c in ((-32, 95, 34, "#6f9ac8"), (8, 105, 44, "#8a8fd0"), (45, 92, 32, "#6f9ac8"), (-10, 70, 22, "#5fa88a"), (30, 66, 20, "#5fa88a")): S("ball", mat(c, 1), (x, y, -2), (r * 2, r, r * 0.62))
    S("ball", mat("#ffe9a8", glow=3.5), (7, 130, 21), 15); [cloud(x, 110, z, s, c) for x, z, s, c in ((-34, 34, 6, "#ffd0c0"), (-6, 43, 5, "#ffe0d0"), (32, 38, 7, "#ffc0b8"), (52, 26, 5, "#ffd0c0"), (-55, 22, 6, "#ffc0b8"))]
    # the house, on the left
    e = empty((-12.4, 11, 0)); [box(("#f7efe0", "#ebe0cc")[j % 2], 0, 0, 0.16 + j * 0.33, 6, 11, 0.32, p=e) for j in range(20)]; box("#b5523f", 0.4, 0, 6.9, 8, 12.4, 0.35, (0, 0.25, 0), e)
    box(mat("#ffdf95", glow=1.8), 3.02, -1.5, 1.5, 0.06, 4.4, 2.8, p=e); [box(WHITE, 3.1, -3.7 + j * 1.47, 1.5, 0.1, 0.12, 2.9, p=e) for j in range(4)]; box("#c98848", 4.4, -1.5, 0.15, 3, 7, 0.3, p=e)
    for y in (-3.4, 0.6, 3.6): box(mat("#ffdf95", glow=2), 3.02, y, 4.9, 0.06, 1.5, 1.6, p=e); box(WHITE, 3.1, y, 4.9, 0.08, 0.1, 1.7, p=e); box(WHITE, 3.1, y, 4.9, 0.08, 1.6, 0.1, p=e); box("#3f8f8a", 3.1, y - 1, 4.9, 0.06, 0.4, 1.8, p=e); box("#3f8f8a", 3.1, y + 1, 4.9, 0.06, 0.4, 1.8, p=e); bush(3.4, y, 4.0, 0.6, 26, mat("#ff5f9a", 0.5), e)
    # trampoline, mid-air kids
    tx, ty = 0, 9.6; S("cyl", mat("#23242e", 0.6), (tx, ty, 1.25), (6, 6, 0.06)); S("donut", mat("#2b7fd6", 0.4), (tx, ty, 1.28), (6.2, 6.2, 0.5)); [bar(CHROME, (tx + math.cos(j * 0.785) * 3, ty + math.sin(j * 0.785) * 3, 0), (tx + math.cos(j * 0.785) * 3, ty + math.sin(j * 0.785) * 3, 1.3), 0.07) for j in range(8)]
    for x, z, r, q in ((-1.6, 3.6, 0.5, "wave"), (0.5, 5.6, -0.4, "walk"), (1.9, 3.0, 0.3, "wave")): p = person(x, ty, z, U(-0.4, 0.4), q, 1.35); p.rotation_euler.y = r
    S("ball", mat("#ffd23f", 0.5), (-0.4, ty, 1.5), (0.9, 0.5, 0.45)); words("NO MORE THAN 1 AT A TIME", "#e0301e", 0, 6.35, 0.75, 0.36, 3.6, "black"); box("#fff6dc", 0, 6.4, 0.75, 3.9, 0.04, 0.55)
    # pool with slide
    px, py = 7.6, 12.4; S("cyl", mat("#3fa8d8", 0.5), (px, py, 0.8), (7.6, 7.6, 1.6)); S("cyl", mat("#38d0ee", 0.05, coat=1, glow=0.5), (px, py, 1.57), (7.2, 7.2, 0.1)); S("ring", WHITE, (px, py, 1.62), (7.5, 7.5, 3)); [box(WHITE, px + math.cos(j * 0.393) * 3.82, py + math.sin(j * 0.393) * 3.82, 0.8, 0.25, 0.12, 1.65, (0, 0, j * 0.393 + pi / 2)) for j in range(16)]
    [(S("donut", mat(c, 0.3), (px + a, py + b, 1.72), 1.25), person(px + a, py + b, 1.0, U(-1, 1), "wave", 1.1)) for a, b, c in ((-1.8, -1.2, "#ff5f9a"), (0.6, -2, "#ffd23f"), (1.8, 0.4, "#8dff5a"), (-0.6, 1.2, "#ff8a2b"))]
    last = None
    for j in range(15): t = j / 14; p = Vector((px + 3.6 - t * 3.2, py + 4.4 - math.sin(t * 2.2) * 2.2, 5.2 - t * 3.4)); last and bar(mat("#ff5f3a", 0.2, coat=0.6), last, p, 0.5); last = p
    [bar(CHROME, (px + 3.6 + s * 0.4, py + 4.6, 0), (px + 3.6 + s * 0.4, py + 4.6, 5.2), 0.07) for s in (-1, 1)]; person(px + 3.6, py + 4.4, 5.0, 0, "wave", 1.2)
    # treehouse
    tx, ty = -6.6, 15.5; tree(tx, ty, 0, 6.6, 2.5, n=2600, leaf=0.34); bar(mat("#7a4f30", 0.9), (tx, ty, 0), (tx, ty, 7), 0.75); box("#c98848", tx, ty - 1, 4.2, 4.4, 3.6, 0.2); [box(("#e6ad6c", "#d99a5a")[j % 2], tx - 1.6 + j * 0.4, ty - 2.4, 5.2, 0.38, 0.1, 1.9) for j in range(9) if j not in (3, 4, 5)]; box("#d99a5a", tx, ty - 2.35, 5.9, 3.4, 0.1, 0.5); [box("#e0452f", tx + s * 1.0, ty - 1.2, 6.7, 2.5, 3.4, 0.14, (0, s * 0.5, 0)) for s in (-1, 1)]; person(tx, ty - 2.0, 4.3, 0, "wave", 1.1)
    box("#ffffff", tx + 0.1, ty - 2.85, 3.75, 2.6, 0.05, 0.55); words("NO PARENTS", "#e0301e", tx + 0.1, ty - 2.9, 3.75, 0.42, 2.4, "comic"); [bar(mat("#a8744c"), (tx - 1.1, ty - 2.9, 0.4 + j * 0.45), (tx - 0.5, ty - 2.9, 0.4 + j * 0.45), 0.05) for j in range(8)]; S("donut", DARK, (tx + 3.4, ty - 2.4, 1.2), 1.4, (pi / 2, 0, 0.4)); bar(mat("#e6cfa0"), (tx + 3.4, ty - 2.4, 1.8), (tx + 3.2, ty - 1.4, 7.5), 0.05)
    # swings
    for x in (0.5, 5.2): [bar(mat("#e0301e", 0.3), (x, 18.5, 4), (x, 18.5 + s * 1.5, 0), 0.1) for s in (-1, 1)]
    bar(mat("#ffd23f", 0.3), (0.5, 18.5, 4), (5.2, 18.5, 4), 0.12)
    for x, a in ((1.7, 0.6), (2.9, -0.5), (4.1, 0.9)): y, z = 18.5 + math.sin(a) * 2.8, 4 - math.cos(a) * 2.8; [bar(CHROME, (x + s * 0.25, 18.5, 4), (x + s * 0.25, y, z), 0.025) for s in (-1, 1)]; person(x, y, z - 0.75, 0, "sit", 1)
    # grill, table, washing line, flamingos, sprinkler, lights
    S("ball", mat("#d8281f", 0.2, coat=0.6), (-6.6, 6.4, 1.3), (1.5, 1.5, 1.1)); [bar(DARK, (-6.6, 6.4, 1.1), (-6.6 + math.cos(j * 2.1) * 0.7, 6.4 + math.sin(j * 2.1) * 0.7, 0), 0.05) for j in range(3)]; [S("ball", mat("#e8e2dc", 1), (-6.6 + U(-0.3, 0.3) * (j * 0.12 + 0.3), 6.4, 2.0 + j * 0.13), 0.2 + j * 0.035) for j in range(22)]; person(-7.8, 6.4, 0, 0.8, "wave", 1.25)
    box("#c98848", 4.2, 4.4, 1.0, 3.6, 1.5, 0.12); [box("#c98848", 4.2, 4.4 + s * 1.3, 0.55, 3.6, 0.5, 0.1) for s in (-1, 1)]; [box("#a86a38", 4.2 + s * 1.2, 4.4, 0.5, 0.15, 2.8, 1.0) for s in (-1, 1)]; [S("cyl", mat(C(LOUD), 0.4), (2.7 + j * 0.5, 4.3 + U(-0.3, 0.3), 1.1), (0.4, 0.4, 0.05)) for j in range(7)]; S("ball", mat("#2f8f3f", 0.3), (4.9, 4.6, 1.35), (1.0, 0.6, 0.6)); clutter(2.6, 5.8, 4.7, 1.06, 0.18, (0.15, 0.35)); [person(2.9 + j * 0.9, 5.8, -0.35, 0, "sit", 1.15) for j in range(4)]
    for x in (-11, -3.4): bar(CHROME, (x * 0.6 + 4.2, 13.2, 0), (x * 0.6 + 4.2, 13.2, 3.4), 0.06) if False else None
    for x, y in ((-3.2, 2.6), (-2.5, 3.2), (-3.9, 3.4), (9.6, 5.4), (10.3, 6.0)): p = mat("#ff5f9a", 0.35); S("ball", p, (x, y, 1.3), (0.75, 0.4, 0.5)); neon("#ff5f9a", [(x + 0.28, y, 1.4), (x + 0.5, y, 1.8), (x + 0.36, y, 2.15), (x + 0.55, y, 2.2)], 0.07, None, 0); S("cone", DARK, (x + 0.66, y, 2.12), (0.12, 0.12, 0.25), (0, 2.2, 0)); bar(DARK, (x, y, 0), (x, y, 1.2), 0.025)
    for j in range(170): a, t = U(0, 6.3), U(0, 1); S("ball", mat("#e6fbff", 0.1, glow=1), (-1.4 + math.cos(a) * t * 2.4, 4.8 + math.sin(a) * t * 1.6, 0.2 + 2.4 * t * (1.25 - t)), U(0.03, 0.08))
    for j in range(26): x, y = U(-10, 11), U(3, 19); (abs(x) < 3.4 and 6 < y < 13 or x > 3.5 and y > 8) or person(x, y, 0, U(-3, 3), None, U(0.9, 1.25))
    lights((-9, 6, 6.2), (0.5, 17, 6.6), 22, 0.9); lights((0.5, 17, 6.6), (13, 8, 6.4), 24, 1.0); lights((-9, 10, 6), (13, 8, 6.4), 34, 1.1, NEON); bar(mat("#a8744c"), (0.5, 17, 0), (0.5, 17, 6.7), 0.09)
    for j, (x, z, c) in enumerate(((-2.4, 12.4, "#ff3d9a"), (4.6, 13.6, "#ffd23f"), (9.5, 11, "#25e6ff"))): e = empty((x, 24, z), (0, 0.5 - j * 0.4, 0)); box(c, 0, 0, 0, 1.3, 0.04, 1.3, (0, pi / 4, 0), e); [box(C(LOUD), math.sin(q) * 0.25, 0, -1.2 - q * 0.35, 0.4, 0.03, 0.14, (0, U(-0.5, 0.5), 0), e) for q in range(6)]; bar(WHITE, (x, 24, z), (x * 0.5, 20, 1.5), 0.012)
    bush(-4.4, -1.8, 0, 1.3, 90, mat("#ff5f9a", 0.5)); bush(4.9, -2.0, 0, 1.2, 90, mat("#ffd23f", 0.5)); bush(8, 1.5, 0, 1.4, 90, mat("#ffffff", 0.5)); bush(-8.6, 1.2, 0, 1.5, 90, mat("#b07bff", 0.5))
    sky([(0, "#ffe0a0"), (0.1, "#ffb08a"), (0.22, "#f08ab8"), (0.4, "#7a8fe8"), (0.7, "#2f62d0")], 1.5); light("SUN", (0, 0, 30), 5.5, "#ffc488", 0.03, target=(-12, -14, 13)); light("SUN", (0, 0, 30), 1.6, "#c8d0ff", 0.4, target=(4, 22, 12)); camera((0, -7.6, 4.4), (0, 10, 5.0), 25)


def rink():
    W, D, H = 15, 34, 9.5
    floor = checker("#e08a3a", "#d07830", 0.6, 0.05, 0.9); box("#2a1650", 0, 12, -0.08, 46, 70, 0.1); [S("box" if not q else "cyl", floor, (0, 14 + q * 7.5, 0 if q else 0.004), (20, 15 if not q else 20, 0.05)) for q in (-1, 0, 1)]
    for j in range(700): x, y = U(-20, 20), U(-8, 34); math.hypot(x, y - max(6.5, min(21.5, y))) > 10.6 and S(C(["box", "cyl", "cone"]), mat(C(NEON), 0.8, glow=0.8), (x, y, -0.02), (U(0.15, 0.5), U(0.1, 0.3), 0.02), (0, 0, U(0, 3)))
    for k, c in ((10.5, "#ff3d9a"), (6.2, "#25e6ff")): pts = [(math.cos(a) * k, (21.5 if math.sin(a) > 0 else 6.5) + math.sin(a) * k, 0.05 if k < 8 else 1.25) for a in [i / 48 * 2 * pi for i in range(49)]]; neon(c, pts, 0.05 if k < 8 else 0.08, None, 5)
    pts = [(math.cos(a) * 10.5, (21.5 if math.sin(a) > 0 else 6.5) + math.sin(a) * 10.5) for a in [i / 64 * 2 * pi for i in range(65)]]
    for (x, y), (x2, y2) in zip(pts, pts[1:]): (y > 0.5) and (lambda l, q: box(WHITE, (x + x2) / 2, (y + y2) / 2, 0.6, l, 0.1, 1.1, (0, 0, q)))(math.hypot(x2 - x, y2 - y), math.atan2(y2 - y, x2 - x)); (y > 0.5) and bar(CHROME, (x, y, 0), (x, y, 1.2), 0.05)
    # mural walls
    wall = mat("#3b1f7a", 0.8); box(wall, 0, D, H / 2, 46, 0.3, H); [box(wall, s * W, 12, H / 2, 0.3, 60, H) for s in (-1, 1)]; box("#140c2e", 0, 12, H, 46, 60, 0.2)
    for k, c in enumerate(("#ff3d9a", "#ff8a2b", "#ffe14a", "#25e6ff")): z = 4.6 - k * 0.55; neon(c, [(-W + j * 1.5, D - 0.25, z + (j % 2) * 1.3) for j in range(21)], 0.16, None, 1.6); [neon(c, [(s * (W - 0.25), -6 + j * 1.5, z + (j % 2) * 1.3) for j in range(28)], 0.16, None, 1.6) for s in (-1, 1)]
    S("ball", mat("#ff8a2b", 0.8, glow=0.6), (-9.6, D, 7), (3.2, 0.8, 3.2)); S("ring", mat("#ffe14a", glow=2), (-9.6, D - 0.6, 7), (5, 5, 2), (1.25, 0.3, 0)); S("ball", mat("#25c7c0", 0.8, glow=0.6), (9.8, D, 7.2), (2.6, 0.8, 2.6)); [S("ball", mat("#ffffff", glow=4), (U(-W, W), D - 0.3, U(5.6, 9)), U(0.05, 0.14)) for _ in range(120)]
    words("ROLLER", "#ff5fb0", 0, D - 0.5, 7.9, 2.3, 10, "black", glow=3.5); words("WONDERLAND", "#5ff0ff", 0, D - 0.5, 6.1, 1.5, 11, "script", glow=3.5); neon("#ffe14a", [(-6.6, D - 0.5, 5.2), (6.6, D - 0.5, 5.2), (6.6, D - 0.5, 9.2), (-6.6, D - 0.5, 9.2), (-6.6, D - 0.5, 5.2)], 0.09)
    # DJ booth
    box("#1d1c26", 0, D - 2, 1.6, 7, 2, 3.2); [S("cyl", mat(NEON[j % 6], glow=3), (-3 + j, D - 3.05, 1.2), (0.7, 0.7, 0.1), (pi / 2, 0, 0)) for j in range(7)]; words("COUPLES ONLY", "#ffe14a", 0, D - 3.1, 2.5, 0.95, 6.4, "black", glow=3); person(0, D - 2, 3.1, 0, "wave", 1.4); [(box(DARK, s * 5, D - 2, 2.2, 1.9, 1.6, 4.4), [S("cyl", mat("#5a5a70", 0.4), (s * 5, D - 2.85, 1 + q * 1.4), (1.2, 1.2, 0.1), (pi / 2, 0, 0)) for q in range(3)]) for s in (-1, 1)]
    # disco balls and lamps
    def disco(x, y, z, r):
        S("ball", mat("#8a90a8", 0.1, 1), (x, y, z), r * 1.95)
        for i in range(1, 16):
            b = pi * i / 16 - pi / 2; n = max(5, round(34 * math.cos(b)))
            for j in range(n): a = j / n * 2 * pi; S("box", mat(C(["#ffffff", "#e0e8ff", "#ffc8ec", "#b8f4ff", "#8a90b0"]), 0.06, 1, C((0, 0, 0, 1.6))), (x + math.cos(a) * math.cos(b) * r, y + math.sin(a) * math.cos(b) * r, z + math.sin(b) * r), (0.04, r * 0.17, r * 0.17), (0, -b, a))
        bar(CHROME, (x, y, z + r), (x, y, H), 0.04)
    disco(0, 9, 8.1, 1.15); disco(-6, 17, 7.9, 0.8); disco(6, 17, 7.9, 0.8); disco(-3.4, 24, 8.2, 0.7); disco(3.4, 24, 8.2, 0.7)
    for i in range(5):
        y = 3 + i * 6; bar(CHROME, (-W, y, H - 0.5), (W, y, H - 0.5), 0.08)
        for j in range(8): x = -12 + j * 3.4; c = NEON[(i + j) % 6]; S("cyl", DARK, (x, y, H - 0.95), (0.5, 0.5, 0.7), (0.4, 0, 0)); S("cyl", mat(c, glow=9), (x, y - 0.14, H - 1.3), (0.42, 0.42, 0.06), (0.4, 0, 0)); (j % 2 == i % 2) and light("SPOT", (x, y, H - 1.4), 900, c, 0.2, target=(x * 0.5 + U(-3, 3), y + U(-3, 3), 0))
    for j in range(260): a, r = U(0, 6.3), U(1, 9.6); S("ball", mat(C(["#ffffff", "#ffd0f0", "#c0f8ff"]), glow=1.6), (math.cos(a) * r, 14 + math.sin(a) * r * 1.6, 0.035), (0.26, 0.4, 0.01), (0, 0, a))
    # skaters, all going the same way round
    for j in range(88):
        t, r = U(0, 1), U(3.4, 9.6); a = U(0, 2 * pi)
        x, y, q = (math.cos(a) * r, (21.5 if math.sin(a) > 0 else 6.5) + math.sin(a) * r, a + pi) if j % 2 else ((r, U(6, 22), pi) if j % 4 else (-r, U(6, 22), 0))
        if y < -2.2: continue
        p = person(x, y, 0.16, q, C(("walk", "wave", "walk")), U(1.1, 1.3)); [S("cyl", mat(C(NEON), 0.4), (s * 0.12, k * 0.12, -0.04), (0.12, 0.12, 0.08), (0, pi / 2, 0), p) for s in (-1, 1) for k in (-1, 1)]
    # arcade on the left, snack bar on the right
    for j in range(9): e = empty((-13.6, 1 + j * 2.2, 0), (0, 0, pi / 2), 1.25); c = C(["#e0301e", "#2b7fd6", "#ffc21f", "#7a4fe0", "#19b5a5"]); box(c, 0, 0.2, 1.0, 1.3, 1.1, 2.0, p=e); box(c, 0, 0.3, 2.4, 1.3, 0.9, 1.1, p=e); box(mat(C(["#25e6ff", "#8dff5a", "#ff8ac0"]), glow=2.6), 0, -0.2, 2.15, 1.0, 0.06, 0.75, (-0.2, 0, 0), e); box(DARK, 0, -0.5, 1.5, 1.2, 0.5, 0.12, p=e); words(["ZAP!", "FROGS", "TAXES II", "PUNCHY", "BLOOP", "LAWN PRO", "TURBO", "GHOSTS", "PIZZA!"][j], "#ffe14a", 0, -0.2, 2.8, 0.36, 1.2, "black", glow=3, p=e); (j % 2) and person(-12, 1 + j * 2.2, 0, -pi / 2, "stand", 1.15)
    e = empty((13.4, 9, 0), (0, 0, -pi / 2)); box("#25c7c0", 0, 0, 0.6, 14, 1.2, 1.2, p=e); box("#ff5f9a", 0, -0.62, 0.7, 14, 0.06, 0.4, p=e); box(CHROME, 0, 0, 1.25, 14.2, 1.5, 0.1, p=e); box("#23204a", 0, 0.6, 4.2, 14, 0.3, 1.8, p=e); words("SNACK BAR", "#ffe14a", 0, 0.35, 4.25, 1.4, 11, "black", glow=3.5, p=e); clutter(-6.5, 6.5, -0.1, 1.3, 0.3, (0.25, 0.7), e, ("cup", "cup", "donut", "ball")); neon("#ff3d9a", [(-7, 0.3, 3.3), (7, 0.3, 3.3)], 0.07, e)
    for j in range(7): person(13.9, 3 + j * 2, 0, -pi / 2, "wave", 1.2); person(11.9, 3.4 + j * 1.9, 0, pi / 2, C(("stand", "sit")), 1.15)
    for j in range(26): a = -6 + j * 1.6; x, y = U(-13, 13), U(2, 30); c = C(NEON); S("ball", mat(c, 0.15, coat=1), (x, y, U(7.4, 9)), (0.6, 0.6, 0.75))
    for j in range(14): x = -13 + j * 2; neon(C(NEON), [(x + math.sin(k * 1.1) * 0.2, 5, H - k * 0.28) for k in range(int(U(5, 10)))], 0.035, None, 0.6)
    light("AREA", (0, -5, 8), 500, "#c8a0ff", 9, target=(0, 12, 1)); light("AREA", (0, 14, 9), 900, "#ff9ae0", 14, target=(0, 14, 0)); light("POINT", (0, 27, 6), 500, "#60e0ff", 1); sky([(0, "#2a1650"), (1, "#140c2e")], 0.8); camera((0, -8.6, 4.8), (0, 14, 4.5), 25)


def gym():
    W, D, H = 14, 36, 13
    for j in range(80): box(mat(("#e6ac62", "#dfa056", "#edb870")[j % 3], 0.1, coat=0.6), -16 + j * 0.4, 12, -0.05, 0.395, 56, 0.1)
    line = lambda c, x, y, a, b: box(mat(c, 0.2), x, y, 0.004, a, b, 0.012)
    for c, k in (("#d8281f", 7.6), ("#2b62c8", 9.2)): [line(c, s * k, 15, 0.14, 40) for s in (-1, 1)]; line(c, 0, 33 if k < 8 else 34, k * 2, 0.14)
    box(mat("#d8281f", 0.2), 0, 29, 0.006, 4.6, 8, 0.012); S("ring", WHITE, (0, 25, 0.01), (4.6, 4.6, 0.3)); S("cyl", mat("#2b62c8", 0.15, coat=0.5), (0, 12, 0.01), (9.4, 9.4, 0.02)); S("cyl", mat("#ffc21f", 0.15, coat=0.5), (0, 12, 0.014), (8.6, 8.6, 0.02))
    # walls: painted block with a stripe, high windows
    for s in (-1, 1):
        box("#f4e6c4", s * W, 12, 4, 0.3, 60, 8); box("#2b62c8", s * (W - 0.18), 12, 7.2, 0.06, 60, 0.9); box("#ffc21f", s * (W - 0.2), 12, 6.6, 0.06, 60, 0.25); box("#f4e6c4", s * W, 12, 12.4, 0.3, 60, 1.4)
        for j in range(13): y = -8 + j * 3.6; box("#f4e6c4", s * W, y, 10, 0.4, 0.5, 4); [box(WHITE, s * W, y + 1.8, z, 0.1, 3.4, 0.08) for z in (9, 10, 11)]
        for i in range(7):  # bleachers, full of people
            x, z = s * (9.9 + i * 0.6), 0.5 + i * 0.62; box(("#d99a52", "#c98a44")[i % 2], x, 15, z, 0.56, 30, 0.1); box("#23408a", x + s * 0.2, 15, z - 0.35, 0.08, 30, 0.6)
            for j in range(25): U(0, 1) < 0.8 and person(x, 0.8 + j * 1.18 + U(-0.2, 0.2), z - 0.4, -s * pi / 2 + U(-0.4, 0.4), C(("sit", "sit", "wave")), 1.05)
        for j in range(6): box(["#d8281f", "#ffc21f", "#2b62c8", "#34a853", "#ff6a2b", "#7a4fe0"][j], s * (W - 0.3), 3 + j * 5, 9.8, 0.05, 2.4, 3.2); words(["CHAMPS\n1987", "ALMOST\n1991", "4TH PLACE\n1994", "NICE TRY\n1996", "CHESS\n1997", "SAT STILL\n1999"][j], "#ffffff", s * (W - 0.36), 3 + j * 5, 9.9, 0.75, 2.1, "black", -s * pi / 2)
    # stage
    box("#f4e6c4", 0, D + 4, 6.5, 30, 0.3, 13); [box("#f4e6c4", s * 11, D, 5, 8, 0.3, 10) for s in (-1, 1)]; box("#f4e6c4", 0, D, 11, 30, 0.3, 4.4); box("#2b62c8", 0, D - 0.18, 9.9, 30, 0.06, 0.8); box("#a8683a", 0, D + 1, 0.8, 14, 4, 1.6)
    for s in (-1, 1): [S("cyl", mat("#c01f2e" if j % 2 else "#8f1422", 0.7), (s * (6.9 - j * 0.34), D + 0.4 + (j % 2) * 0.14, 5.1), (0.46, 0.46, 7.2)) for j in range(9)]
    [S("ball", mat("#c01f2e" if j % 2 else "#a51826", 0.7), (-6.4 + j * 1.6, D + 0.2, 8.6), (1.8, 0.5, 1.8)) for j in range(9)]; box("#6fb8e8", 0, D + 3.4, 4.6, 8, 0.1, 6); box(WHITE, 0, D - 0.3, 10.4, 11, 0.08, 1.5); words("HOME OF THE FIGHTING MOLES", "#23408a", 0, D - 0.36, 10.4, 1.25, 10.4, "black"); [person(-2.6 + j * 1.3, D + 1, 1.6, 0, C(("wave", "stand")), 1.3) for j in range(5)]
    # hoop and scoreboard
    box(WHITE, 0, 31.5, 6.7, 3.6, 0.12, 2.3); [box("#d8281f", x, 31.4, z, a, 0.04, b) for x, z, a, b in ((0, 7.0, 1.3, 0.1), (0, 6.1, 1.3, 0.1), (-0.6, 6.55, 0.1, 1), (0.6, 6.55, 0.1, 1))]; S("ring", mat("#ff6a1f", 0.3), (0, 30.6, 5.7), (1.4, 1.4, 1.2)); [bar(WHITE, (math.cos(a) * 0.68, 30.6 + math.sin(a) * 0.68, 5.7), (math.cos(a + 0.5) * 0.4, 30.6 + math.sin(a + 0.5) * 0.4, 4.6), 0.025) for a in [j * 0.524 for j in range(12)]]; [bar(DARK, (s * 1, 31.6, 7.6), (s * 1.6, 33, 13), 0.08) for s in (-1, 1)]
    e = empty((0, 20, 10.4)); box(DARK, 0, 0, 0, 6.4, 0.6, 2.8, p=e, kind="rbox"); [(words(t, "#ffffff", x, -0.34, 0.95, 0.5, 2.2, "black", glow=1, p=e), words(n, c, x, -0.34, 0.0, 1.2, 2, "black", glow=4, p=e)) for t, n, c, x in (("THEN", "19", "#ff4a3a", -1.9), ("NOW", "98", "#ffc21f", 1.9))]; words("0:03", "#8dff5a", 0, -0.34, -0.9, 0.7, 2, "black", glow=4, p=e); [bar(CHROME, (s * 2.8, 20, 11.8), (s * 2.8, 20, 13), 0.04) for s in (-1, 1)]
    # trusses and lamps
    box("#8fa3b8", 0, 12, H + 1.2, 30, 60, 0.1)
    for i in range(9):
        y = -4 + i * 5; [bar(mat("#dfe6ee", 0.4), (-W, y, H - z), (W, y, H - z), 0.1) for z in (0, 1)]; [bar(mat("#dfe6ee", 0.4), (-W + j * 1.4, y, H - (j % 2)), (-W + (j + 1) * 1.4, y, H - ((j + 1) % 2)), 0.05) for j in range(20)]; [(S("cone", mat("#4a5a70", 0.4), (x, y + 2, H - 1.2), (1.3, 1.3, 0.8)), S("ball", mat("#fff3d0", glow=8), (x, y + 2, H - 1.6), (0.9, 0.9, 0.3))) for x in (-7.5, -2.5, 2.5, 7.5)]
    # the parachute
    cx, cy = 0, 11.6; n = 24; cols = ["#e0301e", "#ff8a2b", "#ffd23f", "#34b759", "#2b7fd6", "#8a4fe0"]
    hgt = lambda r, a: 1.5 + 2.3 * math.cos(r / 5.2 * pi / 2) ** 1.2 + 0.12 * math.sin(a * 12) * r / 5
    for i in range(n):
        v = [(math.cos(i / n * 2 * pi + u / 4 * 2 * pi / n) * r, math.sin(i / n * 2 * pi + u / 4 * 2 * pi / n) * r, hgt(r, i / n * 2 * pi + u / 4 * 2 * pi / n)) for r in [k * 0.65 for k in range(9)] for u in range(5)]; put(raw(f"chute{i}", v, [(k * 5 + u, k * 5 + u + 1, k * 5 + u + 6, k * 5 + u + 5) for k in range(8) for u in range(4)], mat(cols[i % 6], 0.5), True), (cx, cy, 0))
    for i in range(26): a = i / 26 * 2 * pi; p = person(cx + math.cos(a) * 5.6, cy + math.sin(a) * 5.6, 0, a - pi / 2, "wave", 1.0)
    # balls in the air, ropes, cones, vaulting horse
    for j in range(46): x, y, z = C((-1, 1)) * U(3.2, 8), U(3, 30), U(3, 9.4); c = C(["#d8281f", "#d8281f", "#ff7a1f", "#ffc21f", "#2b7fd6"]); S("ball", mat(c, 0.4), (x, y, z), U(0.5, 0.75))
    for x, y, q in ((-6.6, 15, 1), (-5.4, 17.5, 0), (6.6, 15, 0), (5.4, 17.5, 1)): bar(mat("#d9b77a", 0.9), (x, y, 0.8), (x, y, H), 0.09); S("ball", mat("#a8744c"), (x, y, 0.8), 0.35); q and person(x, y - 0.2, 7.2, 0.3, "wave", 1.2)
    for x, y in ((-5, 2.6), (-3.6, 3.0), (3.8, 2.8), (5.2, 2.4), (6.6, 4), (-6.6, 4)): S("cone", mat("#ff6a1f", 0.4), (x, y, 0.45), (0.7, 0.7, 0.9)); S("ring", WHITE, (x, y, 0.45), (0.38, 0.38, 2)); box("#ff6a1f", x, y, 0.04, 0.8, 0.8, 0.08)
    for s in (-1, 1): [box(("#2b62c8", "#d8281f", "#ffc21f")[j % 3], s * 8.2, 24 + j * 1.4, 0.12, 2.4, 1.3, 0.24, kind="rbox") for j in range(5)]
    for j in range(40): x, y = U(-8, 8), U(18, 32); person(x, y, 0, U(-3, 3), C(("walk", "wave")), U(0.95, 1.2))
    for x, y in ((-3.2, 1.2), (3.0, 0.6), (-1.0, 3.4), (1.3, 3.0)): person(x, y, 0, U(-0.5, 0.5) + pi, "wave", 1.25)
    sky([(0, "#ffe9b8"), (0.3, "#a8d4ff"), (0.7, "#4a90e8")], 1.6); light("SUN", (0, 0, 30), 6.5, "#ffe0a8", 0.02, target=(17, 5, 10)); light("AREA", (0, -4, 11), 900, "#fff0dc", 9, target=(0, 12, 2)); light("AREA", (0, 18, 12), 1500, "#fff0d8", 18, target=(0, 18, 0)); camera((0, -8.4, 5.4), (0, 14, 5.9), 25)


def office():
    W, D, H = 15, 34, 10.5
    box(mat("#b9c2cc", 0.25, coat=0.3), 0, 12, -0.05, 46, 64, 0.1); [box(c, x, y, 0.01, a, b, 0.02) for c, x, y, a, b in (("#ffc845", -7, 7, 8, 9), ("#3da5c4", 7, 8, 8, 10), ("#ff7a6a", -7, 20, 8, 10), ("#8fc77a", 7, 21, 8, 10))]
    # glass end wall and the city
    for j in range(13): box(DARK, -W + j * 2.5, D, H / 2, 0.14, 0.2, H)
    for z in (0.1, 3.4, 6.8, H): box(DARK, 0, D, z, 30, 0.2, 0.14)
    for j in range(90): x, y = U(-60, 60), U(60, 120); t = U(12, 34) * (1.1 - abs(x) / 110); c = C(["#7fa8d0", "#9fc0dc", "#c8b8e0", "#f0c8b0", "#6f90c0"]); a = U(4, 8); box(c, x, y, t / 2 - 12, a, a, t); [box(mat("#fff0b8", glow=1.4), x + U(-0.4, 0.4) * a, y - a / 2 - 0.05, U(0, t - 13), 0.7, 0.05, 0.9) for _ in range(7)]
    [cloud(x, 130, z, s, "#fff0ea") for x, z, s in ((-40, 34, 6), (-5, 42, 5), (30, 36, 7))]; S("ball", mat("#ffe9b0", glow=4), (-18, 150, 30), 12)
    # mezzanines with meeting pods
    for s in (-1, 1):
        box("#f3efe6", s * W, 12, H / 2, 0.3, 64, H); box("#f7f3ea", s * 12.2, 14, 5, 5.6, 40, 0.4); box("#ff7a6a" if s < 0 else "#3da5c4", s * 9.38, 14, 5, 0.06, 40, 0.42); box(mat("#bfe6f2", 0.05, 0.2), s * 9.4, 14, 5.62, 0.04, 40, 0.8); bar(CHROME, (s * 9.4, -6, 6.1), (s * 9.4, 34, 6.1), 0.05); [bar(mat("#2c343d"), (s * 9.6, y, 0), (s * 9.6, y, 4.9), 0.14) for y in range(0, 34, 6)]
        for j in range(6):
            y = 1 + j * 5.6; c = ["#ffc845", "#7a5cff", "#3da5c4", "#ff7a6a", "#8fc77a", "#ff9ad0"][(j + (s > 0) * 2) % 6]; box(c, s * 14.6, y, 2.4, 0.2, 5, 4.6); box(c, s * 13, y + 2.7, 2.4, 3.4, 0.14, 4.6); words([["SYNERGY", "QUIET ROOM\n(LOUD)", "IDEATE", "NAP POD\n(FULL)", "PIVOT", "HUDDLE"], ["BOOKED", "ALIGN", "CIRCLE BACK", "BOOKED", "DISRUPT", "SNACKS"]][s > 0][j], "#ffffff", s * 14.45, y, 3.6, 0.9, 4.4, "black", -s * pi / 2)
            box(WHITE, s * 13, y, 0.9, 1.4, 3, 0.1); [person(s * 12.6, y - 1 + q, 0, s * pi / 2 + pi * (q % 2), "sit", 1.1) for q in range(3)]; [person(s * U(10, 13), y + U(-2, 2), 5.2, C((0, pi, -s * pi / 2)), None, 1.1) for q in range(2)]; potted(s * 10.1, y + 1.6, 5.2, 1.3, j % 2, C(["#ffffff", "#ffc845", "#23204a"])); box(c, s * 14.7, y, 7.6, 0.1, 3.6, 2.4); words(["DREAM\nBIGGISH", "GROWTH", "FAIL UP", "WE ARE\nA FAMILY*", "BE THE\nEMAIL", "LIVE LAUGH\nLOG IN"][(j * 5 + (s > 0)) % 6], "#ffffff", s * 14.6, y, 7.6, 0.95, 3.2, "black", -s * pi / 2)
            for q in range(10): a = y - 2 + q * 0.4; t = U(0.6, 1.8); neon("#4fae45", [(s * 9.3, a, 4.9), (s * 9.25 + U(-0.1, 0.1), a + U(-0.1, 0.1), 4.9 - t)], 0.04, None, 0); [S("ball", mat(C(["#3c8f3f", "#7cc04f"]), 0.5), (s * 9.28 + U(-0.12, 0.12), a + U(-0.1, 0.1), 4.9 - k * 0.2), (0.2, 0.12, 0.12)) for k in range(int(t / 0.2))]
    # desks
    for i in range(6):
        for x in (-7.4, -3.4, 3.4, 7.4):
            y = 7.6 + i * 4.1
            box(WHITE, x, y, 1.05, 3.4, 1.6, 0.09); [bar(DARK, (x + a * 1.5, y + b * 0.6, 0), (x + a * 1.5, y + b * 0.6, 1.05), 0.05) for a in (-1, 1) for b in (-1, 1)]
            for a in (-0.85, 0.85): box(DARK, x + a, y + 0.1, 1.65, 1.2, 0.07, 0.72); box(mat(C(["#7fd0ff", "#ffd88a", "#ffb0c8", "#b0ffc8"]), glow=1.7), x + a, y + 0.05, 1.65, 1.1, 0.03, 0.62); [box(C(LOUD), x + a + U(-0.3, 0.3), y + 0.02, 1.65 + U(-0.2, 0.2), U(0.1, 0.4), 0.02, 0.07) for _ in range(4)]; bar(DARK, (x + a, y + 0.1, 1.1), (x + a, y + 0.1, 1.35), 0.04); box("#23242e", x + a, y - 1.1, 0.95, 0.7, 0.12, 0.9, kind="rbox"); person(x + a, y - 0.9, 0.0, pi + U(-0.4, 0.4), "sit", 1.25)
            clutter(x - 1.5, x + 1.5, y - 0.45, 1.1, 0.14, (0.08, 0.3)); (i % 2) and potted(x + 1.4, y + 0.5, 1.1, 0.5, 0, "#ffffff")
    # ping-pong
    e = empty((0, 4.4, 0)); box("#1f8f5f", 0, 0, 1.15, 5.2, 2.7, 0.12, p=e); box(WHITE, 0, 0, 1.22, 5.2, 0.06, 0.01, p=e); [box(WHITE, 0, s * 1.31, 1.22, 5.2, 0.07, 0.01, p=e) for s in (-1, 1)]; box(WHITE, 0, 0, 1.42, 0.04, 2.9, 0.36, p=e); [bar(DARK, (a * 2, b, 0), (a * 2, b, 1.1), 0.07, e) for a in (-1, 1) for b in (-1, 1)]; [(lambda p: S("cyl", mat("#d8281f", 0.5), (0.42, -0.12, 2.0), (0.34, 0.34, 0.04), (pi / 2, 0, 0), p))(person(s * 3.5, 4.4, 0, s * pi / 2 * -1, "wave", 1.35)) for s in (-1, 1)]; S("ball", WHITE, (0.9, 4.4, 2.6), 0.16); box("#fff6dc", 0, 2.98, 0.75, 2.6, 0.04, 0.55); words("USE IS NOTED", "#e0301e", 0, 2.94, 0.75, 0.42, 2.4, "black")
    # slide down from the mezzanine, hanging chairs, beanbags
    last = None
    for j in range(22): t = j / 21; p = Vector((9.2 - t * 3.4 + math.sin(t * 7) * 1.0, 13 - t * 7, 5.9 - t * 5.3)); last and bar(mat("#ff5f3a", 0.15, coat=0.8), last, p, 0.62); last = p
    for x, y, c in ((-5.8, 4.6, "#ffc845"), (-7.8, 3.2, "#ff7a6a"), (5.6, 3.0, "#7a5cff"), (8, 2.2, "#3da5c4")): S("ball", mat(c, 0.9), (x, y, 0.5), (2, 2, 1.3)); person(x, y, 0.3, U(-0.5, 0.5), "sit", 1.2)
    for x, y in ((-6.2, 9.4), (6.2, 18)): S("ball", mat("#f4e2b8", 0.8), (x, y, 5.6), (1.9, 1.6, 2.2)); S("ball", mat("#4a3826", 0.9), (x, y - 0.35, 5.5), (1.5, 1.2, 1.7)); bar(CHROME, (x, y, 6.6), (x, y, H), 0.03); person(x, y - 0.6, 4.4, 0, "sit", 1.1)
    # lamps, ducts, neon, balloons
    box("#a9b8c6", 0, 12, H + 0.6, 30, 64, 0.1); [bar(CHROME, (x, -8, H - 0.3), (x, 34, H - 0.3), 0.42) for x in (-5.5, 5.5)]; [S("ring", CHROME, (x, -6 + j * 2.5, H - 0.3), (0.9, 0.9, 1.2), (pi / 2, 0, 0)) for x in (-5.5, 5.5) for j in range(16)]
    for i in range(7):
        for x in (-4, 4): y = 6 + i * 4; z = 7.9 + (i + x) % 2 * 0.5; c = ["#ffc845", "#ff7a6a", "#3da5c4", "#7a5cff"][int(i + x + 4) % 4]; S("cone", mat(c, 0.35), (x, y, z), (1.5, 1.5, 0.9)); S("ball", mat("#fff0c8", glow=8), (x, y, z - 0.42), (0.7, 0.7, 0.4)); bar(DARK, (x, y, z + 0.4), (x, y, H + 0.6), 0.02)
    e = empty((0, 25, 6.4)); words("HUSTLE", "#ff5fb0", 0, 0, 0.75, 1.9, 7, "black", glow=4, p=e); words("(gently)", "#5ff0ff", 0, 0, -0.75, 1.2, 5, "script", glow=4, p=e); neon("#ffe14a", [(-4.2, 0, -1.6), (4.2, 0, -1.6), (4.2, 0, 2), (-4.2, 0, 2), (-4.2, 0, -1.6)], 0.07, e); [bar(CHROME, (s * 3.8, 0, 2), (s * 3.8, 0, 5), 0.02, e) for s in (-1, 1)]
    for j in range(16): x, y, z = -2.6 + U(-1, 1), 12 + U(-1, 1), 5.6 + U(-0.8, 0.8); S("ball", mat(C(NEON), 0.12, coat=1), (x, y, z), (0.65, 0.65, 0.8)); bar(WHITE, (x, y, z - 0.4), (-2.6, 12, 1.2), 0.008)
    for x, y, s in ((-9, 1.2, 2.6), (9.2, 4.6, 2.4), (-1.6, 9.2, 1.7), (1.6, 13, 1.8), (-1.5, 17.5, 1.8), (1.5, 22, 1.8), (-4.6, 0.6, 1.5), (4.4, 0.2, 1.5)): potted(x, y, 0, s, 1 if s > 1.6 else 0, C(["#ffffff", "#ffc845", "#7a5cff"]))
    for j in range(34): x, y = C((U(-1.5, 1.5), U(-9, -5.6), U(5.6, 9))), U(7, 32); person(x, y, 0, C((0, pi)) + U(-0.5, 0.5), None, U(1.15, 1.35))
    sky([(0, "#ffe4b8"), (0.12, "#ffc8b0"), (0.3, "#9fc8f4"), (0.7, "#3f86e0")], 1.4); light("SUN", (0, 0, 30), 4.5, "#ffd8a8", 0.03, target=(6, -20, 14)); light("AREA", (0, -5, 9), 700, "#fff0e4", 9, target=(0, 12, 2)); light("AREA", (0, 16, 9.8), 1100, "#fff0dc", 16, target=(0, 16, 0)); camera((0, -8.2, 5.0), (0, 14, 5.0), 25)


globals()[which]()
gpu(int(spp), int(w), int(h), out); bpy.context.scene.view_settings.exposure = {"rink": 0.3, "bedroom": 0.55, "gym": 0.2, "office": 0.35, "yard": -0.05}[which]
print("objects", len(bpy.data.objects)); bpy.ops.render.render(write_still=True)
