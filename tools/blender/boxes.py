"""A toy box for every figure: figure and accessories twist-tied behind a plastic window. Used by toys.py (names "boxes" or "box-skater").
"Then" boxes are loud and from 1996. "Now" boxes are tasteful and cost more."""
from toykit import *
kit.FONTS.update(light="C:/Windows/Fonts/segoeuil.ttf", plain="C:/Windows/Fonts/segoeui.ttf", semi="C:/Windows/Fonts/seguisb.ttf")
WIDE, TALL, DEEP = 11.4, 16.2, 4.7
L, RR, B, T = -5.0, 5.0, 4.0, 13.1  # the window
F = -DEEP / 2  # the front

# main card, second colour, inside, pattern inside
LOOK = dict(
    skater=("#f0311c", "#ffd21f", "#1aa7b8", "#8ff03a"), goth=("#4a1a86", "#ff3d9a", "#1c1230", "#8a3de0"), dialup=("#0f9a8c", "#ffd21f", "#20389a", "#3fd8ff"),
    fifth=("#1f7ae8", "#ff9ad8", "#b6dcff", "#ffffff"), sleepover=("#ff4fa3", "#ffe14a", "#6a3fd0", "#ffb0e0"), gymteacher=("#1c3fa8", "#ff7a1c", "#d8372a", "#ffd21f"),
    remote=("#e9dfcf", "#3f5f7a", "#c9d6de", "#f4efe4"), parent=("#e8cfc0", "#9a4f36", "#f3e6da", "#d9a58c"), plant=("#d3dcc4", "#3f5f3a", "#eef0e0", "#a4b88c"),
    homeowner=("#e6d9b8", "#7a5626", "#f2ead6", "#d4b87c"), guru=("#e2d3e6", "#6f4a82", "#f3eaf2", "#c8a8d4"), marathon=("#cfe0e2", "#1f5f6c", "#eaf2f0", "#8fbcc0"))


def words(s, col, x, z, size, width, font="impact", out=None, rim=0.1, rot=0.0, y=F - 0.012, parent=None, lean=0.0, depth=0.004):
    """Printed words, shrunk to fit width. out = outline colour."""
    f = None
    for c, dx, dz, up in ([(out, math.sin(a / 14 * 2 * pi) * rim, math.cos(a / 14 * 2 * pi) * rim, 0) for a in range(14)] if out else []) + [(col, 0, 0, 0.03)]:
        o = text(s, mat(c, 0.45), (x + dx, y - up, z + dz), size, (pi / 2, rot, 0), font, depth, parent=parent); o.data.shear = lean; o.data.space_line = 0.86
        if not f: bpy.context.view_layer.update(); f = min(1, width / max(0.01, o.dimensions.x))
        o.scale = (f,) * 3


def flat(name, pts, m, y, parent=None):
    """A flat printed shape facing the viewer, from x, z points."""
    return put(raw(name, [(x, 0, z) for x, z in pts], [tuple(range(len(pts)))], m), (0, y, 0), parent=parent)


def star(x, z, r, n, inner=0.72, turn=0.0, squash=1.0): return [(x + math.sin(i / n * pi + turn) * r * (1 if i % 2 else inner), z + math.cos(i / n * pi + turn) * r * squash * (1 if i % 2 else inner)) for i in range(n * 2)]


