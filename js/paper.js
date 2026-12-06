// Paper craft drawing helpers: textured cut paper, cardboard, tape, marker, cut-out sprites.
(function () {
  "use strict";
  const T = (window.TA = window.TA || {});

  // Small seeded random, so paper edges look the same every time.
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function layer(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    return c;
  }

  // Construction-paper fibres: a see-through tile laid over every colour.
  let fibreTile = null;
  function fibres() {
    if (fibreTile) return fibreTile;
    const c = layer(256, 256);
    const x = c.getContext("2d");
    const r = rng(7);
    for (let i = 0; i < 2600; i++) {
      x.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.13})` : `rgba(40,20,0,${0.03 + r() * 0.1})`;
      x.lineWidth = 0.6 + r() * 0.7;
      const a = r() * 7, l = 1 + r() * 5, px = r() * 256, py = r() * 256;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
      x.stroke();
    }
    return (fibreTile = c);
  }

  // The inside of corrugated cardboard: wavy flutes between two liners.
  let coreTile = null;
  function corrugated() {
    if (coreTile) return coreTile;
    const c = layer(120, 66);
    const x = c.getContext("2d");
    x.fillStyle = "#b98a55";
    x.fillRect(0, 0, 120, 66);
    for (let row = 0; row < 6; row++) {
      const y = row * 11;
      x.fillStyle = "#8d6236";
      x.fillRect(0, y + 2, 120, 8);
      x.strokeStyle = "#d9b27c";
      x.lineWidth = 2;
      x.beginPath();
      for (let i = 0; i <= 120; i++) {
        const yy = y + 6 + Math.sin((i / 12) * Math.PI * 2 + row) * 3;
        i ? x.lineTo(i, yy) : x.moveTo(i, yy);
      }
      x.stroke();
      x.fillStyle = "#e0bd8a";
      x.fillRect(0, y, 120, 1.6);
    }
    return (coreTile = c);
  }

  // Fill a path with textured paper and a soft shadow under it. `s` = canvas scale (shadows ignore transforms).
  function sheet(c, color, path, o = {}) {
    const s = c.canvas.pxScale || 1;
    c.save();
    c.beginPath();
    path(c);
    if (o.lift !== 0) {
      const l = o.lift || 1.6;
      c.shadowColor = "rgba(30,15,5,0.42)";
      c.shadowBlur = l * 1.6 * s;
      c.shadowOffsetX = l * 0.7 * s;
      c.shadowOffsetY = l * s;
    }
    c.fillStyle = color;
    c.fill();
    c.shadowColor = "transparent";
    c.fillStyle = c.createPattern(fibres(), "repeat");
    c.fill();
    c.restore();
  }

  const poly = (...p) => (c) => {
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
  };
  const box = (x, y, w, h) => (c) => c.rect(x, y, w, h);
  const oval = (x, y, rx, ry = rx, rot = 0) => (c) => c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  const round = (x, y, w, h, r) => (c) => {
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };

  // A felt-tip line.
  function pen(c, color, width, ...p) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.stroke();
  }
  function curve(c, color, width, x0, y0, cx, cy, x1, y1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(cx, cy, x1, y1);
    c.stroke();
  }
  function dot(c, color, x, y, r) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }

  // Marker lettering that wobbles like a school poster.
  function letters(c, text, x, y, size, color, o = {}) {
    const r = rng(text.length * 31 + size);
    c.save();
    c.font = `800 ${size}px Rubik, "Arial Black", sans-serif`;
    c.textBaseline = "middle";
    c.textAlign = "left";
    const gap = o.gap || 0;
    const w = [...text].reduce((a, ch) => a + c.measureText(ch).width + gap, -gap);
    let px = x - w / 2;
    for (const ch of text) {
      const cw = c.measureText(ch).width;
      c.save();
      c.translate(px + cw / 2, y + (r() - 0.5) * size * 0.1);
      c.rotate((r() - 0.5) * (o.wobble === undefined ? 0.16 : o.wobble));
      c.fillStyle = color;
      c.fillText(ch, -cw / 2, 0);
      c.restore();
      px += cw + gap;
    }
    c.restore();
  }

  function tape(c, x, y, w, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.fillStyle = "rgba(255,248,205,0.62)";
    c.beginPath();
    c.moveTo(-w / 2, -7);
    c.lineTo(w / 2, -7);
    for (let i = 0; i < 4; i++) c.lineTo(w / 2 + (i % 2 ? 0 : 2.5), -7 + i * 4.6);
    c.lineTo(-w / 2, 7);
    for (let i = 0; i < 4; i++) c.lineTo(-w / 2 - (i % 2 ? 0 : 2.5), 7 - i * 4.6);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.28)";
    c.fillRect(-w / 2, -5, w, 2.5);
    c.restore();
  }

  // Draws something once, adds a white scissor-cut border, and returns a sprite canvas.
  // (w, h) = art size, scale = pixels per unit, edge = border width in units.
  function cutout(w, h, scale, edge, draw) {
    const pad = edge + 2;
    const art = layer((w + pad * 2) * scale, (h + pad * 2) * scale);
    art.pxScale = scale;
    const a = art.getContext("2d");
    a.scale(scale, scale);
    a.translate(pad, pad);
    draw(a);
    const out = layer(art.width, art.height);
    const x = out.getContext("2d");
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * Math.PI * 2;
      x.drawImage(art, Math.cos(t) * edge * scale, Math.sin(t) * edge * scale);
    }
    x.globalCompositeOperation = "source-in";
    x.fillStyle = "#fffdf6";
    x.fillRect(0, 0, out.width, out.height);
    x.globalCompositeOperation = "source-over";
    x.drawImage(art, 0, 0);
    const sh = layer(out.width, out.height);
    const z = sh.getContext("2d");
    z.drawImage(out, 0, 0);
    z.globalCompositeOperation = "source-in";
    z.fillStyle = "#2a1608";
    z.fillRect(0, 0, sh.width, sh.height);
    return { img: out, shadow: sh, w: w + pad * 2, h: h + pad * 2, pad };
  }

  // Draws a cut-out with its art point (ax, ay) at x, y.
  function stamp(c, s, x, y, o = {}) {
    const k = o.scale || 1;
    const ax = (o.ax === undefined ? s.w / 2 - s.pad : o.ax) + s.pad;
    const ay = (o.ay === undefined ? s.h / 2 - s.pad : o.ay) + s.pad;
    const lift = o.lift === undefined ? 5 : o.lift;
    const put = (img) => {
      c.rotate(o.rot || 0);
      c.scale((o.flip ? -1 : 1) * k, k);
      c.drawImage(img, -ax, -ay, s.w, s.h);
    };
    if (lift) {
      c.save();
      c.globalAlpha *= 0.28;
      c.translate(x + lift * 0.7, y + lift);
      put(s.shadow);
      c.restore();
    }
    c.save();
    c.translate(x, y);
    put(s.img);
    c.restore();
  }

  // A ragged, torn hole outline.
  function tornPath(c, x, y, r, rand, rough = 0.16) {
    const n = Math.max(12, Math.round(r * 0.9));
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (1 - rough / 2 + rand() * rough);
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  }

  T.paper = { rng, layer, fibres, corrugated, sheet, poly, box, oval, round, pen, curve, dot, letters, tape, cutout, stamp, tornPath };
})();
