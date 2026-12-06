"""The breakable ground of an arena, as two pictures: the finished front (face) and what it looks like broken open (core).
Blocks come from js/arenas.js. blender -b --factory-startup --python tools/blender/ground.py -- outdir [arena...]"""
import sys, os, json; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
OUT, *WHICH = sys.argv[sys.argv.index("--") + 1:]
ARENAS = json.loads(open(os.path.join(os.path.dirname(__file__), "../../js/arenas.js"), encoding="utf8").read().split("/*json*/")[1].split("/*end*/")[0])
# top: tiles of a width in px, colours, gloss. body, deep and slab: (dark, middle, light). post: how pillars look. pipe: colour, glow.
# in: what each looks like broken open (body and slabs, deep).
CONC, BROKE, DIRT, MUD = ["#8d877e", "#b3ada3", "#c9c3b8"], ["#4f4a45", "#8f877d", "#c2b9ac"], ["#2e1c12", "#573822", "#7d583a"], ["#24150d", "#4a2f1e", "#74523a"]
WOOD, SPLIT = ["#a8682f", "#c98a48", "#dfa763"], ["#6a3d1c", "#b57a42", "#ecc48a"]
SKINS = dict(
    mall=dict(top=(38, ["#c81e30", "#f3e9d2"], 0.16), body=CONC, deep=DIRT, slab=CONC, post="stone", pipe=("#2f9c94", 0), broke=(BROKE, MUD), notes=["FREE\nHUGS", "LOST\nCAT", "BAND\nPRACTICE", "SALE"]),
    bedroom=dict(top=(124, ["#b87840", "#d09458", "#a86a36"], 0.2), body=["#e0d8c4", "#efe8d6", "#faf5e8"], deep=["#eeb0c4", "#f9ccd9", "#ffe6ec"], slab=["#b83a28", "#d84c34", "#ea6a4c"], post="books", pipe=("#c8703a", 0), broke=(SPLIT, ["#d98aa6", "#f7bccd", "#ffe2ea"]), notes=["KEEP\nOUT", "I HEART\nKYLE", "A+", "SNACKS"]),
    yard=dict(top=(16, ["#4f9a38", "#62ae42", "#448a32"], 0.8), body=["#5a3820", "#7a5030", "#94683f"], deep=DIRT, slab=WOOD, post="wood", pipe=("#2fa84a", 0), broke=(["#4a2c18", "#7d5230", "#a87a4c"], MUD), notes=["NO\nPARENTS", "PASS\nWORD?", "LEMON\nADE 5c", "LOST\nFRISBEE"]),
    rink=dict(top=(58, ["#ff3d9a", "#25c6f0", "#ffd23f", "#8a5cff"], 0.1), body=["#2e1a5c", "#40267c", "#54349a"], deep=["#170c36", "#281654", "#3a2272"], slab=["#2c1a58", "#3c2474", "#4c2e8c"], post="neon", pipe=("#25e6ff", 4), broke=(["#43305e", "#7c6a9a", "#b9a8d4"], ["#1c1038", "#382258", "#5c4480"]), notes=["COUPLES\nONLY", "NO\nGUM", "SHOES\n$2", "BE MINE"]),
    gym=dict(top=(96, ["#dca258", "#e8b46c", "#d0964c"], 0.08), body=["#e6d4a6", "#f2e4be", "#fbf1d6"], deep=["#4a5568", "#667388", "#8592a6"], slab=["#23509e", "#2f62b8", "#4478cc"], post="pads", pipe=("#ffc21f", 0), broke=(BROKE, ["#333a48", "#5c6678", "#8e98aa"]), notes=["GO\nMOLES", "PICTURE\nDAY", "BAKE\nSALE", "TRY-\nOUTS"]),
    office=dict(top=(74, ["#4a6478", "#587488", "#3f586a"], 0.95), body=["#c2c8ce", "#d6dbe0", "#e6eaee"], deep=["#5a5f68", "#767c86", "#949aa4"], slab=["#e4e0d8", "#f2efe8", "#fbfaf6"], post="white", pipe=("#ff7a3a", 0), broke=(BROKE, ["#3c4048", "#6a7078", "#9a9fa8"]), notes=["DESK IS\nTAKEN", "WHO ATE\nMY LUNCH", "WIFI:\nASK", "SMILE"]),
)
TILT = math.asin(0.15); U = 0.01


