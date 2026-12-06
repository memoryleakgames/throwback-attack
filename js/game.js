// The fight: turns, aiming, flight, throw behaviours, falling, props and effects. Drawing is in render.js.
// Aiming and flight feel come from Block Lobbers (copied, not shared).
(function () {
  "use strict";
  const T = window.TA;
  const { W, H, FLOOR, sound } = T;

  const G = 320; // gravity, px/s^2
  const MAX_SPEED = 660; // at 100 power
  const STEP = 1 / 120;
  const HALF = 19; // fighter half-width
  const TALL = 100;
  const SHOULDER = (T.SHOULDER = 50);
  const LIFE = (T.LIFE = 100);

  const rand = (T.rand = (a, b) => a + Math.random() * (b - a));
  const clamp = (T.clamp = (v, a, b) => Math.max(a, Math.min(b, v)));
  const pickOf = (T.pickOf = (a) => a[Math.floor(Math.random() * a.length)]);

  const KEYS = {
    ArrowRight: "angleUp", ArrowUp: "angleUp", ArrowLeft: "angleDown", ArrowDown: "angleDown",
    NumpadAdd: "powerUp", Equal: "powerUp", NumpadSubtract: "powerDown", Minus: "powerDown",
    t_angleUp: "angleUp", t_angleDown: "angleDown", t_powerUp: "powerUp", t_powerDown: "powerDown", // on-screen buttons
  };

  class Game {
    // hooks: banner(fighter), change(), over(winnerIndex), say(text for screen readers)
    constructor(canvas, hooks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.hooks = hooks;
      this.state = "idle"; // idle | aiming | thinking | flying | settling | over
      this.held = new Map();
      this.fine = false;
      this.assist = 1;
      this.paused = false;
      this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.fighters = [];
      this.clear();
      this.time = this.acc = this.shake = 0;
      this.last = performance.now();
      const loop = (now) => { this.frame(now); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }

    clear() {
      this.shots = [];
      this.scraps = [];
      this.cards = []; // POW cards and damage numbers
      this.bubbles = [];
      this.props = [];
      this.deliveries = [];
      this.hitNow = new Set(); // who got hurt this turn
    }

    setArena(id) {
      this.arenaId = id;
      this.arena = T.ARENAS[id];
      this.back = this.back || T.worldLayer();
      const c = this.back.getContext("2d");
      this.arena.back(c);
      c.fillStyle = "rgba(235,240,235,0.26)"; // push the backdrop back a little
      c.fillRect(0, 0, W, H);
      this.ground = new T.Terrain(this.arena);
      this.aimKey = null;
    }

    // sides: [{ id, name, cpu: null or a skill from T.LEVELS }, ...]; first = who starts
    start(arenaId, sides, first) {
      this.setArena(arenaId);
      this.clear();
      for (const p of this.arena.props) {
        const s = T.propSize(p.id);
        const prop = Object.assign({ w: s.w, h: s.h, vy: 0, rot: 0, falling: false }, p);
        if (p.stand) prop.y = this.ground.floor(p.x, 300) - s.h / 2;
        else prop.top = p.rope ? p.y - p.rope : -5;
        this.props.push(prop);
      }
      this.fighters = sides.map((s, i) => {
        const x = this.arena.spawns[i] + rand(-30, 30);
        return {
          i, id: s.id, name: s.name, cpu: s.cpu, x, y: this.ground.floor(x, 200), vx: 0, vy: 0, air: false, peak: 0,
          life: LIFE, angle: 45, power: 60, pick: 0, throws: T.THROWS[s.id], ammo: T.THROWS[s.id].map((t) => t.ammo),
          path: null, mood: "ok", moodT: 0, hop: 0, stats: { throws: 0, hits: 0, self: 0 },
        };
      });
      this.torn = 0;
      const [a, b] = this.fighters;
      const mixed = T.CAST[a.id].era !== T.CAST[b.id].era;
      this.say(a, pickOf(T.CAST[a.id].hello), 0.5, 2.6);
      this.say(b, pickOf(mixed && Math.random() < 0.65 ? T.CAST[b.id].era2 : T.CAST[b.id].hello), 2.4, 2.8);
      sound.jingle(this.arena.tune);
      this.nextTurn(first);
    }

    stop() {
      this.state = "idle";
      this.fighters = [];
      this.clear();
    }

    nextTurn(i) {
      const f = this.fighters[i];
      this.cur = i;
      if (f.ammo[f.pick] <= 0) f.pick = 0;
      this.state = f.cpu ? "thinking" : "aiming";
      this.thinkT = 0;
      this.plan = null;
      this.held.clear();
      this.hooks.banner(f);
      this.hooks.change();
      sound.turn();
    }

    get me() { return this.fighters[this.cur]; }

    // ---------------------------------------------------------------- input
    keyDown(e) {
      if (e.key === "Shift") this.fine = true;
      if (this.state !== "aiming" || this.paused) return false;
      if (KEYS[e.code]) { this.hold(e.code, true); return true; }
      if (e.code === "Space") { if (!e.repeat) this.fire(); return true; }
      if (/^Digit[1-4]$/.test(e.code)) { this.choose(+e.code[5] - 1); return true; }
      if (e.key === "PageDown" || e.key === "PageUp") { this.cycle(e.key === "PageUp" ? -1 : 1); return true; }
      return false;
    }
    keyUp(e) {
      if (e.key === "Shift") this.fine = false;
      this.held.delete(e.code);
    }
    hold(code, on) {
      if (!on) this.held.delete(code);
      else if (this.state === "aiming" && !this.held.has(code)) { this.held.set(code, 0); this.nudge(KEYS[code], 1); }
    }
    nudge(action, n) {
      const f = this.me, was = Math.round(f.angle) * 1000 + Math.round(f.power);
      const d = action.endsWith("Up") ? n : -n;
      if (action.startsWith("angle")) f.angle = clamp(f.angle + d, 0, 180);
      else f.power = clamp(f.power + d, 5, 100);
      if (Math.round(f.angle) * 1000 + Math.round(f.power) !== was) { sound.tick(); this.hooks.change(); }
    }
    // Slingshot: (dx, dy) is the pull, from the finger back to where it started, in world px.
    drag(dx, dy) {
      const len = Math.hypot(dx, dy);
      if (this.state !== "aiming" || this.paused || len < 12) return;
      const f = this.me;
      let a = (Math.atan2(-dy, dx) * 180) / Math.PI;
      if (a < 0) a = a < -90 ? 180 : 0;
      f.angle = clamp(f.i === 0 ? a : 180 - a, 0, 180);
      f.power = clamp(len / 2.8, 5, 100);
      sound.tick();
      this.hooks.change();
    }
    choose(n) {
      const f = this.me;
      if (this.state !== "aiming" || f.ammo[n] <= 0) return;
      f.pick = n;
      sound.pick();
      this.hooks.change();
      this.hooks.say(f.throws[n].name);
    }
    cycle(d) {
      const f = this.me;
      for (let k = 1; k < 4; k++) {
        const n = (f.pick + d * k + 8) % 4;
        if (f.ammo[n] > 0) return this.choose(n);
      }
    }

    // ---------------------------------------------------------------- throwing
    makeShot(f, t, angle = f.angle, power = f.power, extra = 0) {
      const a = (((f.i === 0 ? Math.round(angle) : 180 - Math.round(angle)) + extra) * Math.PI) / 180;
      const v = t.kind === "straight" ? 780 : (Math.round(power) / 100) * MAX_SPEED;
      return {
        x: f.x + Math.cos(a) * 34, y: f.y - SHOULDER - Math.sin(a) * 34, vx: Math.cos(a) * v, vy: -Math.sin(a) * v,
        t, kind: t.kind, by: f, owner: f, art: t.art, age: 0, free: false, bounces: t.bounces || 0, hops: 0,
        foe: this.fighters[1 - f.i], home: f.i === 0 ? -1 : 1, spin: 0, rot: 0,
      };
    }

    fire() {
      const f = this.me, t = f.throws[f.pick];
      if (f.ammo[f.pick] <= 0) return;
      f.ammo[f.pick]--;
      f.stats.throws++;
      f.hop = 1;
      this.hitNow = new Set();
      for (const e of t.kind === "triple" ? [-5, 0, 5] : [0]) {
        const s = this.makeShot(f, t, f.angle, f.power, e);
        s.spin = rand(-4, 4);
        if (!e) s.path = [[s.x, s.y]];
        this.shots.push(s);
      }
      this.state = "flying";
      this.held.clear();
      sound.toss();
      this.hooks.change();
    }

    // One physics step. The aim line, the computer opponent and real throws all use this, so they always agree.
    // Returns null, or what was hit: { type: out | fighter | ground | prop, x, y, f, prop }.
    fly(s, dt) {
      s.age += dt;
      if (s.kind === "home" && s.vy > -20 && s.age > 0.2) {
        const now = Math.atan2(s.vy, s.vx), want = Math.atan2(s.foe.y - 50 - s.y, s.foe.x - s.x);
        let d = want - now;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        const a = now + clamp(d, -1.9 * dt, 1.9 * dt), v = Math.max(270, Math.hypot(s.vx, s.vy));
        s.vx = Math.cos(a) * v;
        s.vy = Math.sin(a) * v;
      } else {
        if (s.kind !== "straight") s.vy += G * dt;
        if (s.kind === "back" && s.vy > 0) s.vx += s.home * 430 * dt;
      }
      const n = Math.max(1, Math.ceil((Math.hypot(s.vx, s.vy) * dt) / 3));
      for (let k = 0; k < n; k++) {
        const x = s.x + (s.vx * dt) / n, y = s.y + (s.vy * dt) / n;
        if (x < -70 || x > W + 70 || y < -3000) return { type: "out", x, y };
        for (const f of this.fighters) {
          if (f === s.by && !s.free) continue;
          if (Math.abs(x - f.x) < HALF + 4 && y > f.y - TALL && y < f.y) return { type: "fighter", x, y, f };
        }
        for (const p of this.props) {
          if (p.falling || Math.abs(x - p.x) > p.w * 0.42 || Math.abs(y - p.y) > p.h * 0.42) continue;
          if (!p.bouncy) return { type: "prop", x, y, prop: p };
          if (s.vy > 0 && s.hops < 4) {
            s.vy = -Math.abs(s.vy) * 0.94;
            s.y = p.y - p.h * 0.45;
            s.hops++;
            s.boinged = true;
            return null;
          }
        }
        if (this.ground.solid(x, y)) return { type: "ground", x, y };
        s.x = x;
        s.y = y;
        if (!s.free && Math.hypot(x - s.by.x, y - (s.by.y - 50)) > 72) s.free = true;
      }
      return null;
    }

    // Where a throw would first touch something. full = keep the points, for the aim line.
    predict(f, t, angle = f.angle, power = f.power, full = true) {
      const s = this.makeShot(f, t, angle, power);
      const pts = [[s.x, s.y]], dt = full ? STEP : 1 / 60;
      for (let i = 0; i < 12 / dt; i++) {
        const hit = this.fly(s, dt);
        if (full) pts.push([s.x, s.y]);
        if (hit) return { pts, hit };
      }
      return { pts, hit: { type: "out", x: s.x, y: s.y } };
    }

    moveShot(s, dt) {
      if (s.rolling) return this.roll(s, dt);
      if (s.digging) return this.dig(s, dt);
      s.rot += (s.spin + s.vx * 0.006) * dt;
      if (s.kind === "timer") {
        const left = Math.ceil(s.t.fuse - s.age);
        if (left !== s.beep) { s.beep = left; sound.fuse(); }
        if (s.age >= s.t.fuse) { sound.ding(); return this.land(s, s.x, s.y); }
        if (s.resting) {
          s.age += dt;
          if (this.ground.solid(s.x, s.y + 8)) return;
          s.resting = false;
        }
      }
      if (s.kind === "split" && s.vy > 0 && s.age > 0.15) {
        this.finish(s);
        sound.snap();
        for (const d of [-90, -45, 0, 45, 90]) this.child(s, s.x, s.y, s.vx + d, s.vy + rand(-12, 12), s.t);
        return;
      }
      const hit = this.fly(s, dt);
      if (s.boinged) { s.boinged = false; sound.tramp(); }
      if (s.path && (s.n = (s.n || 0) + 1) % 3 === 0) s.path.push([s.x, s.y]);
      if (s.t.fx === "glitter" && Math.random() < 0.4) this.scrap(s.x, s.y, pickOf(["#ffd23f", "#ff8fc0", "#9ff0ea"]), rand(-30, 30), rand(-30, 30), 4);
      if (!hit) return;
      if (hit.type === "out") return this.finish(s);
      if (hit.type === "ground") {
        if ((s.kind === "bounce" && s.bounces > 0) || s.kind === "timer") return this.bounce(s, hit);
        if (s.kind === "roll") {
          s.rolling = true;
          s.rollT = 0;
          s.dir = Math.sign(s.vx) || -s.home;
          s.vy = 0;
          return sound.boing();
        }
        if (s.kind === "dig") {
          const v = Math.hypot(s.vx, s.vy) || 1;
          s.digging = 1;
          s.dx = s.vx / v;
          s.dy = s.vy / v;
          return;
        }
      }
      if (s.kind === "rain") {
        this.finish(s);
        sound.ding();
        this.note(clamp(s.x, 90, W - 90), s.y - 40, "Delivery!", "#2f6f4f");
        for (let i = 0; i < 5; i++) this.deliveries.push({ at: 0.45 + i * 0.16, x: s.x + (i - 2) * 32 + rand(-8, 8), from: s });
        return;
      }
      this.land(s, hit.x, hit.y, hit.f, hit.prop);
    }

    // A small piece made in mid-air (pages, bricks, pizzas).
    child(s, x, y, vx, vy, t) {
      this.shots.push({ x, y, vx, vy, t, kind: "lob", by: null, owner: s.owner, art: s.t.child || s.art, age: 0.06, free: true, hops: 0, small: true, spin: rand(-6, 6), rot: rand(-0.6, 0.6) });
    }

    bounce(s, hit) {
      const n = this.ground.normal(hit.x, hit.y), dot = s.vx * n.x + s.vy * n.y;
      if (dot < 0) { s.vx -= 2 * dot * n.x; s.vy -= 2 * dot * n.y; }
      const keep = s.kind === "timer" ? 0.5 : 0.66;
      s.vx *= keep;
      s.vy *= keep;
      s.bounces--;
      if (Math.hypot(s.vx, s.vy) > 50) sound.boing();
      else if (s.kind === "timer") { s.vx = s.vy = 0; s.resting = true; }
    }

    // While rolling, s.y is the bottom of the thing.
    roll(s, dt) {
      const g = this.ground;
      s.rollT += dt;
      s.rot = /board|chair|stroller/.test(s.art) ? 0 : s.rot + s.dir * dt * 9;
      if (s.rollT > 3.2) return this.land(s, s.x, s.y - 12);
      if (!g.solid(s.x, s.y + 1)) {
        s.vy += G * 1.6 * dt;
        for (let d = s.vy * dt; d > 0 && !g.solid(s.x, s.y + 1); d--) s.y += Math.min(1, d);
      } else s.vy = 0;
      const nx = s.x + s.dir * 175 * dt;
      let up = 0;
      while (up <= 16 && g.solid(nx, s.y - up)) up++;
      if (up > 16) return this.land(s, s.x, s.y - 12); // ran into a wall
      s.x = nx;
      s.y -= up;
      if (s.x < -20 || s.x > W + 20) return this.finish(s);
      for (const f of this.fighters) {
        if ((f !== s.by || s.rollT > 0.5) && Math.abs(s.x - f.x) < HALF + 10 && s.y > f.y - TALL && s.y - 24 < f.y) return this.land(s, s.x, s.y - 12, f);
      }
      for (const p of this.props) {
        if (!p.falling && !p.bouncy && Math.abs(s.x - p.x) < p.w * 0.45 && Math.abs(s.y - 12 - p.y) < p.h * 0.5) return this.land(s, s.x, s.y - 12, null, p);
      }
    }

    dig(s, dt) {
      s.x += s.dx * 210 * dt;
      s.y += s.dy * 210 * dt;
      s.digging += 210 * dt;
      s.rot += 12 * dt;
      for (const f of this.fighters) if (Math.abs(s.x - f.x) < HALF + 8 && s.y > f.y - TALL && s.y < f.y + 6) return this.land(s, s.x, s.y, f);
      if (s.digging > 85 || s.y > FLOOR - 4 || s.x < 0 || s.x > W) return this.land(s, s.x, s.y);
      const bite = Math.floor(s.digging / 9);
      if (bite !== s.bite) {
        s.bite = bite;
        this.torn += this.ground.tear(s.x, s.y, 11);
        sound.dig();
        this.scrap(s.x, s.y, pickOf(this.arena.scraps), rand(-80, 80), rand(-200, -80));
      }
    }

    // Ends a throw and keeps its path to show next turn.
    finish(s) {
      s.dead = true;
      if (s.path) { s.path.push([s.x, s.y]); s.by.path = s.path; }
    }

    land(s, x, y, f, prop) {
      this.finish(s);
      this.boom(x, y, s.t, f, s.owner);
      if (prop) this.knock(prop);
      if (s.t.fx === "splash") {
        sound.splash();
        for (let i = 0; i < 14; i++) this.scrap(x, y, pickOf(["#8fd6f5", "#5aa7d6", "#dff4ff"]), rand(-160, 160), rand(-280, -60), 6);
      }
      if (s.t.fx === "glitter") {
        sound.glitter();
        for (let i = 0; i < 26; i++) this.scrap(x, y, pickOf(["#ffd23f", "#ff8fc0", "#9ff0ea", "#c9b3f5"]), rand(-260, 260), rand(-320, 60), 5);
      }
      if (s.kind === "burst") {
        sound.snap();
        for (let i = 0; i < 5; i++) this.child(s, x, y - 8, rand(-150, 150), rand(-280, -170), s.t.sub);
      }
    }

    // b = { crater, radius, damage }; direct = fighter hit square on; by = whose fault it is
    boom(x, y, b, direct, by) {
      const size = b.crater > 45 ? 3 : b.crater > 30 ? 2 : b.crater > 20 ? 1 : 0;
      const gone = this.ground.tear(x, y, b.crater);
      this.torn += gone;
      sound.rip(size);
      if (!this.calm) this.shake = Math.max(this.shake, 4 + size * 4);
      for (let i = 0, n = Math.min(44, 6 + gone / 14); i < n; i++) {
        const a = rand(0, 6.28), d = rand(0, b.crater);
        this.scrap(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.random() < 0.25 ? "#c99a63" : pickOf(this.arena.scraps), Math.cos(a) * rand(60, 240), Math.sin(a) * 120 - rand(90, 280));
      }
      if (size) this.cards.push({ pow: pickOf(T.TEXT.pow), x: clamp(x, 80, W - 80), y: clamp(y - 30, 60, H), t: 0, life: 0.75, rot: rand(-0.3, 0.3), size: 0.7 + size * 0.2, col: pickOf(["#ffd23f", "#ff8f6b", "#8fe0d6", "#ffb0d0"]) });
      for (const f of this.fighters) {
        const dx = Math.max(0, Math.abs(x - f.x) - HALF), dy = Math.max(f.y - TALL - y, 0, y - f.y);
        const d = f === direct ? 0 : Math.hypot(dx, dy);
        if (d < b.radius) this.hurt(f, Math.round(b.damage * (1 - (d / b.radius) * 0.85)), by, x);
      }
      for (const p of this.props) {
        if (!p.falling && Math.hypot(Math.max(0, Math.abs(x - p.x) - p.w / 2), Math.max(0, Math.abs(y - p.y) - p.h / 2)) < b.crater * 0.8) this.knock(p);
      }
    }

    hurt(f, n, by, fromX) {
      if (n <= 0 || this.state === "over") return;
      const first = !this.hitNow.has(f);
      this.hitNow.add(f);
      f.life = Math.max(0, f.life - n);
      f.mood = "hurt";
      f.moodT = 1.3;
      this.note(f.x + rand(-8, 8), f.y - TALL - 26, `-${n}`, "#d22f2f", true);
      sound.hurt();
      if (by && first) { if (by === f) f.stats.self++; else by.stats.hits++; }
      if (fromX !== undefined) { // a shove, so nobody can camp on one spot
        f.vx += (f.x >= fromX ? 1 : -1) * Math.min(n, 30) * 5;
        f.vy = -Math.min(n, 30) * 5.5;
        if (!f.air) { f.air = true; f.peak = f.y; }
      }
      if (!f.life) this.say(f, T.CAST[f.id].lose, 0, 3.5);
      else if (first) this.say(f, pickOf(T.CAST[f.id][by === f ? "self" : "hit"]));
      this.hooks.change();
      this.hooks.say(`${f.name} loses ${n}. ${f.life} left.`);
    }

    // ---------------------------------------------------------------- props and people
    knock(p) {
      if (p.falling) return;
      p.falling = true;
      p.by = this.me;
      if (p.stand) return this.smash(p);
      sound.snap();
      p.spin = rand(-1.5, 1.5);
    }
    smash(p) {
      p.gone = true;
      for (let i = 0; i < 20; i++) this.scrap(p.x + rand(-p.w, p.w) / 2, p.y + rand(-p.h, p.h) / 2, pickOf(["#fffdf6", "#c99a63", "#ffd23f", "#8fb0d0"]), rand(-170, 170), rand(-240, 0), 9);
      if (!p.stand || p.dropped) this.boom(p.x, p.y + p.h * 0.4, { crater: 22, radius: 60, damage: 20 }, null, p.by);
      else sound.rip(0);
    }
    moveProps(dt) {
      for (const p of this.props) {
        const foot = p.y + p.h / 2 + 4;
        if (p.stand && !p.falling && ![-0.25, 0, 0.25].some((k) => this.ground.solid(p.x + p.w * k, foot))) {
          p.falling = p.dropped = true;
          p.by = this.me;
          p.spin = rand(-0.6, 0.6);
        }
        if (!p.falling || p.gone) continue;
        p.vy += G * 2 * dt;
        p.y += p.vy * dt;
        p.rot += (p.spin || 0) * dt;
        const on = this.fighters.some((f) => Math.abs(f.x - p.x) < p.w * 0.4 + HALF && p.y + p.h * 0.4 > f.y - TALL && p.y < f.y);
        if (on || this.ground.solid(p.x, p.y + p.h * 0.45)) this.smash(p);
      }
      this.props = this.props.filter((p) => !p.gone);
    }

    footing(f) { return [-9, 0, 9].some((d) => this.ground.solid(f.x + d, f.y + 1)); }
    moveFighters(dt) {
      const g = this.ground;
      for (const f of this.fighters) {
        f.hop = Math.max(0, f.hop - dt * 4);
        if (f.moodT > 0 && (f.moodT -= dt) <= 0 && f.life > 0) f.mood = "ok";
        if (!f.air) {
          if (this.footing(f)) continue;
          f.air = true;
          f.peak = f.y;
          f.vy = 0;
        }
        f.vy += G * 2 * dt;
        const nx = clamp(f.x + f.vx * dt, 30, W - 30), side = nx + Math.sign(f.vx) * 12;
        if (g.solid(side, f.y - 22) || g.solid(side, f.y - 60)) f.vx = 0;
        else f.x = nx;
        for (let d = Math.abs(f.vy * dt); d > 0; d--) {
          if (f.vy > 0 && this.footing(f)) {
            this.touchDown(f);
            break;
          }
          f.y += Math.sign(f.vy) * Math.min(1, d);
        }
        f.peak = Math.min(f.peak, f.y);
      }
    }
    touchDown(f) {
      for (let k = 0; k < 24 && this.ground.solid(f.x, f.y); k++) f.y--; // stand on slopes, not in them
      const drop = f.y - f.peak;
      f.air = false;
      f.vx = f.vy = 0;
      if (drop <= 95 || !f.life) return;
      this.hurt(f, Math.min(20, Math.round((drop - 70) * 0.14)), null);
      if (f.life) this.say(f, pickOf(T.CAST[f.id].fall));
    }

    // ---------------------------------------------------------------- effects
    scrap(x, y, col, vx, vy, size = 11) {
      if (this.scraps.length > (this.calm ? 60 : 260)) this.scraps.shift();
      this.scraps.push({ x, y, vx, vy, col, t: 0, life: rand(0.9, 1.9), rot: rand(0, 6), spin: rand(-9, 9), s: rand(0.5, 1) * size, k: rand(0.4, 1) });
    }
    note(x, y, text, col, big) { this.cards.push({ text, x, y, t: 0, life: 1.3, col, big }); }
    say(f, text, delay = 0, life = 2.3) {
      this.bubbles = this.bubbles.filter((b) => b.f !== f);
      this.bubbles.push({ f, text, t: -delay, life });
    }

    // ---------------------------------------------------------------- main loop
    frame(now) {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      if (!this.arena) return;
      if (!this.paused) {
        if (this.state === "aiming") {
          for (const [code, t] of this.held) {
            this.held.set(code, t + dt);
            const rate = KEYS[code].startsWith("angle") ? (this.fine ? 10 : 45) : this.fine ? 8 : 40;
            if (t > 0.22) this.nudge(KEYS[code], rate * dt);
          }
        }
        this.acc += dt;
        while (this.acc >= STEP) { this.step(STEP); this.acc -= STEP; }
      }
      this.render();
    }

    step(dt) {
      this.time += dt;
      for (const s of this.scraps) {
        s.vy = (s.vy + 420 * dt) * 0.985;
        s.vx *= 0.992;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.spin * dt;
      }
      for (const key of ["scraps", "cards", "bubbles"]) {
        for (const e of this[key]) e.t += dt;
        this[key] = this[key].filter((e) => e.t < e.life);
      }
      this.shake = Math.max(0, this.shake - dt * 26);
      if (!this.fighters.length) return;

      if (this.state === "thinking") this.think(dt);
      if (this.state === "flying") {
        for (const s of this.shots.slice()) if (!s.dead) this.moveShot(s, dt);
        this.shots = this.shots.filter((s) => !s.dead);
        for (const d of this.deliveries) if ((d.at -= dt) <= 0) this.child(d.from, d.x, -30, 0, 160, d.from.t);
        this.deliveries = this.deliveries.filter((d) => d.at > 0);
      }
      this.moveProps(dt);
      this.moveFighters(dt);
      const busy = this.shots.length || this.deliveries.length || this.props.some((p) => p.falling) || this.fighters.some((f) => f.air);
      if (this.state === "flying" && !busy) {
        this.state = "settling";
        this.wait = 1.15;
      } else if (this.state === "settling") {
        if (busy) this.wait = Math.max(this.wait, 0.6);
        else if ((this.wait -= dt) <= 0) this.endTurn();
      } else if (this.state === "over" && (this.overT += dt) < 4 && Math.random() < 0.25) {
        this.scrap(rand(0, W), -10, pickOf(["#ffd23f", "#ff8fc0", "#8fe0d6", "#9d7be0"]), rand(-30, 30), 60, 13);
      }
    }

    endTurn() {
      const me = this.me, foe = this.fighters[1 - this.cur];
      if (me.life && foe.life) {
        if (!this.hitNow.has(foe) && !this.hitNow.has(me)) this.say(foe, pickOf(T.CAST[foe.id].miss));
        return this.nextTurn(foe.i);
      }
      // Both down at once: whoever threw it lives with the consequences.
      const w = foe.life || !me.life ? foe : me;
      this.winner = w.i;
      this.state = "over";
      this.overT = 0;
      w.mood = "glee";
      w.moodT = 1e9;
      this.say(w, T.CAST[w.id].win, 0, 6);
      this.hooks.over(w.i);
    }

    think(dt) {
      this.thinkT += dt;
      if (this.thinkT < 0.5) return;
      const f = this.me;
      if (!this.plan) {
        this.plan = Object.assign(T.planThrow(this, f), { a0: f.angle, p0: f.power });
        f.pick = this.plan.pick;
        sound.pick();
        this.hooks.change();
      }
      const k = clamp((this.thinkT - 0.7) / 0.9, 0, 1), e = k * k * (3 - 2 * k), was = Math.round(f.angle);
      f.angle = this.plan.a0 + (this.plan.angle - this.plan.a0) * e;
      f.power = this.plan.p0 + (this.plan.power - this.plan.p0) * e;
      if (Math.round(f.angle) !== was) { sound.tick(); this.hooks.change(); }
      if (this.thinkT > 1.9) this.fire();
    }
  }
  T.Game = Game;

  // ---------------------------------------------------------------- the computer opponent
  // It works out a good throw, then adds human error. The error shrinks each time it sees a throw land, and grows
  // back when either fighter moves. start = first error, learn = what is left after each throw, floor = smallest
  // error, fancy = how often it reaches for a limited throw.
  T.LEVELS = [
    { start: 1.5, learn: 0.8, floor: 0.4, fancy: 0.35 },
    { start: 1.1, learn: 0.58, floor: 0.2, fancy: 0.55 },
    { start: 0.75, learn: 0.38, floor: 0.08, fancy: 0.75 },
  ];
  // Ladder fights (0-4) slide from a bit below Dial-up to a bit below Fiber.
  T.ladderSkill = (n) => ({ start: 1.6 - n * 0.19, learn: 0.82 - n * 0.095, floor: 0.45 - n * 0.08, fancy: 0.3 + n * 0.1 });

  T.planThrow = (game, f) => {
    const L = f.cpu, foe = game.fighters[1 - f.i], spot = [f.x, f.y, foe.x, foe.y];
    if (!f.spot) f.err = L.start;
    else {
      const moved = Math.hypot(spot[0] - f.spot[0], spot[1] - f.spot[1]) + Math.hypot(spot[2] - f.spot[2], spot[3] - f.spot[3]);
      f.err = Math.max(L.floor, f.err * L.learn) + Math.min(L.start * 0.45, moved / 260);
    }
    f.spot = spot;

    const search = (pick) => {
      const t = f.throws[pick], flat = t.kind === "straight";
      let best = null;
      for (let angle = flat ? 0 : 24; angle <= 82; angle += flat ? 2 : 6) {
        for (let power = flat ? 100 : 36; power <= 100; power += 4) {
          const { hit } = game.predict(f, t, angle, power, false);
          if (hit.type === "out") continue;
          let d = hit.f === foe ? 0 : Math.hypot(hit.x - foe.x, hit.y - (foe.y - 40));
          if (hit.prop && !hit.prop.stand && Math.abs(hit.prop.x - foe.x) < 70) d = 10; // drop something on them
          if (t.kind === "roll" && hit.type === "ground" && Math.sign(foe.x - hit.x) === Math.sign(foe.x - f.x) && Math.abs(hit.y - foe.y) < 60) d *= 0.4;
          if (Math.hypot(hit.x - f.x, hit.y - (f.y - 40)) < 130) d += 500; // not near my own feet
          d += Math.random() * 14;
          if (!best || d < best.d) best = { d, angle, power, pick };
        }
      }
      return best;
    };
    const extra = [1, 2, 3].filter((i) => f.ammo[i] > 0);
    const pick = extra.length && (f.ammo[0] <= 0 || Math.random() < L.fancy) ? pickOf(extra) : 0;
    let best = search(pick);
    if (pick && (!best || best.d > 90)) {
      const basic = search(0);
      if (basic && (!best || basic.d < best.d)) best = basic;
    }
    if (!best) best = { angle: 65, power: 80, pick: 0 };
    // Human error, mostly on the same side until it overcorrects.
    if (!f.lean || Math.random() < 0.35) f.lean = Math.random() < 0.5 ? -1 : 1;
    const e = f.err * f.lean * rand(0.6, 1.15);
    return { pick: best.pick, angle: clamp(best.angle + e * 3.5, 0, 120), power: clamp(best.power + e * 9, 15, 100) };
  };
})();
