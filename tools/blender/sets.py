"""Ground and giant props for the five indoor arenas (see land.py). 1 unit = 100 world px; walls are 16 x 9 units.
A strip is 5.12 x 0.48 units: its surface line is 0.24 up, and its left end must meet its right end."""
from toykit import *
from cast import curve
from ground_mat import rough_mat
Z = (pi / 2, 0, 0)
W = lambda: toy("#fbfaf5")
K = lambda: toy("#1c1b22")
cyl = lambda m, x, z0, z1, r0, r1=None, y=0: tube(m, (x, y, z0), (x, y, z1), r0, r0 if r1 is None else r1, None, 48, False)
disc = lambda m, x, y, z, r, d=0.04: shape("cyl", m, (x, y, z), (r * 2, r * 2, d), Z)
back = lambda m: shape("box", m, (8, 0.5, 4.5), (17, 1, 10))
say = lambda t, c, x, y, z, s, w=None, f="black", a=0: text(t, mat(c, 0.5) if isinstance(c, str) else c, (x, y, z), s, (pi / 2, a, 0), f, 0.006, w)


# ---- bedroom: a patchwork quilt, stuffed with fluff
def quilt():
    cols = ["#ff8fb8", "#7fd0e8", "#ffd45f", "#a98be8", "#8fdc9a", "#ff9f6a", "#f6f0e2", "#5f9be0"]; back(mat("#c9607f", 0.9)); last = None
    for j in range(9):
        for i in range(16):
            c = R.choice([q for q in cols if q != last]); last = c; x, z = i + 0.5, j + 0.5; rb(mat(c, 0.85), (x, 0.02, z), (0.97, 0.3, 0.97), 0.13); d = mat(R.choice([q for q in cols if q != c]), 0.85); k = R.randrange(6)
            if k == 0: [ball(d, (x + a * 0.25, -0.12, z + b * 0.25), (0.075, 0.075, 0.03), None) for a in (-1, 0, 1) for b in (-1, 0, 1)]
            if k == 1: [rb(d, (x, -0.12, z + a * 0.2), (0.72, 0.05, 0.08), 0.02) for a in (-1, 0, 1)]
            if k == 2: [rb(d, (x, -0.12 - a * 0.004, z), (0.17, 0.05, 0.62), 0.02, (0, a * 1.047, 0)) for a in range(3)]
            if k == 3: [ball(d, (x + a * 0.1, -0.12, z + 0.06), (0.14, 0.14, 0.04), None) for a in (-1, 1)]; rb(d, (x, -0.12, z - 0.03), (0.25, 0.07, 0.25), 0.02, (0, pi / 4, 0))
            if k == 4: shape("ring", d, (x, -0.12, z), (0.55, 0.55, 0.8), Z); ball(d, (x, -0.12, z), (0.1, 0.1, 0.04), None)
            for q in (-0.46, 0.46): [bar(W(), (x - 0.4 + t * 0.16, -0.08, z + q), (x - 0.32 + t * 0.16, -0.08, z + q), 0.011) for t in range(6)]
def fluff(): back(rough_mat("f", ["#cdb9c4", "#efe2e6", "#fffafa"], 2.4, 0.5)); [ball(rough_mat(f"b{i % 4}", ["#d8c6d0", "#f4eaec", "#ffffff"], 4, 0.12) if i < 4 else bpy.data.materials[f"b{i % 4}"], (R.uniform(0, 16), 0.1, R.uniform(0, 9)), (R.uniform(0.2, 0.5), R.uniform(0.16, 0.36), 0.22), None) for i in range(170)]
def hem():
    m = mat("#ff5f9a", 0.5); tube(m, (-0.3, -0.1, 0.22), (5.5, -0.1, 0.22), 0.07, 0.07)
    for i in range(16): x = 0.16 + i * 0.32; c = mat(("#ffd45f", "#fbfaf5", "#7fd0e8", "#ffd45f")[i % 4], 0.9); ball(c, (x, -0.12, 0.085), 0.062, None); tube(m, (x, -0.1, 0.2), (x, -0.1, 0.12), 0.015, 0.015)
def lavalamp():
    m = mat("#c9ced6", 0.18, 1); x = 0.5; cyl(m, x, 0, 0.5, 0.42, 0.2); cyl(mat("#7a4fe0", 0.05, coat=1, glow=0.25), x, 0.5, 1.45, 0.34, 0.2); cyl(m, x, 1.45, 1.8, 0.21, 0.1); [ball(mat("#ff5fa2", 0.3, glow=1.4), (x + a, -0.3 + abs(a) * 0.4 + z * 0.03, z), (r, r * 1.25, 0.06), None) for a, z, r in ((0.05, 0.64, 0.17), (-0.07, 0.92, 0.1), (0.06, 1.1, 0.075), (0, 1.33, 0.09))]; return 100, 182