def rough_mat(name, cols, scale, bump, holes=0.0, rough=0.85, detail=8, stretch=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n["Principled BSDF"]; p.inputs["Roughness"].default_value = rough
    g = n.new("ShaderNodeNewGeometry"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 1, stretch); l.new(g.outputs["Position"], mp.inputs[0])
    a = n.new("ShaderNodeTexNoise"); a.inputs["Scale"].default_value = scale; a.inputs["Detail"].default_value = detail; a.inputs["Roughness"].default_value = 0.62; l.new(mp.outputs[0], a.inputs["Vector"])
    r = n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) < len(cols): e.new(0.5)
    for i, c in enumerate(cols): e[i].position = 0.3 + 0.42 * i / (len(cols) - 1); e[i].color = lin(c)
    l.new(a.outputs["Fac"], r.inputs[0]); l.new(r.outputs[0], p.inputs["Base Color"])
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = min(1, bump * 8); b.inputs["Distance"].default_value = bump; l.new(a.outputs["Fac"], b.inputs["Height"]); last = b
    f = n.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 45; f.inputs["Detail"].default_value = 4; l.new(g.outputs["Position"], f.inputs["Vector"])
    b2 = n.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 0.35; b2.inputs["Distance"].default_value = 0.02; l.new(f.outputs["Fac"], b2.inputs["Height"]); l.new(last.outputs[0], b2.inputs["Normal"]); last = b2
    if holes:
        v = n.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 9; l.new(g.outputs["Position"], v.inputs["Vector"]); k = n.new("ShaderNodeMapRange"); k.inputs[1].default_value = 0.1; k.inputs[2].default_value = 0.17; l.new(v.outputs["Distance"], k.inputs[0])
        b3 = n.new("ShaderNodeBump"); b3.inputs["Strength"].default_value = holes; b3.inputs["Distance"].default_value = 0.03; l.new(k.outputs[0], b3.inputs["Height"]); l.new(last.outputs[0], b3.inputs["Normal"]); last = b3
    l.new(last.outputs[0], p.inputs["Normal"]); return m


def block(m, x, y, w, h, deep=1.0, front=0.0, bevel=0.025):
    """World px box: x, top y, width, height."""
    k = 1 / math.cos(TILT); o = shape("box", m, ((x + w / 2) * U, deep / 2 + front, (900 - y - h / 2) * U * k), (w * U, deep, h * U * k))
    o.data = o.data.copy(); bpy.context.view_layer.objects.active = o
    for v in o.data.vertices: v.co = Vector((v.co.x * o.scale.x, v.co.y * o.scale.y, v.co.z * o.scale.z))
    o.scale = (1, 1, 1); b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3
    return o


