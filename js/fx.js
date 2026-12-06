// Explosions, smoke, dust, rubble and the camera. Everything here is only for show.
(function () {
  "use strict";
  const T = window.TA;
  const { W, H, rand, clamp, sound } = T;
  const FRAMES = 32;

  Object.assign(T.Game.prototype, {
    add(o) {
      if (this.fx.length > (this.lite ? 70 : 170)) this.fx.shift();
      this.fx.push(Object.assign({ t: 0, vx: 0, vy: 0, rot: rand(0, 6.28), spin: rand(-0.6, 0.6) }, o));
    },
    puff(x, y, size, kind, vx, vy, life, t = 0) { this.add({ type: "puff", kind, x, y, size, vx, vy, life, t }); },
    dust(x, y, n, spread) {
      for (let i = 0; i < n; i++) this.puff(x + rand(-spread, spread), y - rand(0, 10), rand(34, 80), "dust", rand(-60, 60), rand(-50, -10), rand(0.7, 1.7));
    },

    // r = crater size; gone = ground cells removed, which decides how much rubble flies
    explode(x, y, r, gone) {
      const size = r > 80 ? 3 : r > 55 ? 2 : r > 36 ? 1 : 0, few = this.lite ? 0.5 : 1;
      sound.boom(size);
      if (!this.calm) {
        this.shake = Math.max(this.shake, 4 + r * 0.17);
        this.flash = Math.max(this.flash, size > 1 ? 0.5 : 0);
      }
      for (let i = 0; i < (3 + r / 11) * few; i++) this.puff(x + rand(-r, r) * 0.7, y + rand(-r, r) * 0.4, r * rand(1, 1.9), "smoke", rand(-30, 30), rand(-75, -25), rand(1.4, 2.9), -rand(0.15, 0.5));
      this.add({ type: "fire", x, y: y - r * 0.2, size: r * 6.6, life: 0.8 + r / 110, rot: rand(-0.25, 0.25), flip: Math.random() < 0.5, spin: 0 });
      this.add({ type: "ring", x, y, size: r * 3.2, life: 0.32 });
      this.add({ type: "glow", x, y, size: r * 4.6, life: 0.3 });
      for (let i = 0; i < (8 + r / 3) * few; i++) {
        const a = rand(0, 6.28), v = rand(160, 560) * (0.6 + r / 110);
        this.add({ type: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, life: rand(0.3, 0.9) });
      }
      if (!gone) return;
      this.dust(x, y, 2 + r / 14, r * 1.1);
      this.rubble(x, y - r * 0.3, Math.min(34, 5 + gone / 55) * few, 250 + r * 2.8, 0.8 + r / 120, true);
    },

    // Chunks of concrete and tile, or dirt lower down. trail = the big ones smoke
    rubble(x, y, n, speed, size = 1, trail = false) {
      let room = (this.lite ? 60 : 150) - this.bits.length;
      for (let i = 0; i < n && room-- > 0; i++) {
        const a = rand(-2.9, -0.25), v = rand(0.25, 1) * speed, s = size * rand(7, 22) * (Math.random() < 0.15 ? 1.5 : 1);
        this.bits.push({
          cell: (Math.random() * 8) | 0, row: y > 775 ? 2 : (Math.random() * 2) | 0, x: x + rand(-14, 14) * size, y: y + rand(-12, 12),
          vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: rand(0, 6), spin: rand(-11, 11), s, r: s * 0.32, t: 0, life: rand(2.5, 4), trail: trail && s > 20,
        });
      }
    },
    geyser(x, y, cols) {
      for (let i = 0; i < 70; i++) this.add({ type: "drop", col: cols[i % 3 ? 0 : 1], x: x + rand(-14, 14), y, vx: rand(-110, 110), vy: rand(-900, -250), size: rand(4, 13), life: rand(0.9, 1.9), t: -i * 0.012 });
    },

    moveFx(dt) {
      for (const e of this.fx) {
        if ((e.t += dt) < 0) continue;
        if (e.type === "spark" || e.type === "drop") e.vy += (e.type === "drop" ? 700 : 380) * dt;
        else { e.vx *= 1 - 1.2 * dt; e.vy *= 1 - 0.5 * dt; }
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.rot += e.spin * dt;
      }
      this.fx = this.fx.filter((e) => e.t < e.life);
      for (const b of this.bits) this.moveBit(b, dt);
      this.bits = this.bits.filter((b) => !b.gone);
      this.shake = Math.max(0, this.shake - dt * 24);
      this.flash = Math.max(0, this.flash - dt * 4);
    },
    moveBit(b, dt) {
      const g = this.ground;
      b.t += dt;
      if (b.rest) {
        if (g.solid(b.x, b.y + b.r + 4) || b.y > H) return;
        b.rest = false;
        b.vx = b.vy = 0;
      }
      b.vy += 620 * dt;
      b.rot += b.spin * dt;
      if (b.fig && (b.x < 24 || b.x > W - 24)) b.vx = Math.abs(b.vx) * (b.x < 24 ? 1 : -1); // toys stay in the playset
      const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
      if (b.trail && b.t > 0.3 && b.t < 1.1 && (b.smoked = (b.smoked || 0) + dt) > 0.05) { b.smoked = 0; this.puff(b.x, b.y, rand(14, 26), "smoke", 0, -14, 0.7); }
      if (b.y > H + 60 || (!b.fig && b.t > b.life)) b.gone = true;
      if (!g.solid(nx, ny + b.r)) { b.x = nx; b.y = ny; return; }
      if (g.solid(b.x, b.y - b.r)) { // started inside something
        if (b.fig) { b.y -= 3; b.vy = -60; } else b.gone = true;
        return;
      }
      const hard = Math.hypot(b.vx, b.vy);
      if (b.fig && hard > 70) sound.clack(Math.min(0.4, hard / 900));
      b.vx *= b.fig ? 0.72 : 0.55;
      if (g.solid(nx, b.y)) b.vx = -b.vx;
      b.vy = -Math.abs(b.vy) * (b.fig ? 0.46 : 0.28);
      b.spin = b.vx * 0.07;
      if (Math.abs(b.vy) > 38) return;
      if (b.fig) { b.rest = true; b.spin = 0; } else { // becomes part of the scenery
        b.gone = true;
        g.leave((c) => this.drawBit(c, b));
      }
    },

    // The camera pulls back to keep high throws in view, and slides up so nobody in a deep hole is behind the controls.
    ease(dt) {
      let want = 1, rise = 0;
      const hud = this.hud, up = this.fighters.filter((f) => f.life > 0);
      if (hud && hud.offsetHeight && up.length) {
        const h = innerHeight, bar = h - hud.offsetTop + 8, half = hud.offsetWidth / 2 + 24;
        const low = Math.max(0, ...up.filter((f) => Math.abs(f.x - W / 2) * this.css < half).map((f) => f.y));
        if ((H - low) * this.css < bar) {
          const high = Math.min(...up.map((f) => f.y)) - T.TALL - 12;
          want = Math.min(1, (h - 54 - bar) / ((low - high) * this.css));
          rise = Math.max(0, bar - (H - low) * this.css * want);
        }
      }
      this.rise += (rise - this.rise) * Math.min(1, dt * 5);
      for (const s of this.shots) if (!s.small) want = Math.min(want, this.fit(s.x, s.y));
      want = clamp(want, 0.46, 1);
      this.zoom += (want - this.zoom) * Math.min(1, dt * (want < this.zoom ? 6 : 1.8));
    },

    // Slow device? Draw fewer pixels and less smoke.
    watchSpeed(gap) {
      if (gap > 0.25 || document.hidden) return;
      this.avg = (this.avg || 1 / 60) * 0.97 + gap * 0.03;
      this.slowFrames = this.avg > 1 / 38 ? this.slowFrames + 1 : 0;
      if (this.slowFrames < 90 || (this.sharp || 1) < 0.6) return;
      this.slowFrames = 0;
      this.avg = 1 / 60;
      this.lite = true;
      this.sharp = (this.sharp || 1) * 0.75;
      this.resize();
    },

    drawBit(c, b) {
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.rot);
      if (b.fig) {
        const m = T.partMiddle(b.part);
        c.scale(b.face, 1);
        T.drawPart(c, b.fig, b.part, T.TALL / 10, m[0], m[1]);
      } else if (T.artOk(`${this.arenaId}-rubble`)) c.drawImage(T.art[`${this.arenaId}-rubble`], b.cell * 48, b.row * 48, 48, 48, -b.s / 2, -b.s / 2, b.s, b.s);
      c.restore();
    },

    // Dust goes behind the figures, fire and smoke in front.
    drawFx(c, front) {
      for (const e of this.fx) {
        if (e.t < 0 || (e.kind !== "dust") !== front) continue;
        const k = e.t / e.life;
        c.save();
        c.translate(e.x, e.y);
        if (e.type === "puff") {
          const s = e.size * (0.6 + k * 1.1);
          c.globalAlpha = Math.min(1, k * 7) * (1 - k) * 0.62;
          c.rotate(e.rot);
          c.drawImage(cloud(e.kind), -s / 2, -s / 2, s, s);
        } else if (e.type === "fire" && T.artOk("fire")) {
          const n = Math.min(FRAMES - 1, (Math.pow(k, 0.85) * FRAMES) | 0), s = e.size;
          c.globalAlpha = Math.min(1, (1 - k) * 3);
          c.rotate(e.rot);
          if (e.flip) c.scale(-1, 1);
          c.drawImage(T.art.fire, (n % 8) * 256, ((n / 8) | 0) * 256, 256, 256, -s / 2, -s * 0.655, s, s); // the blast starts below the frame's middle
        } else if (e.type === "ring") {
          c.globalAlpha = (1 - k) * 0.6;
          c.strokeStyle = "#fff6dc";
          c.lineWidth = 9 * (1 - k) + 1;
          c.beginPath();
          c.arc(0, 0, (e.size / 2) * Math.sqrt(k), 0, 6.2832);
          c.stroke();
        } else if (e.type === "glow") {
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 1 - k;
          c.drawImage(cloud("glow"), -e.size / 2, -e.size / 2, e.size, e.size);
        } else if (e.type === "spark") {
          c.globalAlpha = 1 - k;
          c.strokeStyle = k < 0.4 ? "#fff3b0" : "#ff9a3c";
          c.lineWidth = 2.6;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(-e.vx * 0.035, -e.vy * 0.035);
          c.stroke();
        } else if (e.type === "drop") {
          c.globalAlpha = Math.min(1, (1 - k) * 2.5);
          c.fillStyle = e.col;
          c.beginPath();
          c.arc(0, 0, e.size / 2, 0, 6.2832);
          c.fill();
        }
        c.restore();
      }
    },
  });

  // Soft lumpy clouds, painted once.
  const made = {};
  function cloud(kind) {
    if (made[kind]) return made[kind];
    const el = (made[kind] = document.createElement("canvas")), c = el.getContext("2d");
    el.width = el.height = 128;
    const blob = (x, y, r, rgb, a) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${a})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    };
    if (kind === "glow") {
      blob(64, 64, 64, "255,190,90", 0.9);
      blob(64, 64, 30, "255,255,230", 1);
      return el;
    }
    const cols = kind === "dust" ? ["176,160,140", "205,192,172", "140,122,104"] : ["70,64,62", "104,97,94", "44,40,40"];
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, d = 33 * Math.sqrt(i / 26);
      blob(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 16 + ((i * 5) % 14), cols[i % 3], 0.42);
    }
    return el;
  }
})();