def books():
    z = 0
    for t, w, c, a, n in ((0.26, 1.7, "#2b7fd6", 0.0, "ALGEBRA"), (0.34, 1.5, "#e0301e", 0.08, "TEEN VAMPIRES 4"), (0.22, 1.75, "#ffc21f", -0.05, "DEAR DIARY"), (0.3, 1.35, "#34b759", 0.12, "HOW TO DRAW HORSES")): rb(toy(c, 0.5), (0.95 + a, 0, z + t / 2), (w, 0.8, t - 0.01), 0.03); say(n, "#fff6dc", 0.95 + a, -0.41, z + t / 2, t * 0.55, w * 0.8); z += t
    return 190, 114
def gamepad():
    m = toy("#8f949c"); rb(m, (1.0, 0, 0.5), (1.9, 0.4, 0.9), 0.2); rb(K(), (1.0, -0.17, 0.5), (1.55, 0.1, 0.62), 0.05); [rb(m, (0.55, -0.23 - q[2] * 0.02, 0.5), q, 0.02) for q in ((0.42, 0.08, 0.14), (0.14, 0.08, 0.42))]; [disc(toy(c), x, -0.24, z, 0.11, 0.1) for c, x, z in (("#e0301e", 1.6, 0.6), ("#ffc21f", 1.35, 0.42))]; [rb(toy("#5a5f68"), (x, -0.23, 0.36), (0.18, 0.06, 0.07), 0.02) for x in (0.92, 1.13)]; curve(None, K(), [(1.0, 0.1, 0.92), (1.0, 0.1, 1.05), (0.85, 0.1, 1.12)], 0.035); return 200, 118
def piggy():
    m = toy("#ff9fbe", 0.15, 0.8); ball(m, (0.95, 0, 0.72), (0.68, 0.52, 0.5), None); [tube(m, (x, -0.15, 0.4), (x, -0.15, 0.1), 0.14, 0.13) for x in (0.55, 1.3)]; ball(m, (1.5, -0.1, 0.8), (0.32, 0.32, 0.3), None); disc(toy("#ff7aa4"), 1.72, -0.28, 0.76, 0.14, 0.16); [ball(K(), (x, -0.4, 0.76), 0.03, None) for x in (1.68, 1.78)]; ball(K(), (1.48, -0.38, 0.95), 0.05, None); [tube(m, (x, -0.1, 1.05), (x + 0.02, -0.15, 1.27), 0.12, 0.02) for x in (1.32, 1.58)]; rb(K(), (0.9, -0.02, 1.22), (0.4, 0.1, 0.06), 0.01); disc(mat("#ffcf4a", 0.2, 1), 0.9, -0.02, 1.32, 0.15, 0.05); curve(None, m, [(0.3, 0, 0.8), (0.16, 0, 0.9), (0.2, 0, 1.0), (0.28, 0, 0.94)], 0.035); return 195, 150
def dino():
    m, b = toy("#4fb85a", 0.4), toy("#d8f0a0", 0.4); ball(m, (1.05, 0, 0.72), (0.62, 0.42, 0.42), None, (0, -0.2, 0)); tube(m, (0.7, 0, 0.6), (0.1, 0, 0.28), 0.3, 0.05); [tube(m, (x, y, 0.5), (x + 0.08, y, 0.1), 0.2, 0.13) for x, y in ((0.85, -0.15), (1.25, -0.15))]; tube(m, (1.4, 0, 0.9), (1.75, 0, 1.6), 0.28, 0.2); ball(m, (1.9, -0.05, 1.68), (0.34, 0.2, 0.22), None); ball(W(), (1.85, -0.24, 1.76), 0.06, None); ball(K(), (1.87, -0.29, 1.76), 0.03, None); ball(b, (1.15, -0.2, 0.55), (0.42, 0.22, 0.25), None); [tube(toy("#ff8a2f"), (0.35 + i * 0.22, 0, 0.5 + min(i, 4) * 0.13), (0.32 + i * 0.22, 0, 0.72 + min(i, 4) * 0.15), 0.1, 0.02) for i in range(6)]; return 228, 192