def build(name, core):
    reset(); k = 1 / math.cos(TILT); A, K = ARENAS[name], SKINS[name]; Z = lambda y: (900 - y) * U * k
    if core: body = slab = rough_mat("c", K["broke"][0], 4.5, 0.5); deep = rough_mat("d", K["broke"][1], 4, 0.45); pw = 0
    else: body, slab = rough_mat("c", K["body"], 1.7, 0.05, 0.5), rough_mat("sl", K["slab"], 1.7, 0.05, 0.3, 0.6, stretch=4 if name == "yard" else 1); deep = rough_mat("d", K["deep"], 2.6, 0.3, 0.25, 0.95, stretch=1.7)
    wide, cols, gloss = K["top"]; tiles = [mat(c, gloss, coat=0.5 if gloss < 0.3 else 0) for c in cols]; under = mat({"rink": "#120a2a", "yard": "#3f7a2c"}.get(name, "#6d665e"), 0.9)
    def tile_row(x, y, w, th, plank=False):
        if core: return block(body, x, y, w, th + 2)
        block(under, x, y + 3, w, th - 3, 0.985, 0.01); q0 = 124 if plank else wide; n = max(1, round(w / q0)); q = w / n
        for i in range(n): block(slab if plank else tiles[round((x + i * q) / q0) % len(tiles)], x + i * q + 0.8, y, q - 1.6, th, 1.0, -0.02, 0.02)
        if name == "yard" and not plank:
            for i in range(int(w / 1.6)): a = (x + i * 1.6 + R.uniform(0, 2)) * U; b = R.uniform(0, 0.9); bar(tiles[i % 3] if i % 5 else mat("#8fce52", 0.8), (a, b, Z(y)), (a + R.uniform(-0.04, 0.04), b - 0.04, Z(y) + R.uniform(0.04, 0.12)), 0.011, kind="cone")
            for i in range(int(w / 3)): a = (x + i * 3 + R.uniform(0, 3)) * U; bar(tiles[i % 3], (a, -0.04, Z(y + 4)), (a + R.uniform(-0.03, 0.03), -0.07, Z(y + R.uniform(16, 32))), 0.018, kind="cone")
        if name == "rink": bar(mat("#ff3d9a", glow=5), (x * U, -0.05, Z(y + th + 4)), ((x + w) * U, -0.05, Z(y + th + 4)), 0.028)
        if name == "gym" and not plank: block(mat("#d8281f", 0.4), x, y + th, w, 5, 1.0, -0.025, 0.005)
    for x, y, w in A["ground"]:
        tile_row(x, y, w, 15); block(body, x, y + 15, w, 63, bevel=0.012); block(deep, x, y + 78, w, 900 - y - 78 + 30, 0.99, 0.01, 0.004)
        if core: continue
        if name == "gym":  # painted blocks with a blue stripe
            for r in range(3): [block(mat("#2f62b8" if r == 1 else ("#f2e4be", "#eddcb0")[(i + r) % 2], 0.5), max(x, x + i * 54 - r % 2 * 27) + 0.8, y + 21 + r * 19, min(54, x + w - max(x, x + i * 54 - r % 2 * 27), 54 if i or not r % 2 else 27) - 1.6, 17.6, 1.0, -0.015, 0.015) for i in range(int(w / 54) + 2) if x + i * 54 - r % 2 * 27 < x + w - 2]
        if name == "bedroom": [block(mat(("#6fc3cf", "#86d2da")[i % 2], 0.8), x + i * 20, y + 15, min(20, w - i * 20), 48, 1.0, -0.012, 0.002) for i in range(-(-w // 20))]; block(mat("#fbf6ea", 0.4), x, y + 62, w, 16, 1.0, -0.04, 0.02)
        if name == "office": [block(mat("#aab2ba", 0.3, 0.6), x + i * 74 + 34, y + 15, 7, 63, 1.0, -0.03, 0.01) for i in range(int(w / 74))]; [bar(mat(c, 0.4), (x * U, -0.03, Z(y + q)), ((x + w) * U, -0.03, Z(y + q + 3)), 0.022) for c, q in (("#2b7fd6", 30), ("#ffc845", 37), ("#ff5f3a", 44), ("#34b759", 51))]
        if name == "rink": [bar(mat(c, glow=1.2), ((x + i * 20) * U, -0.02, Z(y + 34 + q + i % 2 * 18)), ((x + i * 20 + 20) * U, -0.02, Z(y + 34 + q + (i + 1) % 2 * 18)), 0.03) for c, q in (("#ff8a2b", 0), ("#ffe14a", 9), ("#25e6ff", 18)) for i in range(int(w / 20))]
    for x, y, w in A["slabs"]: tile_row(x, y, w, 13, name in ("yard", "bedroom")); block(slab, x, y + 13, w, 35); (name == "yard" and not core) and [block(mat("#8a5426", 0.8), x, y + q, w, 2, 1.0, -0.012, 0) for q in (24, 36)]; (name == "bedroom" and not core) and [shape("cyl", mat(("#ffd23f", "#25c7c0", "#ff8fb8")[i % 3], 0.5), ((x + 22 + i * 44) * U, -0.01, Z(y + 31)), (0.18, 0.18, 0.06), (pi / 2, 0, 0)) for i in range(int(w / 44))]
    post = rough_mat("p", {"wood": WOOD, "pads": ["#b8201c", "#d42c24", "#e64638"], "white": ["#dfe3e6", "#eceff1", "#f8f9fa"], "neon": ["#241448", "#34205e", "#44297a"]}.get(K["post"], K["body"]), 1.7, 0.05, 0.4)
    for x, y, h in A["pillars"]:
        if core: block(body, x, y, 36, h + 8, 0.36, 0.2); continue
        if K["post"] == "books":
            q, i = y, 0
            while q < y + h: t = min(R.choice((11, 14, 17, 20)), y + h + 4 - q); block(mat(R.choice(["#e0301e", "#2b7fd6", "#ffc21f", "#34b759", "#7a4fe0", "#ff6a2b", "#19a59a", "#f4f0e6"]), 0.5), x - R.choice((0, 2, 3)), q + 0.4, 36 + R.choice((2, 4)), t - 0.8, 0.4, 0.18); (t > 12) and block(mat("#ffe9a8", 0.5), x + 6, q + t / 2 - 1.2, 22, 2.4, 0.02, 0.172, 0); q += t
            continue
        block(post, x, y, 36, h + 8, 0.36, 0.2)
        if K["post"] == "neon": [bar(mat(("#25e6ff", "#ffe14a")[d > 10 and 1 or 0], glow=4), ((x + d) * U, 0.18, Z(y + 12)), ((x + d) * U, 0.18, Z(y + h - 12)), 0.025) for d in (8, 28)]
        if K["post"] == "pads": [block(mat("#8f1814", 0.6), x - 1, y + q, 38, 3, 0.38, 0.19) for q in range(44, h - 8, 46)]
        [block(body if K["post"] == "stone" else slab, x - 4, q, 44, 9, 0.44, 0.16) for q in (y, y + h - 9)]
    if not core:
        low = max(g[1] for g in A["ground"]); pipe = mat(K["pipe"][0], 0.35, 0 if K["pipe"][1] else 0.3, K["pipe"][1]); joint = pipe if not K["pipe"][1] else mat("#c9d0da", 0.2, 1)
        bar(pipe, (-1, -0.02, Z(822)), (17, -0.02, Z(822)), 0.045 if K["pipe"][1] else 0.075); [shape("cyl", joint, (x, -0.02, Z(822)), (0.21, 0.21, 0.16), (0, pi / 2, 0)) for x in (1.1, 3.4, 5.7, 8.0, 10.3, 12.6, 14.9)]
        stones = [rough_mat(f"s{i}", K["broke"][1][1:], 5, 0.04) for i in range(5)]
        if name == "bedroom": [block(mat("#d9a868", 0.7), x + d, y + 78, 34, 300, 1.0, -0.004, 0.01) for x, y, w in A["ground"] for d in range(50, w - 40, 170)]
        for x in range(1, 160): name != "bedroom" and R.random() < 0.35 and shape("ball", stones[x % 5], (x * 0.1, 0.0, Z(R.uniform(low + 82, 895))), (R.uniform(0.1, 0.34), 0.2, R.uniform(0.08, 0.22)), (0, R.uniform(-0.5, 0.5), 0))
        # things people lost
        bone = mat("#e9ddc0", 0.6)
        for x, y, a in ((2.3, 855, 0.3), (12.1, 862, -0.4))[:0 if name == "bedroom" else 2]: q = empty((x, -0.06, Z(y)), (0, a, 0)); bar(bone, (-0.22, 0, 0), (0.22, 0, 0), 0.04, q); [shape("ball", bone, (s * 0.24, 0, t * 0.05), 0.12, parent=q) for s in (-1, 1) for t in (-1, 1)]
        for x, y in ((4.45, 800), (9.2, 846), (14.2, 800), (14.35, 806), (6.9, 870)): shape("cyl", mat("#e0aa45", 0.25, 1), (x, -0.03, Z(y)), (0.16, 0.16, 0.04), (pi / 2, R.uniform(-0.4, 0.4), 0))
        q = empty((1.2, -0.05, Z(785)), (0, 0.5, 0)); shape("rbox", mat("#26282f", 0.4), (0, 0, 0), (0.42, 0.1, 0.27), parent=q); shape("box", mat("#ffd23f"), (0, -0.05, 0.03), (0.34, 0.02, 0.13), parent=q)
        q = empty((15.3, -0.05, Z(850)), (0, -0.3, 0)); shape("donut", mat("#ff5f9a", 0.3), (0, 0, 0), (0.22, 0.22, 0.22), (pi / 2, 0, 0), q); shape("cyl", mat("#ffffff"), (0, 0, -0.17), (0.05, 0.05, 0.2), parent=q)
        for (x, y, h), t, c, f, a in zip([p for p in A["pillars"] if p[2] > 110], K["notes"], ("#ffd23f", "#fff6dc", "#8ff0d0", "#ff8fb8"), ("comic", "treb", "comic", "impact"), (0.08, -0.07, 0.06, -0.1)):
            x = (x + 18) * U; y += h * 0.55; shape("box", mat(c, 0.8), (x, 0.165, Z(y)), (0.31, 0.015, 0.38), (0, a, 0)); text(t, mat("#22202a", 0.8), (x, 0.15, Z(y)), 0.1, (pi / 2, a, 0), f, 0.002, width=0.27)
    s = bpy.context.scene; c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = 16; o = put(c, Vector((8, 0, 4.5 * k)) + Vector((0, -math.cos(TILT), math.sin(TILT))) * 30); o.rotation_euler = (pi / 2 - TILT, 0, 0); s.camera = o
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.72, 0.74, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    light("SUN", (0, 0, 9), 3.6, "#ffe2bd", 0.09, target=(7, 6.5, 0)); light("SUN", (0, 0, 9), 0.8, "#ff9fc0", 0.3, target=(-9, 5, 4))
    q = (1600, 900) if core else (2400, 1350); gpu(96, *q, os.path.join(OUT, name + ("-core.png" if core else "-face.png"))); s.render.film_transparent = True; s.render.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"
    bpy.ops.render.render(write_still=True)


for n in WHICH or ARENAS: build(n, False); build(n, True)
