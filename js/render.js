// Draws a fight: the poster fixed to the screen, then the world through the camera.
(function () {
  "use strict";
  const T = window.TA;
  const { W, H, TALL, rand, clamp } = T;
  const U = TALL / 10, LIFT = 4; // figures stand a little back from the edge
  const INK = "#1e2328";

  Object.assign(T.Game.prototype, {
    // Fill the page. The whole arena side to side, anchored to the bottom.
    resize() {
      const w = innerWidth, h = innerHeight, touch = matchMedia("(pointer: coarse)").matches;
      const d = Math.min(devicePixelRatio || 1, 2, (touch ? 1700 : 2400) / w) * (this.sharp || 1);
      this.canvas.width = Math.round(w * d);
      this.canvas.height = Math.round(h * d);
      this.d = d;
      this.css = Math.min(w / W, (h - (this.top || 54)) / 616); // css px per world px; heads stay clear of the life cards
      // (this.top grows with the Large and TV text sizes, which make the life cards taller)
      this.detail = touch ? 1 : 1.5;
      this.poster = null;
      if (this.ground) this.render();
    },
    // How far out the camera must be to see a point
    fit(x, y) {
      const h = this.canvas.height / this.d, w = this.canvas.width / this.d;
      return Math.min((h - 70 - this.rise) / ((H - y + 40) * this.css), (w / 2 - 20) / (Math.abs(x - W / 2) * this.css + 1));
    },
    toScreen(x, y) {
      const k = this.css * this.zoom;
      return [this.canvas.width / this.d / 2 + (x - W / 2) * k, this.canvas.height / this.d - this.rise + (y - H) * k];
    },

    render() {
      const c = this.ctx, cw = this.canvas.width, ch = this.canvas.height, d = this.d;
      const far = this.fighters.length > 0; // in a fight the poster hangs further back: softer, paler, hazier
      if (!this.poster || this.posterFar !== far) { // painted once, so each frame is a plain copy
        this.posterFar = far;
        const name = `${this.arenaId}-poster`, art = T.art[name], p = (this.poster = document.createElement("canvas"));
        p.width = Math.round(cw * 1.06);
        p.height = Math.round(ch * 1.06);
        if (T.artOk(name)) {
          const k = Math.max(p.width / art.width, p.height / art.height);
          const q = p.getContext("2d"), box = [(p.width - art.width * k) / 2, (p.height - art.height * k) * 0.55, art.width * k, art.height * k];
          q.imageSmoothingQuality = "high";
          q.drawImage(art, ...box);
          if (far) {
            const small = document.createElement("canvas"), m = small.getContext("2d");
            small.width = 560;
            small.height = Math.round((560 * art.height) / art.width);
            m.imageSmoothingQuality = "high";
            m.drawImage(art, 0, 0, small.width, small.height);
            q.drawImage(small, ...box);
            q.fillStyle = this.arena.haze || "rgba(214,222,232,.4)";
            q.fillRect(0, 0, p.width, p.height);
          }
        }
      }
      const jx = this.paused ? 0 : rand(-0.6, 0.6) * this.shake * d, jy = this.paused ? 0 : rand(-0.6, 0.6) * this.shake * d;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(this.poster, -cw * 0.03 + jx * 0.3, -ch * 0.03 + jy * 0.3);
      const k = this.css * this.zoom * d;
      c.setTransform(k, 0, 0, k, cw / 2 - (W / 2) * k + jx * this.css, ch - this.rise * d - H * k + jy * this.css);

      this.drawWind(c);
      c.lineWidth = 2;
      c.strokeStyle = "rgba(255,255,255,.75)";
      for (const [x, y] of this.ground.strings) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, -1200); c.stroke(); }
      c.fillStyle = "#2a1a12"; // under the block, so a shake never shows a gap
      c.fillRect(0, H - 6, W, 40 + this.rise / this.css / this.zoom);
      c.drawImage(this.ground.pic.canvas, 0, 0, W, H);
      for (const b of this.slabs) {
        c.save();
        c.translate(b.x + b.w / 2, b.y + b.h / 2 + b.dy);
        c.rotate(b.lean * Math.min(1, b.dy / 90));
        c.drawImage(b.pic, -b.w / 2, -b.h / 2, b.w, b.h);
        c.restore();
      }
      this.drawFx(c, false);
      const me = this.state === "aiming" || this.state === "thinking" ? this.me : null;
      if (me) this.drawAim(c, me);
      for (const b of this.sodas) {
        c.save();
        c.translate(b.x, b.y - 26);
        if (b.fuse) c.rotate(rand(-0.15, 0.15));
        T.drawThing(c, "shaken", 62);
        c.restore();
      }
      for (const f of this.fighters) if (!f.broken) this.drawOne(c, f, f === me);
      for (const b of this.bits) this.drawBit(c, b);
      for (const s of this.shots) this.drawTrail(c, s);
      for (const s of this.shots) this.drawShot(c, s);
      this.drawFx(c, true);
      c.setTransform(d, 0, 0, d, 0, 0); // words are in screen px, so they stay readable on phones
      if (this.flash > 0) {
        c.fillStyle = `rgba(255,240,205,${this.flash * 0.55})`;
        c.fillRect(0, 0, cw, ch);
      }
      for (const q of this.cards) this.drawCard(c, q);
      for (const b of this.bubbles) if (b.t > 0) this.drawBubble(c, b);
    },

    // Leaves and fluff drifting by: faster and more of them in a stronger wind.
    drawWind(c) {
      if (!this.fighters.length || !this.wind) return;
      const n = Math.round(Math.abs(this.wind) * 15), span = W + 400;
      c.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const v = 170 + Math.abs(this.wind) * 260 + (i % 5) * 34, dir = Math.sign(this.wind), x = ((((i * 397 + dir * this.time * v) % span) + span) % span) - 200, y = 130 + ((i * 173) % 480) + Math.sin(this.time * 1.7 + i) * 26;
        c.strokeStyle = "rgba(255,255,255,.55)";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x - dir * 14, y);
        c.quadraticCurveTo(x - dir * 40, y + Math.sin(this.time * 3 + i) * 9, x - dir * (50 + Math.abs(this.wind) * 60), y);
        c.stroke();
        c.fillStyle = ["#5f9a3a", "#d9822b", "#b5482a"][i % 3];
        c.beginPath();
        c.ellipse(x, y, 9, 3 + Math.abs(Math.sin(this.time * 6 + i)) * 2.5, this.time * 5 + i, 0, 6.2832);
        c.fill();
      }
    },

    drawOne(c, f, active) {
      if (f.pulled) this.drawStretch(c, f.pulled.by, f.x, f.y - 44);
      const over = this.state === "over", t = this.time, ready = 2 + f.angle / 260; // arm wound up behind the head, clear of the face
      const jump = over ? Math.abs(Math.sin(t * 6)) * 18 : 0;
      const g = this.ground.floor(f.x, f.y - 4), weapon = (active || f.eat > 0) && f.throws[f.eat > 0 ? f.throws.length - 1 : f.pick];
      c.fillStyle = `rgba(20,10,8,${clamp(0.4 - (g - f.y) / 400, 0, 0.4)})`;
      c.beginPath();
      c.ellipse(f.x, g - LIFT, 25, 5, 0, 0, 6.2832);
      c.fill();
      const talking = this.bubbles.some((b) => b.f === f && b.t > 0 && b.t < 1.1);
      const still = over || f.air || f.hop > 0 || f.eat > 0 || f.mood === "hurt", q = still ? {} : T.idle(f, t + f.i * 4.3, active, talking);
      const s = !still && this.shots.find((z) => !z.small); // everyone watches the throw
      const look = s ? clamp(Math.atan2(s.y - (f.y - 60), (s.x - f.x) * f.dir + 1), -0.5, 0.35) * ((s.x - f.x) * f.dir > 0 ? 1 : 0.4) : 0;
      c.save();
      c.translate(f.x, f.y - LIFT - jump - (q.up || 0));
      if (f.dir < 0) c.scale(-1, 1);
      c.rotate(f.air ? clamp(f.vx * -f.dir * 0.002, -0.5, 0.5) - 0.1 : f.hop * 0.12 + (q.lean || 0));
      T.drawFigure(c, f.id, U, {
        mood: f.mood, nod: (talking ? Math.sin(t * 24) * 0.07 : 0) + (q.nod || 0) + look, breath: q.breath, far: q.far,
        aim: over ? 2.2 + Math.sin(t * 9) * 0.3 : f.air ? 2.2 : f.eat > 0 ? 1.5 : active ? ready : f.hop > 0 ? ready * f.hop * f.hop - 0.6 : -0.9 + (q.arm || 0),
        held: weapon && ((z) => { if (f.dir < 0 && weapon.kind !== "glide") z.scale(-1, 1); T.drawThing(z, weapon.id, 40 * (weapon.size || 1)); }),
      });
      c.restore();
    },

    drawAim(c, f) {
      if (f.path && f.path.length > 1) { // last throw, faint
        c.strokeStyle = "rgba(255,255,255,.5)";
        c.lineWidth = 3.5;
        c.setLineDash([2, 12]);
        c.lineCap = "round";
        c.beginPath();
        for (const p of f.path) c.lineTo(p[0], p[1]);
        c.stroke();
        c.setLineDash([]);
      }
      if (f.cpu || f.throws[f.pick].kind === "heal") return;
      const key = [f.i, f.pick, Math.round(f.angle), Math.round(f.power), this.ground.version, Math.round(f.x), Math.round(f.y), this.wind, this.sodas.length].join();
      if (this.aimKey !== key) {
        this.aimKey = key;
        this.aimPts = this.predict(f, f.throws[f.pick]).pts;
      }
      const pts = this.aimPts, n = Math.max(2, Math.round(pts.length * [0.25, 0.42, 0.92][this.assist]));
      for (let i = 14, d = 0; i < n; i++) {
        d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (d < 24) continue;
        d = 0;
        for (const [r, col] of [[2.5, INK], [0, "#ffd23f"]]) {
          c.fillStyle = col;
          c.beginPath();
          c.arc(pts[i][0], pts[i][1], 7 - (i / n) * 3 + r, 0, 6.2832);
          c.fill();
        }
      }
    },

    // A smooth streak that thins and fades behind a throw: the weapon's colour with a white middle.
    drawTrail(c, s) {
      const p = s.trail;
      if (s.kind === "grab") return this.drawStretch(c, s.owner, s.x, s.y);
      if (!p || p.length < 6 || s.digging) return;
      const n = p.length - 1, [hx, hy] = p[n], wide = (s.small || s.kind === "triple" ? 13 : 17) * (s.t.size || 1);
      if (Math.hypot(hx - p[0][0], hy - p[0][1]) < 12) return;
      for (const [col, w, a] of [[T.TRAILS[s.art] || "#ffffff", wide, "d0"], ["#ffffff", wide * 0.36, "c0"]]) {
        const g = c.createLinearGradient(p[0][0], p[0][1], hx, hy), left = [], right = [];
        g.addColorStop(0, `${col}00`);
        g.addColorStop(1, col + a);
        for (let i = 0; i <= n; i += i + 3 > n && i < n ? n - i : 3) {
          const q = p[Math.max(0, i - 2)], r = p[Math.min(n, i + 2)], dx = r[0] - q[0], dy = r[1] - q[1], d = Math.hypot(dx, dy) || 1, k = ((w / 2) * i) / n / d;
          left.push([p[i][0] - dy * k, p[i][1] + dx * k]);
          right.unshift([p[i][0] + dy * k, p[i][1] - dx * k]);
        }
        c.fillStyle = g;
        c.beginPath();
        for (const q of left.concat(right)) c.lineTo(q[0], q[1]);
        c.fill();
      }
    },

    drawStretch(c, f, x, y) { // a sticky hand's arm
      for (const [w, col] of [[9, "#14702a"], [6, "#35e05a"], [2, "#c6ffd2"]]) {
        c.lineWidth = w;
        c.strokeStyle = col;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(f.x + f.dir * 20, f.y - 50);
        c.quadraticCurveTo((f.x + x) / 2, (f.y - 50 + y) / 2 + 26, x, y);
        c.stroke();
      }
    },

    drawShot(c, s) {
      const size = 48 * (s.small ? 0.78 : s.t.size || 1) * (s.kind === "timer" ? 1 + Math.abs(Math.sin(s.age * s.age * 3)) * 0.25 : 1);
      c.save();
      c.translate(s.x, s.rolling ? s.y - size * 0.38 : s.y);
      if (s.rolling && s.dir < 0) c.scale(-1, 1);
      if ((s.kind === "glide" || s.kind === "grab") && s.vx < 0) c.scale(-1, 1);
      c.rotate(s.kind === "glide" || s.kind === "grab" ? Math.atan2(s.vy, Math.abs(s.vx)) : s.rot); // nose first
      T.drawThing(c, s.art, size);
      c.restore();
    },

    drawCard(c, q) {
      const [x, y] = this.toScreen(q.x, q.y), size = clamp(this.css * (q.big ? 46 : 34), q.big ? 20 : 15, 46), pop = 1.5 - Math.min(1, q.t * 8) * 0.5;
      c.save();
      c.globalAlpha = clamp((q.life - q.t) * 4, 0, 1);
      c.translate(x, Math.max(78, y - q.t * 34));
      c.scale(pop, pop);
      c.font = `800 ${size}px Rubik, sans-serif`;
      c.textAlign = "center";
      c.lineJoin = "round";
      c.lineWidth = size * 0.28;
      c.strokeStyle = "#000";
      c.fillStyle = q.col;
      c.strokeText(q.text, 0, 0);
      c.fillText(q.text, 0, 0);
      c.restore();
    },

    drawBubble(c, b) {
      const size = clamp(this.css * 21, 13, 24), f = b.f, full = this.canvas.width / this.d;
      const [fx, fy] = this.toScreen(f.x, f.y - (f.part ? 22 : TALL + 10)); // f can be a head on its own
      c.save();
      c.font = `600 ${size}px Rubik, sans-serif`;
      const lines = [];
      let line = "";
      for (const w of b.text.split(" ")) {
        const next = line ? `${line} ${w}` : w;
        if (line && c.measureText(next).width > size * 13) { lines.push(line); line = w; } else line = next;
      }
      lines.push(line);
      const w = Math.max(...lines.map((l) => c.measureText(l).width)) + size * 1.3, h = lines.length * size * 1.2 + size * 0.8, tail = size * 0.8;
      const roof = this.canvas.height / this.d > 560 ? 84 : 56, beside = fy - h - tail < roof ? (w / 2 + 34) * (fx < full / 2 ? 1 : -1) : 0; // no room above: go beside
      const x = clamp(fx + beside, w / 2 + 10, full - w / 2 - 10), y = clamp(fy - h - tail, roof, this.canvas.height / this.d - h - tail - 70), tip = clamp(fx, x - w / 2 + 22, x + w / 2 - 22);
      const pop = 0.7 + Math.min(1, b.t * 9) * 0.3;
      c.globalAlpha = clamp(Math.min(b.t * 12, (b.life - b.t) * 5), 0, 1);
      c.translate(tip, y + h);
      c.scale(pop, pop);
      c.translate(-tip, -y - h);
      const shape = (o) => {
        c.beginPath();
        for (const [px, py] of [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [tip + size * 0.5, y + h], [clamp(fx, tip - 20, tip + 20), y + h + tail], [tip - size * 0.5, y + h], [x - w / 2, y + h]]) c.lineTo(px + o, py + o);
        c.closePath();
      };
      c.fillStyle = "#000";
      shape(4);
      c.fill();
      c.fillStyle = "#fff";
      shape(0);
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = "#000";
      c.stroke();
      c.fillStyle = INK;
      c.textAlign = "center";
      c.textBaseline = "middle";
      lines.forEach((l, i) => c.fillText(l, x, y + size * 0.4 + (i + 0.55) * size * 1.2));
      c.restore();
    },
  });
})();