# ---- mall: terrazzo, checker tiles, snacks the size of cars
def terrazzo():
    back(rough_mat("t", ["#d8c9b4", "#e6dac8", "#efe6d8"], 1.2, 0.02, rough=0.35)); cols = [mat(c, 0.3) for c in ("#c8453a", "#2f9c94", "#8d877e", "#f7f2e8", "#e0a23a", "#4a4a55", "#e88f86")]
    for i in range(2600): q = R.uniform(0.02, 0.075); shape("cyl", cols[i % 7], (R.uniform(0, 16), 0, R.uniform(0, 9)), (q * R.uniform(1, 2), q, 0.012), (pi / 2, R.uniform(0, 3), 0))
    b = mat("#c9963a", 0.25, 1); [bar(b, (x, 0, 0), (x, 0, 9), 0.014) for x in (2, 4, 6, 8, 10, 12, 14)]; [bar(b, (0, 0, z), (16, 0, z), 0.014) for z in (1.5, 3, 4.5, 6, 7.5)]
    gum = [toy(c) for c in ("#ff8fb8", "#8fe0c4", "#f4f0e6")]; [ball(gum[i % 3], (R.uniform(0, 16), 0, R.uniform(0, 9)), (0.07, 0.05, 0.03), None) for i in range(26)]
    for i, (t, c) in enumerate((("SALE", "#e0301e"), ("2 FOR 1", "#2b7fd6"), ("WET FLOOR", "#ffc21f"), ("YOU ARE HERE", "#34b759"), ("NO REFUNDS", "#e0301e"), ("FREE SAMPLE", "#ff6a2b"), ("LOST: 1 KID", "#ffc21f"), ("HIRING", "#2b7fd6"))): x, z, a = 1 + i * 2, (0.8, 2.3, 3.8, 5.2)[i * 3 % 4], R.uniform(-0.15, 0.15); rb(mat(c, 0.6), (x, -0.02, z), (1.1, 0.03, 0.42), 0.01, (0, a, 0)); say(t, "#ffffff" if c != "#ffc21f" else "#1c1b22", x, -0.045, z, 0.2, 0.95, a=a)
def slab():
    back(rough_mat("c", ["#4f4a45", "#8f877d", "#c2b9ac"], 3.6, 0.45)); r = mat("#9a5a34", 0.6, 0.6); [bar(r, (x, -0.02, z), (x + R.uniform(0.8, 1.6), -0.1, z + R.uniform(-0.12, 0.12)), 0.03) for x, z in [(R.uniform(0, 15), R.uniform(0, 9)) for _ in range(46)]]
def tiles(): shape("box", mat("#6d665e", 0.8), (2.56, 0.3, 0.13), (7, 0.5, 0.14)); [rb(mat(("#d8202f", "#f8eed8")[i % 2], 0.12, coat=0.6), (-0.16 + i * 0.32, -0.05, 0.17), (0.312, 0.4, 0.15), 0.02) for i in range(18)]
def pretzel():
    m = toy("#b8692a", 0.35, 0.3); P_ = [(0.62, 0.22), (0.95, 0.45), (1.3, 0.85), (1.72, 1.3), (1.75, 0.8), (1.45, 0.32), (1.0, 0.2), (0.55, 0.32), (0.25, 0.8), (0.28, 1.3), (0.7, 0.85), (1.05, 0.45), (1.38, 0.22)]; import itertools
    q = [Vector((x, -0.08 * math.sin(i), z)) for i, (x, z) in enumerate(P_)]; f = []
    for i in range(len(q) - 1):
        a, b, c, d = q[max(0, i - 1)], q[i], q[i + 1], q[min(len(q) - 1, i + 2)]
        for t in (0, 0.2, 0.4, 0.6, 0.8): f.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    curve(None, m, f + [q[-1]], 0.18); [rb(W(), p + Vector((R.uniform(-0.1, 0.1), -0.17, R.uniform(-0.07, 0.07))), (0.07, 0.05, 0.05), 0.01, (0, R.uniform(0, 3), 0)) for p in f[::2]]; return 200, 160
def burger():
    x = 1.0; ball(toy("#d9963f", 0.4), (x, 0, 0.98), (0.88, 0.45, 0.6), None); cyl(toy("#d9963f", 0.4), x, 0.02, 0.3, 0.78, 0.86); cyl(toy("#5c3018", 0.8, 0.1), x, 0.38, 0.62, 0.9); cyl(toy("#e0301e"), x, 0.72, 0.82, 0.84); rb(toy("#ffc21f"), (x, 0, 0.66), (1.5, 1.5, 0.06), 0.02, (0, 0, 0.6)); [ball(toy("#6fc43f", 0.5), (x + math.cos(i * 0.35) * 0.86, math.sin(i * 0.35) * 0.86, 0.34 + math.sin(i * 2) * 0.03), (0.17, 0.05, 0.17), None) for i in range(18)]; [ball(toy("#fff0cc"), (x + a, -0.45 + abs(a) * 0.15, z), (0.06, 0.035, 0.03), None, (0, a, 0)) for a, z in ((-0.5, 1.2), (-0.2, 1.3), (0.15, 1.25), (0.45, 1.22), (-0.05, 1.12), (0.3, 1.08), (-0.35, 1.05))]; return 200, 146
