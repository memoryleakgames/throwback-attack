"""Explosion: a real gas simulation, rendered as frames. blender -b --factory-startup --python tools/blender/fire.py -- outdir [res]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
a = sys.argv[sys.argv.index("--") + 1:]; OUT, RES = a[0], int(a[1]) if len(a) > 1 else 96
reset(); s = bpy.context.scene; s.frame_start, s.frame_end = 1, 46; s.render.fps = 24
bpy.ops.mesh.primitive_cube_add(size=9, location=(0, 0, 1.4)); dom = bpy.context.object; dom.name = "dom"
m = dom.modifiers.new("f", "FLUID"); m.fluid_type = "DOMAIN"; d = m.domain_settings; d.domain_type = "GAS"
d.resolution_max = RES; d.use_noise = True; d.noise_scale = 2; d.noise_strength = 0.7; d.noise_pos_scale = 1.4; d.cache_type = "ALL"; d.cache_frame_start, d.cache_frame_end = 1, 46; d.cache_directory = os.path.join(OUT, "cache"); d.use_adaptive_domain = False
d.vorticity = 0.35; d.burning_rate = 0.55; d.flame_smoke = 0.9; d.flame_vorticity = 0.8; d.flame_max_temp = 2.6; d.alpha = 0.6; d.beta = 1.5; d.use_dissolve_smoke = True; d.dissolve_speed = 30; d.use_dissolve_smoke_log = True; d.time_scale = 1.25
for side in ("bottom", "top", "left", "right", "front", "back"): setattr(d, f"use_collision_border_{side}", False)
for i in range(16):  # jets flung outwards all round for a few frames, so the ball grows lobes
    z = 1 - 2 * (i + 0.5) / 16; q = i * 2.39996; h = math.sqrt(1 - z * z); v = Vector((h * math.cos(q), h * math.sin(q), z + 0.15)).normalized()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=R.uniform(0.22, 0.42), location=v * R.uniform(0.1, 0.5)); o = bpy.context.object; f = o.modifiers.new("f", "FLUID"); f.fluid_type = "FLOW"; w = f.flow_settings; w.flow_type = "BOTH"; w.flow_behavior = "INFLOW"; w.fuel_amount = 1.6; w.density = 1.2; w.temperature = 2; w.use_initial_velocity = True; w.velocity_coord = v * R.uniform(7, 15); o.hide_render = True
    for fr, on in ((1, True), (R.randint(4, 6), False)): w.use_inflow = on; w.keyframe_insert("use_inflow", frame=fr)
bpy.context.view_layer.objects.active = dom; [q.select_set(q is dom) for q in bpy.data.objects]
bpy.ops.fluid.bake_all()
v = bpy.data.materials.new("v"); v.use_nodes = True; n, l = v.node_tree.nodes, v.node_tree.links; n.clear(); p, o = n.new("ShaderNodeVolumePrincipled"), n.new("ShaderNodeOutputMaterial"); l.new(p.outputs[0], o.inputs["Volume"])
p.inputs["Color"].default_value = (0.42, 0.38, 0.35, 1); p.inputs["Density"].default_value = 6; p.inputs["Blackbody Intensity"].default_value = 0
at = n.new("ShaderNodeAttribute"); at.attribute_name = "flame"; r = n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e.new(0.5); e.new(0.75)
for k, (pos, c) in zip(e, ((0.02, (0, 0, 0, 1)), (0.25, (0.9, 0.06, 0.0, 1)), (0.55, (1, 0.32, 0.02, 1)), (1, (1, 0.75, 0.3, 1)))): k.position, k.color = pos, c
st = n.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = 26; l.new(at.outputs["Fac"], r.inputs[0]); l.new(at.outputs["Fac"], st.inputs[0]); l.new(r.outputs[0], p.inputs["Emission Color"]); l.new(st.outputs[0], p.inputs["Emission Strength"])
dom.data.materials.clear(); dom.data.materials.append(v)
c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = 9; co = put(c, (0, -20, 1.4), 1, (pi / 2, 0, 0)); s.camera = co
light("SUN", (0, 0, 9), 6, "#ffe8cc", 0.1, target=(6, 6, 0)); light("SUN", (0, 0, 9), 2, "#c9b8ff", 0.3, target=(-8, 8, 4))
gpu(40, 320, 320, ""); s.cycles.volume_step_rate = 2; s.cycles.volume_bounces = 1; s.render.film_transparent = True; s.render.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Filmic"; s.view_settings.look = "Medium High Contrast"
for i, fr in enumerate([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 45]): s.frame_set(fr); s.render.filepath = os.path.join(OUT, f"fire{i:02}.png"); bpy.ops.render.render(write_still=True)
