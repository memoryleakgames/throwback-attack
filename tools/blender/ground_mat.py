"""A lumpy material for earth, concrete and clay. Used by ground.py and land.py."""
from kit import *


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