def fries():
    [rb(toy(("#ffd45f", "#f4bd3a")[i % 2], 0.6), (0.3 + i * 0.1, 0.1 - (i % 3) * 0.1, 1.15 + (i * 7 % 5) * 0.07), (0.1, 0.1, 1.0), 0.015, (0, (i - 4.5) * 0.035, 0)) for i in range(10)]; rb(toy("#d8202f"), (0.75, 0, 0.55), (1.2, 0.5, 1.1), 0.06, taper=0.72); say("HOT", "#ffd45f", 0.75, -0.25, 0.66, 0.34, 0.8); say("FRIES", "#ffffff", 0.75, -0.24, 0.36, 0.26, 0.7); return 150, 190
def bigcup():
    x = 0.65; cyl(W(), x, 0, 1.3, 0.4, 0.56); cyl(toy("#ff6a2b"), x, 0.35, 0.95, 0.445, 0.52); cyl(toy("#2b7fd6"), x, 0.5, 0.62, 0.47, 0.485); cyl(W(), x, 1.3, 1.4, 0.6); tube(toy("#e0301e"), (x + 0.1, 0, 1.4), (x + 0.2, 0, 1.85), 0.045, 0.045); say("XXL", "#ffffff", x, -0.52, 0.76, 0.22, 0.6); return 130, 190
def cone():
    x = 0.6; cyl(toy("#d9a050", 0.7, 0.1), x, 0, 0.95, 0.03, 0.4); [tube(toy("#b87a34", 0.7), (x + s * (0.02 + i * 0.07), -0.05 - i * 0.07, 0.1 + i * 0.17), (x - s * 0.03 * i, -0.08 - i * 0.075, 0.32 + i * 0.15), 0.012, 0.012) for s in (-1, 1) for i in range(5)]; [ball(toy(c, 0.5), (x + a, 0, z), r, None) for c, a, z, r in (("#ff9fbe", -0.02, 1.1, 0.44), ("#fff3d4", 0.05, 1.5, 0.34))]; ball(toy("#d8202f", 0.1, 1), (x + 0.06, 0, 1.87), 0.1, None); return 120, 198


# ---- rink: blacklight carpet and neon
def carpet():
    back(rough_mat("c", ["#17103c", "#21164e", "#2b1d60"], 6, 0.02)); cols = [mat(c, 0.6, glow=0.75) for c in ("#ff3d9a", "#25d6f0", "#ffe14a", "#7dff5a", "#ff8a2b", "#a96bff")]
    for i in range(330):
        x, z, m, k, a = R.uniform(0, 16), R.uniform(0, 9), cols[i % 6], i % 11, R.uniform(0, 6.3); q = empty((x, -0.005, z), (0, a, 0))
        if k < 3: [bar(m, (-0.3 + j * 0.1, 0, math.sin(j * 1.15) * 0.08), (-0.2 + j * 0.1, 0, math.sin((j + 1) * 1.15) * 0.08), 0.019, q) for j in range(6)]
        elif k < 5: v = [(math.cos(t * 2.094) * 0.17, 0, math.sin(t * 2.094) * 0.17) for t in range(4)]; [bar(m, v[t], v[t + 1], 0.018, q) for t in range(3)]
        elif k < 7: shape("ring", m, (0, 0, 0), (0.26, 0.26, 0.7), Z, q)
        elif k == 7: [bar(m, (math.cos(t * 1.257 + 1.57) * 0.2, 0, math.sin(t * 1.257 + 1.57) * 0.2), (math.cos(t * 1.257 + 4.08) * 0.2, 0, math.sin(t * 1.257 + 4.08) * 0.2), 0.016, q) for t in range(5)]
        elif k == 8: [bar(m, (-0.25, 0, t * 0.07), (0.25, 0, t * 0.07), 0.012, q) for t in (-1, 0, 1)]
        else: shape("cyl", m, (0, 0, 0), (0.07, 0.07, 0.02), Z, q)
