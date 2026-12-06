// Moulded plastic action figures: shapes described as distance fields and ray-marched on the CPU into a sprite canvas.
// Offline art tool (slow on purpose). Model space: y up, front +z, feet at y = 0, about 10 units tall.
(function () {
  "use strict";
  const F = (window.Figures = {});
  const { min, max, abs, sqrt, hypot, cos, sin } = Math;
  const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
  const cache = {}, C = (h) => cache[h] || (cache[h] = rgb(h));

  // ---- parts. Each: { d(x,y,z), o: centre, R: bounding radius, c: colour or (x,y,z) => colour, s: shine }
  const ball = (x, y, z, rx, ry, rz, c, s) => ({ o: [x, y, z], R: max(rx, ry, rz) + 0.05, c, s, d(a, b, e) { a -= x; b -= y; e -= z; const k = hypot(a / rx, b / ry, e / rz), q = hypot(a / rx / rx, b / ry / ry, e / rz / rz); return q < 1e-6 ? -min(rx, ry, rz) : k * (k - 1) / q; } });
  const limb = (a, b, r1, r2, c, s) => { const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = v[0] ** 2 + v[1] ** 2 + v[2] ** 2; return { o: [0, 1, 2].map((i) => (a[i] + b[i]) / 2), R: sqrt(L) / 2 + max(r1, r2) + 0.05, c, s, d(x, y, z) { x -= a[0]; y -= a[1]; z -= a[2]; const t = max(0, min(1, (x * v[0] + y * v[1] + z * v[2]) / L)); return (hypot(x - v[0] * t, y - v[1] * t, z - v[2] * t) - r1 - (r2 - r1) * t) * 0.85; } }; };
  // rounded box that can narrow towards the top (taper) and turn about x, y or z
  const block = (x, y, z, w, h, e, r, c, s, o = {}) => { const ca = cos(o.rx || 0), sa = sin(o.rx || 0), cz = cos(o.rz || 0), sz = sin(o.rz || 0), cy = cos(o.ry || 0), sy = sin(o.ry || 0); return { o: [x, y, z], R: hypot(w, h, e) * (1 + abs(o.taper || 0)) + 0.05, c, s, local: true, to(p, q, u) { p -= x; q -= y; u -= z; let t = p * cy - u * sy; u = p * sy + u * cy; p = t; t = p * cz + q * sz; q = -p * sz + q * cz; p = t; t = q * ca + u * sa; u = -q * sa + u * ca; return [p, t, u]; }, d(p, q, u) { const l = this.to(p, q, u), k = 1 - (o.taper || 0) * l[1] / h; const a = abs(l[0]) - w * k + r, b = abs(l[1]) - h + r, g = abs(l[2]) - e * k + r; return (hypot(max(a, 0), max(b, 0), max(g, 0)) + min(max(a, b, g), 0) - r) * 0.8; } }; };
  const ring = (x, y, z, R, r, c, s, flat) => ({ o: [x, y, z], R: R + r + 0.05, c, s, d(a, b, e) { a -= x; b -= y; e -= z; return flat ? hypot(hypot(a, e) - R, b) - r : hypot(hypot(a, b) - R, e) - r; } });
  const disc = (x, y, z, R, h, c, s) => ({ o: [x, y, z], R: hypot(R, h) + 0.05, c, s, d(a, b, e) { const u = hypot(a - x, e - z) - R + 0.06, v = abs(b - y) - h + 0.06; return hypot(max(u, 0), max(v, 0)) + min(max(u, v), 0) - 0.06; } });

  // ---- shared body bits
  const pin = "#b9bec6";
  function arm(side, sh, el, ha, sleeve, skin, long) { // ball shoulder, hinged elbow, C-grip hand
    const m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    return [ball(...sh, 0.62, 0.62, 0.62, sleeve, 0.5), limb(sh, m(sh, el, 0.86), 0.5, 0.46, sleeve, 0.5), ball(...el, 0.44, 0.44, 0.44, long ? sleeve : skin, 0.7),
      limb([el[0], el[1], el[2] + 0.3], [el[0], el[1], el[2] + 0.5], 0.13, 0.13, pin, 1), limb(m(el, ha, 0.16), m(el, ha, 0.78), long ? 0.43 : 0.37, long ? 0.4 : 0.3, long ? sleeve : skin, 0.6), ball(...ha, 0.42, 0.42, 0.42, skin, 0.7), limb([ha[0] - 0.2, ha[1] + 0.1, ha[2] + 0.2], [ha[0] - 0.1, ha[1] + 0.55, ha[2] + 0.35], 0.16, 0.13, skin, 0.7), limb([ha[0] + 0.2, ha[1] + 0.1, ha[2] + 0.1], [ha[0] + 0.28, ha[1] + 0.55, ha[2] + 0.05], 0.16, 0.13, skin, 0.7)];
  }
  // printed face: o = { skin, iris, brow, mouth: "grin" | "ouch", tilt }
  const face = (o) => (x, y, z) => {
    if (z < 0.3) return o.skin;
    for (const s of [-1, 1]) {
      const ex = (x - s * 0.62 - 0.05), ey = y - 7.35;
      if (hypot((x - s * 0.62 - 0.14) / 0.17, (ey - 0.0) / 0.23) < 1) return hypot(x - s * 0.62 - 0.2, ey - 0.1) < 0.07 ? "#ffffff" : "#17120f";
      if (hypot(ex / 0.38, ey / 0.4) < 1) return ey > 0.4 - 0.16 - s * 0.0 ? o.skin2 : "#fbfbf6";
      if (abs(ex) < 0.45 && abs(ey - 0.6 - ex * s * (o.tilt || 0)) < 0.1) return o.brow;
    }
    const mx = x - 0.12, my = y - 6.38;
    if (o.mouth === "grin" && my < 0.1 + mx * 0.12 && my > -0.46 * sqrt(max(0, 1 - (mx / 0.62) ** 2)) + mx * 0.12 && abs(mx) < 0.62) return my > -0.1 + mx * 0.12 ? "#ffffff" : "#8c2230";
    if (o.mouth === "ouch" && hypot(mx / 0.42, (my + 0.12) / 0.34) < 1) return my > 0.05 ? "#ffffff" : "#8c2230";
    return o.skin;
  };
  const stand = (c) => [disc(0, -0.25, 0.1, 2.3, 0.24, c, 0.8)];

  F.skater = () => {
    const skin = "#f0b184", red = "#e0301e", jean = "#2f62a8", white = "#f2f0e8", hair = "#5a3418", tip = "#f6d254";
    const tee = (x, y, z) => { const v = y - 4.5 + abs(x) * 0.55; return z > 0 && v > -0.02 && v < 0.5 ? "#ffd02e" : red; };
    const p = [
      limb([-0.75, 2.9, 0], [-0.95, 0.75, 0.1], 0.72, 0.86, jean, 0.25), limb([0.75, 2.9, 0], [1.0, 0.75, 0.25], 0.72, 0.86, jean, 0.25),
      limb([-1.5, 1.85, 0.1], [-1.75, 1.85, 0.1], 0.15, 0.15, pin, 1),
      block(-1.0, 0.36, 0.45, 0.66, 0.36, 1.1, 0.3, "#24262e", 0.6), block(1.05, 0.36, 0.6, 0.66, 0.36, 1.1, 0.3, "#24262e", 0.6),
      block(-1.0, 0.1, 0.47, 0.72, 0.13, 1.18, 0.1, white, 0.6), block(1.05, 0.1, 0.62, 0.72, 0.13, 1.18, 0.1, white, 0.6),
      block(0, 2.95, 0, 1.3, 0.42, 0.8, 0.35, jean, 0.25), block(0, 3.36, 0, 1.24, 0.14, 0.78, 0.1, "#1c1c22", 0.8), block(0, 3.36, 0.8, 0.26, 0.2, 0.08, 0.05, "#d8dce2", 1),
      block(0, 4.5, 0, 1.36, 1.16, 0.84, 0.5, tee, 0.45, { taper: -0.1 }), limb([0, 5.5, 0], [0, 6, 0], 0.46, 0.46, skin, 0.6), ring(0, 5.68, 0.06, 0.6, 0.12, "#19b5a5", 1, true),
      ball(0, 7.2, 0, 1.62, 1.6, 1.5, face({ skin, skin2: "#d8925f", brow: "#4a2a14", mouth: "grin", tilt: -0.25 }), 0.55),
      ball(-1.62, 7.1, -0.05, 0.28, 0.4, 0.34, skin, 0.5), ball(1.62, 7.1, -0.05, 0.28, 0.4, 0.34, skin, 0.5), ball(0.1, 6.95, 1.5, 0.22, 0.2, 0.22, skin, 0.6),
      ball(0, 7.75, -0.35, 1.7, 1.3, 1.42, hair, 0.5),
    ];
    for (const [x, z, h] of [[-1.15, 0.5, 1], [-0.42, 0.85, 1.2], [0.4, 0.85, 1.2], [1.15, 0.5, 1], [-0.85, -0.45, 1.25], [0, -0.2, 1.45], [0.85, -0.45, 1.25], [0, -1.1, 1]])
      p.push(limb([x, 8.35 - abs(x) * 0.28, z], [x * 1.4, 8.15 + h, z * 1.25 + 0.1], 0.46, 0.09, (a, b) => (b > 8.72 ? tip : hair), 0.6));
    p.push(...arm(-1, [-1.75, 5.2, 0], [-2.75, 5.9, -0.2], [-2.9, 7.6, 0.1], white, skin), ...arm(1, [1.75, 5.2, 0], [2.35, 3.9, 0.3], [2.3, 3.3, 1.5], white, skin));
    // jumbo soda
    p.push(block(-2.9, 8.7, 0.35, 0.72, 0.85, 0.72, 0.3, (x, y) => (y > 8.35 && y < 9.0 ? "#ff7a2e" : "#f7f4ec"), 0.7, { taper: -0.16 }), disc(-2.9, 9.6, 0.35, 0.86, 0.12, "#dfe8ee", 1), limb([-2.9, 9.6, 0.35], [-2.6, 10.6, 0.35], 0.11, 0.11, "#e0301e", 0.9));
    return p.concat(stand("#e0301e"));
  };

  F.remote = () => {
    const skin = "#7a4a2c", shirt = "#eef2f6", pj = "#9fd3ea", hair = "#1b1512", pink = "#ff9cc4";
    const dots = (x, y, z) => { const a = ((x * 1.5 + 50) % 1) - 0.5, b = ((y * 1.5 + (Math.floor(x * 1.5 + 50) % 2) * 0.5 + 50) % 1) - 0.5; return hypot(a, b) < 0.24 ? "#ffffff" : pj; };
    const p = [
      limb([-0.7, 2.9, 0], [-0.9, 0.8, 0.1], 0.7, 0.74, dots, 0.25), limb([0.7, 2.9, 0], [0.95, 0.8, 0.25], 0.7, 0.74, dots, 0.25),
      block(0, 2.95, 0, 1.25, 0.44, 0.78, 0.35, dots, 0.25), block(0, 4.45, 0, 1.32, 1.2, 0.82, 0.48, (x, y, z) => (z > 0 && abs(x) < 0.06 ? "#b9c3cf" : shirt), 0.45, { taper: -0.1 }),
      block(0, 4.45, 0.86, 0.26, 0.85, 0.1, 0.07, "#1f4fb0", 0.7, { taper: 0.22 }), block(0, 5.4, 0.8, 0.22, 0.18, 0.14, 0.08, "#1f4fb0", 0.7),
      block(-0.42, 5.52, 0.6, 0.42, 0.13, 0.22, 0.08, "#ffffff", 0.5, { rz: -0.4 }), block(0.42, 5.52, 0.6, 0.42, 0.13, 0.22, 0.08, "#ffffff", 0.5, { rz: 0.4 }),
      limb([0, 5.5, 0], [0, 6, 0], 0.46, 0.46, skin, 0.6),
      ball(0, 7.2, 0, 1.58, 1.62, 1.5, face({ skin, skin2: "#5c351d", brow: hair, mouth: "ouch", tilt: -0.45 }), 0.6),
      ball(0.1, 6.95, 1.5, 0.24, 0.2, 0.2, skin, 0.6), ball(0, 7.85, -0.32, 1.66, 1.26, 1.4, hair, 0.35),
      ring(-0.6, 7.35, 1.5, 0.5, 0.075, "#15151a", 1), ring(0.74, 7.35, 1.5, 0.5, 0.075, "#15151a", 1), limb([-0.12, 7.4, 1.55], [0.25, 7.4, 1.55], 0.07, 0.07, "#15151a", 1),
      ring(0, 7.3, -0.1, 1.82, 0.14, "#2b2f3a", 0.9), disc(0, 0, 0, 0.01, 0.01, "#000000", 0),
      ball(-1.72, 7.15, 0, 0.36, 0.62, 0.6, "#2b2f3a", 0.9), ball(1.72, 7.15, 0, 0.36, 0.62, 0.6, "#2b2f3a", 0.9), limb([-1.8, 6.8, 0.3], [-0.95, 6.05, 1.55], 0.08, 0.08, "#2b2f3a", 0.9), ball(-0.85, 6.0, 1.6, 0.2, 0.16, 0.16, "#e0301e", 0.9),
    ];
    for (const [x, z] of [[-1, 0.45], [1.05, 0.6]]) p.push(ball(x, 0.42, z, 0.78, 0.5, 1.15, pink, 0.25), limb([x - 0.28, 0.75, z + 0.3], [x - 0.45, 1.55, z + 0.05], 0.17, 0.2, pink, 0.25), limb([x + 0.28, 0.75, z + 0.3], [x + 0.45, 1.55, z + 0.05], 0.17, 0.2, pink, 0.25), ball(x - 0.25, 0.62, z + 0.98, 0.09, 0.11, 0.09, "#17120f", 1), ball(x + 0.25, 0.62, z + 0.98, 0.09, 0.11, 0.09, "#17120f", 1));
    p.push(...arm(-1, [-1.7, 5.2, 0], [-2.7, 5.2, 0.5], [-2.7, 6.5, 1.3], shirt, skin, true), ...arm(1, [1.7, 5.2, 0], [2.4, 3.95, 0.3], [2.2, 3.5, 1.5], shirt, skin, true));
    p.push(disc(-2.7, 7.35, 1.5, 0.6, 0.62, (x, y) => (y > 7.9 ? "#3a1d10" : "#2b7fd6"), 0.9), { o: [-3.35, 7.35, 1.5], R: 0.6, c: "#2b7fd6", s: 0.9, d(x, y, z) { return hypot(hypot(x + 3.35, y - 7.35) - 0.34, z - 1.5) - 0.11; } });
    return p.concat(stand("#2b7fd6"));
  };

  // Renders a figure. px = pixels per unit, yaw in radians (positive turns it to its left, i.e. screen right).
  F.render = (parts, o = {}) => {
    const px = o.px || 20, ss = o.ss || 2, yaw = o.yaw === undefined ? 0.62 : o.yaw, pitch = o.pitch === undefined ? 0.1 : o.pitch, wu = 10, hu = 12.4, w = Math.round(wu * px), h = Math.round(hu * px);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d"), im = ctx.createImageData(w, h);
    const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
    const M = (x, y, z) => { const b = y * cp + z * sp, e = -y * sp + z * cp; return [x * cy - e * sy, b, x * sy + e * cy]; }; // view -> model
    const dir = M(0, 0, -1), norm = (v) => { const l = hypot(...v); return v.map((a) => a / l); };
    const key = M(...norm([(o.lx || -0.55), 0.75, 0.62])), rim = M(...norm([0.9, 0.35, -0.35])), warm = o.warm ? M(...norm([o.warm, 0.05, 0.3])) : null, view = dir.map((v) => -v);
    const ref = (n, l) => { const k = 2 * (n[0] * l[0] + n[1] * l[1] + n[2] * l[2]); return max(0, (n[0] * k - l[0]) * view[0] + (n[1] * k - l[1]) * view[1] + (n[2] * k - l[2]) * view[2]); };
    const all = (x, y, z) => { let d = 9; for (const q of parts) { const e = hypot(x - q.o[0], y - q.o[1], z - q.o[2]) - q.R; if (e < d) d = min(d, e > 0.6 ? e : q.d(x, y, z)); } return d; };
    const shoot = (sx, sy2) => {
      const a = M(sx, sy2, 9), on = [];
      for (const q of parts) { const v = [q.o[0] - a[0], q.o[1] - a[1], q.o[2] - a[2]], t = v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]; if (v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - t * t < q.R * q.R) on.push(q); }
      if (!on.length) return null;
      let t = 2, hit = null, x, y, z;
      for (let i = 0; i < 90 && t < 18; i++) { x = a[0] + dir[0] * t; y = a[1] + dir[1] * t; z = a[2] + dir[2] * t; let d = 9; for (const q of on) { const e = q.d(x, y, z); if (e < d) { d = e; hit = q; } } if (d < 0.006) break; t += d; hit = t >= 18 || i === 89 ? null : hit; }
      if (!hit) return null;
      const e = 0.012, n = norm([hit.d(x + e, y, z) - hit.d(x - e, y, z), hit.d(x, y + e, z) - hit.d(x, y - e, z), hit.d(x, y, z + e) - hit.d(x, y, z - e)]);
      let ao = 1; for (const k of [0.15, 0.4, 0.8]) ao -= max(0, k - all(x + n[0] * k, y + n[1] * k, z + n[2] * k)) * 0.42;
      let sh = 1; for (let k = 0.12; k < 4;) { const d = all(x + n[0] * 0.04 + key[0] * k, y + n[1] * 0.04 + key[1] * k, z + n[2] * 0.04 + key[2] * k); sh = min(sh, 9 * d / k); if (sh < 0.02) break; k += max(0.07, d); }
      sh = max(0, sh);
      const col = C(typeof hit.c === "function" ? hit.c(x, y, z) : hit.c), dot = (l) => n[0] * l[0] + n[1] * l[1] + n[2] * l[2];
      const kd = max(0, dot(key)) * sh, sky = 0.5 + 0.5 * n[1], fr = (1 - max(0, dot(view))) ** 3, s = hit.s || 0.4, rk = ref(n, key);
      const spec = (rk ** 60 * 1.5 + rk ** 12 * 0.16) * s * (0.25 + 0.75 * sh), edge = max(0, dot(rim)) ** 2 * fr * 1.3, fire = warm ? max(0, dot(warm)) : 0;
      ao = max(0.15, ao);
      return [0, 1, 2].map((i) => col[i] * (kd * [1.3, 1.22, 1.1][i] + ao * (0.2 + 0.36 * sky) * [0.86, 0.95, 1.12][i] + fire * [1.7, 0.75, 0.2][i]) + spec + edge * 0.6 + fr * 0.12 * s * ao + fire ** 14 * [1, 0.6, 0.25][i] * s);
    };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let k = 0; k < ss * ss; k++) { const c = shoot((i + ((k % ss) + 0.5) / ss) / px - wu / 2, hu - 0.9 - (j + (Math.floor(k / ss) + 0.5) / ss) / px); if (c) { const t = (v) => min(1, v / (1 + v * 0.18)) ** (1 / 2.2); r += t(c[0]); g += t(c[1]); b += t(c[2]); n++; } }
      if (n) { const q = (j * w + i) * 4; im.data[q] = r / n * 255; im.data[q + 1] = g / n * 255; im.data[q + 2] = b / n * 255; im.data[q + 3] = n / (ss * ss) * 255; }
    }
    ctx.putImageData(im, 0, 0);
    cv.foot = (hu - 0.9) * px; // y of the ground line
    return cv;
  };
})();
