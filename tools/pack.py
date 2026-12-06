"""Packs the Blender renders into the web-ready pictures in art/. python tools/pack.py <folder with toys/ ground/ fire/>"""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
S, A = sys.argv[1], os.path.join(os.path.dirname(__file__), "..", "art")
op = lambda p: Image.open(os.path.join(S, p)).convert("RGBA")
save = lambda im, n, q=86: im.save(os.path.join(A, n + ".webp"), quality=q, method=6, alpha_quality=92)
R = Image.LANCZOS
for who in ("skater", "remote"):
    o = Image.new("RGBA", (312 * 7, 312))
    for i, p in enumerate(("legs", "torso", "far", "arm", "head-ok", "head-hurt", "head-glee")): o.paste(op(f"toys/{who}-{p}.png").resize((312, 312), R), (i * 312, 0))
    save(o, who); h = op(f"toys/{who}-hero.png"); save(h.crop(h.getbbox()).resize([round(v * 0.62) for v in h.crop(h.getbbox()).size], R), who + "-hero")
o = Image.new("RGBA", (800, 480))
for i, t in enumerate("rock dodgeball boombox jack tapes tape rollerskate top clock yoyo board soda calendar chair mail".split()): o.paste(op(f"toys/t-{t}.png"), (i % 5 * 160, i // 5 * 160))
save(o, "things", 90); r = op("toys/rubble.png"); save(r.resize((384, 144), R), "rubble")
save(op("ground/face.png"), "mall-face", 88); save(op("ground/core.png"), "mall-core", 82)
p = Image.open(os.path.join(A, "../images/looks/mall-poster.jpg")).convert("RGB").resize((1800, 1012), R).filter(ImageFilter.GaussianBlur(0.8)); save(ImageEnhance.Brightness(ImageEnhance.Color(p).enhance(0.8)).enhance(0.74), "mall-poster", 80)
y, x = np.mgrid[0:256, 0:256]; e = np.clip((128 - np.hypot(x - 127.5, y - 127.5)) / 26, 0, 1)
o = Image.new("RGBA", (2048, 1024))
for i, f in enumerate(sorted(glob.glob(os.path.join(S, "fire/fire*.png")))[:32]):
    a = np.array(Image.open(f).convert("RGBA").resize((256, 256), R)).astype(float); a[..., 3] *= e; o.paste(Image.fromarray(a.astype("uint8")), (i % 8 * 256, i // 8 * 256))
save(o, "fire", 84)
for f in sorted(os.listdir(A)): print(f, os.path.getsize(os.path.join(A, f)) // 1024, "KB")