def underlay(): back(rough_mat("c", ["#24153f", "#5c4480", "#a08ac4"], 3.8, 0.45))
def neon(): shape("box", mat("#120a2a", 0.4), (2.56, 0.1, 0.17), (7, 0.2, 0.12)); [tube(mat(c, 0.2, glow=1.1), (-0.2 + i * 1.28, -0.06, 0.2), (1.08 + i * 1.28, -0.06, 0.2), 0.05, 0.05, None, 20, False) for i, c in enumerate(("#ff3d9a", "#25e6ff", "#ff3d9a", "#25e6ff", "#ff3d9a"))]
def gumball():
    x = 0.65; r = toy("#e0301e", 0.2); cyl(r, x, 0, 0.55, 0.42, 0.3); cyl(r, x, 0.5, 0.62, 0.42); ball(mat("#dff4ff", 0.03, coat=1), (x, 0.12, 1.05), 0.46, None); [ball(toy(R.choice(("#ff5fa2", "#ffd23f", "#34c759", "#2b7fd6", "#ff7a2e", "#ffffff", "#a96bff"))), (x + a * 0.15 + (b % 2) * 0.07, -0.32 + (abs(a) ** 2 + (b - 1.8) ** 2 * 0.6) * 0.035, 0.75 + b * 0.13), 0.085, None) for a in (-2, -1, 0, 1, 2) for b in range(5) if abs(a) < 2 or 0 < b < 4]; cyl(r, x, 1.45, 1.6, 0.26, 0.14); ball(r, (x, 0, 1.64), 0.09, None); disc(mat("#c4c9d0", 0.2, 1), x, -0.38, 0.32, 0.12, 0.08); say("25c", "#ffd23f", x, -0.42, 0.1, 0.15, 0.4); return 130, 174
def discoball():
    x = 0.75
    for j in range(11):
        t = (j + 0.5) / 11 * pi; n = max(3, round(24 * math.sin(t)))
        for i in range(n):
            a = i / n * 2 * pi; p = Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t))); (p.y < 0.3) and rb(mat(R.choice(("#e8eef6", "#c4ccd8", "#ff9ad0", "#8fe6ff", "#ffe9a8", "#b9a0ff")), 0.15, 0.6), Vector((x, 0, 0.74)) + p * 0.7, (0.17, 0.17, 0.05), 0.01, p.to_track_quat("Z", "X").to_euler())
    ball(mat("#3a3f55", 0.4), (x, 0, 0.74), 0.68, None); return 150, 150
def arcade():
    m = toy("#2a1a58"); rb(m, (0.6, 0.2, 0.95), (1.1, 0.9, 1.88), 0.06); rb(mat("#ff3d9a", glow=1.2), (0.6, -0.28, 1.72), (1.0, 0.06, 0.24), 0.02); say("BLORP", "#ffffff", 0.6, -0.32, 1.72, 0.2, 0.85); rb(mat("#0c1a30", 0.1, coat=1), (0.6, -0.26, 1.22), (0.9, 0.06, 0.64), 0.04); [rb(mat(c, glow=1.6), (0.6 + a * 0.09, -0.3, 1.2 + b * 0.09), (0.085, 0.03, 0.085), 0.004) for c, a, b in [("#7dff5a", a, b) for a, b in ((-1, 2), (1, 2), (-2, 1), (-1, 1), (0, 1), (1, 1), (2, 1), (-2, 0), (0, 0), (2, 0), (-1, -1), (1, -1))]]; rb(toy("#ffd23f"), (0.6, -0.42, 0.78), (1.06, 0.4, 0.12), 0.04, (0.25, 0, 0)); tube(K(), (0.35, -0.45, 0.84), (0.35, -0.47, 1.0), 0.025, 0.025); ball(toy("#e0301e"), (0.35, -0.47, 1.02), 0.06, None); [ball(toy(c), (x, -0.5, 0.87), (0.05, 0.03, 0.05), None) for c, x in (("#25d6f0", 0.7), ("#ff3d9a", 0.87))]; rb(K(), (0.6, -0.26, 0.36), (0.5, 0.06, 0.4), 0.02); [rb(mat("#ffb02e", glow=1), (x, -0.3, 0.4), (0.1, 0.03, 0.16), 0.01) for x in (0.5, 0.7)]; return 120, 192
def slush(): x = 0.6; cyl(mat("#cfefff", 0.05, coat=1), x, 0, 1.1, 0.34, 0.48); cyl(toy("#25c6f0", 0.3), x, 0.06, 0.6, 0.352, 0.42); cyl(toy("#ff3d9a", 0.3), x, 0.6, 1.08, 0.42, 0.485); ball(mat("#f4faff", 0.04, coat=1), (x, 0, 1.12), (0.5, 0.36, 0.5), None); ball(toy("#ff5fae", 0.5), (x, -0.06, 1.14), (0.46, 0.3, 0.46), None); tube(toy("#ffe14a"), (x + 0.05, 0, 1.3), (x + 0.18, 0, 1.82), 0.045, 0.045); say("BRAIN", "#ffffff", x, -0.45, 0.72, 0.18, 0.6); say("FREEZE", "#ffffff", x, -0.42, 0.5, 0.17, 0.6); return 120, 188
def quad():
    w = toy("#fbfaf5", 0.4); rb(w, (0.55, 0, 1.0), (0.75, 0.6, 0.95), 0.14); rb(w, (0.98, 0, 0.68), (1.5, 0.57, 0.46), 0.17); rb(toy("#ff3d9a"), (0.95, 0, 0.43), (1.6, 0.56, 0.1), 0.03); [(shape("cyl", toy("#ffe14a"), (x, y, 0.2), (0.38, 0.38, 0.24), Z), disc(toy("#25c6f0"), x, y - 0.13, 0.2, 0.08)) for x in (0.45, 1.45) for y in (-0.25, 0.3)]; [tube(toy("#25d6f0"), (0.75 + i * 0.1, -0.3, 1.2 - i * 0.16), (0.95 + i * 0.08, -0.28, 1.25 - i * 0.16), 0.025, 0.025) for i in range(3)]; rb(toy("#a96bff"), (0.45, -0.3, 1.2), (0.5, 0.05, 0.1), 0.02); shape("cyl", toy("#ff3d9a"), (1.72, 0, 0.36), (0.2, 0.2, 0.18), (0, 0.5, 0)); return 190, 150


