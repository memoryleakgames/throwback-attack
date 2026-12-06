"""Shared Blender helpers for Throwback Attack art: cached materials, instanced shapes, signs, plants, people, render set-up.
World units are metres: x right, y into the picture, z up."""
import bpy, math, random
from mathutils import Vector, Matrix, Euler

R = random.Random(7)
pi = math.pi
FONTS = {k: f"C:/Windows/Fonts/{f}" for k, f in dict(impact="impact.ttf", black="ariblk.ttf", comic="comicbd.ttf", script="segoescb.ttf", georgia="georgiaz.ttf", treb="trebucbd.ttf").items()}
_mat, _mesh, _font = {}, {}, {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mat.clear(), _mesh.clear(), _font.clear()


def lin(h):
    h = h.lstrip("#")
    return [((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)] + [1]


def mat(col, rough=0.5, metal=0.0, glow=0.0, coat=0.0):
    k = (col, rough, metal, glow, coat)
    if k not in _mat:
        m = bpy.data.materials.new(str(k))
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = lin(col)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        b.inputs["Coat Weight"].default_value = coat
        if glow:
            b.inputs["Emission Color"].default_value = lin(col)
            b.inputs["Emission Strength"].default_value = glow
        _mat[k] = m
    return _mat[k]


def mesh(kind, m):
    k = (kind, m.name)
    if k not in _mesh:
        o = bpy.ops.mesh
        if kind == "box": o.primitive_cube_add(size=1)
        elif kind == "rbox":
            o.primitive_cube_add(size=1)
            b = bpy.context.object.modifiers.new("b", "BEVEL"); b.width = 0.08; b.segments = 3
            bpy.ops.object.modifier_apply(modifier="b"); bpy.ops.object.shade_smooth()
        elif kind == "cyl": o.primitive_cylinder_add(radius=0.5, depth=1, vertices=28)
        elif kind == "cone": o.primitive_cone_add(radius1=0.5, radius2=0, depth=1, vertices=24)
        elif kind == "cup": o.primitive_cone_add(radius1=0.36, radius2=0.5, depth=1, vertices=28)
        elif kind == "ball": o.primitive_uv_sphere_add(radius=0.5, segments=24, ring_count=14); bpy.ops.object.shade_smooth()
        elif kind == "ring": o.primitive_torus_add(major_radius=0.5, minor_radius=0.05, major_segments=48, minor_segments=10); bpy.ops.object.shade_smooth()
        elif kind == "donut": o.primitive_torus_add(major_radius=0.5, minor_radius=0.18, major_segments=36, minor_segments=14); bpy.ops.object.shade_smooth()
        if kind in ("cyl", "cone", "cup"): bpy.ops.object.shade_auto_smooth(angle=0.7) if False else None
        ob = bpy.context.object
        ob.data.materials.clear(); ob.data.materials.append(m)
        _mesh[k] = ob.data
        bpy.data.objects.remove(ob)
    return _mesh[k]


def put(data, loc, scale=(1, 1, 1), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new("o", data)
    o.location, o.scale, o.rotation_euler = loc, (scale if hasattr(scale, "__len__") else (scale,) * 3), rot
    if parent: o.parent = parent
    bpy.context.scene.collection.objects.link(o)
    return o


def shape(kind, m, loc, scale, rot=(0, 0, 0), parent=None):
    return put(mesh(kind, m if not isinstance(m, str) else mat(m)), loc, scale, rot, parent)


def bar(m, a, b, r, parent=None, kind="cyl"):
    a, b = Vector(a), Vector(b)
    q = (b - a).to_track_quat("Z", "Y").to_euler()
    return shape(kind, m, (a + b) / 2, (r * 2, r * 2, (b - a).length), q, parent)


def empty(loc=(0, 0, 0), rot=(0, 0, 0), scale=1, parent=None):
    o = put(None, loc, scale, rot, parent)
    return o


def text(s, m, loc, size, rot=(pi / 2, 0, 0), font="impact", depth=0.04, width=None, parent=None, bevel=0.0):
    c = bpy.data.curves.new("t", "FONT")
    if font not in _font: _font[font] = bpy.data.fonts.load(FONTS[font])
    c.font, c.body, c.size, c.extrude, c.bevel_depth = _font[font], s, size, depth, bevel
    c.align_x = c.align_y = "CENTER"
    c.materials.append(m)
    o = put(c, loc, 1, rot, parent)
    if width:
        bpy.context.view_layer.update()
        if o.dimensions.x > width: o.scale.x = width / o.dimensions.x
    return o


def raw(name, verts, faces, m, smooth=False):
    k = (name, m.name)
    if k not in _mesh:
        d = bpy.data.meshes.new(name); d.from_pydata(verts, [], faces); d.materials.append(m)
        if smooth: d.shade_smooth()
        _mesh[k] = d
    return _mesh[k]


def frond(m, n=26, length=2.6, droop=1.5, wide=0.55):
    """A palm leaf: curved spine with leaflets each side, growing along +x."""
    v, f = [], []
    at = lambda t: (length * t * (1 - 0.18 * t), 0.75 * t - droop * t * t)
    for i in range(1, n):
        t = i / n; x, z = at(t); w = wide * math.sin(pi * min(1, t * 0.92 + 0.08)) ** 0.7
        for s in (-1, 1):
            k = len(v)
            v += [(x, 0, z), (x + 0.085, 0, z - 0.01), (x + 0.2 + w * 0.35, s * w, z - 0.16 - w * 0.3)]
            f.append((k, k + 1, k + 2))
    return raw("frond%s" % length, v, f, m)


def palm(x, y, z, h, s=1.0, parent=None):
    e = empty((x, y, z), (0, 0, R.uniform(0, 6)), s, parent)
    lean = R.uniform(-0.4, 0.4); last = Vector((0, 0, 0))
    for i in range(1, 13):
        t = i / 12; p = Vector((lean * t * t, 0, h * t)); bar(mat("#8a5a3a" if i % 2 else "#a8744c", 0.9), last, p, 0.17 - 0.07 * t, e); last = p
    g = [mat(c, 0.45) for c in ("#2f8f3f", "#4fae45", "#1f7040", "#7cc04f")]
    for i in range(17): put(frond(g[i % 4]), last, R.uniform(0.75, 1.1), (R.uniform(-0.2, 0.2), R.uniform(-0.55, 0.45), i * 2.4), e)
    return e


def bush(x, y, z, s, n=34, flowers=None, parent=None):
    g = [mat(c, 0.5) for c in ("#2f8f3f", "#5bb548", "#1c6b3c")]
    for i in range(n):
        a, b, r = R.uniform(0, 6.3), R.uniform(-0.1, 1.2), R.uniform(0.5, 1) * s
        p = (x + math.cos(a) * math.cos(b) * r, y + math.sin(a) * math.cos(b) * r, z + math.sin(b) * r * 0.8)
        shape("ball", g[i % 3], p, (0.34 * s, 0.1 * s, 0.22 * s), (R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 3)), parent)
        if flowers and i % 3 == 0: shape("ball", flowers, (p[0], p[1], p[2] + 0.06 * s), 0.13 * s, parent=parent)


SKIN = ["#f0c09a", "#d99a6c", "#8d5a3a", "#5d3823", "#c98a5e", "#f5cfae"]
HAIR = ["#2a1a12", "#5d371c", "#c98f3a", "#e8c25a", "#111111", "#8c2f1a"]
LOUD = ["#ff3d7f", "#19b5a5", "#ffc21f", "#7a4fe0", "#2b7fd6", "#ff6a2b", "#e8f04a", "#f4f0e6", "#e0301e", "#34c759", "#ff9ad0"]


def person(x, y, z, turn=0, pose=None, s=None, kind=None):
    e = empty((x, y, z), (0, 0, turn), s or R.uniform(0.9, 1.06))
    sk, ha, top, leg, sho = (mat(R.choice(q), 0.6) for q in (SKIN, HAIR, LOUD, ["#2f62a8", "#22283a", "#7fb0dc", "#f4f0e6", "#ff3d7f", "#4a4a55"], ["#ffffff", "#e0301e", "#222222"]))
    pose = pose or R.choice(("walk", "walk", "stand", "wave")); w = 0.28 if pose == "walk" else 0.04
    sit = pose == "sit"
    for sx, k in ((-1, 1), (1, -1)):
        hip = (sx * 0.1, 0, 0.88); knee = (sx * 0.12, -0.42, 0.86) if sit else (sx * 0.11, k * w * 0.4 - 0.04, 0.48); foot = (sx * 0.12, -0.44, 0.45) if sit else (sx * 0.12, k * w, 0.06)
        bar(leg, hip, knee, 0.095, e); shape("ball", leg, knee, 0.19, parent=e); bar(leg, knee, foot, 0.08, e); shape("ball", sho, (foot[0], foot[1] - 0.06, foot[2]), (0.13, 0.3, 0.13), parent=e)
        sh = (sx * 0.24, 0, 1.4); up = pose == "wave" and sx > 0
        el = (sx * 0.42, -0.05, 1.5) if up else (sx * 0.33, -k * w * 0.5 + 0.02, 1.14); hd = (sx * 0.42, -0.08, 1.82) if up else (sx * 0.28, -k * w - 0.16, 0.98)
        shape("ball", top, sh, 0.2, parent=e); bar(top, sh, el, 0.075, e); shape("ball", top, el, 0.145, parent=e); bar(sk, el, hd, 0.048, e); shape("ball", sk, hd, 0.11, parent=e)
    shape("ball", top, (0, 0, 1.2), (0.46, 0.3, 0.66), parent=e); shape("ball", leg, (0, 0, 0.92), (0.38, 0.28, 0.28), parent=e)
    if R.random() < 0.5: shape("ball", mat(R.choice(LOUD), 0.6), (0, -0.02, 1.26), (0.48, 0.3, 0.2), parent=e)
    bar(sk, (0, 0, 1.45), (0, 0, 1.6), 0.055, e); shape("ball", sk, (0, -0.01, 1.68), (0.2, 0.23, 0.27), parent=e)
    big = R.random() < 0.55
    shape("ball", ha, (0, 0.04, 1.75), (0.33, 0.32, 0.26) if big else (0.235, 0.26, 0.2), parent=e)
    if big: shape("ball", ha, (0, 0.09, 1.62), (0.38, 0.22, 0.34), parent=e)
    for sx in (-1, 1): shape("ball", mat("#15120f", 0.2), (sx * 0.045, -0.115, 1.69), 0.026, parent=e)
    if R.random() < 0.45:
        bag = mat(R.choice(LOUD), 0.5); shape("box", bag, (0.34, -0.15, 0.72), (0.12, 0.34, 0.38), parent=e); shape("ring", bag, (0.34, -0.15, 0.94), (0.22, 0.22, 0.22), (0, pi / 2, 0), e)
    return e


def gpu(samples, w, h, out):
    s = bpy.context.scene; s.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "CUDA"; p.get_devices()
    for d in p.devices: d.use = d.type == "CUDA"
    s.cycles.device = "GPU"; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = 0.03; s.cycles.max_bounces = 6; s.cycles.sample_clamp_indirect = 5
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Punchy"
    s.render.filepath = out; s.render.image_settings.file_format = "PNG"


def camera(loc, target, lens):
    c = bpy.data.cameras.new("c"); c.lens = lens; o = put(c, loc)
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = o
    return o


def light(kind, loc, power, col, size=1, target=None, rot=None):
    l = bpy.data.lights.new("l", kind); l.energy = power; l.color = lin(col)[:3]
    if kind == "AREA": l.size = size
    elif kind == "SUN": l.angle = size
    else: l.shadow_soft_size = size
    o = put(l, loc)
    if target: o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def sky(stops, strength):
    """World: vertical gradient. stops = [(position 0-1 from horizon to straight up, hex)]."""
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
    g, s, r = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeSeparateXYZ"), n.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    while len(e) < len(stops): e.new(0.5)
    for k, (p, c) in zip(e, stops): k.position, k.color = p, lin(c)
    l.new(g.outputs["Generated"], s.inputs[0]); l.new(s.outputs[2], r.inputs[0]); l.new(r.outputs[0], n["Background"].inputs[0]); n["Background"].inputs[1].default_value = strength


def checker(a, b, scale, rough=0.12, coat=0.3):
    m = bpy.data.materials.new("checker"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n["Principled BSDF"]
    g, c = n.new("ShaderNodeNewGeometry"), n.new("ShaderNodeTexChecker"); c.inputs["Color1"].default_value, c.inputs["Color2"].default_value, c.inputs["Scale"].default_value = lin(a), lin(b), scale
    l.new(g.outputs["Position"], c.inputs[0]); l.new(c.outputs[0], p.inputs["Base Color"]); p.inputs["Roughness"].default_value = rough; p.inputs["Coat Weight"].default_value = coat
    return m
