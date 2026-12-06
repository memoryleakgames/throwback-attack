"""The food court poster scene. blender -b --factory-startup --python tools/blender/mall.py -- out.png 1920 1080 96"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
out, w, h, spp = sys.argv[sys.argv.index("--") + 1:]
reset()
CREAM, TEAL, PINK, BRASS = mat("#f7ead2", 0.6), mat("#12a39a", 0.35), mat("#ff5f9a", 0.4), mat("#e0aa45", 0.22, 1)
HALF, BAY, N, UP, TOP = 9.0, 7.0, 7, 5.0, 10.0  # half width, shop width, shops a side, balcony height, roof line
LEN = BAY * N

# ---- floor
shape("box", checker("#f6e7cc", "#e88f9e", 0.8), (0, LEN / 2 - 8, -0.05), (HALF * 2 + 16, LEN + 24, 0.1))
shape("box", mat("#14857f", 0.12, coat=0.4), (0, LEN / 2 - 8, 0.004), (5.2, LEN + 24, 0.012))
shape("box", checker("#fbf1dc", "#f2c14a", 1.0), (0, LEN / 2 - 8, 0.012), (4.6, LEN + 24, 0.012))

# ---- shops
NAMES = [["PRETZEL PLACE", "BEEPER BARN", "Arcade", "SHOE ZOO", "Perm Palace", "TAPE WORLD", "KITES ETC"],
         ["HOT DOG ON A DOWEL", "CALENDAR HUT", "Glamour Pix", "JUST LAMPS", "FAX & SNAX", "MAGNET TOWN", "SOCKS!"],
         ["Waterbed City", "POSTERS", "PET ROCKS", "Candle Cave", "JEAN SCENE", "VCR DOCTOR", "BEADS"],
         ["RECORDS", "TAN-O-RAMA", "Scrunchie Hut", "HOBBY HOLE", "LASER ZONE", "POTPOURRI", "GLOBES"]]
F = ["black", "impact", "script", "treb", "script", "black", "georgia"]
NEON = ["#ff3d9a", "#25e6ff", "#ffe14a", "#8dff5a", "#ff8a2b", "#b07bff"]
WALL = ["#ffb35c", "#58c9d6", "#c88be8", "#ff8fa8", "#8fd67a", "#ffd76b"]


def shop(side, i, level, name, k):
    """Built facing -y, then turned to line the side walls."""
    e = empty((side * HALF, i * BAY + BAY / 2, level), (0, 0, -side * pi / 2))
    H, D, W = 4.3, 4.6, BAY - 0.5
    S = lambda kind, m, loc, sc, rot=(0, 0, 0): shape(kind, m, loc, sc, rot, e)
    wall = mat(WALL[k % 6], 0.7)
    S("box", wall, (0, D, H / 2), (W, 0.1, H)); [S("box", wall, (s * W / 2, D / 2, H / 2), (0.12, D, H)) for s in (-1, 1)]
    S("box", CREAM, (0, D / 2, H), (W, D, 0.1)); S("box", mat("#b98058", 0.3, coat=0.4), (0, D / 2, 0.02), (W, D, 0.03))
    for a in (-1.9, 0, 1.9): S("box", mat("#fff0d0", glow=5.5), (a, D * 0.45, H - 0.08), (1.3, 2.2, 0.04))
    # sign box, letters, neon trim
    S("box", mat(R.choice(["#23204a", "#0f5f66", "#8a1f5a", "#b5331f", "#2a3f8f"]), 0.8), (0, -0.12, H - 0.45), (W + 0.1, 0.3, 1.15))
    n = mat(NEON[k % 6], glow=7)
    text(name, mat(["#fff3c0", "#ffe14a", "#ffffff", "#9ffcff", "#ffb0dc"][k % 5], glow=1.7), (0, -0.30, H - 0.46), 0.86, depth=0.01, font=F[(k + i) % 7], width=W - 0.9, parent=e)
    for z in (H + 0.14, H - 1.04): bar(n, (-W / 2, -0.3, z), (W / 2, -0.3, z), 0.035, e)
    for s in (-1, 1): bar(n, (s * W / 2, -0.3, H + 0.14), (s * W / 2, -0.3, H - 1.04), 0.035, e)
    for s in (-1, 1): S("box", BRASS, (s * (W / 2 - 0.05), -0.1, 1.6), (0.09, 0.09, 3.2))
    # stock
    for z in (0.75, 1.45, 2.15, 2.8):
        S("box", CREAM, (0, D - 0.35, z), (W - 0.4, 0.55, 0.05))
        x = -W / 2 + 0.4
        while x < W / 2 - 0.4:
            q = R.uniform(0.16, 0.42); t = R.uniform(0.2, 0.52); S(R.choice(["box", "rbox", "cyl", "ball", "cup"]), mat(R.choice(LOUD), 0.35), (x + q / 2, D - 0.4, z + t / 2 + 0.03), (q, 0.3, t)); x += q + R.uniform(0.02, 0.1)
    for s in (-1, 1):
        for z in (0.9, 1.7, 2.4):
            for j in range(9): S("box", mat(R.choice(LOUD), 0.6), (s * (W / 2 - 0.2), 0.6 + j * 0.42, z), (0.14, 0.3, 0.5))
    kind = k % 4
    if kind == 0 or level == 0 and i < 2:  # counter with striped awning
        S("box", mat("#ffffff", 0.3), (0, 0.5, 0.55), (W - 1.4, 0.7, 1.1)); S("box", mat("#d8342b", 0.3), (0, 0.13, 0.55), (W - 1.4, 0.05, 0.3)); S("box", BRASS, (0, 0.45, 1.12), (W - 1.2, 0.95, 0.06))
        for j in range(14): S("box", mat("#d8342b" if j % 2 else "#fff6e6", 0.7), (-W / 2 + 0.32 + j * (W - 0.64) / 13, -0.62, 2.78), (W / 14.4, 1.2, 0.05), (0.5, 0, 0))
        for j in range(5): S(R.choice(["cup", "donut", "ball"]), mat(R.choice(LOUD), 0.3), (-2 + j, 0.4, 1.3), 0.3)
        p = person(0.6, 1.2, 0, 0, "wave"); p.parent = e
    else:
        for a in (-2.1, 0, 2.1):
            S("cyl", mat(R.choice(WALL), 0.4), (a, 0.75, 0.22), (1.0, 1.0, 0.44))
            if R.random() < 0.6: p = person(a, 0.75, 0.44, R.uniform(-0.4, 0.4), "stand"); p.parent = e
            else: [S(R.choice(["rbox", "ball", "cyl", "cone"]), mat(R.choice(LOUD), 0.25), (a + R.uniform(-0.25, 0.25), 0.75 + R.uniform(-0.2, 0.2), 0.62 + j * 0.36), 0.4) for j in range(3)]
    if R.random() < 0.6: text("SALE", mat("#ffffff", 0.5), (R.choice((-1.6, 1.6)), -0.02, 2.2), 0.7, rot=(pi / 2, 0.15, 0), parent=e)


k = 0
for i in range(N):
    for side in (-1, 1):
        for lv in (0, 1):
            shop(side, i, lv * UP, NAMES[lv * 2 + (side > 0)][i], k); k += 1
for side in (-1, 1):
    for i in range(N + 1):  # columns
        y = i * BAY
        shape("box", mat("#f3c9b4", 0.7), (side * (HALF + 2.5), y, TOP / 2), (4.8, 0.6, TOP))
        shape("box", CREAM, (side * (HALF + 0.05), y, TOP / 2), (0.8, 0.62, TOP)); shape("box", TEAL, (side * (HALF - 0.36), y, 1.0), (0.06, 0.64, 2.0)); shape("box", PINK, (side * (HALF - 0.36), y, 2.2), (0.06, 0.64, 0.25))
        shape("ball", mat("#fff0c8", glow=9), (side * (HALF - 0.6), y, 3.3), 0.36); shape("ball", mat("#fff0c8", glow=9), (side * (HALF - 0.6), y, 8.2), 0.36)
    # balcony, rail, hanging plants
    e = HALF - 2.5
    shape("box", CREAM, (side * (e + 1.25), LEN / 2, UP - 0.25), (2.5, LEN, 0.5)); shape("box", PINK, (side * (e - 0.02), LEN / 2, UP - 0.1), (0.06, LEN, 0.16)); bar(mat("#25e6ff", glow=6), (side * (e - 0.06), 0, UP - 0.4), (side * (e - 0.06), LEN, UP - 0.4), 0.04)
    bar(BRASS, (side * e, 0, UP + 1.08), (side * e, LEN, UP + 1.08), 0.055); bar(TEAL, (side * e, 0, UP + 0.2), (side * e, LEN, UP + 0.2), 0.03)
    for j in range(int(LEN / 0.24)): shape("cyl", TEAL if j % 8 else BRASS, (side * e, j * 0.24, UP + 0.55), (0.03 if j % 8 else 0.08, 0.03 if j % 8 else 0.08, 1.1))
    for j in range(13): y = 1.4 + j * 3.6; shape("box", mat("#d9694a", 0.7), (side * (e - 0.22), y, UP + 0.02), (0.4, 1.7, 0.38)); bush(side * (e - 0.28), y - 0.4, UP + 0.2, 0.5, 22, mat(R.choice(["#ff5f9a", "#ffd23f"]), 0.5)); bush(side * (e - 0.3), y + 0.4, UP + 0.05, 0.5, 22)
    for j in range(15): person(side * R.uniform(e + 0.35, HALF - 0.7), R.uniform(0.5, LEN - 8), UP, R.choice((0, pi, side * -pi / 2)))
    shape("box", mat("#f3b8a0", 0.7), (side * (HALF + 0.5), LEN / 2, TOP + 0.35), (1.6, LEN, 0.9)); bar(mat("#ff3d9a", glow=7), (side * (HALF - 0.36), 0, TOP + 0.1), (side * (HALF - 0.36), LEN, TOP + 0.1), 0.05)

# ---- barrel skylight
WH = mat("#fff8ea", 0.4)
arc = lambda a: (math.cos(a) * (HALF - 0.1), TOP + 0.8 + math.sin(a) * 4.6)
for i in range(N * 2 + 1):
    for j in range(16): a, b = arc(pi * j / 16), arc(pi * (j + 1) / 16); bar(WH, (a[0], i * BAY / 2, a[1]), (b[0], i * BAY / 2, b[1]), 0.12 if i % 2 == 0 else 0.06)
for j in range(17): a = arc(pi * j / 16); bar(WH, (a[0], 0, a[1]), (a[0], LEN, a[1]), 0.045)

# ---- far wall: the big department store
Y = LEN
shape("box", mat("#3f2f7a", 0.7), (0, Y + 0.3, 7), (HALF * 2 + 6, 0.5, 16)); shape("box", mat("#5b3a9a", 0.4), (0, Y, 2.1), (9, 0.3, 4.2))
shape("box", mat("#ffe6b0", glow=3), (0, Y - 0.2, 1.7), (6.4, 0.1, 3.2)); [shape("box", BRASS, (x, Y - 0.3, 1.7), (0.12, 0.12, 3.3)) for x in (-3.2, -1.6, 0, 1.6, 3.2)]
text("EVERYTHING", mat("#fff3c0", glow=2.2), (0, Y - 0.02, 8.4), 2.0, depth=0.02, font="black", width=13); text("MUST GO", mat("#ff2d8a", glow=1.6), (0, Y - 0.02, 6.6), 1.7, depth=0.02, font="black", width=10)
shape("cyl", mat("#fff6dc", glow=1.6), (0, Y - 0.1, 11.6), (3.4, 3.4, 0.2), (pi / 2, 0, 0)); shape("ring", BRASS, (0, Y - 0.25, 11.6), (3.6, 3.6, 4), (pi / 2, 0, 0)); bar(mat("#222222"), (0, Y - 0.3, 11.6), (0, Y - 0.3, 12.8), 0.07); bar(mat("#222222"), (0, Y - 0.3, 11.6), (0.8, Y - 0.3, 11.9), 0.09)

# ---- escalators up to the balconies
for side in (-1, 1):
    a, b = Vector((side * 4.2, 25, 0.1)), Vector((side * 4.2, 33.5, UP))
    for j in range(26): p = a.lerp(b, j / 25); shape("box", mat("#4a5060", 0.3, 0.7), (p.x, p.y, p.z - 0.1), (1.1, 0.36, 0.2)); (j % 4 == 1) and person(p.x + R.uniform(-0.2, 0.2), p.y, p.z, R.choice((0, pi)), "stand")
    for s in (-0.68, 0.68):
        d = Vector((s, 0, 0)); bar(mat("#1a1a22", 0.4), a + d + Vector((0, 0, 1)), b + d + Vector((0, 0, 1)), 0.08); bar(mat("#ff3d9a", glow=5), a + d + Vector((0, 0, 0.35)), b + d + Vector((0, 0, 0.35)), 0.05)
        q = (b - a).to_track_quat("Y", "Z").to_euler(); shape("box", mat("#9fe6ea", 0.1, 0.3), (a + b) / 2 + d + Vector((0, 0, 0.5)), (0.04, (b - a).length, 0.95), q)

# ---- fountain
FY = 15.5
for r, z, hh in ((2.7, 0.3, 0.6), (1.5, 1.5, 0.22), (0.8, 2.5, 0.18)): shape("cyl", mat("#f3c9b4", 0.4), (0, FY, z), (r * 2, r * 2, hh)); shape("cyl", mat("#36c6e0", 0.04, coat=1, glow=0.5), (0, FY, z + hh / 2 + 0.01), (r * 1.84, r * 1.84, 0.03)); shape("ring", TEAL, (0, FY, z + hh / 2), (r * 2, r * 2, 2))
bar(CREAM, (0, FY, 0), (0, FY, 2.7), 0.25)
WATER = mat("#d8fbff", 0.1, glow=1.1)
for ring, (r0, z0, r1, z1) in enumerate(((0.1, 3.7, 0.7, 2.6), (0.75, 2.55, 1.35, 1.6), (1.45, 1.55, 2.3, 0.62))):
    for j in range(22 + ring * 12):
        a = j / (22 + ring * 12) * 2 * pi
        for t in range(9): u = t / 8; r = r0 + (r1 - r0) * u; z = z0 + (z1 - z0) * u * u + 0.25 * math.sin(u * pi); shape("ball", WATER, (math.cos(a) * r + R.uniform(-0.03, 0.03), FY + math.sin(a) * r, z), R.uniform(0.04, 0.1))
for j in range(12): a = j / 12 * 2 * pi; shape("box", mat("#e07a5a", 0.7), (math.cos(a) * 3.3, FY + math.sin(a) * 3.3, 0.22), (1.3, 0.6, 0.44), (0, 0, a + pi / 2)); bush(math.cos(a) * 3.3, FY + math.sin(a) * 3.3, 0.45, 0.55, 20, mat(R.choice(["#ff5f9a", "#ffd23f", "#ffffff"]), 0.5))

# ---- palms, kiosks, food court tables, crowd
for x, y, hh in ((-4.9, 9, 5.6), (4.9, 9.5, 6.2), (-3.6, 20.5, 5.2), (3.6, 20.5, 5.6), (-5.2, 36, 6), (5.2, 37, 5.5), (-5.6, 2.6, 4.6), (5.7, 3.0, 5.0)):
    shape("cyl", mat("#0f8f88", 0.3, coat=0.5), (x, y, 0.35), (1.7, 1.7, 0.7)); shape("ring", BRASS, (x, y, 0.7), (1.7, 1.7, 1.6)); palm(x, y, 0.6, hh); bush(x, y, 0.7, 0.75, 30, PINK)
for x, y in ((-2.6, 4.2), (2.4, 5.0), (-1.2, 8.3), (3.0, 1.6), (-3.4, 0.9), (0.2, 2.4), (6.8, 6.6), (-6.9, 6.2), (2.4, 10.4), (-3.0, 11.2)):
    bar(BRASS, (x, y, 0), (x, y, 2.5), 0.04); shape("cyl", mat("#fff6e6", 0.2, coat=0.6), (x, y, 0.76), (1.25, 1.25, 0.06)); shape("ring", PINK, (x, y, 0.76), (1.25, 1.25, 0.8))
    c = R.choice((("#ff5f9a", "#fff6e6"), ("#12a39a", "#fff6e6"), ("#ffc21f", "#ff6a2b")))
    for j in range(10):
        a, b = j / 10 * 2 * pi, (j + 1) / 10 * 2 * pi; put(raw(f"u{c[j % 2]}{j}", [(0, 0, 0.45), (math.cos(a) * 1.2, math.sin(a) * 1.2, 0), (math.cos(b) * 1.2, math.sin(b) * 1.2, 0)], [(0, 1, 2)], mat(c[j % 2], 0.7)), (x, y, 2.15))
    for j in range(3): shape(R.choice(["cup", "rbox"]), mat(R.choice(LOUD), 0.3), (x + R.uniform(-0.4, 0.4), y + R.uniform(-0.4, 0.4), 0.9), (0.14, 0.14, 0.24))
    for j in range(3):
        a = j * 2.1 + R.uniform(0, 1); px, py = x + math.cos(a) * 0.95, y + math.sin(a) * 0.95; m = mat(R.choice(["#12a39a", "#ff5f9a", "#ffc21f"]), 0.3); shape("cyl", m, (px, py, 0.45), (0.44, 0.44, 0.06)); bar(BRASS, (px, py, 0), (px, py, 0.45), 0.03)
        if R.random() < 0.75: person(px, py, -0.42, a + pi / 2 + pi + pi, "sit").rotation_euler.z = a - pi / 2
for j in range(64):
    x, y = R.uniform(-7.6, 7.6), R.uniform(3, LEN - 3)
    if math.hypot(x, y - FY) > 4.2 and not (3 < abs(x) < 5.4 and 24 < y < 34.5): person(x, y, 0, R.choice((0, pi)) + R.uniform(-0.6, 0.6))

# ---- things hanging from the roof
def balloon(x, y, z, s, a, b):
    for j in range(16): t = j / 16 * 2 * pi; shape("ball", mat((a, b)[j % 2], 0.35), (x + math.cos(t) * 0.42 * s, y + math.sin(t) * 0.42 * s, z), (0.62 * s, 0.62 * s, 1.75 * s))
    shape("box", mat("#a8744c", 0.8), (x, y, z - 1.6 * s), (0.4 * s, 0.4 * s, 0.32 * s)); [bar(BRASS, (x + p * 0.18 * s, y + q * 0.18 * s, z - 1.45 * s), (x + p * 0.4 * s, y + q * 0.4 * s, z - 0.5 * s), 0.012) for p in (-1, 1) for q in (-1, 1)]; bar(WH, (x, y, z + 0.8 * s), (x, y, 15), 0.012)
balloon(-3.1, 13, 9.4, 1.35, "#ff5f9a", "#ffd23f"); balloon(3.4, 18, 10.4, 1.4, "#25b5d6", "#fff6e6"); balloon(-2.9, 30, 11.4, 1.4, "#7a4fe0", "#ff8a2b")
for j in range(22):
    x, y, z = R.uniform(-5.4, 5.4), R.uniform(8, 42), R.uniform(8.8, 12); c = mat(R.choice(NEON), 0.3); r = (R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 3)); bar(WH, (x, y, z), (x, y, 15), 0.008)
    shape(R.choice(["cone", "ball", "box", "ring", "donut"]), c, (x, y, z), R.uniform(0.45, 0.85), r)
for i in range(5):
    for side in (-1, 1): y = 10.5 + i * 7; shape("box", mat(["#ff5f9a", "#12a39a", "#ffc21f", "#7a4fe0"][(i + (side > 0)) % 4], 0.8), (side * 5.5, y, 8.6), (1.3, 0.04, 2.6)); text(["SALE", "WOW", "50% OFF", "NEW!", "TOTAL SALE"][i], mat("#fff6e6", 0.6), (side * 5.5, y - 0.03, 8.7), 0.75, depth=0.005, width=1.15)
# giant pretzel and soda over the food court
for a, b in (((-6.5, 5.0, 7.9), 0), ((-5.7, 5.0, 7.9), 0), ((-6.1, 5.0, 7.3), 0)): shape("donut", mat("#b5651d", 0.25, coat=0.8), a, (0.95, 0.95, 0.95), (pi / 2, 0, 0))
shape("cup", mat("#ffffff", 0.25, coat=0.8), (6.2, 5.2, 7.6), (1.5, 1.5, 2.0)); shape("cup", mat("#ff6a2b", 0.25), (6.2, 5.2, 7.6), (1.55, 1.55, 0.7)); shape("cyl", mat("#e6f2f6", 0.2), (6.2, 5.2, 8.65), (1.65, 1.65, 0.16)); bar(mat("#e0301e", 0.3), (6.2, 5.2, 8.6), (6.6, 5.2, 10), 0.09); text("XXL", mat("#ffffff", 0.5), (6.2, 4.4, 7.62), 0.6, depth=0.01)

sky([(0, "#ffdf9a"), (0.12, "#ff9a7a"), (0.22, "#e87ac0"), (0.34, "#5f8fe8"), (0.6, "#1a62d8")], 1.5)
light("SUN", (0, 0, 30), 9, "#ffd6a0", 0.02, target=(13, 12, 0))
light("AREA", (0, -5, 9), 520, "#e8e4ff", 9, target=(0, 14, 2))
camera((0, -9.5, 5.6), (0, 16, 5.9), 25)
gpu(int(spp), int(w), int(h), out); bpy.context.scene.view_settings.exposure = -0.35
print("objects", len(bpy.data.objects)); bpy.ops.render.render(write_still=True)