# ---- gym: painted blocks and a sprung floor
def cinder():
    back(mat("#b5a684", 0.9)); cols = [rough_mat(f"w{i}", c, 5, 0.02, 0.25, 0.55) for i, c in enumerate((["#e4d3a8", "#eddfb8", "#f5ead0"], ["#dccb9c", "#e8d8ae", "#f0e4c4"]))]; blue, red = rough_mat("bl", ["#24539e", "#2f64b8", "#3f76cc"], 5, 0.02, 0.25, 0.5), rough_mat("rd", ["#b0241c", "#cc2f26", "#de4236"], 5, 0.02, 0.25, 0.5)
    for j in range(23): [rb(blue if j % 8 == 5 else red if j % 8 == 6 else cols[(i * 7 + j * 3) % 2], (i * 0.8 + (j % 2) * 0.4, 0.04, j * 0.4 + 0.2), (0.775, 0.3, 0.375), 0.025) for i in range(21)]
    for i, (t, c) in enumerate((("GO MOLES", "#2f64b8"), ("HOME 0", "#1c1b22"), ("4TH PLACE 1994", "#ffc21f"), ("NO DUNKING", "#cc2f26"), ("AWAY 98", "#1c1b22"), ("TRY YOUR BEST", "#34a04a"), ("4TH PLACE 1997", "#ffc21f"), ("ROPE: OUT OF ORDER", "#cc2f26"))):
        x, z = 1 + i * 2, (1.4, 4.6, 2.9, 0.6, 3.8)[i % 5]; rb(mat(c, 0.7), (x, -0.13, z), (1.3, 0.04, 0.5), 0.01); say(t, "#1c1b22" if c == "#ffc21f" else "#ffffff", x, -0.16, z, 0.24, 1.15)
def broken(): back(rough_mat("c", ["#565248", "#9a9484", "#d2cbb8"], 3.6, 0.45))
def maple(): shape("box", mat("#7a4a20", 0.8), (2.56, 0.3, 0.1), (7, 0.5, 0.1)); [rb(rough_mat(f"m{i % 4}", (["#c88c46", "#dca258", "#e8b46c"], ["#d89c52", "#e8b46c", "#f2c682"])[i % 2], 2, 0.01, stretch=5, rough=0.15) if i < 4 else bpy.data.materials[f"m{i % 4}"], (-0.32 + i * 0.64, -0.05, 0.185), (0.632, 0.4, 0.12), 0.015) for i in range(10)]; rb(mat("#d8281f", 0.4), (2.56, -0.03, 0.105), (7, 0.36, 0.035), 0.005)
def basketball():
    ball(rough_mat("o", ["#c65a1c", "#e0702a", "#ee8438"], 9, 0.02), (0.72, 0, 0.7), 0.69, None); [shape("ring", mat("#1c1510", 0.6), (0.72, 0, 0.7), (1.33, 1.33, 0.4), r) for r in ((0.15, 0.3, 0), (pi / 2, 0.0, 0.5), (0, pi / 2 + 0.3, 0.25))]; return 144, 142
def trophy():
    g = mat("#f0b63a", 0.2, 1); x = 0.7; rb(toy("#5a3018"), (x, 0, 0.2), (0.9, 0.6, 0.4), 0.04); rb(g, (x, -0.31, 0.2), (0.62, 0.03, 0.24), 0.01); say("YOU CAME", "#1c1b22", x, -0.34, 0.2, 0.13, 0.55); cyl(g, x, 0.4, 0.52, 0.28, 0.1); cyl(g, x, 0.5, 0.85, 0.07); cyl(g, x, 0.82, 1.0, 0.08, 0.36); cyl(g, x, 1.0, 1.5, 0.36, 0.46); [curve(None, g, [(x + s * 0.4, 0, 1.4), (x + s * 0.64, 0, 1.36), (x + s * 0.62, 0, 1.1), (x + s * 0.36, 0, 1.0)], 0.045) for s in (-1, 1)]; ball(g, (x, 0, 1.5), (0.44, 0.1, 0.44), None); return 140, 162
