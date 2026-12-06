"""The breakable ground of an arena, as two pictures: the finished front (face) and what it looks like broken open (core).
Block lists must match js/arenas.js (world px, 1600 x 900). blender -b --factory-startup --python tools/blender/ground.py -- outdir"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
OUT = sys.argv[sys.argv.index("--") + 1]
GROUND = [(0, 668, 300), (300, 692, 340), (640, 716, 320), (960, 692, 410), (1370, 668, 230)]
SLABS = [(0, 470, 350), (660, 522, 260), (1110, 402, 490)]
PILLARS = [(70, 518, 150), (250, 518, 150), (772, 570, 146), (1200, 450, 242), (1480, 450, 218)]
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


def build(core):
    reset(); k = 1 / math.cos(TILT)
    if core:
        conc = rough_mat("c", ["#4f4a45", "#8f877d", "#c2b9ac"], 4.5, 0.5); dirt = rough_mat("d", ["#24150d", "#4a2f1e", "#74523a"], 4, 0.45); tiles = [conc, conc]
    else:
        conc = rough_mat("c", ["#8d877e", "#b3ada3", "#c9c3b8"], 1.7, 0.05, 0.5); dirt = rough_mat("d", ["#2e1c12", "#573822", "#7d583a"], 2.6, 0.3, 0.25, 0.95, stretch=1.7); tiles = [mat("#c81e30", 0.16, coat=0.5), mat("#f3e9d2", 0.16, coat=0.5)]
    grout = mat("#6d665e", 0.9)
    def tile_row(x, y, w, th):
        if core: return block(conc, x, y, w, th + 2)
        block(grout, x, y + 3, w, th - 3, 0.985, 0.01); n = round(w / 38); q = w / n
        for i in range(n): block(tiles[(round((x + i * q) / 38)) % 2], x + i * q + 0.8, y, q - 1.6, th, 1.0, -0.02, 0.02)
    for x, y, w in GROUND: tile_row(x, y, w, 15); block(conc, x, y + 15, w, 63, bevel=0.012); block(dirt, x, y + 78, w, 900 - y - 78 + 30, 0.99, 0.01, 0.004)
    for x, y, w in SLABS: tile_row(x, y, w, 13); block(conc, x, y + 13, w, 35)
    for x, y, h in PILLARS: block(conc, x, y, 36, h + 8, 0.36, 0.2); (not core) and [block(conc, x - 4, q, 44, 9, 0.44, 0.16) for q in (y, y + h - 9)]
    if not core:
        rust, pipe = rough_mat("r", ["#5a2c18", "#8d4a28", "#b8703e"], 6, 0.02), mat("#2f9c94", 0.35, 0.3)
        Z = lambda y: (900 - y) * U * k
        bar(pipe, (-1, -0.02, Z(812)), (17, -0.02, Z(812)), 0.075); [shape("cyl", pipe, (x, -0.02, Z(812)), (0.21, 0.21, 0.16), (0, pi / 2, 0)) for x in (1.1, 3.4, 5.7, 8.0, 10.3, 12.6, 14.9)]
        for x in range(1, 160): (x % 13 in (0, 1)) or R.random() > 0.35 or shape("ball", rough_mat(f"s{x}", ["#6d6358", "#958a7c"], 5, 0.04) if x < 8 else bpy.data.materials[f"s{x % 7 + 1}"] if f"s{x % 7 + 1}" in bpy.data.materials else dirt, (x * 0.1, 0.0, Z(R.uniform(785, 895))), (R.uniform(0.1, 0.34), 0.2, R.uniform(0.08, 0.22)), (0, R.uniform(-0.5, 0.5), 0))
        # things people lost
        bone = mat("#e9ddc0", 0.6)
        for x, y, a in ((2.3, 850, 0.3), (12.1, 862, -0.4)): q = empty((x, -0.06, Z(y)), (0, a, 0)); bar(bone, (-0.22, 0, 0), (0.22, 0, 0), 0.04, q); [shape("ball", bone, (s * 0.24, 0, t * 0.05), 0.12, parent=q) for s in (-1, 1) for t in (-1, 1)]
        for x, y in ((4.45, 785), (9.2, 840), (14.2, 800), (14.35, 806)): shape("cyl", mat("#e0aa45", 0.25, 1), (x, -0.03, Z(y)), (0.16, 0.16, 0.04), (pi / 2, R.uniform(-0.4, 0.4), 0))
        q = empty((1.2, -0.05, Z(780)), (0, 0.5, 0)); shape("rbox", mat("#26282f", 0.4), (0, 0, 0), (0.42, 0.1, 0.27), parent=q); shape("box", mat("#ffd23f"), (0, -0.05, 0.03), (0.34, 0.02, 0.13), parent=q)
        q = empty((15.3, -0.05, Z(845)), (0, -0.3, 0)); shape("donut", mat("#ff5f9a", 0.3), (0, 0, 0), (0.22, 0.22, 0.22), (pi / 2, 0, 0), q); shape("cyl", mat("#ffffff"), (0, 0, -0.17), (0.05, 0.05, 0.2), parent=q)
        for x, y, t, c, f, a in ((7.9, 655, "FREE\nHUGS", "#ffd23f", "comic", 0.08), (2.68, 600, "LOST\nCAT", "#fff6dc", "treb", -0.07), (12.18, 560, "BAND\nPRACTICE", "#8ff0d0", "comic", 0.06), (14.98, 590, "SALE", "#ff8fb8", "impact", -0.1)):
            shape("box", mat(c, 0.8), (x, 0.185, Z(y)), (0.29, 0.015, 0.38), (0, a, 0)); text(t, mat("#22202a", 0.8), (x, 0.17, Z(y)), 0.1, (pi / 2, a, 0), f, 0.002, width=0.25)
    s = bpy.context.scene; c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = 16; o = put(c, Vector((8, 0, 4.5 * k)) + Vector((0, -math.cos(TILT), math.sin(TILT))) * 30); o.rotation_euler = (pi / 2 - TILT, 0, 0); s.camera = o
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.72, 0.74, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    light("SUN", (0, 0, 9), 3.6, "#ffe2bd", 0.09, target=(7, 6.5, 0)); light("SUN", (0, 0, 9), 0.8, "#ff9fc0", 0.3, target=(-9, 5, 4))
    q = (1600, 900) if core else (2400, 1350); gpu(96, *q, os.path.join(OUT, "core.png" if core else "face.png")); s.render.film_transparent = True; s.render.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"
    bpy.ops.render.render(write_still=True)


build(False); build(True)
