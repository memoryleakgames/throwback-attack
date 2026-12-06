"""Art for generated landscapes (js/land.js cuts the shapes): a wall of earth, the same wall broken open, the fringe
that grows on top, and big things half buried in it. Props are drawn 2px to 1 world px.
The yard is here; the other five are in sets.py. Every arena gets NAME-face, NAME-core and NAME-fringe (clumps, or a strip that runs along edges).
blender -b --factory-startup --python tools/blender/land.py -- outdir [wall core fringe props, or other arenas by name]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from toykit import *
from cast import curve
from ground_mat import rough_mat
OUT, *ONLY = sys.argv[sys.argv.index("--") + 1:]
U = 0.01


def shot(name, w, h, px, samples=96):
    """Straight-on view of w x h world px, from (0, 0) at the bottom left."""
    s = bpy.context.scene; c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = max(w, h) * U; o = put(c, (w * U / 2, -30, h * U / 2)); o.rotation_euler = (pi / 2, 0, 0); s.camera = o
    q = bpy.data.worlds.new("w"); s.world = q; q.use_nodes = True; q.node_tree.nodes["Background"].inputs[0].default_value = (0.72, 0.78, 1, 1); q.node_tree.nodes["Background"].inputs[1].default_value = 0.6
    light("SUN", (0, 0, 9), 3.6, "#ffe2bd", 0.09, target=(7, 8, 0)); light("SUN", (0, 0, 9), 0.7, "#ffc49a", 0.3, target=(-9, 5, 4))
    gpu(samples, round(w * px), round(h * px), os.path.join(OUT, name + ".png")); s.render.film_transparent = True; s.render.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"; bpy.ops.render.render(write_still=True)


def wall(core):
    reset(); R.seed(11)
    m = rough_mat("core", ["#24150d", "#54351f", "#8a6140"], 3.6, 0.45) if core else rough_mat("face", ["#54341d", "#7d5230", "#a0703f"], 1.5, 0.22, 0.25, 0.95)
    shape("box", m, (8, 0.5, 4.5), (17, 1, 10))
    if not core:
        stones = [rough_mat(f"s{i}", c, 5, 0.05) for i, c in enumerate((["#6d655c", "#8f877b", "#aaa294"], ["#5a4a3c", "#7c6a58", "#9a8872"], ["#7a7f86", "#979ca2", "#b4b8bc"]))]
        for i in range(230): a = R.uniform(0.08, 0.2) * (2.1 if i % 11 == 0 else 1); shape("ball", stones[i % 3], (R.uniform(0, 16), 0, R.uniform(0, 9)), (a * R.uniform(1.1, 1.9), a, a), (0, R.uniform(-0.7, 0.7), 0))
        root = mat("#c09a6a", 0.9)
        for i in range(26):
            x, z = R.uniform(0, 16), R.uniform(1, 9); p = []
            for j in range(7): p.append((x, -0.01, z)); x += R.uniform(-0.16, 0.16); z -= R.uniform(0.08, 0.2)
            curve(None, root, p, R.uniform(0.012, 0.028))
        bone = mat("#efe4c8", 0.6); spots = [((i % 8) * 2 + R.uniform(0.4, 1.6), (i // 8) * 2.2 + R.uniform(0.4, 1.8)) for i in range(32)]; R.shuffle(spots)
        for i, (x, z) in enumerate(spots):
            q = empty((x, -0.04, z), (0, R.uniform(-0.8, 0.8), 0)); n = i % 8
            if n == 0: bar(bone, (-0.2, 0, 0), (0.2, 0, 0), 0.036, q); [shape("ball", bone, (s * 0.22, 0, t * 0.045), 0.11, parent=q) for s in (-1, 1) for t in (-1, 1)]
            elif n == 1: shape("cyl", mat("#e0aa45", 0.25, 1), (0, 0, 0), (0.19, 0.19, 0.04), (pi / 2, 0, 0), q)
            elif n == 2: curve(q, mat("#ef9a96", 0.3), [(-0.24 + j * 0.06, -0.02, math.sin(j * 1.1) * 0.06) for j in range(9)], 0.033)
            elif n == 3: shape("ball", mat(R.choice(("#3f9be8", "#ff5f5f", "#4fd08a")), 0.05, coat=1), (0, 0, 0), 0.17, parent=q)
            elif n == 4: rb(toy("#4f8f3a"), (0, 0, 0), (0.13, 0.08, 0.2), 0.03, parent=q); ball(toy("#4f8f3a"), (0, 0, 0.16), 0.065, q); tube(toy("#4f8f3a"), (-0.05, -0.02, 0.04), (0.2, -0.02, 0.07), 0.022, 0.018, q); [tube(toy("#4f8f3a"), (s * 0.04, 0, -0.08), (s * 0.06, 0, -0.22), 0.032, 0.03, q) for s in (-1, 1)]; rb(toy("#4f8f3a"), (0, 0, -0.25), (0.26, 0.1, 0.04), 0.01, parent=q)
            elif n == 5: rb(toy("#e22c1c"), (0, 0, 0), (0.3, 0.1, 0.12), 0.03, parent=q); rb(toy("#8fdcff"), (0.0, 0, 0.08), (0.15, 0.09, 0.08), 0.03, parent=q); [shape("cyl", mat("#1c1b22"), (s * 0.09, -0.05, -0.06), (0.09, 0.09, 0.04), (pi / 2, 0, 0), q) for s in (-1, 1)]
            elif n == 6: rb(toy("#ffcf1f"), (0, 0, 0), (0.24, 0.1, 0.1), 0.01, parent=q); [shape("cyl", toy("#ffcf1f"), (d, 0, 0.065), (0.05, 0.05, 0.04), parent=q) for d in (-0.08, 0, 0.08)]
            else: rb(mat("#26282f", 0.4), (0, 0, 0), (0.36, 0.06, 0.23), 0.03, parent=q); rb(mat("#ff8fb8"), (0, -0.035, 0.03), (0.28, 0.02, 0.1), 0.005, parent=q)
    shot("yard-core" if core else "yard-face", 1600, 900, 1 if core else 1.5)


def fringe():
    """Eight clumps of grass, 64 x 64 world px each, growing from the middle."""
    reset(); R.seed(5); g = [mat(c, 0.75) for c in ("#3f8a2e", "#59a83c", "#7cc450", "#4c9a36", "#9bd65f")]
    for n in range(8):
        for i in range(64):
            x = (n * 64 + 32 + R.uniform(-17, 17)) * U; y = R.uniform(-0.12, 0.12); down = i % 4 == 0; h = R.uniform(0.07, 0.17) * (0.8 if down else 1.5 if i % 13 == 1 else 1); lean = R.uniform(-0.07, 0.07)
            a = Vector((x, y - (0.14 if down else 0), 0.32 + R.uniform(-0.05, 0.02))); b = a + Vector((lean * 0.5, -0.03, -h * 0.6 if down else h * 0.6)); c = b + Vector((lean, -0.03, -h * 0.4 if down else h * 0.4)); w = R.uniform(0.011, 0.02)
            tube(g[R.randrange(5)], a, b, w, w * 0.8, None, 8); tube(g[R.randrange(5)], b, c, w * 0.8, 0.002, None, 8)
    shot("yard-fringe", 512, 64, 2)


def gnome():
    e = empty((0.75, 0, 0), scale=0.2); red, blue, skin, W = toy("#d62a22"), toy("#2f6fc4"), toy("#f0b48c"), toy("#f7f3ea", 0.6)
    rb(toy("#5a3a22"), (0, 0, 0.3), (3.6, 2.4, 0.7), 0.25, parent=e); tube(blue, (0, 0, 1.2), (0, 0, 3.6), 1.75, 1.3, e); rb(toy("#3a2416"), (0, -1.2, 1.9), (3.3, 1.3, 0.42), 0.1, parent=e); rb(toy("#ffc83a", 0.2), (0, -1.86, 1.9), (0.7, 0.2, 0.6), 0.06, parent=e)
    ball(skin, (0, 0, 5.0), 1.25, e); ball(W, (0, -0.65, 4.0), (1.2, 1.0, 0.75), e); ball(W, (0, -0.85, 3.2), (0.85, 1.1, 0.6), e); [ball(W, (s * 0.45, -1.2, 4.65), (0.5, 0.2, 0.25), e, (0, s * 0.3, 0)) for s in (-1, 1)]; ball(toy("#e8806a"), (0, -1.3, 4.98), 0.32, e); [ball(toy("#17120f", 0.08), (s * 0.45, -1.12, 5.3), (0.14, 0.18, 0.1), e) for s in (-1, 1)]
    tube(red, (0, 0, 6.5), (0.5, 0, 9.2), 1.1, 0.1, e); [(tube(blue, (s * 1.45, -0.2, 3.5), (s * 1.75, -0.8, 2.5), 0.5, 0.42, e), ball(skin, (s * 1.65, -1.0, 2.2), 0.42, e)) for s in (-1, 1)]; return 150, 196
def pot():
    c = rough_mat("t", ["#a84f2c", "#c8653c", "#dc8052"], 3, 0.04); tube(c, (0.75, 0, 0), (0.75, 0, 1.0), 0.42, 0.62, None, 48, False); tube(c, (0.75, 0, 0.95), (0.75, 0, 1.24), 0.7, 0.72, None, 48, False); shape("cyl", mat("#3a2416", 0.95), (0.75, 0, 1.245), (1.3, 1.3, 0.02)); return 150, 128
def sneaker():
    e = empty((1.15, 0, 0)); w, b = toy("#f4efe2", 0.6, 0.05), toy("#2f62b8", 0.7, 0.05); rb(toy("#fbfaf5"), (0, 0, 0.12), (2.2, 0.8, 0.24), 0.1, parent=e); rb(b, (-0.62, 0, 0.6), (0.9, 0.68, 0.85), 0.16, parent=e); rb(b, (0.1, 0, 0.42), (1.7, 0.6, 0.5), 0.16, (0, 0.1, 0), e); ball(w, (0.78, 0, 0.3), (0.36, 0.38, 0.24), e); rb(mat("#1c2c50", 0.9), (-0.62, 0, 0.96), (0.7, 0.5, 0.16), 0.07, parent=e)
    rb(toy("#d8281f"), (0, -0.4, 0.14), (2.0, 0.03, 0.05), 0.01, parent=e); [tube(w, (-0.1 + i * 0.16, -0.36, 0.42 - i * 0.02), (0.0 + i * 0.16, -0.3, 0.66 - i * 0.035), 0.032, 0.032, e) for i in range(5)]; shape("cyl", w, (-0.62, -0.34, 0.62), (0.36, 0.36, 0.04), (pi / 2, 0, 0), e); return 230, 108
def can():
    e = empty((1.45, 0, 0)); m = toy("#2f9c94", 0.3); tube(m, (0, 0, 0), (0, 0, 1.15), 0.68, 0.58, e, 48, False); [shape("ring", toy("#237a74"), (0, 0, z), (r, r, 1), parent=e) for z, r in ((0.08, 1.36), (1.1, 1.18))]; tube(m, (0.5, 0, 0.3), (1.25, 0, 1.2), 0.15, 0.09, e); tube(toy("#ffc845"), (1.2, 0, 1.14), (1.34, 0, 1.32), 0.1, 0.22, e, 32, False); curve(e, m, [(0.35, 0, 1.15), (0.1, 0, 1.5), (-0.5, 0, 1.45), (-0.95, 0, 0.95), (-0.65, 0, 0.35)], 0.075); ball(toy("#ffc845"), (0, -0.66, 0.6), (0.13, 0.13, 0.05), e); [ball(toy("#fbfaf5"), (math.cos(i * 1.047) * 0.22, -0.64, 0.6 + math.sin(i * 1.047) * 0.22), (0.12, 0.12, 0.05), e) for i in range(6)]; return 290, 162
def tennis():
    ball(rough_mat("f", ["#a8c82a", "#c6e23a", "#d8f04f"], 8, 0.05), (0.36, 0, 0.34), 0.34, None); curve(None, toy("#f4f8e0", 0.7), [(0.36 - math.cos(t * 0.32 - 1.3) * 0.2, -0.34 * math.sqrt(max(0.05, 1 - (math.cos(t * 0.32 - 1.3) * 0.2 / 0.34) ** 2 - (math.sin(t * 0.32 - 1.3)) ** 2 * 0.95)), 0.34 + math.sin(t * 0.32 - 1.3) * 0.32) for t in range(9)], 0.022); return 72, 70
def yardstick():
    rb(rough_mat("w", ["#d6a85c", "#e8c27a", "#f2d698"], 1.2, 0.01, stretch=6), (3.1, 0, 0.17), (6.1, 0.2, 0.32), 0.03); [rb(mat("#2a1c10"), (0.2 + i * 0.16, -0.1, 0.31 - (0.06 if i % 4 == 0 else 0.035)), (0.018, 0.02, 0.12 if i % 4 == 0 else 0.07), 0.002) for i in range(37)]; [text(str(i + 1), mat("#2a1c10"), (0.84 + i * 0.64, -0.11, 0.12), 0.15, font="treb", depth=0.002) for i in range(9)]; return 620, 36


if __name__ == "__main__":
    from sets import SETS
    if not ONLY or "wall" in ONLY: wall(False)
    if not ONLY or "core" in ONLY: wall(True)
    if not ONLY or "fringe" in ONLY: fringe()
    if not ONLY or "props" in ONLY:
        for f in (gnome, pot, sneaker, can, tennis, yardstick): reset(); w, h = f(); shot("prop-" + f.__name__, w, h, 2)
    for n, (face, core, strip, props) in SETS.items():
        if ONLY and n not in ONLY: continue
        reset(); R.seed(3); face(); shot(n + "-face", 1600, 900, 1.5); reset(); R.seed(4); core(); shot(n + "-core", 1600, 900, 1); reset(); R.seed(5); strip(); shot(n + "-fringe", 512, 48, 2)
        for f in props: reset(); R.seed(6); w, h = f(); shot("prop-" + f.__name__, w, h, 2)