def film(alpha, name):
    """Thin clear plastic; alpha = how much white shows."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    o, t, e, a = n.new("ShaderNodeOutputMaterial"), n.new("ShaderNodeBsdfTransparent"), n.new("ShaderNodeEmission"), n.new("ShaderNodeMixShader")
    a.inputs[0].default_value = alpha; l.new(t.outputs[0], a.inputs[1]); l.new(e.outputs[0], a.inputs[2]); l.new(a.outputs[0], o.inputs[0])
    return m


def box(who, make, info):
    """make() gives every thing and the figure; info = name, era, pack (three jokes) and the ids of its four things."""
    then = info["era"] == "then"; main, two, inside, pat = LOOK[who]
    start(18.6, 900, 1240, 0.45, TALL / 2 + 0.25, 128); every, d = make(); stuff = [every[t] for t in info["things"]]; s = bpy.context.scene; s.camera.data.sensor_fit = "VERTICAL"
    light("AREA", (-3, -26, 9), 2300 if then else 1150, "#ffffff", 12, target=(0, 0, 8))
    root = empty(rot=(0, 0, -0.2)); card, sec, ins = mat(main, 0.35 if then else 0.8, coat=0.5 if then else 0), mat(two, 0.4), mat(inside, 0.6)
    def slab(m, x0, x1, y0, y1, z0, z1): return rb(m, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), 0.04, parent=root)
    W2 = WIDE / 2
    ring = lambda y: [(-W2, y, 0), (W2, y, 0), (W2, y, TALL), (-W2, y, TALL), (L, y, B), (RR, y, B), (RR, y, T), (L, y, T)]
    put(raw("front", ring(F) + ring(F + 0.16), [(k, (k + 1) % 4, (k + 1) % 4 + 4, k + 4) for k in range(4)] + [(k + 4, (k + 1) % 4 + 4, (k + 1) % 4 + 12, k + 12) for k in range(4)], card), (0, 0, 0), parent=root)
    slab(card, -W2, -W2 + 0.14, F + 0.02, -F, 0, TALL); slab(card, W2 - 0.14, W2, F + 0.02, -F, 0, TALL); slab(card, -W2, W2, F + 0.02, -F, TALL - 0.14, TALL); slab(ins, -W2, W2, -F - 0.14, -F, 0, TALL); slab(ins, L - 0.5, RR + 0.5, F + 0.2, -F, B - 0.3, B)
    slab(card, -1.7, 1.7, -F - 0.12, -F, TALL - 0.1, TALL + 0.95); slab(mat("#20242a"), -0.8, 0.8, -F - 0.16, -F - 0.1, TALL + 0.32, TALL + 0.6)
    back = -F - 0.17
    # printed inside
    if then:
        for i in range(18):
            a, b = i / 18 * 2 * pi, (i + 0.5) / 18 * 2 * pi  # rays, cut off at the edges
            q = lambda t: min([abs(k / v) for k, v in (((5.5 + 1.2) if math.sin(t) > 0 else 4.3, math.sin(t)), ((T + 0.6 - 8.2) if math.cos(t) > 0 else (8.2 - B + 0.2), math.cos(t))) if abs(v) > 1e-6])
            flat(f"ray{i}", [(-1.2, 8.2)] + [(-1.2 + math.sin(t) * q(t), 8.2 + math.cos(t) * q(t)) for t in (a, b)], mat(pat, 0.6), back, root)
    else:
        flat("arch", [(-4.5, B - 0.1)] + [(-1.5 - math.cos(i / 24 * pi) * 3.0, 9.4 + math.sin(i / 24 * pi) * 3.0) for i in range(25)] + [(1.5, B - 0.1)], mat(pat, 0.8), back, root)
    # the figure, tied in
    e = empty((-1.75, 0.15, B + 0.03), (0, 0, 0.36), 0.9 if then else 0.84, root)
    d["legs"](e); d["torso"](e); d["head"](e, "ok"); lo = P(-2.5, 3.5, 1.1)
    arm_at(e, P(1.72, 5.2, 0), P(2.3, 3.95, 0.4), P(2.1, 3.5, 1.5), d["sleeve"], d["skin"], d["long"]); arm_at(e, P(-1.72, 5.2, 0), P(-2.45, 4.35, 0.1), lo, d["sleeve"], d["skin"], d["long"])
    tie = mat("#ffffff", 0.3)
    for p, r in ((P(2.18, 3.68, 1.12), 0.84), (lo.lerp(P(-2.45, 4.35, 0.1), 0.32), 0.84)):
        shape("ring", tie, p, (r, r, r * 1.6), (0.5, 0.1, 0), e); [tube(tie, p + Vector((0, -0.4, -0.1)), p + Vector((k * 0.34, -0.62, 0.28)), 0.035, 0.035, e) for k in (-1, 1)]
    # accessories in a column
    slab(mat(two if then else main, 0.6), 1.95, 5.6, -F - 0.5, -F - 0.16, B + 0.25, T - 0.25)
    for i, f in enumerate(stuff):
        z = T - 1.35 - i * 2.13; q = empty((3.35, 0.1, z), (0.12, 0, 0.3), 0.64, root); f(q)
    # the window and its shine
    slab(film(0.006, "pane"), L - 0.1, RR + 0.1, F + 0.17, F + 0.19, B - 0.1, T + 0.1)
    for k, (x, w, a) in enumerate(((-4.6, 1.5, 0.12), (-2.55, 0.4, 0.1), (2.6, 0.8, 0.07))):
        cut = lambda x, z: (max(L, min(RR, x)), z); flat(f"shine{k}", [cut(x, B + 2.4), cut(x + w, B + 2.4), cut(x + w + 2.2, T), cut(x + 2.2, T)] if k else [(L, B + 5), (L, T), (-2.1, T)], film(a, f"shine{k}"), F + 0.14, root)
    n, (j1, j2, j3) = info["name"], info["pack"]
    short = n.replace("The ", "")
    if then:
        # a jagged stripe, the logo, the name on a slant and two bursts
        z0 = T + 0.12; flat("zig", [(-W2, TALL - 0.02), (W2, TALL - 0.02), (W2, z0 + 0.9)] + [(W2 - (i + 1) * WIDE / 14, z0 + (0.2 if i % 2 == 0 else 1.0)) for i in range(13)] + [(-W2, z0 + 0.6)], sec, F - 0.02, root)
        words("THROWBACK ATTACK", "#ffffff", 0, T + 1.75, 1.95, WIDE - 0.7, out="#14101c", rim=0.12, rot=0.0, y=F - 0.05, parent=root, lean=0.25)
        flat("slab", [(-W2, 0.95), (W2, 1.75), (W2, 3.75), (-W2, 3.2)], mat("#14101c", 0.4), F - 0.02, root)
        words(short.upper(), two, 0.0, 2.4, 2.5, WIDE - 1.2, out="#ffffff" if who != "fifth" else "#1f3a9a", rim=0.07, rot=-0.06, y=F - 0.06, parent=root, lean=0.2)
        words(j3.upper() + "!" * (j3[-1] != "!"), "#ffffff", 0, 0.5, 0.56, WIDE - 0.9, "black", parent=root)
        for k, (x, z, j, r, t) in enumerate(((-4.15, 12.95, j1, 1.55, 0.12), (-4.1, 4.6, j2, 1.6, -0.1))):
            o = empty((0, F - 0.16 - 0.02 * k, 0), parent=root); flat(f"b{k}", star(x, z, r * 1.13, 15, 0.8), mat("#14101c", 0.5), 0.03, o); flat(f"c{k}", star(x, z, r, 15, 0.78), mat("#fff23a" if two != "#ffd21f" or k else "#ffffff", 0.4), 0, o)
            ws = j.upper().split(); h = min(range(1, len(ws) + 1), key=lambda i: max(len(" ".join(ws[:i])), len(" ".join(ws[i:])))); ls = [" ".join(ws[:h]), " ".join(ws[h:])] if len(ws) < 4 else [" ".join(ws[:2]), " ".join(ws[2:4]), " ".join(ws[4:])]
            words("\n".join(q for q in ls if q), "#d4141c", x, z, 0.86, r * 1.42, rot=-t, y=-0.04, parent=o)
    else:
        words("throwback attack", two, 0, T + 2.1, 0.62, WIDE - 2, "semi", parent=root)
        words("a considered action figure", two, 0, T + 1.1, 0.62, WIDE - 2, "light", parent=root)
        words(short.lower(), two, 0, 2.95, 1.7, WIDE - 1.4, "light", parent=root); flat("rule", [(-0.8, 1.98), (0.8, 1.98), (0.8, 1.92), (-0.8, 1.92)], sec, F - 0.02, root)
        low = lambda j: j.lower().rstrip("!.") + "."
        words(low(j1) + "  " + low(j2), two, 0, 1.38, 0.6, WIDE - 1, "semi", parent=root); words(low(j3), two, 0, 0.66, 0.6, WIDE - 1, "plain", parent=root)
    o = text(short.upper() if then else short.lower(), mat(two, 0.5), (W2 + 0.03, 0, 8), 2.0 if then else 1.5, (pi / 2, -pi / 2, pi / 2), "impact" if then else "light", 0.01, parent=root)
