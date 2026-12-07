// Landscapes made up for each fight: hills, ramps or blocks, with holes, islands on strings and big things half buried.
// T.makeLand fills the 2px grid; T.paintLand draws what the grid says.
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

  // How each style is cut. lump, bump = roughness; side = how far cliffs overhang; puff = pillow bulges.
  const STYLES = {
    earth: { lump: 12, bump: 4, side: [22, 46], caves: 3 },
    soft: { lump: 8, bump: 0, side: [6, 14], caves: 3, puff: 22 },
    curve: { lump: 0, bump: 0, side: [0, 0], caves: 3, round: true },
    block: { lump: 0, bump: 0, side: [0, 0], caves: 0, block: true },
  };
  // Things that may face either way. The rest have writing on them, as do the block walls.
  const TURNS = ["gnome", "pot", "sneaker", "dino", "piggy", "lavalamp", "quad", "stapler", "duck", "dumbbell", "cone"];
  // Surface height at points across the arena: [x, y], smaller y = higher.
  const SHAPES = {
    waves: [[0, 470], [200, 480], [400, 640], [560, 690], [700, 560], [800, 520], [900, 560], [1040, 690], [1200, 640], [1400, 480], [1600, 470]],
    bowl: [[0, 420], [330, 425], [470, 520], [600, 690], [800, 740], [1000, 690], [1130, 520], [1270, 425], [1600, 420]],
    pipes: [[0, 600], [290, 600], [420, 700], [520, 690], [620, 450], [700, 450], [800, 690], [900, 450], [980, 450], [1080, 690], [1180, 700], [1310, 600], [1600, 600]],
    ramp: [[0, 720], [380, 716], [620, 640], [860, 430], [960, 420], [1000, 640], [1110, 690], [1260, 560], [1600, 540]],
    // blocks: from x on, the top is at y
    terraces: [[0, 440], [250, 500], [500, 600], [640, 700], [980, 620], [1130, 520], [1370, 440]],
    tower: [[0, 600], [180, 660], [490, 720], [630, 560], [700, 400], [900, 560], [980, 720], [1110, 660], [1430, 600]],
    canyon: [[0, 450], [480, 520], [560, 740], [760, 560], [850, 740], [1040, 520], [1120, 450]],
    stairs: [[0, 720], [480, 660], [600, 600], [720, 540], [840, 480], [960, 420], [1340, 500]],
    bleachers: [[0, 400], [110, 440], [220, 480], [330, 520], [440, 560], [540, 620], [640, 720], [760, 600], [840, 720], [960, 620], [1060, 560], [1160, 520], [1270, 480], [1380, 440], [1490, 400]],
    blocks: [[0, 700], [420, 600], [540, 500], [640, 700], [740, 440], [860, 700], [960, 500], [1060, 600], [1180, 700]],
    pyramid: [[0, 720], [440, 650], [540, 580], [640, 510], [730, 440], [870, 510], [960, 580], [1060, 650], [1160, 720]],
    wall: [[0, 560], [480, 700], [730, 390], [870, 700], [1120, 560]],
    cubicles: [[0, 690], [470, 500], [500, 690], [625, 540], [655, 690], [785, 440], [815, 690], [945, 540], [975, 690], [1100, 500], [1130, 690]],
    towers: [[0, 620], [500, 740], [570, 470], [690, 740], [750, 560], [850, 740], [910, 430], [1030, 740], [1100, 600]],
    desks: [[0, 520], [300, 600], [560, 720], [680, 600], [920, 720], [1040, 620], [1320, 500]],
    valley: [[0, 440], [190, 452], [400, 470], [510, 690], [680, 735], [800, 640], [920, 735], [1090, 690], [1200, 500], [1410, 455], [1600, 430]],
    peak: [[0, 600], [160, 640], [400, 660], [540, 600], [660, 440], [800, 385], [930, 450], [1060, 610], [1200, 660], [1440, 640], [1600, 600]],
    twin: [[0, 700], [190, 715], [330, 600], [440, 450], [560, 470], [680, 690], [800, 735], [920, 690], [1040, 470], [1160, 450], [1270, 600], [1410, 715], [1600, 700]],
    gorge: [[0, 480], [200, 520], [440, 530], [560, 530], [610, 720], [700, 770], [900, 770], [990, 720], [1040, 530], [1160, 530], [1400, 510], [1600, 470]],
    steps: [[0, 725], [300, 715], [370, 620], [600, 612], [670, 530], [920, 520], [990, 440], [1250, 432], [1330, 520], [1600, 500]],
  };

  // Which ground to start from: one shape, the left of one and the right of another, or made up on the spot.
  // A place with only one shape always uses it. Points come back from left to right.
  function outline(arena, block) {
    const take = (kind) => {
      const a = SHAPES[kind];
      if (Math.random() < 0.5) return a.slice();
      return (block ? a.map((p, i) => [i === a.length - 1 ? 0 : W - a[i + 1][0], p[1]]) : a.map(([x, y]) => [W - x, y])).sort((p, q) => p[0] - q[0]);
    };
    const kind = some(arena.land), luck = arena.land.length > 1 ? Math.random() : 0;
    if (luck < 0.3 || kind === "gorge") return { kind, pts: take(kind) };
    if (luck < 0.65) {
      const a = take(kind), b = take(some(arena.land.filter((k) => k !== kind && k !== "gorge"))), gap = block ? 0 : 80;
      const join = block ? [[W / 2, b.filter((p) => p[0] <= W / 2).pop()[1]]] : [];
      return { kind: "mix", pts: a.filter((p) => p[0] < W / 2 - gap).concat(join, b.filter((p) => p[0] > W / 2 + gap)) };
    }
    const pts = [];
    for (let x = 0, y = rand(430, 720); x < W - 90; x += block ? rand(90, 250) : rand(120, 260)) {
      pts.push([x, y]);
      const next = y + (Math.random() < 0.5 ? -1 : 1) * rand(50, 230);
      y = next < 400 || next > 740 ? rand(430, 720) : next;
    }
    if (!block) pts.push([W, rand(430, 720)]);
    return { kind: "wild", pts };
  }

  // Returns { grid, bare, props: [{ name, x, y, flip }], strings: [[x, y]], spawns: [[x, y], [x, y]], kind } or null if it came out badly
  function tryLand(arena) {
    const g = new Uint8Array(GW * GH), P = STYLES[arena.style], { kind, pts: base } = outline(arena, P.block), up = rand(-30, 30), tall = rand(0.8, 1.2);
    const pts = base.map(([x, y], i) => {
      const edge = !i || (!P.block && i === base.length - 1), still = kind === "gorge" && y === 530;
      return [x + (edge || still ? 0 : Math.round(rand(-11, 11)) * (P.block ? 1.5 : 2.4)), still ? y : Math.max(350, Math.min(780, 590 + (y - 590) * tall + up + rand(-36, 36)))];
    }).sort((a, b) => a[0] - b[0]);
    const lump = wobble(64), bump = wobble(21), warp = wobble(70), warp2 = wobble(26), side = rand(...P.side), fold = rand(0, 99);
    const top = new Float32Array(GW + 200); // wider than the arena, so overhangs can look past its sides
    for (let i = 0; i < top.length; i++) {
      const x = Math.max(0, Math.min(W, (i - 100) * C));
      let k = 1;
      if (P.block) {
        while (k < pts.length && pts[k][0] <= x) k++;
        top[i] = Math.round(pts[k - 1][1] / 10) * 10;
        continue;
      }
      while (k < pts.length - 1 && pts[k][0] < x) k++;
      const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
      top[i] = y0 + (y1 - y0) * ease(Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))) + lump(x) * P.lump + bump(x) * P.bump;
      if (P.puff) top[i] -= Math.sqrt(Math.abs(Math.sin((x + fold) / 46))) * P.puff - P.puff;
    }
    const height = (x) => top[Math.max(0, Math.min(top.length - 1, Math.round(x / C) + 100))];
    const set = (x0, y0, x1, y1, on, test) => {
      for (let j = Math.max(0, (y0 / C) | 0); j < Math.min(GH, y1 / C); j++) for (let i = Math.max(0, (x0 / C) | 0); i < Math.min(GW, x1 / C); i++) if (test(i * C + 1, j * C + 1)) g[j * GW + i] = on;
    };
    if (P.side[1]) set(0, 330, W, H, 1, (x, y) => y > height(x + (warp(y) * side + warp2(y) * side * 0.25) * Math.min(1, (H - y) / 120)) + warp(x + 400) * 4);
    else set(0, 330, W, H, 1, (x, y) => y > height(x));

    const solid = (x, y) => x >= 0 && x < W && y >= 0 && y < H && g[((y / C) | 0) * GW + ((x / C) | 0)] === 1;
    const floor = (x, y = 0) => { while (y < H && !solid(x, y)) y += C; return y; };
    const blob = (x, y, rx, ry, on, lid) => { // a rough oval; lid flattens its top
      if (P.block) return set(x - rx, y - ry * 0.3, x + rx, y + ry * 0.3, on, () => true);
      const n = P.round ? () => 0 : wobble(0.55), a0 = rand(0, 50);
      set(x - rx * 1.3, y - ry * 1.4, x + rx * 1.3, y + ry * 1.4, on, (px, py) => {
        const dx = (px - x) / rx, dy = (py - y) / (lid && py < y ? ry * 0.34 : ry);
        const a = Math.abs(Math.atan2(dy, dx)), r = 1 + n(a0 + a * (py < y ? 1 : 1.7)) * 0.16;
        return dx * dx + dy * dy < r * r;
      });
    };

    // caves and tunnels
    const caves = P.caves && 1 + ((Math.random() * 5) | 0), rooms = arena.rooms ? (Math.random() * (arena.rooms + 2)) | 0 : 0, things = 2 + ((Math.random() * 3) | 0);
    for (let n = 0, made = 0; n < 30 && made < caves; n++) {
      const x = rand(90, W - 90), t = floor(x), ry = P.round ? rand(44, 62) : rand(34, 50), rx = P.round ? ry : rand(70, 130), y = t + ry + rand(58, 95);
      if (y + ry > H - 120 || Math.abs(x - W / 2) > 640) continue;
      if (P.round && Array.from({ length: 24 }, (_, k) => (k / 12) * Math.PI).some((t) => !solid(x + Math.cos(t) * (rx + 24), y + Math.sin(t) * (ry + 24)))) continue; // neon makes a mess where a tunnel breaks out
      blob(x, y, rx, ry, 0);
      made++;
    }

    for (let n = 0, made = 0; n < 40 && made < rooms; n++) { // square rooms and corridors
      const w = Math.round(rand(50, 130)) * 2, h = Math.round(rand(38, 52)) * 2, x = Math.round(rand(60, W - 60 - w)), roof = Math.max(floor(x), floor(x + w / 3), floor(x + w * 0.66), floor(x + w));
      if (roof + 50 + h > H - 130) continue;
      set(x, roof + 50, x + w, roof + 50 + h, 0, () => true);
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
    for (let n = 0, made = 0, want = kind === "gorge" ? 1 : (Math.random() * 4) | 0; n < 60 && made < want; n++) {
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
    for (let n = 0, made = 0; n < 60 && made < things && names.length; n++) {
      const name = names[0], p = T.PROPS[name], x = rand(40, W - 40), at = [-0.36, -0.18, 0, 0.18, 0.36].map((d) => floor(x + d * p.w)), low = Math.max(...at), high = Math.min(...at);
      if (low - high > 30 || high - p.h < 290 || low > 790 || near(x, p.w / 2 + 95) || props.some((q) => Math.abs(q.x + T.PROPS[q.name].w / 2 - x) < (T.PROPS[q.name].w + p.w) / 2 + 20)) continue;
      bury(names.shift(), x, low + 10, TURNS.includes(name) && Math.random() < 0.5);
      made++;
    }
    return { grid: g, bare, props, strings, spawns: spawns.map((s) => [s.x, s.y]), kind, flip: !P.block && Math.random() < 0.5 };
  }
  T.makeLand = (arena) => {
    let l = null;
    while (!l) l = tryLand(arena);
    return l;
  };

  // The outlines of everything solid, smoothed. Solid is on the right as you follow the points.
  function outlines(g, crisp) { // crisp keeps square corners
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
      if (crisp) {
        raw.forEach((q, k) => { const a = raw[(k + n - 1) % n], b = raw[(k + 1) % n]; if (k % 4 === 0 || (a[0] !== b[0] && a[1] !== b[1])) line.push([q[0] <= 0 ? -20 : q[0] >= W ? W + 20 : q[0], q[1] >= H ? H + 20 : q[1]]); });
        out.push(line);
        continue;
      }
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
    const arena = T.ARENAS[id], block = arena.style === "block", lines = outlines(land.bare, block);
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
    for (const c of [face, core]) { c.fillStyle = "#8a7a6a"; }
    for (const p of land.props) prop(core, p);
    path(core);
    core.fill("evenodd");
    picture(core, `${id}-core`);
    core.globalCompositeOperation = "source-over";

    path(face);
    face.fill("evenodd");
    picture(face, `${id}-face`);
    face.lineJoin = "round";
    for (const [w, col, dx, dy] of [[70, "rgba(30,14,6,.16)", 0, -8], [40, "rgba(30,14,6,.2)", 0, -7], [18, "rgba(30,14,6,.34)", 0, -4], [9, "rgba(255,236,210,.28)", 2, 5]]) { // rounded edges, lit from above
      path(face, dx, dy);
      face.lineWidth = w;
      face.strokeStyle = col;
      face.stroke();
    }
    face.globalCompositeOperation = "source-over";
    for (const p of land.props) prop(face, p);
    const art = T.art[`${id}-fringe`];
    if (!T.artOk(`${id}-fringe`)) return;
    if (arena.style === "earth") { // grass wherever the ground faces up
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
      return;
    }
    // Everywhere else a strip of tiles, boards, carpet, piping or neon follows the top edges (neon goes all the way round).
    const all = arena.style === "curve";
    for (const l of lines) {
      let far = 0;
      l.forEach((p, i) => {
        const n = l.length, q = l[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), turn = Math.atan2(dy, dx);
        if (!d || d > 60 || (p[0] < -9 && q[0] < -9) || (p[0] > W + 9 && q[0] > W + 9) || p[1] > H) return;
        if (!all && dx / d < (block ? 0.9 : 0.35)) { far = 0; return; }
        face.save();
        face.translate(p[0], p[1]);
        face.rotate(turn);
        // at a bend each piece reaches into its neighbours, or the outside of the bend shows gaps
        const bend = (a, b) => { const t = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) - turn) % (Math.PI * 2); return block ? 0.5 : Math.min(7, 0.5 + 13 * Math.tan(Math.min(1.2, t, Math.PI * 2 - t) / 2)); };
        const back = bend(l[(i + n - 1) % n], p), on = bend(q, l[(i + 2) % n]), sx = (far % 480) * 2 + 16;
        face.drawImage(art, sx - back * 2, 0, Math.min(1024 - sx + back * 2, (d + back + on) * 2), 96, -back, -24, d + back + on, 48);
        face.restore();
        far += d;
      });
    }
  };
})();
