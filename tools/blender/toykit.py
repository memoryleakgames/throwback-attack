"""Toy-making helpers: plastic, rounded blocks, limbs, faces. Used by toys.py and cast.py."""
import os
from kit import *
import kit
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
