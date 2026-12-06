// Draws a Game onto its canvas in world units (T.W x T.H).
(function () {
  "use strict";
  const T = window.TA;
  const P = T.paper;
  const { W, H, FLOOR, SHOULDER, rand, clamp } = T;
  const INK = "#2b211c", WHITE = "#fffdf6", SHADE = "rgba(40,20,10,.3)";
  // Pictures with writing on them are never mirrored.
  const WORDY = /order|soil|soda|monitor|medicine|candle|watch|receipts|leak|flatpack/;

  Object.assign(T.Game.prototype, {
    // cssW = width of the canvas on the page
    resize(cssW) {
      const d = Math.min(window.devicePixelRatio || 1, 2, 2400 / cssW);
      this.canvas.width = Math.round(cssW * d);
      this.canvas.height = Math.round((cssW * d * H) / W);
      this.px = this.canvas.width / W;
      this.css = cssW / W; // css px per world px, for keeping text readable on phones
      if (this.arena) this.render();
    },

    render() {
      const c = this.ctx, k = this.px || 1;
      c.setTransform(k, 0, 0, k, 0, 0);
      if (this.shake > 0 && !this.paused) c.translate(rand(-0.6, 0.6) * this.shake, rand(-0.6, 0.6) * this.shake);
      c.drawImage(this.back, 0, 0, W, H);
      for (const p of this.props) {
        if (!p.stand && !p.falling) {
          c.strokeStyle = "#fffaf0";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(p.x, p.top);
          c.lineTo(p.x, p.y - p.h * 0.4);
          c.stroke();
        }
        const sway = p.stand || this.calm ? 0 : Math.sin(this.time * 1.2 + p.x) * 0.03;
        P.stamp(c, T.propArt(p.id), p.x, p.y, { rot: p.falling ? p.rot : sway, lift: 6 });
      }
      this.ground.draw(c);
      c.fillStyle = "#a8794a"; // the lip of the shoebox
      c.fillRect(-20, FLOOR, W + 40, 60);
      c.fillStyle = "rgba(255,235,200,.35)";
      c.fillRect(-20, FLOOR, W + 40, 3);

      const me = this.state === "aiming" || this.state === "thinking" ? this.me : null;
      if (me) this.drawAim(c, me);
      if (!this.fighters.length) for (const p of this.poses || []) T.drawFighter(c, p[0], p[1], this.ground.floor(p[1], 200), p[2]);
      for (const f of this.fighters) this.drawOne(c, f, f === me);
      if (me) this.drawHeld(c, me);
      for (const s of this.shots) this.drawShot(c, s);
      for (const s of this.scraps) this.drawScrap(c, s);
      for (const q of this.cards) this.drawCard(c, q);
      for (const b of this.bubbles) if (b.t > 0) this.drawBubble(c, b);
    },

    drawOne(c, f, active) {
      const over = this.state === "over", down = over && f.i !== this.winner;
      const bob = active && !this.calm ? Math.abs(Math.sin(this.time * 4)) * 3 : 0;
      const jump = over && !down && !this.calm ? Math.abs(Math.sin(this.time * 7)) * 22 : 0;
      T.drawFighter(c, f.id, f.x, f.y - bob - jump, {
        face: f.i ? -1 : 1, mood: f.mood, res: T.RES,
        aim: down ? -1.2 : over ? 1.4 : (f.angle * Math.PI) / 180 - f.hop * 0.9,
        tilt: down ? -1.45 : f.air ? -0.15 : f.hop * 0.1,
      });
    },

    drawAim(c, f) {
      if (f.path && f.path.length > 1) { // last throw, faint
        c.strokeStyle = "rgba(60,30,20,.3)";
        c.lineWidth = 3.5;
        c.setLineDash([2, 11]);
        c.lineCap = "round";
        c.beginPath();
        for (const p of f.path) c.lineTo(p[0], p[1]);
        c.stroke();
        c.setLineDash([]);
      }
      if (f.cpu) return;
      const key = [f.i, f.pick, Math.round(f.angle), Math.round(f.power), this.ground.version, Math.round(f.x), Math.round(f.y), this.props.length].join();
      if (this.aimKey !== key) {
        this.aimKey = key;
        this.aimPts = this.predict(f, f.throws[f.pick]).pts;
      }
      const pts = this.aimPts, n = Math.max(2, Math.round(pts.length * [0.3, 0.5, 0.92][this.assist]));
      for (let i = 6, d = 0; i < n; i++) {
        d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (d < 18) continue;
        d = 0;
        const r = 6 - (i / n) * 2.5;
        P.dot(c, SHADE, pts[i][0] + 2, pts[i][1] + 3, r);
        P.dot(c, WHITE, pts[i][0], pts[i][1], r);
      }
    },

    drawHeld(c, f) {
      const t = f.throws[f.pick], s = this.makeShot(f, t);
      P.stamp(c, T.throwArt(t.art), f.x + (s.x - f.x) * 1.2, f.y - SHOULDER + (s.y - f.y + SHOULDER) * 1.2, { scale: 0.85, lift: 4, flip: f.i === 1 && !WORDY.test(t.art) });
    },

    drawShot(c, s) {
      const art = T.throwArt(s.art), pointed = s.kind === "home" || s.kind === "straight";
      const rot = !pointed ? s.rot : s.vx < 0 ? Math.atan2(-s.vy, -s.vx) : Math.atan2(s.vy, s.vx);
      if (s.y < -20) { // above the box: a marker that shrinks with height
        const x = clamp(s.x, 24, W - 24);
        c.fillStyle = WHITE;
        c.beginPath();
        c.moveTo(x, 4);
        c.lineTo(x + 13, 22);
        c.lineTo(x - 13, 22);
        c.fill();
        return P.stamp(c, art, x, 46, { scale: clamp(1 + (s.y + 20) / 900, 0.45, 1), rot });
      }
      const size = (s.small ? 0.7 : s.kind === "heavy" ? 1.35 : 1) * (s.kind === "timer" ? 1 + Math.abs(Math.sin(s.age * s.age * 3)) * 0.25 : 1);
      P.stamp(c, art, s.x, s.rolling ? s.y - 17 : s.y, { rot, scale: size * 0.95, lift: 9, flip: !WORDY.test(s.art) && (s.rolling ? s.dir < 0 : s.vx < 0 && pointed) });
    },

    drawScrap(c, s) {
      c.save();
      c.globalAlpha = Math.min(1, (s.life - s.t) * 3);
      c.translate(s.x, s.y);
      c.rotate(s.rot);
      c.scale(1, Math.cos(s.t * s.spin) * 0.5 + 0.6); // flutter
      c.fillStyle = s.col;
      c.beginPath();
      c.moveTo(-s.s / 2, -s.s * 0.3);
      c.lineTo(s.s / 2, -s.s * 0.4 * s.k);
      c.lineTo(s.s * 0.3, s.s * 0.45);
      c.lineTo(-s.s * 0.4, s.s * 0.35 * s.k);
      c.fill();
      c.restore();
    },

    drawCard(c, q) {
      const big = Math.max(1, 0.62 / (this.css || 1));
      c.save();
      c.globalAlpha = clamp((q.life - q.t) * 4, 0, 1);
      if (q.pow) {
        const k = Math.min(1, q.t * 9) * q.size * big;
        c.translate(q.x, q.y);
        c.rotate(q.rot);
        c.scale(k, k);
        for (const [off, r, col] of [[5, 1, SHADE], [0, 1, WHITE], [0, 0.88, q.col]]) {
          c.fillStyle = col;
          c.beginPath();
          for (let i = 0; i < 20; i++) {
            const a = (i / 20) * 6.2832, z = (i % 2 ? 1 : 0.72) * r;
            c.lineTo(Math.cos(a) * 78 * z + off, Math.sin(a) * 50 * z + off);
          }
          c.fill();
        }
        P.letters(c, q.pow, 0, 1, 23, INK);
      } else {
        c.font = `800 ${(q.big ? 32 : 25) * big}px Rubik, sans-serif`;
        c.textAlign = "center";
        c.lineJoin = "round";
        c.lineWidth = 7 * big;
        c.strokeStyle = WHITE;
        c.fillStyle = q.col;
        c.strokeText(q.text, q.x, q.y - q.t * 34);
        c.fillText(q.text, q.x, q.y - q.t * 34);
      }
      c.restore();
    },

    drawBubble(c, b) {
      const size = Math.max(20, 12.5 / (this.css || 1)); // never below 12.5 css px
      c.save();
      c.font = `600 ${size}px Rubik, sans-serif`;
      const lines = [];
      let line = "";
      for (const w of b.text.split(" ")) {
        const next = line ? `${line} ${w}` : w;
        if (line && c.measureText(next).width > size * 12) { lines.push(line); line = w; } else line = next;
      }
      lines.push(line);
      const w = Math.max(...lines.map((l) => c.measureText(l).width)) + size * 1.2, h = lines.length * size * 1.18 + size * 0.8;
      const x = clamp(b.f.x, w / 2 + 8, W - w / 2 - 8), y = Math.max(62, b.f.y - 130 - h), tip = clamp(b.f.x, x - w / 2 + 20, x + w / 2 - 20);
      c.globalAlpha = clamp(Math.min(b.t * 8, (b.life - b.t) * 5), 0, 1);
      for (const [o, col] of [[5, SHADE], [0, WHITE]]) {
        c.fillStyle = col;
        c.beginPath();
        c.rect(x - w / 2 + o, y + o, w, h);
        c.moveTo(tip - 11 + o, y + h + o - 1);
        c.lineTo(tip + 11 + o, y + h + o - 1);
        c.lineTo(b.f.x + o, y + h + 15 + o);
        c.fill();
      }
      c.fillStyle = INK;
      c.textAlign = "center";
      c.textBaseline = "middle";
      lines.forEach((l, i) => c.fillText(l, x, y + size * 0.4 + (i + 0.55) * size * 1.18));
      c.restore();
    },
  });
})();
