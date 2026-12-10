// The fight: turns, aiming, flight, weapon behaviours, falling ground and the computer. Effects are in fx.js and
// drawing in render.js. Aiming and flight feel come from Block Lobbers (copied, not shared).
(function () {
  "use strict";
  const T = window.TA;
  const { W, H, sound } = T;

  const G = 340; // gravity for people and falling ground, px/s^2
  // Throw speed. Raising PACE makes throws fly faster along exactly the same curves.
  const PACE = 1.2;
  const AIR = G * PACE * PACE;
  const MAX_SPEED = 800 * PACE; // at 100 power
  const STEP = 1 / 120;
  const HALF = 16; // fighter half-width
  const TALL = (T.TALL = 84);
  const SHOULDER = (T.SHOULDER = 46);
  const SINK = 170; // fastest a paper airplane comes down, px/s
  const GUST = 150; // sideways px/s^2 in a full wind
  const FIZZ = { id: "shaken", crater: 74, radius: 135, damage: 32 }; // a shaken soda going off
  const LIFE = (T.LIFE = 100);

  const rand = (T.rand = (a, b) => a + Math.random() * (b - a));
  const clamp = (T.clamp = (v, a, b) => Math.max(a, Math.min(b, v)));
  const pickOf = (T.pickOf = (a) => a[Math.floor(Math.random() * a.length)]);

  const KEYS = {
    ArrowRight: "angleUp", ArrowUp: "angleUp", ArrowLeft: "angleDown", ArrowDown: "angleDown",
    NumpadAdd: "powerUp", Equal: "powerUp", NumpadSubtract: "powerDown", Minus: "powerDown",
    t_angleUp: "angleUp", t_angleDown: "angleDown", t_powerUp: "powerUp", t_powerDown: "powerDown", // on-screen buttons
    p_angleUp: "angleUp", p_angleDown: "angleDown", p_powerUp: "powerUp", p_powerDown: "powerDown", // controllers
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
      this.padFine = false; // a controller's fine-steps trigger
      this.assist = 1;
      this.paused = false;
      this.calm = false; // no shake, flash or slow motion (a menu switch; starts as the device asks)
      this.fighters = [];
      this.clear();
      this.time = this.acc = this.shake = this.flash = this.slow = 0;
      this.zoom = 1;
      this.rise = 0; // css px the world is lifted by
      this.slowFrames = 0;
      this.last = performance.now();
      const loop = (now) => { this.frame(now); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }

    clear() {
      this.shots = [];
      this.fx = []; // fireballs, smoke, sparks (fx.js)
      this.bits = []; // rubble, figure parts: things that bounce
      this.sodas = []; // shaken bottles that go off when hit
      this.wind = 0; // -1 to 1, right is positive
      this.slabs = []; // ground that broke loose
      this.cards = []; // damage numbers and notes
      this.bubbles = [];
      this.later = []; // { at, go }
      this.hitNow = new Set(); // who got hurt this turn
    }

    setArena(id) {
      this.arenaId = id;
      this.arena = T.ARENAS[id];
      this.land = T.makeLand(this.arena);
      this.ground = new T.Terrain(id, this.detail || 1, this.land);
      this.aimKey = this.poster = null;
    }

    // sides: [{ id, name, cpu: null or a skill from T.LEVELS }, ...]; first = who starts
    start(arenaId, sides, first) {
      this.setArena(arenaId);
      this.clear();
      this.fighters = sides.map((s, i) => {
        const [x, y] = this.land.spawns[i];
        return {
          i, dir: i ? -1 : 1, id: s.id, name: s.name, cpu: s.cpu, x, y: this.ground.floor(x, y - 20), vx: 0, vy: 0, air: false, peak: 0,
          life: LIFE, angle: 45, power: 60, pick: 0, throws: T.weaponsFor(s.id), ammo: T.weaponsFor(s.id).map((t) => t.ammo),
          path: null, mood: "ok", moodT: 0, hop: 0, stats: { throws: 0, hits: 0, self: 0 },
        };
      });
      this.gone = this.turns = 0;
      for (let n = 0, want = 2 + (Math.random() < 0.5); n < 80 && this.sodas.length < want; n++) {
        const x = rand(60, W - 60), y = this.ground.floor(x, rand(330, 600));
        if (y > 790 || this.ground.solid(x, y - 50) || Math.abs(this.ground.floor(x - 10, y - 40) - this.ground.floor(x + 10, y - 40)) > 14) continue;
        if (this.fighters.some((f) => Math.abs(f.x - x) < 175) || this.sodas.some((b) => Math.abs(b.x - x) < 190)) continue;
        this.sodas.push({ x, y, vy: 0, fell: 0, fuse: 0 });
      }
      const [a, b] = this.fighters, is = (f, who) => f.id === who || T.CAST[f.id].era === who, clash = T.CAST[a.id].era !== T.CAST[b.id].era;
      const chats = T.CHATS.flatMap((q) => [[a, b], [b, a]].filter(([p, o]) => is(p, q[0]) && is(o, q[1])).map((m) => [...m, q]));
      const made = chats.filter(([p, o, q]) => p.id === q[0] && o.id === q[1]); // written for exactly these two
      const chat = made.length && Math.random() < 0.6 ? pickOf(made) : chats.length && Math.random() < 0.5 ? pickOf(chats) : null;
      if (chat && a.id !== b.id) { // one answers the other
        const [p, o, q] = chat;
        this.say(p, q[2], 0.6, 3.6);
        this.say(o, q[3], 2.9, 3.4);
        if (q[4]) this.later.push({ at: 5, go: () => this.say(p, q[4], 0, 2.6) });
      } else {
        const hello = (f) => pickOf(T.CAST[f.id][clash && Math.random() < 0.5 ? "era2" : "hello"]);
        this.say(a, hello(a), 0.6, 3.2);
        this.say(b, hello(b), 2.9, 3.4);
      }
      sound.jingle(this.arena.tune);
      this.nextTurn(first);
    }

    stop() {
      this.state = "idle";
      this.fighters = [];
      this.clear();
    }

    // Everyone faces the other one, wherever a trade or a sticky hand left them.
    turnAround() {
      const [a, b] = this.fighters;
      if (Math.abs(a.x - b.x) > 2) { a.dir = a.x < b.x ? 1 : -1; b.dir = -a.dir; }
    }
    nextTurn(i) {
      const f = this.fighters[i];
      this.turnAround();
      this.cur = i;
      if (this.turns++ % 2 === 0) this.wind = Math.random() < 0.2 ? 0 : (Math.random() < 0.5 ? -1 : 1) * Math.ceil(rand(0, 3)) / 3; // same wind for both, then it changes
      if (f.ammo[f.pick] <= 0 || f.throws[f.pick].kind === "heal") f.pick = 0;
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
      if (/^Digit[0-9]$/.test(e.code)) { this.choose((+e.code[5] + 9) % 10); return true; }
      if (/^(PageDown|PageUp|Tab)$/.test(e.key)) { this.cycle(e.key === "PageUp" || e.shiftKey ? -1 : 1); return true; }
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
      f.angle = clamp(f.dir > 0 ? a : 180 - a, 0, 180);
      f.power = clamp(len / 3.6, 5, 100);
      sound.tick();
      this.hooks.change();
    }
    choose(n) {
      const f = this.me;
      if (this.state !== "aiming" || !this.canUse(f, n)) return;
      f.pick = n;
      sound.pick();
      this.hooks.change();
      this.hooks.say(f.throws[n].name);
    }
    canUse(f, n) { return f.ammo[n] > 0 && (f.throws[n].kind !== "heal" || f.life < LIFE); }
    cycle(d) {
      const f = this.me;
      const m = f.throws.length;
      for (let k = 1; k < m; k++) {
        const n = (f.pick + d * k + m * 2) % m;
        if (this.canUse(f, n)) return this.choose(n);
      }
    }

    // ---------------------------------------------------------------- throwing
    makeShot(f, t, angle = f.angle, power = f.power, extra = 0) {
      const a = (((f.dir > 0 ? Math.round(angle) : 180 - Math.round(angle)) + extra) * Math.PI) / 180;
      const v = (Math.round(power) / 100) * MAX_SPEED;
      return {
        x: f.x + Math.cos(a) * 28, y: f.y - SHOULDER - Math.sin(a) * 28, vx: Math.cos(a) * v, vy: -Math.sin(a) * v,
        t, kind: t.kind, by: f, owner: f, art: t.id, age: 0, free: false, bounces: t.bounces || 0, hops: 0,
        foe: this.fighters[1 - f.i], home: -f.dir, spin: 0, rot: 0,
      };
    }

    fire() {
      const f = this.me, t = f.throws[f.pick];
      if (f.ammo[f.pick] <= 0) return;
      f.ammo[f.pick]--;
      this.healed = t.kind === "heal" || t.kind === "build"; // nobody says you missed
      if (t.kind === "heal") return this.heal(f, t);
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
      const c = T.CAST[f.id];
      if (t.line) this.say(f, t.line, 0, 2.6);
      else if (Math.random() < 0.4) this.say(f, pickOf(this.fighters[1 - f.i].life <= 30 && Math.random() < 0.6 ? c.ahead : f.life <= 30 && Math.random() < 0.6 ? c.low : c.taunt), 0, 2.4);
      this.hooks.change();
    }

    heal(f, t) {
      const n = Math.min(50, LIFE - f.life);
      f.life += n;
      f.mood = "glee";
      f.moodT = 2;
      f.eat = 1.6; // holds it up for a moment
      this.hitNow = new Set();
      this.state = "flying"; // nothing in the air, so the turn ends by itself
      this.held.clear();
      sound.ding();
      this.note(f.x, f.y - TALL - 26, `+${n}`, "#7dff6a", true);
      for (let i = 0; i < 22; i++) this.add({ type: "drop", col: i % 2 ? "#7dff6a" : "#ffffff", x: f.x + rand(-26, 26), y: f.y - rand(0, TALL), vx: rand(-30, 30), vy: rand(-330, -150), size: rand(4, 9), life: rand(0.5, 1) });
      this.say(f, t.line, 0.2, 3);
      this.hooks.change();
      this.hooks.say(`${f.name} uses ${t.name}. ${f.life} life.`);
    }

    // One physics step. The aim line, the computer opponent and real throws all use this, so they always agree.
    // Returns null, or what was hit: { type: out | fighter | soda | ground, x, y, f }.
    fly(s, dt) {
      s.age += dt;
      const glide = s.kind === "glide" && s.vy > 0;
      s.vy += AIR * dt * (s.kind === "straight" ? 0.4 : glide ? 0.3 : 1);
      s.vx += this.wind * GUST * T.drift(s.art) * dt;
      if (glide) { s.vy = Math.min(s.vy, SINK); s.vx = clamp(s.vx, -620, 620); }
      if (s.kind === "home" && s.vy > 0) s.vx += ((s.foe.x - s.x) * 2.6 - s.vx) * Math.min(1, dt * 2.6);
      if (s.kind === "back" && s.vy > 0) s.vx += s.home * 460 * PACE * PACE * dt;
      const n = Math.max(1, Math.ceil((Math.hypot(s.vx, s.vy) * dt) / 3));
      for (let k = 0; k < n; k++) {
        const x = s.x + (s.vx * dt) / n, y = s.y + (s.vy * dt) / n;
        if (x < -260 || x > W + 260 || y > H + 60) return { type: "out", x, y };
        for (const f of this.fighters) {
          if (f === s.by && !s.free) continue;
          if (Math.abs(x - f.x) < HALF + 4 && y > f.y - TALL && y < f.y) return { type: "fighter", x, y, f };
        }
        for (const b of this.sodas) if (Math.abs(x - b.x) < 15 && y > b.y - 50 && y < b.y) return { type: "soda", x, y };
        if (this.ground.solid(x, y)) return { type: "ground", x, y };
        s.x = x;
        s.y = y;
        if (!s.free && Math.hypot(x - s.by.x, y - (s.by.y - 42)) > 62) s.free = true;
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
      (s.trail = s.trail || []).push([s.x, s.rolling ? s.y - 20 : s.y]);
      if (s.trail.length > 60) s.trail.shift();
      if (s.rolling) return this.roll(s, dt);
      if (s.digging) return this.dig(s, dt);
      s.rot += (s.spin + s.vx * 0.006) * dt;
      if (s.kind === "timer") {
        const left = Math.ceil(s.t.fuse - s.age);
        if (left !== s.beep) { s.beep = left; sound.fuse(); }
        if (s.age >= s.t.fuse) { sound.ding(); return this.landAt(s, s.x, s.y); }
        if (s.resting) {
          s.age += dt;
          if (this.ground.solid(s.x, s.y + 8)) return;
          s.resting = false;
        }
      }
      const hit = this.fly(s, dt);
      if (s.path && (s.n = (s.n || 0) + 1) % 3 === 0) s.path.push([s.x, s.y]);
      if (!hit && s.kind === "split" && s.vy > 0 && s.age > 0.35) {
        this.finish(s);
        sound.snap();
        for (let i = -2; i <= 2; i++) this.child(s, s.x, s.y, s.vx * (1 + i * 0.14), s.vy + rand(-30, 10), s.t);
        return;
      }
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
        this.note(clamp(s.x, 120, W - 120), s.y - 50, s.t.note, "#ffd23f");
        for (let i = 0; i < 9; i++) this.later.push({ at: 0.5 + i * 0.17, go: () => this.child(s, s.x + rand(-95, 95), Math.min(-40, s.y - 500), 0, 260, s.t) });
        return;
      }
      this.landAt(s, hit.x, hit.y, hit.f);
    }

    // A small piece made in mid-air (tapes, emails, pizza).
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
      if (Math.hypot(s.vx, s.vy) > 50) s.kind === "timer" ? sound.clack() : sound.boing();
      else if (s.kind === "timer") { s.vx = s.vy = 0; s.resting = true; }
    }

    // While rolling, s.y is the bottom of the thing.
    roll(s, dt) {
      const g = this.ground;
      s.rollT += dt;
      s.rot = /board|chair|skate|stroller/.test(s.art) ? 0 : s.rot + s.dir * dt * 9;
      if (s.rollT > 3.2) return this.landAt(s, s.x, s.y - 12);
      if (!g.solid(s.x, s.y + 1)) {
        s.vy += G * 1.6 * dt;
        for (let d = s.vy * dt; d > 0 && !g.solid(s.x, s.y + 1); d--) s.y += Math.min(1, d);
      } else s.vy = 0;
      const nx = s.x + s.dir * (s.t.speed || 215) * dt;
      let up = 0;
      while (up <= 16 && g.solid(nx, s.y - up)) up++;
      if (up > 16) return this.landAt(s, s.x, s.y - 12); // ran into a wall
      s.x = nx;
      s.y -= up;
      if (this.sodas.some((b) => Math.abs(b.x - s.x) < 18 && s.y > b.y - 50 && s.y - 24 < b.y)) return this.landAt(s, s.x, s.y - 12);
      if (s.x < -20 || s.x > W + 20) return this.finish(s);
      for (const f of this.fighters) {
        if ((f !== s.by || s.rollT > 0.5) && Math.abs(s.x - f.x) < HALF + 10 && s.y > f.y - TALL && s.y - 24 < f.y) return this.landAt(s, s.x, s.y - 12, f);
      }
    }

    dig(s, dt) {
      s.x += s.dx * 210 * dt;
      s.y += s.dy * 210 * dt;
      s.digging += 210 * dt;
      s.rot += 12 * dt;
      for (const f of this.fighters) if (Math.abs(s.x - f.x) < HALF + 8 && s.y > f.y - TALL && s.y < f.y + 6) return this.landAt(s, s.x, s.y, f);
      if (s.digging > 110 || s.y > H - 30 || s.x < 0 || s.x > W) return this.landAt(s, s.x, s.y);
      const bite = Math.floor(s.digging / 9);
      if (bite !== s.bite) {
        s.bite = bite;
        this.gone += this.ground.blast(s.x, s.y, 13, 0.3);
        sound.dig();
        this.rubble(s.x, s.y, 2, 190, 0.6);
      }
    }

    // Ends a throw and keeps its path to show next turn.
    finish(s) {
      s.dead = true;
      if (s.path) { s.path.push([s.x, s.y]); s.by.path = s.path; }
    }

    landAt(s, x, y, f) {
      this.finish(s);
      if (s.kind === "swap") return this.trade(s, x, y, f);
      if (s.kind === "build") return this.fort(s, x, y);
      this.boom(x, y, s.t, f, s.owner);
      if (s.kind === "grab") this.yank(s, x, y, f);
      if (s.t.splash) { sound.fizz(); this.geyser(x, y, s.t.splash); }
      if (s.t.lift) for (const q of this.fighters) if (Math.hypot(q.x - x, q.y - 42 - y) < s.t.radius) this.launch(q);
      if (s.kind === "burst") {
        sound.snap();
        for (let i = 0; i < 6; i++) this.child(s, x, y - 12, ((i - 2.5) * 62 + rand(-25, 25)) * PACE, rand(-330, -200) * PACE, s.t.sub);
      }
      if (s.kind === "again") {
        s.t.notes.forEach((text, i) => {
          const go = () => { if (i) this.boom(x + rand(-12, 12), y + i * 16, s.t, null, s.owner); this.note(clamp(x, 130, W - 130), y - 90 - i * 10, text, "#ffd23f"); if (i) sound.ding(); };
          if (i) this.later.push({ at: i * 0.8, go }); else go();
        });
      }
    }

    near(s, x, y, f) { // did it get the other one?
      const q = s.foe, dx = Math.max(0, Math.abs(x - q.x) - HALF), dy = Math.max(q.y - TALL - y, 0, y - q.y);
      return !q.broken && (f === q || Math.hypot(dx, dy) < s.t.radius);
    }
    trade(s, x, y, f) {
      const a = s.owner, b = s.foe;
      this.dust(x, y, 3, 14);
      if (!this.near(s, x, y, f)) { this.note(clamp(x, 120, W - 120), y - 50, "No deal!", "#ffffff"); return sound.clack(); }
      a.stats.hits++;
      this.hitNow.add(b);
      for (const q of [a, b]) this.confetti(q.x, q.y - TALL / 2);
      [a.x, b.x] = [b.x, a.x];
      [a.y, b.y] = [b.y, a.y];
      for (const q of [a, b]) { q.vx = 0; q.vy = -120; q.air = true; q.peak = q.y; q.path = null; }
      this.turnAround();
      sound.ding();
      this.note(clamp((a.x + b.x) / 2, 160, W - 160), Math.min(a.y, b.y) - 170, "Trade!", "#ffd23f", true);
      this.say(a, "No trade-backs!", 0.3);
      this.say(b, pickOf(["Hey! Give me back my spot!", "I want to see the card again.", "That was NOT a fair trade."]), 1.1);
    }
    yank(s, x, y, f) {
      const a = s.owner, b = s.foe, gap = a.x - b.x;
      if (!this.near(s, x, y, f)) return;
      sound.boing();
      b.vx = Math.sign(gap) * Math.min(330, Math.max(0, Math.abs(gap) - 90));
      b.vy = -400;
      if (!b.air) { b.air = true; b.peak = b.y; }
      b.pulled = { by: a, t: 0.7 };
    }
    // Two columns of cushions: a wall, or one each side of whoever it lands by. Never on top of anyone.
    fort(s, x, y) {
      const who = this.fighters.find((q) => !q.broken && Math.abs(q.x - x) < 76 && Math.abs(q.y - 42 - y) < 110), w = 44, gap = HALF + 16;
      const at = who ? [who.x - gap - w, who.x + gap] : [x - w, x], foot = who ? who.y : y;
      let made = 0;
      at.forEach((left, n) => {
        if (left < 4 || left + w > W - 4 || this.fighters.some((q) => !q.broken && q.x > left - HALF - 4 && q.x < left + w + HALF + 4 && q.y > foot - 190)) return;
        for (const b of this.sodas) if (b.x > left - 10 && b.x < left + w + 10 && b.y > foot - 170 && b.y < foot + 130 && !b.fuse) { b.fuse = 0.4; b.by = s.owner; }
        made += this.ground.stack(left, foot, w, 36, 4, n);
        this.dust(left + w / 2, foot - 60, 4, 30);
      });
      s.owner.stats.hits++;
      made ? sound.boing() : sound.clack();
      this.note(clamp(x, 120, W - 120), foot - 180, made ? "Fort!" : "No room!", "#ffd23f", true);
      if (made) this.say(s.owner, pickOf(["The floor is lava!", "No grown-ups allowed.", "Password?"]), 0.3);
      if (made && who === s.foe) this.say(who, pickOf(["It's... actually cozy in here.", "Who turned off the sun?"]), 1.2);
    }
    confetti(x, y) { for (let i = 0; i < 20; i++) this.add({ type: "drop", col: ["#ffd23f", "#8ff0e0", "#7a4fe0"][i % 3], x: x + rand(-20, 20), y: y + rand(-30, 30), vx: rand(-170, 170), vy: rand(-320, -60), size: rand(4, 9), life: rand(0.5, 1) }); }

    launch(f) {
      f.vy = -430;
      f.vx *= 1.5;
      if (!f.air) { f.air = true; f.peak = f.y; }
    }

    // b = { crater, radius, damage }; direct = fighter hit square on; by = whose fault it is
    boom(x, y, b, direct, by) {
      const gone = this.ground.blast(x, y, b.crater);
      this.gone += gone;
      this.crumble = Math.max(this.crumble || 0, 0.06); // look for loose ground in a moment
      this.explode(x, y, b.crater, gone);
      for (const q of this.sodas) if (!q.fuse && Math.hypot(q.x - x, q.y - 25 - y) < b.radius * 0.8 + 10) { q.fuse = 0.16; q.by = by; }
      for (const f of this.fighters) {
        const dx = Math.max(0, Math.abs(x - f.x) - HALF), dy = Math.max(f.y - TALL - y, 0, y - f.y);
        const d = f === direct ? 0 : Math.hypot(dx, dy);
        const reach = b.radius * 1.15;
        if (d < reach) this.hurt(f, Math.round(b.damage * (1 - (d / reach) * 0.85)), by, x);
      }
    }

    hurt(f, n, by, fromX) {
      if (n <= 0 || f.broken || this.state === "over") return;
      const first = !this.hitNow.has(f);
      this.hitNow.add(f);
      f.life = Math.max(0, f.life - n);
      f.mood = "hurt";
      f.moodT = 1.3;
      this.note(f.x + rand(-8, 8), f.y - TALL - 26, `-${n}`, "#ff5a3c", true);
      sound.hurt();
      if (this.hooks.hurt) this.hooks.hurt(f, n);
      if (by && first) { if (by === f) f.stats.self++; else by.stats.hits++; }
      if (fromX !== undefined) { // a shove, so nobody can camp on one spot
        f.vx += (f.x >= fromX ? 1 : -1) * Math.min(n, 30) * 5;
        f.vy = -Math.min(n, 30) * 5.5;
        if (!f.air) { f.air = true; f.peak = f.y; }
      }
      if (!f.life) this.breakUp(f, fromX);
      else if (first) this.say(f, pickOf(T.CAST[f.id][by === f ? "self" : "hit"]));
      this.hooks.change();
      this.hooks.say(`${f.name} loses ${n}. ${f.life} left.`);
    }

    // Comes apart like a toy: head, arms, body, legs.
    breakUp(f, fromX = f.x) {
      f.broken = true;
      this.bubbles = this.bubbles.filter((b) => b.f !== f);
      this.slow = this.calm ? 0 : 1.1;
      const k = TALL / 10, face = f.dir;
      for (const part of ["far", "legs", "torso", "hurt", "arm"]) {
        const m = T.partMiddle(part);
        this.bits.push({ fig: f.id, who: f.i, part, face, x: f.x + m[0] * k * face, y: f.y - m[1] * k, vx: (f.x >= fromX ? 1 : -1) * rand(20, 130) + rand(-70, 70), vy: rand(-330, -170) - m[1] * 12, rot: 0, spin: rand(-8, 8), r: part === "far" || part === "arm" ? 5 : part === "hurt" ? 13 : 11, t: 0, life: 1e9 });
      }
      for (let i = 0; i < 6; i++) sound.clack(0.35);
    }

    // ---------------------------------------------------------------- loose ground, sodas and people
    moveSodas(dt) {
      for (const b of this.sodas) {
        if (b.fuse && (b.fuse -= dt) <= 0) {
          b.gone = true;
          this.sodas = this.sodas.filter((q) => q !== b);
          this.boom(b.x, b.y - 20, FIZZ, null, b.by);
          sound.fizz();
          this.geyser(b.x, b.y - 20, ["#ff8a1f", "#ffe9c8"]);
          continue;
        }
        if (this.ground.solid(b.x, b.y + 1)) {
          if (b.fell > 90 && !b.fuse) { b.fuse = 0.05; b.by = this.me; }
          b.vy = b.fell = 0;
          continue;
        }
        b.vy += G * 2 * dt;
        for (let d = b.vy * dt; d > 0 && !this.ground.solid(b.x, b.y + 1); d--) { b.y += Math.min(1, d); b.fell += Math.min(1, d); }
        if (b.y > H) b.fuse = 0.01;
      }
    }
    moveSlabs(dt) {
      if (this.crumble > 0 && (this.crumble -= dt) <= 0) {
        for (const b of this.ground.loosen()) {
          if (b.cells < 90) { this.rubble(b.x + b.w / 2, b.y + b.h / 2, 2 + b.cells / 20, 60); continue; }
          this.slabs.push(Object.assign(b, { dy: 0, vy: 0, lean: rand(-0.05, 0.05), by: this.me, hit: new Set() }));
          sound.crumble();
          this.dust(b.x + b.w / 2, b.y + b.h, Math.min(8, b.w / 40), b.w / 2);
        }
      }
      for (const b of this.slabs) {
        b.vy += G * 2.2 * dt;
        b.dy += b.vy * dt;
        for (const f of this.fighters) {
          if (b.hit.has(f) || f.broken || f.x < b.x - HALF || f.x > b.x + b.w + HALF) continue;
          const under = b.runs.some(([x, y]) => Math.abs(x - f.x) < HALF && y + b.dy > f.y - TALL + 8 && y - 24 < f.y - TALL + 20);
          if (under) { b.hit.add(f); this.hurt(f, clamp(Math.round(b.cells / 75), 8, 30), b.by); }
        }
        if (b.dy > 6 && b.runs.some(([x, y], i) => i % 3 === 0 && (y + b.dy >= H || this.ground.solid(x, y + b.dy)))) {
          b.done = true;
          const cx = b.x + b.w / 2, cy = b.y + b.dy + b.h / 2;
          for (let i = 0, n = Math.min(46, b.cells / 45); i < n; i++) this.rubble(b.x + rand(0, b.w), b.y + b.dy + rand(0, b.h), 1, 130, rand(0.8, 1.9));
          this.dust(cx, cy + b.h / 2, Math.min(16, 4 + b.w / 25), b.w / 2);
          this.shake = this.calm ? 0 : Math.max(this.shake, clamp(b.cells / 200, 5, 15));
          sound.crumble();
          sound.boom(clamp(b.cells / 1400, 0, 1.5));
        }
      }
      this.slabs = this.slabs.filter((b) => !b.done);
    }

    footing(f) { return [-7, 0, 7].some((d) => this.ground.solid(f.x + d, f.y + 1)); }
    moveFighters(dt) {
      const g = this.ground;
      for (const f of this.fighters) {
        if (f.broken) { f.air = false; continue; }
        f.hop = Math.max(0, f.hop - dt * 4);
        f.eat = Math.max(0, (f.eat || 0) - dt);
        if (f.pulled && (f.pulled.t -= dt) <= 0) f.pulled = null;
        if (f.moodT > 0 && (f.moodT -= dt) <= 0 && f.life > 0) f.mood = "ok";
        if (!f.air) {
          if (this.footing(f)) continue;
          f.air = true;
          f.peak = f.y;
          f.vy = 0;
        }
        f.vy += G * 2 * dt;
        const nx = clamp(f.x + f.vx * dt, 34, W - 34), side = nx + Math.sign(f.vx) * 9;
        if (g.solid(side, f.y - 22) || g.solid(side, f.y - 58)) f.vx = 0;
        else f.x = nx;
        if (f.vy < 0 && g.solid(f.x, f.y - TALL)) f.vy = 0; // bumped their head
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
      sound.clack(0.4);
      this.dust(f.x, f.y, 2, 16);
      f.air = false;
      f.vx = f.vy = 0;
      if (drop <= 120 || !f.life) return;
      this.hurt(f, Math.min(20, Math.round((drop - 85) * 0.1)), null);
      if (f.life) this.say(f, pickOf(T.CAST[f.id].fall));
    }

    // ---------------------------------------------------------------- words
    note(x, y, text, col, big) { this.cards.push({ text, x, y, t: 0, life: 1.3, col, big }); }
    say(f, text, delay = 0, life = 2.9) {
      if (f.broken) return;
      this.bubbles = this.bubbles.filter((b) => b.f !== f);
      this.bubbles.push({ f, text, t: -delay, life });
    }

    // ---------------------------------------------------------------- main loop
    frame(now) {
      const gap = (now - this.last) / 1000, dt = Math.min(0.05, gap);
      this.last = now;
      if (!this.arena || this.idle) return;
      this.watchSpeed(gap);
      if (!this.paused) {
        if (this.state === "aiming") {
          for (const [code, t] of this.held) {
            this.held.set(code, t + dt);
            const fine = this.fine || this.padFine;
            const rate = KEYS[code].startsWith("angle") ? (fine ? 10 : 45) : fine ? 8 : 40;
            if (t > 0.22) this.nudge(KEYS[code], rate * dt);
          }
        }
        this.slow = Math.max(0, this.slow - dt);
        this.acc += this.slow > 0 ? dt * 0.3 : dt; // slow motion for the last hit
        this.ease(dt);
        while (this.acc >= STEP) { this.step(STEP); this.acc -= STEP; }
      }
      this.render();
    }

    step(dt) {
      this.time += dt;
      this.moveFx(dt);
      for (const key of ["cards", "bubbles"]) {
        for (const e of this[key]) { e.t += dt; if (e.f && !e.said && e.t > 0) { e.said = true; sound.talk(e.f.i, e.text.length); } }
        this[key] = this[key].filter((e) => e.t < e.life);
      }
      for (const q of this.later) if ((q.at -= dt) <= 0) q.go();
      this.later = this.later.filter((q) => q.at > 0);
      if (!this.fighters.length) return;

      if (this.state === "thinking") this.think(dt);
      if (this.state === "flying") {
        for (const s of this.shots.slice()) if (!s.dead) this.moveShot(s, dt);
        this.shots = this.shots.filter((s) => !s.dead);
      }
      this.moveSlabs(dt);
      this.moveSodas(dt);
      this.moveFighters(dt);
      const busy = this.shots.length || (this.state === "flying" && this.later.length) || this.slabs.length || this.sodas.some((b) => b.fuse || b.fell) || this.crumble > 0 || this.fighters.some((f) => f.air);
      if (this.state === "flying" && !busy) {
        this.state = "settling";
        this.wait = 1.15;
      } else if (this.state === "settling") {
        if (busy) this.wait = Math.max(this.wait, 0.6);
        else if ((this.wait -= dt) <= 0) this.endTurn();
      }
    }

    endTurn() {
      const me = this.me, foe = this.fighters[1 - this.cur];
      if (me.life && foe.life) {
        if (!this.healed && !this.hitNow.has(foe) && !this.hitNow.has(me)) this.say(foe, pickOf(T.CAST[foe.id].miss));
        return this.nextTurn(foe.i);
      }
      // Both down at once: whoever threw it lives with the consequences.
      const w = foe.life || !me.life ? foe : me;
      this.winner = w.i;
      this.state = "over";
      this.overT = 0;
      if (w.broken) { w.broken = false; w.life = 1; this.bits = this.bits.filter((b) => b.who !== w.i); w.y = this.ground.floor(w.x, w.y - 90); }
      w.mood = "glee";
      w.moodT = 1e9;
      this.say(w, T.CAST[w.id].win, 0.3, 4.5);
      const l = this.fighters[1 - w.i], head = this.bits.find((b) => b.who === l.i && b.part === "hurt");
      if (head) this.say(Object.assign(head, { i: l.i }), T.CAST[l.id].lose, 2.4, 5); // the head gets the last word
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
  T.ladderSkill = (n) => ({ start: 1.6 - n * 0.19, learn: 0.82 - n * 0.095, floor: 0.45 - n * 0.08, fancy: 0.3 + n * 0.1 }); // fights 0 to 4
  T.planThrow = (game, f) => {
    const L = f.cpu, foe = game.fighters[1 - f.i], spot = [f.x, f.y, foe.x, foe.y];
    if (!f.spot) f.err = L.start;
    else {
      const moved = Math.hypot(spot[0] - f.spot[0], spot[1] - f.spot[1]) + Math.hypot(spot[2] - f.spot[2], spot[3] - f.spot[3]);
      f.err = Math.max(L.floor, f.err * L.learn) + Math.min(L.start * 0.45, moved / 260);
    }
    f.spot = spot;

    const aid = f.throws.length - 1; // the refill is always last
    if (f.ammo[aid] > 0 && f.life <= 40 && Math.random() < 0.35 + L.fancy * 0.5) return { pick: aid, angle: f.angle, power: f.power };

    const search = (pick) => {
      const t = f.throws[pick];
      let best = null;
      for (let angle = 10; angle <= 82; angle += 6) {
        for (let power = 32; power <= 100; power += 4) {
          const { hit } = game.predict(f, t, angle, power, false);
          if (hit.type === "out") continue;
          let d = hit.f === foe ? 0 : Math.hypot(hit.x - foe.x, hit.y - (foe.y - 42));
          if (t.kind === "roll" && hit.type === "ground" && Math.sign(foe.x - hit.x) === Math.sign(foe.x - f.x) && Math.abs(hit.y - foe.y) < 60) d *= 0.4;
          if (Math.hypot(hit.x - f.x, hit.y - (f.y - 42)) < 150 + t.radius * 0.4) d += 500; // not near my own feet
          d += Math.random() * 14;
          if (!best || d < best.d) best = { d, angle, power, pick };
        }
      }
      return best;
    };
    // A trade is for getting out of a hole; a fort is for boxing the other one in.
    const wise = { swap: f.y - foe.y > 90, build: Math.random() < 0.4 };
    const extra = f.throws.map((_, i) => i).filter((i) => i && i !== aid && f.ammo[i] > 0 && wise[f.throws[i].kind] !== false);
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
    return { pick: best.pick, angle: clamp(best.angle + e * 3, 0, 120), power: clamp(best.power + e * 7, 15, 100) };
  };
})();
