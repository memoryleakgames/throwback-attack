// Breakable ground. A 2px grid decides what is solid; four picture layers show it:
// far (the back wall of a hole), core (broken concrete and dirt), face (the finished front), litter (settled rubble).
// They are flattened into `pic`, so a frame costs one drawImage. No pixel reads, so it works opened from disk.
(function () {
  "use strict";
  const T = window.TA;
  const { W, H } = T;
  const C = 2, GW = W / C, GH = H / C, TOPS = 18; // TOPS = how far the painted tops stick up above the solid edge
  const DEEP = H - 26; // nothing below this ever breaks, so nobody falls out
  const rand = (a, b) => a + Math.random() * (b - a);

  T.Terrain = class {
    constructor(id, scale, land) { // land = a made-up landscape from js/land.js, if this arena has them
      const arena = T.ARENAS[id];
      this.k = scale;
      this.grid = new Uint8Array(GW * GH);
      this.version = 0;
      this.strings = land ? land.strings : [];
      if (land) this.grid.set(land.grid);
      else {
        for (const [x, y, w] of arena.ground) this.fill(x, y, w, H - y);
        for (const [x, y, w] of arena.slabs) this.fill(x, y, w, 48);
        for (const [x, y, h] of arena.pillars) this.fill(x, y, 36, h);
      }
      const layer = (pic, shade) => {
        const el = document.createElement("canvas"), c = el.getContext("2d");
        el.width = W * scale;
        el.height = H * scale;
        c.scale(scale, scale);
        if (pic && T.artOk(pic)) c.drawImage(T.art[pic], 0, 0, W, H);
        if (shade) { c.globalCompositeOperation = "source-atop"; c.fillStyle = shade; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "source-over"; }
        return c;
      };
      if (land) {
        this.core = layer();
        this.face = layer();
        T.paintLand(id, land, this.face, this.core);
        this.far = layer();
        this.far.drawImage(this.core.canvas, 0, 0, W, H);
        this.far.globalCompositeOperation = "source-atop";
        this.far.fillStyle = "rgba(22,12,10,.5)";
        this.far.fillRect(0, 0, W, H);
        this.far.globalCompositeOperation = "source-over";
      } else {
        this.far = layer(`${id}-core`, "rgba(22,12,10,.5)");
        this.core = layer(`${id}-core`);
        this.face = layer(`${id}-face`);
      }
      this.litter = layer();
      this.pic = layer();
      this.flatten(0, 0, W, H);
    }

    fill(x, y, w, h) {
      for (let j = y / C; j < (y + h) / C; j++) this.grid.fill(1, j * GW + x / C, j * GW + (x + w) / C);
    }
    solid(x, y) {
      if (x < 0 || x >= W || y < 0 || y >= H) return false;
      return this.grid[((y / C) | 0) * GW + ((x / C) | 0)] === 1;
    }
    floor(x, y) {
      while (y < H && !this.solid(x, y)) y++;
      return y;
    }
    normal(x, y) {
      let nx = 0, ny = 0;
      for (let a = 0; a < 6.28; a += 0.3927) for (const r of [6, 12]) if (this.solid(x + Math.cos(a) * r, y + Math.sin(a) * r)) { nx -= Math.cos(a); ny -= Math.sin(a); }
      const n = Math.hypot(nx, ny);
      return n > 0.3 ? { x: nx / n, y: ny / n } : { x: 0, y: -1 };
    }

    // Redraw part of the flattened picture.
    flatten(x, y, w, h) {
      const c = this.pic;
      x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w) + 1; h = Math.ceil(h) + 1;
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      c.clearRect(x, y, w, h);
      for (const l of [this.far, this.core, this.face, this.litter]) c.drawImage(l.canvas, 0, 0, W, H);
      c.restore();
    }

    // Blow a jagged hole. Returns how many cells went. soot = 0..1
    blast(x, y, r, soot = 1) {
      const n = Math.max(16, Math.round(r / 1.7)), rad = [];
      for (let i = 0; i < n; i++) rad.push(r * (rand(0.93, 1.05) + Math.sin(i * 1.3 + r) * 0.05));
      const at = (a) => { const t = ((a / 6.2832 + 1) % 1) * n, i = t | 0; return rad[i % n] * (1 - t + i) + rad[(i + 1) % n] * (t - i); };
      const tops = [];
      let gone = 0;
      const R = r * 1.1, y0 = Math.max(0, ((y - R) / C) | 0), y1 = Math.min(DEEP / C - 1, ((y + R) / C) | 0);
      for (let i = Math.max(0, ((x - R) / C) | 0); i <= Math.min(GW - 1, ((x + R) / C) | 0); i++) {
        let last = -1; // the cell removed just above, if any
        for (let j = y0; j <= y1; j++) {
          const g = j * GW + i, dx = (i + 0.5) * C - x, dy = (j + 0.5) * C - y;
          if (!this.grid[g] || Math.hypot(dx, dy) > at(Math.atan2(dy, dx))) continue;
          if (last !== g - GW && (j === 0 || !this.grid[g - GW])) tops.push([i * C, j * C]);
          last = g;
          this.grid[g] = 0;
          gone++;
        }
      }
      if (!gone) return 0;
      this.version++;
      const shape = (c, px, py, grow) => {
        c.beginPath();
        rad.forEach((q, i) => { const a = (i / n) * 6.2832, z = q + grow * (0.5 + ((i * 7) % 5) / 4); c.lineTo(px + Math.cos(a) * z, py + Math.sin(a) * z); });
        c.closePath();
      };
      const cut = (c, py, grow) => {
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = "#000";
        c.save();
        c.beginPath();
        c.rect(0, 0, W, DEEP);
        c.clip();
        shape(c, x, py, grow);
        c.fill();
        c.restore();
        for (const t of tops) c.clearRect(t[0] - 0.5, t[1] - TOPS, C + 1, TOPS + 1);
      };
      const glow = (c, stops, size) => {
        const g = c.createRadialGradient(x, y, r * 0.7, x, y, size);
        stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
        c.globalCompositeOperation = "source-atop";
        c.fillStyle = g;
        c.fillRect(x - size, y - size, size * 2, size * 2);
      };
      const rim = Math.min(15, 4 + r * 0.13);
      cut(this.far, y - 19, 0);
      cut(this.core, y, 0);
      glow(this.core, [`rgba(15,8,6,${0.75 * soot})`, "rgba(15,8,6,0)"], r * 1.35);
      cut(this.face, y, rim);
      // chipped edge, cracks and soot on what is left of the front
      const f = this.face;
      f.globalCompositeOperation = "source-atop";
      f.lineWidth = 2;
      f.strokeStyle = "rgba(255,248,235,.38)";
      shape(f, x, y, rim + 1);
      f.stroke();
      f.strokeStyle = "rgba(25,14,10,.75)";
      for (let i = 0, m = Math.round(r / 9); i < m; i++) {
        let a = rand(0, 6.28), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        for (let s = 0; s < 4; s++) {
          f.lineWidth = 2.6 - s * 0.6;
          f.beginPath();
          f.moveTo(px, py);
          a += rand(-0.7, 0.7);
          px += Math.cos(a) * r * 0.17;
          py += Math.sin(a) * r * 0.17;
          f.lineTo(px, py);
          f.stroke();
        }
      }
      glow(f, [`rgba(18,10,8,${0.7 * soot})`, `rgba(18,10,8,${0.25 * soot})`, "rgba(18,10,8,0)"], r * 1.9);
      for (const c of [this.far, this.core, this.face]) c.globalCompositeOperation = "source-over";
      this.litter.globalCompositeOperation = "destination-out";
      shape(this.litter, x, y - 8, 8);
      this.litter.fill();
      this.litter.globalCompositeOperation = "source-over";
      const b = r * 2 + 10;
      this.flatten(x - b, y - b - 10, b * 2, b * 2 + 10);
      return gone;
    }

    // Anything no longer joined to the bottom of the world comes loose. Returns pieces:
    // { x, y, w, h, pic, cells, runs: [[x, bottom y]] } and removes them from the ground.
    loosen() {
      const g = this.grid, seen = new Uint8Array(g.length), todo = new Int32Array(g.length);
      const flood = (start) => {
        let n = 0, k = 0;
        for (const s of start) if (g[s] && !seen[s]) { seen[s] = 1; todo[n++] = s; }
        while (k < n) {
          const p = todo[k++], i = p % GW;
          if (i && g[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; todo[n++] = p - 1; }
          if (i < GW - 1 && g[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; todo[n++] = p + 1; }
          if (p >= GW && g[p - GW] && !seen[p - GW]) { seen[p - GW] = 1; todo[n++] = p - GW; }
          if (p < g.length - GW && g[p + GW] && !seen[p + GW]) { seen[p + GW] = 1; todo[n++] = p + GW; }
        }
        return n;
      };
      this.strings = this.strings.filter(([x, y]) => this.solid(x, y)); // a string holds until its knot is blown off
      flood(Array.from({ length: GW }, (_, i) => g.length - GW + i).concat(this.strings.map(([x, y]) => ((y / C) | 0) * GW + ((x / C) | 0))));
      const out = [];
      for (let s = 0; s < g.length; s++) {
        if (!g[s] || seen[s]) continue;
        const n = flood([s]);
        let x0 = GW, x1 = 0, y0 = GH, y1 = 0;
        const low = new Map(), high = new Map();
        for (let q = 0; q < n; q++) {
          const p = todo[q], i = p % GW, j = (p / GW) | 0;
          g[p] = 0;
          x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j);
          if (!(low.get(i) >= j)) low.set(i, j);
          if (!(high.get(i) <= j)) high.set(i, j);
        }
        const b = { x: x0 * C, y: y0 * C - TOPS, w: (x1 - x0 + 1) * C, h: (y1 - y0 + 1) * C + TOPS, cells: n, runs: [...low].map(([i, j]) => [i * C, (j + 1) * C]) };
        const el = document.createElement("canvas"), c = el.getContext("2d");
        el.width = Math.ceil(b.w * this.k);
        el.height = Math.ceil(b.h * this.k);
        c.scale(this.k, this.k);
        c.translate(-b.x, -b.y);
        c.beginPath(); // each column, from its painted top to its underside
        for (const [i, j] of high) c.rect(i * C - 0.3, j * C - TOPS, C + 0.6, (low.get(i) + 1 - j) * C + TOPS);
        c.clip();
        c.drawImage(this.pic.canvas, 0, 0, W, H);
        b.pic = el;
        for (const l of [this.far, this.core, this.face, this.litter]) for (const [i, j] of high) l.clearRect(i * C - 0.7, j * C - TOPS - 2, C + 1.4, (low.get(i) + 1 - j) * C + TOPS + 5);
        this.flatten(b.x - 3, b.y - 4, b.w + 6, b.h + 10);
        out.push(b);
      }
      if (out.length) this.version++;
      return out;
    }

    // Leave something lying on the ground for good. draw(c) paints at the right place.
    leave(draw) { draw(this.litter); draw(this.pic); }
  };
})();
