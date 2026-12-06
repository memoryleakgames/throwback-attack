// Landscapes made up for each fight: hills, cliffs, caves, islands on strings and big things half buried.
// T.makeLand fills the 2px grid; T.paintLand draws what the grid says. Arenas with "land" in js/arenas.js use this.
(function () {
  "use strict";
  const T = window.TA;
  const { W, H } = T;
  const C = 2, GW = W / C, GH = H / C;
  const rand = (a, b) => a + Math.random() * (b - a);
  const some = (a) => a[(Math.random() * a.length) | 0];
  const ease = (t) => t * t * (3 - 2 * t);

  // Smooth bumpy noise in one direction, about -1 to 1
  const wobble = (size) => {
    const v = Array.from({ length: 64 }, () => rand(-1, 1));
    return (x) => { const t = x / size + 1000, i = Math.floor(t); return v[i % 64] + (v[(i + 1) % 64] - v[i % 64]) * ease(t - i); };
  };

  // Surface height at points across the arena: [x, y], smaller y = higher.
  const SHAPES = {
    valley: [[0, 440], [190, 452], [400, 470], [510, 690], [680, 735], [800, 640], [920, 735], [1090, 690], [1200, 500], [1410, 455], [1600, 430]],
    peak: [[0, 600], [160, 640], [400, 660], [540, 600], [660, 440], [800, 385], [930, 450], [1060, 610], [1200, 660], [1440, 640], [1600, 600]],
    twin: [[0, 700], [190, 715], [330, 600], [440, 450], [560, 470], [680, 690], [800, 735], [920, 690], [1040, 470], [1160, 450], [1270, 600], [1410, 715], [1600, 700]],
    gorge: [[0, 480], [200, 520], [440, 530], [560, 530], [610, 720], [700, 770], [900, 770], [990, 720], [1040, 530], [1160, 530], [1400, 510], [1600, 470]],
    steps: [[0, 725], [300, 715], [370, 620], [600, 612], [670, 530], [920, 520], [990, 440], [1250, 432], [1330, 520], [1600, 500]],
  };

  // Returns { grid, bare, props: [{ name, x, y, flip }], strings: [[x, y]], spawns: [[x, y], [x, y]], kind } or null if it came out badly
  function tryLand(arena) {
    const kind = some(arena.land), flip = Math.random() < 0.5, g = new Uint8Array(GW * GH);
    const pts = SHAPES[kind].map(([x, y], i, a) => {
      const edge = !i || i === a.length - 1, still = kind === "gorge" && y === 530;
      return [(flip ? W - x : x) + (edge || still ? 0 : rand(-26, 26)), y + (still ? 0 : rand(-32, 32))];
    }).sort((a, b) => a[0] - b[0]);
    const lump = wobble(64), bump = wobble(21), warp = wobble(70), warp2 = wobble(26), side = rand(22, 46);
    const top = new Float32Array(GW + 200); // wider than the arena, so overhangs can look past its sides
    for (let i = 0; i < top.length; i++) {
      const x = Math.max(0, Math.min(W, (i - 100) * C));
      let k = 1;
      while (k < pts.length - 1 && pts[k][0] < x) k++;
      const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
      top[i] = y0 + (y1 - y0) * ease(Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))) + lump(x) * 12 + bump(x) * 4;
    }
    const height = (x) => top[Math.max(0, Math.min(top.length - 1, Math.round(x / C) + 100))];
    const set = (x0, y0, x1, y1, on, test) => {
      for (let j = Math.max(0, (y0 / C) | 0); j < Math.min(GH, y1 / C); j++) for (let i = Math.max(0, (x0 / C) | 0); i < Math.min(GW, x1 / C); i++) if (test(i * C + 1, j * C + 1)) g[j * GW + i] = on;
    };
    set(0, 330, W, H, 1, (x, y) => y > height(x + (warp(y) * side + warp2(y) * 9) * Math.min(1, (H - y) / 120)) + warp(x + 400) * 4);

    const solid = (x, y) => x >= 0 && x < W && y >= 0 && y < H && g[((y / C) | 0) * GW + ((x / C) | 0)] === 1;
    const floor = (x, y = 0) => { while (y < H && !solid(x, y)) y += C; return y; };
    const blob = (x, y, rx, ry, on, lid) => { // a rough oval; lid flattens its top
      const n = wobble(0.55), a0 = rand(0, 50);
      set(x - rx * 1.3, y - ry * 1.4, x + rx * 1.3, y + ry * 1.4, on, (px, py) => {
        const dx = (px - x) / rx, dy = (py - y) / (lid && py < y ? ry * 0.34 : ry);
        const a = Math.abs(Math.atan2(dy, dx)), r = 1 + n(a0 + a * (py < y ? 1 : 1.7)) * 0.16;
        return dx * dx + dy * dy < r * r;
      });
    };

    // caves and tunnels
    for (let n = 0, made = 0; n < 14 && made < 3; n++) {
      const x = rand(90, W - 90), t = floor(x), rx = rand(70, 130), ry = rand(34, 50), y = t + ry + rand(58, 95);
      if (y + ry > H - 120 || Math.abs(x - W / 2) > 640) continue;
      blob(x, y, rx, ry, 0);
      made++;
    }

    // who stands where: the flattest open spots on each side
    const spawns = [[130, 470], [1130, 1470]].map(([a, b]) => {
      let best = null;
      for (let x = a; x <= b; x += 8) {
        const y = floor(x), rough = Math.max(...[-30, -15, 15, 30].map((d) => Math.abs(floor(x + d) - y)));
        const s = rough + rand(0, 14) + (y < 385 || y > 745 ? 900 : 0);
        if (!best || s < best.s) best = { s, x, y };
      }
      return best;
    });
    if (spawns.some((s) => s.s > 40)) return null;
    for (const s of spawns) { // a level place to stand
      set(s.x - 34, s.y - 60, s.x + 34, s.y, 0, () => true);
      set(s.x - 30, s.y, s.x + 30, s.y + 26, 1, () => true);
    }
    const near = (x, d) => spawns.some((s) => Math.abs(s.x - x) < d);

    const props = [], strings = [];
    // islands on strings, like the toy displays in a shop window
    for (let n = 0, made = 0, want = kind === "peak" ? 1 : kind === "gorge" ? 1 : 2; n < 60 && made < want; n++) {
      const rx = rand(62, 112), ry = rand(52, 78), x = rand(470, W - 470), y = rand(360, kind === "gorge" ? 400 : 560);
      if (near(x, rx + 110) || strings.some((s) => Math.abs(s[0] - x) < 230)) continue;
      if ([-1, -0.5, 0, 0.5, 1].some((d) => floor(x + d * rx) < y + ry + 95)) continue;
      blob(x, y, rx, ry, 1, true);
      for (const d of [-0.55, 0.55]) strings.push([x + d * rx, floor(x + d * rx) + 3]);
      made++;
    }
    for (let i = 0; i < GW; i++) for (let j = (H - 26) / C; j < GH; j++) g[j * GW + i] = 1; // the bottom never breaks
    const bare = g.slice(); // the earth on its own, for painting

    const bury = (name, x, y, turn) => { // x, y = middle of its base
      const p = T.PROPS[name], left = Math.round((x - p.w / 2) / C) * C, up = Math.round((y - p.h) / C) * C;
      p.cols.forEach((col, k) => {
        const i = left / C + (turn ? p.cols.length - 1 - k : k);
        if (i >= 0 && i < GW) for (let q = 0; q < col.length; q += 2) for (let j = col[q]; j < col[q + 1]; j++) { const r = j + up / C; if (r >= 0 && r < GH) g[r * GW + i] = 1; }
      });
      props.push({ name, x: left, y: up, flip: turn });
    };
    if (kind === "gorge") bury("yardstick", W / 2, 530 + 22, false);
    const names = arena.props.slice().sort(() => Math.random() - 0.5);
    for (let n = 0, made = 0; n < 60 && made < 3 && names.length; n++) {
      const p = T.PROPS[names[0]], x = rand(40, W - 40), at = [-0.36, -0.18, 0, 0.18, 0.36].map((d) => floor(x + d * p.w)), low = Math.max(...at), high = Math.min(...at);
      if (low - high > 30 || high - p.h < 290 || low > 790 || near(x, p.w / 2 + 95) || props.some((q) => Math.abs(q.x + T.PROPS[q.name].w / 2 - x) < (T.PROPS[q.name].w + p.w) / 2 + 20)) continue;
      bury(names.shift(), x, low + 10, Math.random() < 0.5);
      made++;
    }
    return { grid: g, bare, props, strings, spawns: spawns.map((s) => [s.x, s.y]), kind, flip: Math.random() < 0.5 };
  }
  T.makeLand = (arena) => {
    let l = null;
    while (!l) l = tryLand(arena);
    return l;
  };

  // The outlines of everything solid, smoothed. Solid is on the right as you follow the points.
  function outlines(g) {
    const next = new Map(), V = GW + 1, at = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && g[j * GW + i] === 1;
    const edge = (a, b) => { const l = next.get(a); if (l) l.push(b); else next.set(a, [b]); };
    for (let j = 0; j < GH; j++) {
      for (let i = 0; i < GW; i++) {
        if (!at(i, j)) continue;
        const p = j * V + i;
        if (!at(i, j - 1)) edge(p, p + 1);
        if (!at(i + 1, j)) edge(p + 1, p + 1 + V);
        if (!at(i, j + 1)) edge(p + 1 + V, p + V);
        if (!at(i - 1, j)) edge(p + V, p);
      }
    }
    const out = [];
    for (const start of next.keys()) {
      let p = start;
      const raw = [];
      while (next.get(p) && next.get(p).length) { raw.push([(p % V) * C, ((p / V) | 0) * C]); p = next.get(p).pop(); }
      const n = raw.length;
      if (n < 12) continue;
      const line = [];
      for (let k = 0; k < n; k += 3) { // average of its neighbours, except along the sides of the arena
        let x = 0, y = 0;
        for (let d = -4; d <= 4; d++) { const q = raw[(k + d + n) % n]; x += q[0] / 9; y += q[1] / 9; }
        line.push([raw[k][0] <= 8 ? -20 : raw[k][0] >= W - 8 ? W + 20 : x, raw[k][1] >= H - 8 ? H + 20 : y]);
      }
      out.push(line);
    }
    return out;
  }

  // Paints the front (face) and the broken insides (core) of a new landscape.
  T.paintLand = (id, land, face, core) => {
    const lines = outlines(land.bare);
    const path = (c, dx = 0, dy = 0) => { c.beginPath(); for (const l of lines) { l.forEach((p, i) => (i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy))); c.closePath(); } };
    const picture = (c, name) => {
      c.globalCompositeOperation = "source-atop";
      if (T.artOk(name)) { c.save(); if (land.flip) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(T.art[name], 0, 0, W, H); c.restore(); }
    };
    const prop = (c, p) => {
      const q = T.PROPS[p.name], art = `prop-${p.name}`;
      if (!T.artOk(art)) return;
      c.save();
      c.translate(p.x + (p.flip ? q.w : 0), p.y);
      if (p.flip) c.scale(-1, 1);
      c.drawImage(T.art[art], 0, 0, q.w, q.h);
      c.restore();
    };
    for (const c of [face, core]) { c.fillStyle = "#6b452a"; }
    for (const p of land.props) prop(core, p);
    path(core);
    core.fill("evenodd");
    picture(core, `${id}-core`);
    core.globalCompositeOperation = "source-over";

    path(face);
    face.fill("evenodd");
    picture(face, `${id}-face`);
    face.lineJoin = "round";
    for (const [w, col, dx, dy] of [[70, "rgba(30,14,6,.16)", 0, -8], [40, "rgba(30,14,6,.2)", 0, -7], [18, "rgba(30,14,6,.34)", 0, -4], [9, "rgba(255,214,160,.3)", 2, 5]]) { // rounded edges, lit from above
      path(face, dx, dy);
      face.lineWidth = w;
      face.strokeStyle = col;
      face.stroke();
    }
    face.globalCompositeOperation = "source-over";
    for (const p of land.props) prop(face, p);
    if (T.artOk(`${id}-fringe`)) { // grass wherever the ground faces up
      const art = T.art[`${id}-fringe`];
      for (const l of lines) {
        let gone = 99;
        l.forEach((p, i) => {
          const a = l[(i + l.length - 2) % l.length], b = l[(i + 2) % l.length], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
          gone += 5;
          if (dx / d < 0.42 || gone < 11 || p[1] > H) return;
          gone = 0;
          const s = rand(0.72, 1.05) * Math.min(1, dx / d + 0.25);
          face.save();
          face.translate(p[0], p[1]);
          face.rotate(Math.atan2(dy, dx) * 0.8);
          face.scale(Math.random() < 0.5 ? -s : s, s);
          face.drawImage(art, ((Math.random() * 8) | 0) * 128, 0, 128, 128, -32, -33, 64, 64);
          face.restore();
        });
      }
    }
  };
})();
