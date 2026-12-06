"""Packs the Blender renders into the web-ready pictures in art/. python tools/pack.py <folder with toys/ ground/ fire/ posters/>"""
import sys, glob, os, json
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
S, A = sys.argv[1], os.path.join(os.path.dirname(__file__), "..", "art")
op = lambda p: Image.open(os.path.join(S, p)).convert("RGBA")
save = lambda im, n, q=86: im.save(os.path.join(A, n + ".webp"), quality=q, method=6, alpha_quality=92)
R = Image.LANCZOS
js = lambda n: open(os.path.join(A, "../js", n), encoding="utf8").read()
for who in "skater goth dialup fifth sleepover gymteacher remote parent plant homeowner guru marathon".split():
    o = Image.new("RGBA", (312 * 7, 312))
    for i, p in enumerate(("legs", "torso", "far", "arm", "head-ok", "head-hurt", "head-glee")): o.paste(op(f"toys/{who}-{p}.png").resize((312, 312), R), (i * 312, 0))
    save(o, who); h = op(f"toys/{who}-hero.png"); save(h.crop(h.getbbox()).resize([round(v * 0.62) for v in h.crop(h.getbbox()).size], R), who + "-hero")
o = Image.new("RGBA", (1280, 1120))
for i, t in enumerate(js("toys.js").split('CELLS = "')[1].split('"')[0].split()): o.paste(op(f"toys/t-{t}.png"), (i % 8 * 160, i // 8 * 160))
save(o, "things", 90)
for n in json.loads(js("arenas.js").split("/*json*/")[1].split("/*end*/")[0]):
    save(op(f"toys/rubble-{n}.png").resize((384, 144), R), n + "-rubble"); save(op(f"ground/{n}-face.png"), n + "-face", 86); save(op(f"ground/{n}-core.png"), n + "-core", 80)
    p = Image.open(os.path.join(S, f"posters/{n}.jpg")).convert("RGB"); p.resize((480, 270), R).save(os.path.join(A, n + "-small.webp"), quality=78, method=6)  # for the arena menu
    p = p.resize((1800, 1012), R).filter(ImageFilter.GaussianBlur(0.8)); col, lit = dict(office=(1.15, 0.92), rink=(1, 0.95), gym=(0.95, 0.8)).get(n, (0.8, 0.74)); save(ImageEnhance.Brightness(ImageEnhance.Color(p).enhance(col)).enhance(lit), n + "-poster", 78)  # dimmed, so the fight stands out
y, x = np.mgrid[0:256, 0:256]; e = np.clip((128 - np.hypot(x - 127.5, y - 127.5)) / 26, 0, 1)
o = Image.new("RGBA", (2048, 1024))
for i, f in enumerate(sorted(glob.glob(os.path.join(S, "fire/fire*.png")))[:32]):
    a = np.array(Image.open(f).convert("RGBA").resize((256, 256), R)).astype(float); a[..., 3] *= e; o.paste(Image.fromarray(a.astype("uint8")), (i % 8 * 256, i // 8 * 256))
save(o, "fire", 84)
for f in sorted(os.listdir(A)): print(f, os.path.getsize(os.path.join(A, f)) // 1024, "KB")
