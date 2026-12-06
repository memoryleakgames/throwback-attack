// Destructible cardboard. Three stacked layers are torn together:
//   shadow (dark silhouette), core (corrugated inside), face (coloured paper front).
// The face tears a little wider than the core, so every hole shows a corrugated rim.
(function () {
  "use strict";
  const T = window.TA;
  const P = T.paper;
  const W = (T.W = 1120);
  const H = (T.H = 630);
  const CELL = 2; // collision grid
  const GW = W / CELL;
  const GH = H / CELL;
  const RIM = 6;
  const R = (T.RES = 1.5); // layers are painted larger than the world so they stay sharp
  const FLOOR = (T.FLOOR = H - 22); // the bottom of the shoebox can't be torn

  // A world-sized layer whose context already uses world units.
  T.worldLayer = (opts) => {
    const cv = P.layer(W * R, H * R);
    cv.pxScale = R;
    const c = cv.getContext("2d", opts);
    c.scale(R, R);
    return cv;
  };

  class Terrain {
    constructor(arena) {
      this.arena = arena;
      this.rand = P.rng(99);
      this.face = T.worldLayer({ willReadFrequently: false });
      this.core = T.worldLayer();
      this.shadow = T.worldLayer();
      const f = this.face.getContext("2d");
      arena.ground(f);
      // Read the shape off a small copy, one pixel per grid cell.
      const small = P.layer(GW, GH);
      const sc = small.getContext("2d", { willReadFrequently: true });
      sc.drawImage(this.face, 0, 0, GW, GH);
      const px = sc.getImageData(0, 0, GW, GH).data;
      this.grid = new Uint8Array(GW * GH);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        if (px[(y * GW + x) * 4 + 3] > 128) this.grid[y * GW + x] = 1;
      }
      const fill = (cv, style) => {
        const c = cv.getContext("2d");
        c.drawImage(this.face, 0, 0, W, H);
        c.globalCompositeOperation = "source-in";
        c.fillStyle = style(c);
        c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = "source-over";
      };
      fill(this.core, (c) => c.createPattern(P.corrugated(), "repeat"));
      fill(this.shadow, () => "#2a1608");
      this.version = 0;
    }

    solid(x, y) {
      if (y >= FLOOR) return true;
      const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
      return gx >= 0 && gy >= 0 && gx < GW && gy < GH && this.grid[gy * GW + gx] === 1;
    }

    // First solid y at or below `from`, (the box floor at the latest).
    floor(x, from = 0) {
      for (let y = Math.max(0, from); y < H; y += 1) if (this.solid(x, y)) return y;
      return FLOOR;
    }

    // Which way the surface faces at a point (for bounces).
    normal(x, y) {
      let nx = 0, ny = 0;
      for (let dy = -8; dy <= 8; dy += 2) for (let dx = -8; dx <= 8; dx += 2) {
        if (this.solid(x + dx, y + dy)) { nx -= dx; ny -= dy; }
      }
      const l = Math.hypot(nx, ny);
      return l ? { x: nx / l, y: ny / l } : { x: 0, y: -1 };
    }

    // Tears a hole. Returns how many grid cells went, so effects can match.
    tear(x, y, r) {
      let gone = 0;
      const x0 = Math.max(0, Math.floor((x - r) / CELL)), x1 = Math.min(GW - 1, Math.ceil((x + r) / CELL));
      const y0 = Math.max(0, Math.floor((y - r) / CELL)), y1 = Math.min(GH - 1, Math.ceil((y + r) / CELL));
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const dx = gx * CELL + 1 - x, dy = gy * CELL + 1 - y;
        if (dx * dx + dy * dy <= r * r && this.grid[gy * GW + gx]) { this.grid[gy * GW + gx] = 0; gone++; }
      }
      const cut = (cv, rr, rough, colour) => {
        const c = cv.getContext("2d");
        P.tornPath(c, x, y, rr, this.rand, rough);
        if (colour) { // the white fibres left where the coloured paper ripped
          c.save();
          c.globalCompositeOperation = "source-atop";
          c.strokeStyle = colour;
          c.lineWidth = 6;
          c.stroke();
          c.restore();
        }
        c.globalCompositeOperation = "destination-out";
        c.fill();
        c.globalCompositeOperation = "source-over";
      };
      const rim = Math.min(RIM, r * 0.4);
      cut(this.face, r + rim, 0.14, "#f6ead2");
      cut(this.core, r, 0.07);
      cut(this.shadow, r, 0.07);
      this.version++;
      return gone;
    }

    draw(c) {
      c.globalAlpha = 0.3;
      c.drawImage(this.shadow, 7, 9, W, H);
      c.globalAlpha = 1;
      c.drawImage(this.core, 0, 0, W, H);
      c.drawImage(this.face, 0, 0, W, H);
    }
  }
  T.Terrain = Terrain;
})();