def safetycone(): x = 0.65; o = toy("#ff6a1f", 0.4); rb(o, (x, 0, 0.06), (1.2, 1.0, 0.12), 0.04); cyl(o, x, 0.1, 1.4, 0.45, 0.08); cyl(W(), x, 0.5, 0.75, 0.345, 0.272); cyl(W(), x, 0.95, 1.1, 0.21, 0.17); return 130, 142
def vault():
    b = toy("#8a5230", 0.45); rb(b, (1.2, 0, 1.12), (2.2, 0.7, 0.5), 0.22); [rb(toy("#e0b070", 0.6), (1.2, 0, 0.72 - i * 0.25), (1.7 + i * 0.12, 0.66, 0.235), 0.03) for i in range(3)]; [rb(K(), (1.2, -0.34, 0.72 - i * 0.25), (0.3, 0.03, 0.08), 0.02) for i in range(3)]; say("GYM B", "#f0dcb8", 1.2, -0.36, 1.12, 0.2, 0.7); return 240, 140
def dumbbell(): m = mat("#4a5060", 0.35, 0.5); tube(mat("#c4c9d0", 0.2, 1), (0.4, 0, 0.48), (1.9, 0, 0.48), 0.085, 0.085); [shape("cyl", m if r > 0.4 else toy("#cc2f26"), (x, 0, 0.48), (r * 2, r * 2, 0.2), (0, pi / 2, 0)) for x, r in ((0.35, 0.36), (0.57, 0.47), (1.73, 0.47), (1.95, 0.36))]; return 230, 96


# ---- office: paperwork, all the way down
def paper():
    back(mat("#8f8a80", 0.9)); reams = [rough_mat(f"p{i}", c, 1.2, 0.03, rough=0.9, stretch=34) for i, c in enumerate((["#cfc8b8", "#ece6d8", "#fbf8f0"], ["#d6cdb4", "#efe6cc", "#faf4e0"], ["#c8ccd0", "#e2e6ea", "#f6f8fa"]))]; fol = [mat(c, 0.6) for c in ("#e8c27a", "#e8c27a", "#3f8fd8", "#e0564a", "#4fae6a", "#f0a23a", "#7a68c8")]; z = -0.1; n = 0
    while z < 9:
        t = R.choice((0.24, 0.3, 0.36)); x = R.uniform(-1, 0)
        while x < 16:
            w = R.uniform(0.9, 1.7); n += 1; d = R.uniform(0, 0.07); k = R.random()
            if k < 0.2: rb(fol[n % 7], (x + w / 2, 0.1 + d, z + t / 2), (w - 0.02, 0.4, t - 0.02), 0.03); rb(W(), (x + w * 0.3, -0.1 + d, z + t / 2), (w * 0.32, 0.02, t * 0.55), 0.005); say(R.choice(("TAXES", "URGENT", "2009", "MISC", "FINAL", "FINAL v2", "SHRED", "ASK DEB", "Q3", "OLD", "??")), "#33353c", x + w * 0.3, -0.115 + d, z + t / 2, t * 0.4, w * 0.28)
            else: rb(reams[n % 3], (x + w / 2, 0.1 + d, z + t / 2), (w - 0.02, 0.4, t - 0.012), 0.012)
            if k > 0.9: rb(mat(R.choice(("#ffe14a", "#ff9fbe", "#8fe6c4")), 0.8), (x + w * 0.6, -0.13 + d, z + t * 0.3), (0.2, 0.01, 0.2), 0.002, (0.1, R.uniform(-0.2, 0.2), 0))
            if 0.84 < k < 0.9: curve(None, mat("#9aa4b0", 0.2, 1), [(x + w * 0.5 + a * 0.05, -0.13 + d, z + t * 0.4 + b * 0.05) for a, b in ((-2, -1), (2, -1), (2, 1), (-1, 1), (-1, 0), (1, 0))], 0.011)
            x += w
        z += t
def shreds():
    back(rough_mat("s", ["#8a8272", "#c4bba6", "#eee8d8"], 3, 0.3)); ms = [mat(c, 0.9) for c in ("#f8f5ec", "#e8e2d0", "#d6dce2", "#ffffff", "#f0d890")]
    for i in range(3600): x, z, a, l = R.uniform(0, 16), R.uniform(0, 9), R.uniform(0, 3.14), R.uniform(0.12, 0.34); shape("box", ms[i % 5], (x, R.uniform(-0.12, 0), z), (l, 0.01, 0.028), (R.uniform(-0.5, 0.5), a, R.uniform(-0.3, 0.3)))
