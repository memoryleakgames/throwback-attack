"""Action figures (in loose parts, so they can aim and fall apart), throwables and rubble.
blender -b --factory-startup --python tools/blender/toys.py -- outdir [names...]   names: skater remote things rubble"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
args = sys.argv[sys.argv.index("--") + 1:]; OUT = args[0]; ONLY = args[1:] or ["skater", "remote", "things", "rubble"]
P = lambda x, y, z: Vector((x, -z, y))  # art space (y up, z towards the viewer) to Blender


def start(scale, w, h, cx=0, cz=0, samples=72):
    reset(); s = bpy.context.scene
    gpu(samples, w, h, ""); s.render.film_transparent = True; s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"; s.render.image_settings.color_mode = "RGBA"
    s.cycles.adaptive_threshold = 0.015; s.render.use_persistent_data = True
    c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = scale
    o = put(c, (cx, -30, cz + 2.6)); o.rotation_euler = (pi / 2 - 0.0867, 0, 0); s.camera = o
    w_ = bpy.data.worlds.new("w"); s.world = w_; w_.use_nodes = True; w_.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.82, 1, 1); w_.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    k = scale / 14
    light("AREA", (cx - 11 * k, -13 * k, cz + 14 * k), 2500 * k * k, "#fff0dc", 5 * k, target=(cx, 0, cz)); light("AREA", (cx + 13 * k, 4 * k, cz + 8 * k), 1700 * k * k, "#ffb98a", 4 * k, target=(cx, 0, cz)); light("AREA", (cx + 5 * k, -16 * k, cz - 2 * k), 380 * k * k, "#b8ccff", 9 * k, target=(cx, 0, cz))


def toy(col, rough=0.32, coat=0.35): return mat(col, rough, coat=coat)


def rb(m, loc, size, r=0.1, rot=(0, 0, 0), parent=None, taper=1.0):
    """Rounded block; taper = how wide the bottom is compared with the top."""
    x, y, z = (v / 2 for v in size); t = taper
    v = [(-x * t, -y * t, -z), (x * t, -y * t, -z), (x * t, y * t, -z), (-x * t, y * t, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    d = bpy.data.meshes.new("rb"); d.from_pydata(v, [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); d.materials.append(m); d.shade_smooth()
    o = put(d, loc, 1, rot, parent); b = o.modifiers.new("b", "BEVEL"); b.width = r; b.segments = 5; b.limit_method = "NONE"; b.harden_normals = False
    return o


def tube(m, a, b, r1, r2, parent=None, n=28, cap=True):
    """Tapered limb with rounded ends."""
    a, b = Vector(a), Vector(b); L = (b - a).length; pts = [(0, -r1 * 0.98)]
    pts = [(r1 * math.sin(t * pi / 12), -r1 * math.cos(t * pi / 12)) for t in range(7)] + [(r2 * math.cos(t * pi / 12), L + r2 * math.sin(t * pi / 12)) for t in range(7)] if cap else [(r1, 0), (r2, L)]
    v, f = [], []
    for r, z in pts: v += [(max(r, 0.001) * math.cos(i / n * 2 * pi), max(r, 0.001) * math.sin(i / n * 2 * pi), z) for i in range(n)]
    for k in range(len(pts) - 1): f += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    if not cap: f += [tuple(range(n))[::-1], tuple(range((len(pts) - 1) * n, len(pts) * n))]
    d = bpy.data.meshes.new("tube"); d.from_pydata(v, [], f); d.materials.append(m); cap and d.shade_smooth()
    return put(d, a, 1, (b - a).to_track_quat("Z", "Y").to_euler(), parent)


ball = lambda m, p, s, parent, rot=(0, 0, 0): shape("ball", m, p, [v * 2 for v in ((s, s, s) if not hasattr(s, "__len__") else (s[0], s[2], s[1]))], rot, parent)
PIN = lambda: mat("#c4c9d0", 0.2, 1)


def hand(e, m, p, d):
    """C-grip toy hand at p, pointing along d."""
    ball(m, p, 0.42, e); d = Vector(d).normalized(); s = d.cross(Vector((0, 1, 0))).normalized()
    for k in (-1, 1): tube(m, p + s * 0.24 * k + d * 0.15, p + s * 0.3 * k + d * 0.62, 0.16, 0.12, e)


def arm_at(e, sh, el, ha, sleeve, skin, long):
    sh, el, ha = (Vector(v) for v in (sh, el, ha)); ball(sleeve, sh, 0.6, e); tube(sleeve, sh, sh.lerp(el, 0.82), 0.5, 0.45, e); ball(sleeve if long else skin, el, 0.42, e)
    shape("cyl", PIN(), el + Vector((0, -0.36, 0)), (0.26, 0.26, 0.16), (pi / 2, 0, 0), e); tube(sleeve if long else skin, el.lerp(ha, 0.12), el.lerp(ha, 0.74), 0.42 if long else 0.36, 0.38 if long else 0.29, e); hand(e, skin, ha, ha - el)
    if long: shape("ring", toy("#d8dee6"), el.lerp(ha, 0.74), (0.8, 0.8, 1.2), (ha - el).to_track_quat("Z", "Y").to_euler(), e)


def face(e, mood, skin, dark, brow, lips="#8c2230"):
    """Moulded and painted: eyes, brows, nose, mouth on a head centred at (0, 7.2, 0), radius about 1.6."""
    W, K = toy("#fbfbf6", 0.15), toy("#17120f", 0.08)
    on = lambda x, y, out=0.0: P(x, 7.2 + y, (1.52 + out) * math.sqrt(max(0, 1 - (x / 1.64) ** 2 - (y / 1.64) ** 2)))
    tilt = lambda x, y: (-y * 0.55, 0, x * 0.62)
    for s in (-1, 1):
        x = s * 0.62
        if mood == "hurt":
            for k in (-1, 1): tube(K, on(x - s * 0.3, 0.16 + k * 0.28, 0.04), on(x + s * 0.02 - s * 0.0 + s * -0.0 + (-s) * -0.26, 0.16, 0.06), 0.075, 0.075, e)
        elif mood == "glee":
            for k in range(6): a, b = k / 6 * pi, (k + 1) / 6 * pi; tube(K, on(x + math.cos(a) * 0.34, 0.06 + math.sin(a) * 0.3, 0.04), on(x + math.cos(b) * 0.34, 0.06 + math.sin(b) * 0.3, 0.04), 0.08, 0.08, e)
        else:
            ball(W, on(x, 0.14, -0.1), (0.4, 0.44, 0.17), e, tilt(x, 0.14)); ball(K, on(x + 0.07, 0.12, 0.05), (0.2, 0.25, 0.07), e, tilt(x, 0.12)); ball(mat("#ffffff", glow=0.5), on(x + 0.13, 0.22, 0.12), 0.06, e)
        lift = {"ok": (-0.14, 0.1), "hurt": (0.2, -0.16), "glee": (0.1, 0.1)}[mood]
        tube(brow, on(x - s * 0.38, 0.72 + lift[0], 0.05), on(x + s * 0.4, 0.74 + lift[1], 0.05), 0.1, 0.085, e)
    ball(skin, on(0.02, -0.2, 0.06), (0.22, 0.2, 0.22), e)
    if mood == "ok":  # smirk
        q = [on(-0.42 + i * 0.16, -0.78 + (i / 6) ** 2 * 0.24, 0.03) for i in range(7)]; [tube(toy(lips), q[i], q[i + 1], 0.075, 0.075, e) for i in range(6)]
    else:
        w, h = (0.58, 0.36) if mood == "glee" else (0.4, 0.4)
        ball(toy(lips), on(0.04, -0.82, -0.07), (w, h, 0.16), e, (0.5, 0, 0)); ball(W, on(0.04, -0.66 if mood == "glee" else -0.6, -0.01), (w * 0.8, 0.11, 0.12), e, (0.4, 0, 0))


def skater():
    skin, red, jean, white, hair, tip, black = toy("#f2b58a"), toy("#e22c1c"), toy("#2b5fae", 0.45, 0.15), toy("#f4f2ea"), toy("#54301a"), toy("#ffd84a"), toy("#22242c")
    def legs(e):
        for s, z in ((-1, 0.1), (1, 0.25)):
            x = s * 0.92; tube(jean, P(s * 0.72, 2.8, 0), P(x, 1.1, z), 0.7, 0.8, e); tube(jean, P(x, 1.15, z), P(x, 0.66, z), 0.86, 0.94, e, cap=False); shape("cyl", PIN(), P(s * 0.72 - 0.62, 1.95, z), (0.28, 0.28, 0.2), (0, pi / 2, 0), e)
            rb(black, P(x, 0.46, z + 0.45), (1.25, 2.15, 0.62), 0.26, parent=e); rb(white, P(x, 0.16, z + 0.45), (1.36, 2.3, 0.26), 0.1, parent=e); [tube(white, P(x - 0.3, 0.8 - k * 0.07, z + 0.75 + k * 0.28), P(x + 0.3, 0.8 - k * 0.07, z + 0.75 + k * 0.28), 0.06, 0.06, e) for k in range(3)]
        rb(jean, P(0, 2.95, 0), (2.5, 1.6, 0.95), 0.34, parent=e); rb(black, P(0, 3.4, 0), (2.42, 1.55, 0.26), 0.1, parent=e); rb(PIN(), P(0, 3.4, 0.82), (0.5, 0.12, 0.36), 0.05, parent=e)
        ch = [P(-1.2 + 0.0 * i, 3.2 - math.sin(i / 10 * pi) * 0.9, 0.72 - i * 0.12) for i in range(11)]; [shape("ring", PIN(), c, 0.22, (R.uniform(0, 3), R.uniform(0, 3), 0), e) for c in ch]
    def torso(e):
        rb(red, P(0, 4.5, 0), (2.75, 1.7, 2.25), 0.5, parent=e, taper=0.86); tube(skin, P(0, 5.4, 0), P(0, 5.95, 0), 0.46, 0.46, e); shape("ring", toy("#18b8a8"), P(0, 5.66, 0.05), (1.25, 1.25, 2.4), parent=e)
        for s in (-1, 1): rb(toy("#ffd02e"), P(s * 0.58, 4.42, 0.84), (1.3, 0.1, 0.46), 0.04, (0, s * 0.5, 0), e)
    def head(e, mood):
        ball(skin, P(0, 7.2, 0), (1.62, 1.62, 1.52), e); face(e, mood, skin, None, hair); [ball(skin, P(s * 1.6, 7.1, -0.05), (0.26, 0.42, 0.34), e) for s in (-1, 1)]
        ball(hair, P(0, 7.8, -0.42), (1.72, 1.28, 1.45), e)
        for x, z, h in ((-1.25, 0.35, .9), (-0.75, 0.85, 1), (-0.1, 1.0, 1.1), (0.55, 0.9, 1), (1.15, 0.45, .9), (-1.4, -0.5, 1), (-0.75, -0.1, 1.35), (0.05, 0.2, 1.4), (0.85, -0.1, 1.3), (1.4, -0.6, 1), (-0.5, -1, 1.2), (0.5, -1, 1.2), (0, -0.6, 1.5)):
            a, b = P(x, 8.35 - abs(x) * 0.3 - max(0, z) * 0.12, z), P(x * 1.4, 8.45 + h - abs(x) * 0.2, z * 1.35 + 0.1); m = a.lerp(b, 0.5); tube(hair, a, m, 0.42, 0.25, e); tube(tip, m, b, 0.26, 0.05, e)
    return dict(legs=legs, torso=torso, head=head, sleeve=white, skin=skin, long=False, base="#e22c1c")


def remote():
    skin, shirt, pj, hair, pink, blue, dark = toy("#7d4c2e"), toy("#f1f5f9"), toy("#8fcdea", 0.5, 0.1), toy("#1b1512", 0.4), toy("#ff93c0", 0.5, 0.1), toy("#1c50b8"), toy("#2a2e3a", 0.25)
    def legs(e):
        spots = toy("#ffffff", 0.5, 0.1)
        for s, z in ((-1, 0.1), (1, 0.25)):
            x = s * 0.88; a, b = P(s * 0.7, 2.8, 0), P(x, 0.9, z); tube(pj, a, b, 0.7, 0.76, e)
            for i in range(16): t, q = (i * 0.37) % 1, i * 1.9; c = a.lerp(b, t); r = 0.7 + 0.05 * t; ball(spots, c + Vector((math.cos(q) * r, math.sin(q) * r, 0)), 0.13, e)
            ball(pink, P(x, 0.42, z + 0.4), (0.8, 0.5, 1.2), e); [(tube(pink, P(x + k * 0.28, 0.75, z + 0.75), P(x + k * 0.5, 1.75, z + 0.6), 0.17, 0.2, e), ball(toy("#17120f", 0.1), P(x + k * 0.26, 0.68, z + 1.42), 0.1, e)) for k in (-1, 1)]; ball(toy("#ffffff"), P(x, 0.52, z + 1.6), 0.13, e)
        rb(pj, P(0, 2.95, 0), (2.45, 1.58, 0.95), 0.36, parent=e)
    def torso(e):
        rb(shirt, P(0, 4.45, 0), (2.7, 1.66, 2.35), 0.5, parent=e, taper=0.88); tube(skin, P(0, 5.4, 0), P(0, 5.95, 0), 0.46, 0.46, e)
        rb(blue, P(0, 4.3, 0.87), (0.42, 0.14, 1.7), 0.06, parent=e, taper=1.5); rb(blue, P(0, 5.32, 0.86), (0.42, 0.24, 0.34), 0.1, parent=e); [rb(shirt, P(s * 0.42, 5.46, 0.62), (0.85, 0.42, 0.26), 0.1, (0, s * 0.42, 0), e) for s in (-1, 1)]
        rb(shirt, P(0.75, 4.75, 0.84), (0.6, 0.08, 0.6), 0.03, parent=e); tube(toy("#e22c1c"), P(0.75, 4.8, 0.95), P(0.75, 5.2, 0.95), 0.05, 0.05, e)
    def head(e, mood):
        ball(skin, P(0, 7.2, 0), (1.6, 1.64, 1.52), e); face(e, mood, skin, None, hair); ball(hair, P(0, 7.86, -0.4), (1.7, 1.24, 1.42), e)
        for i in range(60): a, b = R.uniform(0, 6.3), R.uniform(0.05, 1.4); ball(hair, P(math.cos(a) * math.cos(b) * 1.62, 7.9 + math.sin(b) * 1.2, -0.42 + math.sin(a) * math.cos(b) * 1.34), 0.24, e)
        for s in (-1, 1): shape("ring", toy("#101014", 0.1, 1), P(s * 0.64, 7.36, 1.56), (1.06, 1.06, 1.6), (pi / 2 + 0.05, 0, s * 0.3), e)
        tube(toy("#101014", 0.1, 1), P(-0.14, 7.42, 1.66), P(0.14, 7.42, 1.66), 0.06, 0.06, e)
        q = [P(math.cos(a / 14 * pi) * 1.84, 7.25 + math.sin(a / 14 * pi) * 2.0, -0.15) for a in range(15)]; [tube(dark, q[i], q[i + 1], 0.14, 0.14, e) for i in range(14)]
        for s in (-1, 1): ball(dark, P(s * 1.76, 7.15, 0), (0.34, 0.64, 0.6), e)
        tube(dark, P(-1.8, 6.8, 0.3), P(-0.85, 6.05, 1.5), 0.08, 0.08, e); ball(toy("#e22c1c"), P(-0.78, 6.02, 1.55), 0.19, e)
    return dict(legs=legs, torso=torso, head=head, sleeve=shirt, skin=skin, long=True, base="#2b7fd6")


# ---- things to throw, each about 2 units across, centred on the origin
def things():
    k = toy; D = {}
    def rock(e):
        o = shape("ball", k("#9b958c", 0.75, 0), (0, 0, 0), (2.1, 1.7, 1.5), parent=e); o.data = o.data.copy()
        for v in o.data.vertices: v.co *= 1 + 0.12 * math.sin(v.co.x * 9 + v.co.z * 5) * math.cos(v.co.y * 7 + v.co.z * 4)
        for s in (-1, 1): ball(k("#ffffff", 0.1), (s * 0.33 + 0.1, -0.78, 0.28), 0.27, e); ball(k("#111111", 0.1), (s * 0.33 + 0.16, -1.0, 0.24), 0.13, e)
        q = [Vector((-0.2 + i * 0.1, -0.88 + abs(i - 3) * 0.02, -0.22 - math.sin(i / 6 * pi) * 0.12)) for i in range(7)]; [tube(k("#3a2a22"), q[i], q[i + 1], 0.045, 0.045, e) for i in range(6)]
    def dodgeball(e): ball(k("#d62b22", 0.45, 0.1), (0, 0, 0), 0.98, e); [shape("ring", k("#a81c16", 0.5, 0), (0, 0, 0), (1.87, 1.87, 0.5), r, e) for r in ((0, 0, 0), (pi / 2, 0, 0.5), (0, pi / 2, 0.5))]
    def boombox(e):
        rb(k("#b8bec8", 0.25, 0.5), (0, 0, -0.1), (2.5, 0.8, 1.4), 0.12, parent=e); rb(k("#22262e"), (0, -0.38, 0.1), (0.8, 0.12, 0.5), 0.04, parent=e)
        for s in (-1, 1): shape("cyl", k("#1a1c22"), (s * 0.82, -0.4, -0.15), (0.78, 0.78, 0.1), (pi / 2, 0, 0), e); shape("cyl", k("#59616e", 0.3), (s * 0.82, -0.46, -0.15), (0.5, 0.5, 0.06), (pi / 2, 0, 0), e); ball(k("#1a1c22"), (s * 0.82, -0.48, -0.15), 0.12, e); tube(k("#22262e"), (s * 0.95, 0, 0.55), (s * 0.95, 0, 0.95), 0.07, 0.07, e)
        tube(k("#22262e"), (-0.95, 0, 0.95), (0.95, 0, 0.95), 0.08, 0.08, e); [rb(k(c), (-0.3 + i * 0.2, -0.42, -0.45), (0.15, 0.08, 0.14), 0.02, parent=e) for i, c in enumerate(("#ff3d7f", "#ffd23f", "#19b5a5", "#ffffff"))]
    def jack(e):
        m = mat("#d9b24a", 0.18, 1)
        for a in ((1, 0, 0), (0, 1, 0), (0, 0, 1)): v = Vector(a) * 0.82; tube(m, -v, v, 0.1, 0.1, e); (a != (0, 1, 0)) and [ball(m, v * s, 0.23, e) for s in (-1, 1)]
    def tape(e, c="#ff5f9a"):
        rb(k("#26282f"), (0, 0, 0), (2.2, 0.3, 1.4), 0.08, parent=e); rb(k(c), (0, -0.14, 0.12), (1.9, 0.08, 0.8), 0.03, parent=e); rb(k("#f7f4ec"), (0, -0.18, 0.36), (1.7, 0.05, 0.22), 0.02, parent=e)
        for s in (-1, 1): shape("cyl", k("#ffffff"), (s * 0.45, -0.19, -0.02), (0.42, 0.42, 0.06), (pi / 2, 0, 0), e); shape("cyl", k("#26282f"), (s * 0.45, -0.22, -0.02), (0.24, 0.24, 0.06), (pi / 2, 0, 0), e)
    def tapes(e):
        for i, (c, a) in enumerate((("#ffd23f", 0.35), ("#19b5a5", -0.3), ("#ff5f9a", 0.05))): q = empty((0, 0.35 - i * 0.35, 0.3 - i * 0.28), (0, a, 0), 0.92, e); tape(q, c)
        rb(k("#c79a55"), (0, 0, -0.62), (2.3, 1.2, 0.8), 0.06, parent=e)
    def rollerskate(e):
        rb(k("#fbfaf5"), (-0.35, 0, 0.45), (1.0, 0.8, 1.3), 0.25, parent=e); rb(k("#fbfaf5"), (0.15, 0, -0.05), (2.0, 0.8, 0.65), 0.28, parent=e); rb(k("#ff5f9a"), (-0.35, 0, 1.0), (1.08, 0.88, 0.22), 0.08, parent=e); rb(k("#c4c9d0"), (0.1, 0, -0.42), (1.8, 0.6, 0.12), 0.04, parent=e); rb(k("#ff5f9a"), (1.1, 0, -0.45), (0.3, 0.4, 0.4), 0.12, parent=e)
        for x in (-0.55, 0.65): shape("donut", k("#ffd23f"), (x, -0.4, -0.72), 0.5, (pi / 2, 0, 0), e); shape("donut", k("#e0aa20"), (x, 0.35, -0.72), 0.5, (pi / 2, 0, 0), e); ball(PIN(), (x, -0.45, -0.72), 0.12, e)
        for i in range(4): tube(k("#19b5a5"), (-0.05 + i * 0.1, -0.42, 0.75 - i * 0.22), (0.12 + i * 0.12, -0.3, 0.7 - i * 0.2), 0.05, 0.05, e)
    def top(e):
        tube(PIN(), (0, 0, -1.1), (0, 0, -0.7), 0.03, 0.14, e); tube(k("#ffd23f"), (0, 0, -0.75), (0, 0, -0.15), 0.15, 0.82, e, 40, False); tube(k("#e22c1c"), (0, 0, -0.15), (0, 0, 0.12), 0.95, 0.95, e, 40, False); tube(k("#2b7fd6"), (0, 0, 0.12), (0, 0, 0.5), 0.82, 0.2, e, 40, False); tube(k("#f7f4ec"), (0, 0, 0.5), (0, 0, 1.0), 0.1, 0.1, e); ball(k("#e22c1c"), (0, 0, 1.05), 0.2, e)
    def clock(e):
        shape("cyl", k("#e22c1c"), (0, 0, 0), (1.75, 1.75, 0.6), (pi / 2, 0, 0), e); shape("cyl", k("#fffdf4"), (0, -0.28, 0), (1.45, 1.45, 0.1), (pi / 2, 0, 0), e); tube(k("#111111"), (0, -0.38, 0), (0, -0.38, 0.52), 0.05, 0.04, e); tube(k("#111111"), (0, -0.38, 0), (0.34, -0.38, -0.16), 0.06, 0.05, e)
        for i in range(12): a = i / 12 * 2 * pi; ball(k("#111111"), (math.cos(a) * 0.6, -0.34, math.sin(a) * 0.6), 0.045, e)
        for s in (-1, 1): ball(mat("#e0b040", 0.15, 1), (s * 0.55, 0, 0.92), (0.4, 0.28, 0.4), e, (0, s * 0.5, 0)); tube(PIN(), (s * 0.5, 0, -0.75), (s * 0.75, 0, -1.08), 0.08, 0.1, e)
    def yoyo(e): [shape("cyl", k("#19c24f"), (0, y, 0), (1.9, 1.9, 0.42), (pi / 2, 0, 0), e) for y in (-0.3, 0.3)]; shape("ring", k("#ffe14a"), (0, -0.52, 0), (1.45, 1.45, 1.4), (pi / 2, 0, 0), e); rb(k("#ffe14a"), (0, -0.52, 0), (0.55, 0.06, 0.55), 0.02, (0, pi / 4, 0), e); tube(k("#ffffff"), (0.15, 0, 0.6), (0.3, 0, 1.5), 0.04, 0.04, e)
    def board(e):
        rb(k("#7a4fe0"), (0, 0, 0.1), (2.4, 0.85, 0.16), 0.07, parent=e); [rb(k("#7a4fe0"), (s * 1.3, 0, 0.22), (0.6, 0.85, 0.16), 0.07, (0, -s * 0.5, 0), e) for s in (-1, 1)]; rb(k("#26282f", 0.9, 0), (0, 0, 0.2), (2.3, 0.78, 0.05), 0.02, parent=e)
        for x in (-0.8, 0.8): rb(PIN(), (x, 0, -0.08), (0.3, 0.6, 0.2), 0.05, parent=e); [shape("donut", k("#ffe14a"), (x, y, -0.28), 0.42, (pi / 2, 0, 0), e) for y in (-0.38, 0.38)]
    def soda(e): tube(k("#fbfaf5"), (0, 0, -1.0), (0, 0, 0.6), 0.6, 0.85, e, 40, False); tube(k("#ff7a2e"), (0, 0, -0.55), (0, 0, 0.15), 0.68, 0.79, e, 40, False); tube(k("#e4eef4", 0.15), (0, 0, 0.6), (0, 0, 0.76), 0.95, 0.92, e, 40, False); tube(k("#e22c1c"), (0.1, 0, 0.7), (0.4, 0, 1.4), 0.09, 0.09, e); text("XXL", k("#ffffff"), (0, -0.8, -0.2), 0.55, parent=e, depth=0.05)
    def calendar(e):
        rb(k("#fffdf6"), (0, 0, -0.1), (1.9, 0.3, 1.8), 0.05, parent=e); rb(k("#2b7fd6"), (0, -0.03, 0.62), (1.94, 0.32, 0.42), 0.05, parent=e); [shape("ring", PIN(), (x, -0.05, 0.88), 0.34, (0, pi / 2, 0), e) for x in (-0.5, 0.5)]
        for i in range(12): rb(k("#ff5f5f" if i % 3 else "#ffc21f"), (-0.63 + (i % 4) * 0.42, -0.16, 0.2 - (i // 4) * 0.4), (0.32, 0.04, 0.28), 0.015, parent=e)
    def chair(e):
        m = k("#2a2e3a", 0.5, 0.1); rb(m, (-0.55, 0, 0.65), (0.25, 1.0, 1.2), 0.12, (0, -0.12, 0), e); rb(m, (0.1, 0, -0.05), (1.3, 1.05, 0.26), 0.12, parent=e); tube(PIN(), (0.05, 0, -0.1), (0.05, 0, -0.7), 0.08, 0.1, e); tube(m, (-0.1, -0.5, 0.3), (0.5, -0.5, 0.3), 0.08, 0.08, e); tube(m, (0.1, -0.5, 0.3), (0.1, -0.5, 0), 0.05, 0.05, e)
        for i in range(5): a = i / 5 * 2 * pi + 0.3; q = Vector((0.05 + math.cos(a) * 0.75, math.sin(a) * 0.75, -0.8)); tube(PIN(), (0.05, 0, -0.7), q, 0.08, 0.06, e); ball(k("#111111"), q + Vector((0, 0, -0.14)), 0.15, e)
    def mail(e):
        rb(k("#fffdf6"), (0, 0, 0), (2.0, 0.16, 1.35), 0.05, parent=e); [tube(k("#9aa5b4"), (s * 0.95, -0.1, 0.62), (0, -0.12, -0.08), 0.035, 0.035, e) for s in (-1, 1)]; shape("cyl", k("#e22c1c"), (0.95, -0.1, 0.62), (0.6, 0.6, 0.14), (pi / 2, 0, 0), e); text("!", k("#ffffff"), (0.95, -0.2, 0.62), 0.5, parent=e, depth=0.02)
    for n, f in list(locals().items()):
        if callable(f) and n not in ("k",): D[n] = f
    return D


def render(path): bpy.context.scene.render.filepath = os.path.join(OUT, path + ".png"); bpy.ops.render.render(write_still=True)
def vis(root, on):
    for o in [root] + root.children_recursive: o.hide_render = not on


YAW = 0.6
for who in ("skater", "remote"):
    if who not in ONLY: continue
    # Parts: 13 x 13 units, feet at 1 unit from the bottom, 36 px a unit.
    start(13, 468, 468, 0, 5.5); d = globals()[who](); parts = {}
    for n in ("legs", "torso"): parts[n] = empty(rot=(0, 0, YAW)); d[n](parts[n])
    for m in ("ok", "hurt", "glee"): parts["head-" + m] = empty(rot=(0, 0, YAW)); d["head"](parts["head-" + m], m)
    parts["far"] = empty(rot=(0, 0, YAW)); arm_at(parts["far"], P(1.72, 5.2, 0), P(2.3, 3.95, 0.4), P(2.1, 3.5, 1.5), d["sleeve"], d["skin"], d["long"])
    parts["arm"] = empty((0, 0, 5.2)); arm_at(parts["arm"], (0, 0, 0), (1.45, 0, -0.42), (2.95, 0, 0), d["sleeve"], d["skin"], d["long"])
    for n in parts: [vis(q, q is parts[n]) for q in parts.values()]; render(f"{who}-{n}")
    # Hero shot for the packaging
    start(14.5, 700, 900, 0, 5.4, 160); bpy.context.scene.camera.data.sensor_fit = "VERTICAL"; d = globals()[who](); e = empty(rot=(0, 0, YAW))
    d["legs"](e); d["torso"](e); d["head"](e, "ok"); arm_at(e, P(1.72, 5.2, 0), P(2.3, 3.95, 0.4), P(2.1, 3.5, 1.5), d["sleeve"], d["skin"], d["long"]); arm_at(e, P(-1.72, 5.2, 0), P(-2.75, 5.7, 0.2), P(-2.9, 7.2, 0.5), d["sleeve"], d["skin"], d["long"])
    q = empty(P(-2.9, 8.55, 0.6), (0, 0, -YAW), 0.95, e); things()[{"skater": "soda", "remote": "calendar"}[who]](q); shape("cyl", toy(d["base"]), P(0, -0.24, 0.3), (4.9, 4.9, 0.48), parent=e); render(f"{who}-hero")

if "things" in ONLY:
    for n, f in things().items(): start(3.3, 160, 160, 0, 0); e = empty(rot=(0.12, 0, 0.32)); f(e); bpy.context.scene.camera.location = (0, -30, 2.6); render("t-" + n)

if "rubble" in ONLY:  # 3 rows (concrete, tile, dirt) of 8 broken lumps
    start(16, 768, 288, 0, 0); s = bpy.context.scene
    for row, cols in enumerate((["#b5aea4", "#a39b90", "#c4beb3"], ["#d32637", "#efe4cc", "#b5aea4"], ["#7a5236", "#5d3b26", "#9a8a78"])):
        for i in range(8):
            import bmesh
            b = bmesh.new(); [b.verts.new((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-0.8, 0.8))) for _ in range(11)]; bmesh.ops.convex_hull(b, input=b.verts); me = bpy.data.meshes.new("l"); b.to_mesh(me); m = mat(cols[i % 3], 0.9 if row != 1 else 0.35); me.materials.append(m)
            o = put(me, (-7 + i * 2, 0, 2 - row * 2), 0.72, (R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6))); sub = o.modifiers.new("s", "SUBSURF"); sub.subdivision_type = "SIMPLE"; sub.levels = sub.render_levels = 4; t = bpy.data.textures.new("n", "CLOUDS"); t.noise_scale = 0.35; t.noise_depth = 4; dm = o.modifiers.new("d", "DISPLACE"); dm.texture = t; dm.strength = 0.28
    render("rubble")