def rug(): shape("box", mat("#2c3a48", 0.9), (2.56, 0.3, 0.1), (7, 0.5, 0.08)); [rb(rough_mat(f"r{i % 2}", (["#2f5a7c", "#3f7296", "#5288ac"], ["#274c6c", "#356486", "#487a9c"])[i % 2], 14, 0.04, rough=1) if i < 2 else bpy.data.materials[f"r{i % 2}"], (-0.32 + i * 0.64, -0.05, 0.18), (0.63, 0.4, 0.13), 0.03) for i in range(10)]
def mug(): x = 0.7; m = toy("#e0473a", 0.15, 0.8); cyl(m, x, 0, 1.2, 0.5, 0.54); cyl(toy("#3a2012", 0.1), x, 1.17, 1.21, 0.48); shape("ring", m, (x + 0.6, 0, 0.62), (0.72, 0.72, 1.7), Z); say("WORLD'S", "#ffffff", x, -0.53, 0.86, 0.17, 0.72); say("OKAYEST", "#ffffff", x, -0.53, 0.64, 0.2, 0.8); say("BOSS", "#ffffff", x, -0.53, 0.4, 0.2, 0.6); return 182, 124
def stapler(): r = toy("#d8281f", 0.25, 0.7); rb(K(), (1.15, 0, 0.1), (2.2, 0.5, 0.16), 0.05); rb(mat("#c4c9d0", 0.2, 1), (1.2, 0, 0.42), (1.8, 0.3, 0.12), 0.02, (0, -0.1, 0)); rb(r, (1.15, 0, 0.64), (2.15, 0.48, 0.34), 0.15, (0, -0.12, 0)); rb(K(), (0.35, 0, 0.36), (0.45, 0.46, 0.5), 0.08); return 232, 98
def notes(): [rb(mat(("#ffe14a", "#ff9fbe", "#8fe6c4", "#8fc8ff")[i // 4], 0.9), (0.65 + R.uniform(-0.02, 0.02), 0, 0.04 + i * 0.075), (1.15, 0.9, 0.072), 0.006, (0, 0, R.uniform(-0.04, 0.04))) for i in range(16)]; rb(mat("#ffe14a", 0.9), (0.66, -0.47, 0.66), (0.72, 0.02, 0.72), 0.004, (0.08, 0.06, 0)); say("DO\nIT\nNOW", "#33353c", 0.66, -0.52, 0.66, 0.2, 0.5, "comic", 0.06); return 130, 126
def deskphone():
    m = toy("#d8d0bc", 0.4); rb(m, (0.95, 0, 0.34), (1.75, 1.0, 0.62), 0.12, taper=1.06); tube(m, (0.3, 0.1, 0.86), (1.6, 0.1, 0.86), 0.11, 0.11); [rb(m, (x, 0, 0.76), (0.42, 0.5, 0.26), 0.11) for x in (0.32, 1.58)]; [rb(W(), (1.0 + (i % 4) * 0.19, -0.53, 0.5 - i // 4 * 0.15), (0.14, 0.05, 0.1), 0.02) for i in range(12)]; ball(mat("#ff3b2f", glow=2), (0.35, -0.52, 0.5), 0.05, None); say("99 NEW", "#7a2f22", 0.5, -0.54, 0.3, 0.12, 0.5); curve(None, m, [(0.2 - math.cos(i * 1.3) * 0.05, -0.1, 0.75 - i * 0.05) for i in range(14)], 0.03); return 192, 106
def duck(): y = toy("#ffd21f", 0.15, 0.8); ball(y, (0.85, 0, 0.45), (0.72, 0.45, 0.5), None); tube(y, (0.35, 0, 0.6), (0.12, 0, 0.88), 0.2, 0.05); ball(y, (1.2, 0, 1.1), 0.42, None); ball(toy("#ff7a1f"), (1.6, -0.02, 1.02), (0.2, 0.09, 0.2), None); ball(K(), (1.32, -0.36, 1.2), 0.06, None); ball(toy("#f4bd10", 0.15, 0.8), (0.72, -0.42, 0.55), (0.36, 0.22, 0.12), None, (0, 0.2, 0)); return 184, 156


SETS = dict(
    bedroom=(quilt, fluff, hem, (lavalamp, books, gamepad, piggy, dino)), mall=(terrazzo, slab, tiles, (pretzel, burger, fries, bigcup, cone)), rink=(carpet, underlay, neon, (gumball, discoball, arcade, slush, quad)),
    gym=(cinder, broken, maple, (basketball, trophy, safetycone, vault, dumbbell)), office=(paper, shreds, rug, (mug, stapler, notes, deskphone, duck)))
