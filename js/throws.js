// What everyone throws. Each character has 4: the first never runs out.
// kind sets the behaviour (see KINDS); a throw can override any number.
(function () {
  "use strict";
  const T = window.TA;
  const { sheet, poly, box, oval, round, pen, curve, dot, letters, cutout } = T.paper;
  const INK = "#2b211c";

  // crater = hole radius, radius = damage reach, damage = at the centre, ammo = per fight.
  const KINDS = (T.KINDS = {
    lob: { tip: "Simple and reliable", crater: 25, radius: 48, damage: 20, ammo: Infinity },
    triple: { tip: "Three at once", crater: 15, radius: 34, damage: 9, ammo: Infinity },
    bounce: { tip: "Bounces once", crater: 24, radius: 48, damage: 20, ammo: Infinity, bounces: 1 },
    heavy: { tip: "Heavy. Big blast, big hole", crater: 54, radius: 82, damage: 34, ammo: 2 },
    split: { tip: "Splits at the top of its arc", crater: 18, radius: 38, damage: 11, ammo: 3 },
    burst: { tip: "Bursts where it lands", crater: 24, radius: 44, damage: 14, ammo: 3, sub: { crater: 15, radius: 34, damage: 8 } },
    roll: { tip: "Lands, then rolls", crater: 32, radius: 58, damage: 28, ammo: 3 },
    dig: { tip: "Digs in, then goes off", crater: 46, radius: 76, damage: 34, ammo: 3 },
    timer: { tip: "Bounces around, then goes off", crater: 40, radius: 72, damage: 32, ammo: 3, fuse: 3 },
    straight: { tip: "Flies dead straight", crater: 14, radius: 34, damage: 23, ammo: 3 },
    home: { tip: "Finds them on the way down", crater: 26, radius: 52, damage: 24, ammo: 2 },
    back: { tip: "Curves back toward you", crater: 26, radius: 60, damage: 31, ammo: 3 },
    rain: { tip: "Calls a delivery from above", crater: 20, radius: 42, damage: 12, ammo: 2 },
  });

  // Sprites live on a 40 x 40 card, centre (20, 20).
  const star = (x, y, r, n = 5, q = 0.45) => (k) => { for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.2832 - 1.5708, rr = i % 2 ? r * q : r; k.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } k.closePath(); };
  const pot = (c, col) => { sheet(c, col, poly(10, 22, 30, 22, 27, 38, 13, 38)); sheet(c, col, box(8, 19, 24, 6), { lift: 1 }); };
  const disc = (c) => { sheet(c, "#cfd6e2", oval(20, 20, 18)); ["#f4a7c3", "#a7e0f4", "#f6e58a"].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.moveTo(20, 20); c.arc(20, 20, 17, i * 2.1, i * 2.1 + 0.6); c.fill(); }); dot(c, "#fff", 20, 20, 6); dot(c, "#7c8796", 20, 20, 2.6); };
  const wheel = (c, x, y, r, col = "#333") => { sheet(c, col, oval(x, y, r), { lift: 0.8 }); dot(c, "#ddd", x, y, r * 0.4); };

  const ART = {
    wheel(c) { sheet(c, "#f3efe2", oval(20, 20, 16)); dot(c, "#e0685a", 20, 20, 9); dot(c, "#b9bdc6", 20, 20, 4.5); },
    yoyo(c) { sheet(c, "#e0485a", oval(20, 22, 16)); sheet(c, "#f7c93c", star(20, 22, 10), { lift: 0.6 }); curve(c, "#fff", 2, 30, 10, 38, 4, 32, 1); },
    skateboard(c) { sheet(c, "#3fa7a0", round(2, 14, 36, 8, 4)); pen(c, "#222", 2, 5, 15, 35, 15); wheel(c, 10, 27, 5, "#f7c93c"); wheel(c, 30, 27, 5, "#f7c93c"); },
    soda(c) { sheet(c, "#e8f3f2", poly(8, 11, 32, 11, 28, 39, 12, 39)); sheet(c, "#f0873c", poly(9.4, 18, 30.6, 18, 29.4, 27, 10.6, 27), { lift: 0.3 }); letters(c, "XXL", 20, 22.8, 8, "#fff", { wobble: 0 }); sheet(c, "#fff", box(6, 8, 28, 5), { lift: 1 }); pen(c, "#e0485a", 3, 21, 8, 25, 0); },
    polish(c) { sheet(c, "#241d2b", round(9, 18, 22, 20, 5)); sheet(c, "#4a3d58", poly(15, 2, 25, 2, 26, 19, 14, 19)); pen(c, "#8d7aa0", 2, 13, 24, 13, 32); },
    poetry(c) { sheet(c, "#2d2635", box(6, 3, 28, 34)); sheet(c, "#f4eee0", box(10, 6, 23, 29), { lift: 0.8 }); for (let y = 11; y < 26; y += 4) pen(c, "#5d4a70", 1.5, 13, y, 25 + (y % 3) * 2, y); c.fillStyle = "#b0304a"; c.beginPath(); c.moveTo(22, 34); c.bezierCurveTo(13, 28, 18, 23, 22, 27); c.bezierCurveTo(26, 23, 31, 28, 22, 34); c.fill(); },
    page(c) { sheet(c, "#f4eee0", poly(9, 6, 31, 9, 29, 35, 7, 32)); for (let y = 14; y < 30; y += 5) pen(c, "#5d4a70", 1.7, 13, y, 26, y + 1); },
    boot(c) { sheet(c, "#2a242f", poly(10, 2, 25, 2, 26, 20, 38, 22, 38, 30, 10, 30)); sheet(c, "#4d4457", box(9, 29, 30, 9)); for (const y of [7, 13, 19]) pen(c, "#d6d8e0", 2, 17, y, 25, y); },
    pigeon(c) { sheet(c, "#8d97a5", oval(19, 23, 14, 9, -0.2)); sheet(c, "#6d7c92", oval(31, 13, 6.5)); sheet(c, "#5f6b7b", poly(2, 18, 20, 19, 8, 33)); sheet(c, "#4f9a86", oval(28, 19, 5, 3.4, 0.6), { lift: 0.4 }); sheet(c, "#f0b429", poly(36, 12, 40, 14, 36, 16), { lift: 0.4 }); dot(c, "#ff7a3c", 33, 12, 2); dot(c, INK, 33, 12, 1); },
    floppy(c) { sheet(c, "#3c5fa8", poly(4, 4, 32, 4, 36, 8, 36, 36, 4, 36)); sheet(c, "#c9ced8", box(12, 4, 17, 11), { lift: 0.5 }); c.fillStyle = "#3c5fa8"; c.fillRect(22, 6, 4, 7); sheet(c, "#f6f1e2", box(9, 20, 22, 16), { lift: 0.5 }); pen(c, "#c7372f", 1.6, 12, 25, 28, 25); pen(c, "#888", 1.2, 12, 30, 25, 30); },
    disc,
    discs(c) { c.save(); c.translate(-3, -3); c.scale(0.8, 0.8); disc(c); c.translate(14, 14); disc(c); c.restore(); },
    monitor(c) { sheet(c, "#d9caa9", round(2, 3, 36, 28, 3)); sheet(c, "#204436", round(7, 7, 26, 18, 3), { lift: 0.5 }); pen(c, "#17e821", 2, 11, 12, 15, 15, 11, 18); sheet(c, "#bfae8a", poly(13, 31, 27, 31, 31, 37, 9, 37)); dot(c, "#17e821", 33, 28, 1.4); },
    download(c) { sheet(c, "#c9c9c4", box(1, 8, 38, 24)); c.fillStyle = "#2a4c9b"; c.fillRect(3, 10, 34, 6); sheet(c, "#fff", box(5, 21, 30, 7), { lift: 0 }); c.fillStyle = "#2a4c9b"; for (let i = 0; i < 4; i++) c.fillRect(6.5 + i * 5.5, 22.5, 4, 4); },
    mic(c) { c.strokeStyle = "#2c3038"; c.lineWidth = 5; c.beginPath(); c.arc(19, 19, 14, 2.6, 6); c.stroke(); sheet(c, "#2c3038", round(1, 18, 10, 15, 4)); pen(c, "#2c3038", 3, 8, 30, 22, 34); dot(c, "#59606d", 26, 33, 5.5); },
    gel(c) { sheet(c, "#58c4ea", round(5, 14, 30, 23, 4)); sheet(c, "#f4f4f4", box(3, 7, 34, 9)); for (const [x, y] of [[12, 22], [26, 28], [19, 32], [29, 20]]) dot(c, "rgba(255,255,255,.75)", x, y, 2.2); },
    teddy(c) { for (const x of [10, 30]) sheet(c, "#b87a45", oval(x, 8, 6)); sheet(c, "#b87a45", oval(20, 30, 12, 10)); sheet(c, "#c98d56", oval(20, 16, 13, 12)); sheet(c, "#edd0a4", oval(20, 20, 6, 5), { lift: 0.4 }); dot(c, INK, 15, 14, 1.8); dot(c, INK, 25, 14, 1.8); dot(c, INK, 20, 18, 2); sheet(c, "#e0485a", poly(14, 27, 20, 30, 26, 27, 26, 33, 20, 30, 14, 33), { lift: 0.6 }); },
    pyro(c) { c.save(); c.translate(20, 20); c.rotate(0.8); sheet(c, "#f0642f", poly(-5, 12, 5, 12, 0, 22)); sheet(c, "#e0485a", box(-7, -10, 14, 23)); sheet(c, "#f7c93c", box(-7, -3, 14, 5), { lift: 0 }); sheet(c, "#4fb3d9", poly(-9, -10, 9, -10, 0, -21)); c.restore(); },
    clip(c) { for (const s of [-1, 1]) { sheet(c, "#ff7fb8", oval(20 + s * 9, 14, 10, 8, s * 0.5)); sheet(c, "#5fd0e8", oval(20 + s * 7, 27, 7, 6, -s * 0.5)); } sheet(c, "#8a5ac9", round(17.5, 8, 5, 25, 2.5)); },
    bracelet(c) { c.save(); c.translate(20, 20); c.rotate(-0.15); sheet(c, "#b6ff3c", round(-20, -6, 40, 12, 5)); for (let x = -15; x < 18; x += 9) pen(c, INK, 3, x, -5, x + 4, 5); c.restore(); },
    phone(c) { sheet(c, "rgba(150,225,240,.9)", round(3, 14, 34, 22, 7)); for (const [x, q] of [[11, "#ff7fb8"], [20, "#f7c93c"], [29, "#8fd14f"]]) { dot(c, q, x, 24, 3); dot(c, q, x, 31, 2.4); } c.strokeStyle = "#f25fa5"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.arc(20, 19, 14, 3.6, 5.8); c.stroke(); },
    order(c) { sheet(c, "#2f6f4f", box(9, 2, 22, 36)); sheet(c, "#fff6d8", box(12, 6, 16, 28), { lift: 0.5 }); letters(c, "x12", 20, 13, 9, "#c7372f", { wobble: 0 }); for (const y of [20, 25, 30]) pen(c, "#777", 1.4, 14, y, 26, y); },
    pizza(c) { sheet(c, "#d99a4e", poly(2, 8, 38, 8, 20, 39)); sheet(c, "#f9d65c", poly(6, 11, 34, 11, 20, 36), { lift: 0.3 }); for (const [x, y] of [[14, 16], [25, 17], [20, 25]]) dot(c, "#cf3f34", x, y, 3.4); },
    dodgeball(c) { sheet(c, "#cf3b32", oval(20, 20, 18)); curve(c, "rgba(90,10,10,.45)", 2, 4, 14, 20, 25, 36, 14); curve(c, "rgba(90,10,10,.45)", 2, 4, 26, 20, 37, 36, 26); curve(c, "rgba(255,255,255,.7)", 3, 10, 12, 13, 7, 19, 6); },
    medicine(c) { sheet(c, "#7c5232", oval(20, 20, 19)); c.strokeStyle = "#4c301b"; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 1); c.lineTo(20, 39); c.moveTo(1, 20); c.lineTo(39, 20); c.stroke(); letters(c, "20lb", 20, 20, 10.5, "#f3e2c0", { wobble: 0 }); },
    kickball(c) { sheet(c, "#f0873c", oval(20, 20, 18)); sheet(c, "#fff3df", star(20, 20, 11), { lift: 0.4 }); },
    stopwatch(c) { sheet(c, "#8a919c", box(16, 1, 8, 8)); sheet(c, "#aeb5c0", oval(20, 23, 16)); sheet(c, "#fff", oval(20, 23, 12), { lift: 0.3 }); pen(c, "#cf3b32", 2.4, 20, 23, 26, 15); pen(c, INK, 2, 20, 23, 14, 23); },
    coffee(c) { sheet(c, "#4f7fb8", round(5, 9, 24, 28, 3)); c.strokeStyle = "#4f7fb8"; c.lineWidth = 5; c.beginPath(); c.arc(30, 22, 7, -1.4, 1.4); c.stroke(); sheet(c, "#4a2d1a", oval(17, 10, 11, 4), { lift: 0.3 }); sheet(c, "#fff", oval(17, 24, 7), { lift: 0.4 }); dot(c, INK, 14.5, 23, 1.3); dot(c, INK, 19.5, 23, 1.3); pen(c, INK, 1.3, 14, 27, 20, 27); },
    invite(c) { sheet(c, "#fff", box(4, 6, 32, 32)); sheet(c, "#e0485a", box(4, 6, 32, 9), { lift: 0.4 }); for (const x of [11, 29]) pen(c, "#555", 3, x, 3, x, 9); for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 === 1 ? "#4f7fb8" : "#cfd5de"; c.fillRect(7.5 + (i % 4) * 6.8, 18 + Math.floor(i / 4) * 6.4, 5, 4.6); } },
    chair(c) { sheet(c, "#37404d", round(6, 1, 11, 22, 4)); sheet(c, "#4a5564", round(6, 19, 27, 8, 4)); pen(c, "#8d949e", 4, 20, 27, 20, 33); pen(c, "#8d949e", 3, 8, 34, 32, 34); wheel(c, 8, 36.5, 3); wheel(c, 32, 36.5, 3); },
    call(c) { sheet(c, "#2d3440", round(8, 1, 24, 38, 5)); sheet(c, "#eaf4ff", box(11, 5, 18, 28), { lift: 0.3 }); dot(c, "#8aa0b8", 20, 13, 5); dot(c, "#e0485a", 15, 27, 3.6); dot(c, "#3fb564", 25, 27, 3.6); },
    pouch(c) { sheet(c, "#8fd14f", poly(8, 12, 32, 12, 35, 38, 5, 38)); sheet(c, "#f0873c", round(15, 1, 10, 12, 2)); sheet(c, "#e0685a", oval(20, 26, 8), { lift: 0.4 }); pen(c, "#4d7a2a", 2, 20, 19, 22, 15); },
    brick(c) { for (const x of [7, 17, 27]) sheet(c, "#f0b429", box(x, 9, 7, 6), { lift: 0.6 }); sheet(c, "#f7c93c", box(3, 14, 34, 18)); },
    bricks(c) { sheet(c, "#e0485a", box(3, 24, 20, 13)); sheet(c, "#4f7fb8", box(19, 22, 18, 14)); sheet(c, "#f7c93c", box(10, 9, 20, 13)); for (const x of [13, 22]) sheet(c, "#f0b429", box(x, 5, 5, 5), { lift: 0.4 }); },
    stroller(c) { pen(c, "#777", 3, 28, 22, 38, 6); sheet(c, "#5f7f7a", (k) => { k.moveTo(4, 18); k.lineTo(31, 18); k.quadraticCurveTo(29, 30, 17, 30); k.quadraticCurveTo(5, 30, 4, 18); }); sheet(c, "#7fa39d", (k) => { k.moveTo(17, 18); k.arc(17, 18, 14, 3.14, 4.9); k.closePath(); }); wheel(c, 10, 34, 5); wheel(c, 26, 34, 5); },
    feelings(c) { sheet(c, "#e0485a", star(20, 20, 20, 9, 0.75)); pen(c, INK, 2.4, 10, 13, 17, 17); pen(c, INK, 2.4, 30, 13, 23, 17); sheet(c, "#5c1620", oval(20, 26, 7, 6), { lift: 0.3 }); dot(c, "#8fd6f5", 9, 22, 2.6); dot(c, "#8fd6f5", 31, 22, 2.6); },
    succulent(c) { for (const a of [-1, -0.5, 0, 0.5, 1]) { c.save(); c.translate(20, 22); c.rotate(a); sheet(c, "#7fbf8e", oval(0, -10, 4.6, 10), { lift: 0.7 }); c.restore(); } pot(c, "#d9774a"); },
    vine(c) { curve(c, "#3f8a4d", 4, 4, 34, 10, 0, 22, 18); curve(c, "#3f8a4d", 4, 22, 18, 32, 34, 37, 8); for (const [x, y, a] of [[6, 22, 1], [13, 9, 0], [22, 18, 1.2], [31, 25, 0.4], [36, 11, -0.5]]) sheet(c, "#6fc067", oval(x, y, 6, 4, a), { lift: 0.8 }); },
    soil(c) { sheet(c, "#6b4a32", round(5, 4, 30, 34, 4)); sheet(c, "#f3ead6", box(9, 13, 22, 16), { lift: 0.4 }); letters(c, "SOIL", 20, 21, 8.5, "#3f734a", { wobble: 0 }); pen(c, "#4c3320", 2, 8, 8, 32, 8); },
    fern(c) { for (const a of [-1.3, -0.8, -0.3, 0.3, 0.8, 1.3]) { c.save(); c.translate(20, 20); c.rotate(a); sheet(c, "#4f9a4e", poly(-3, 0, 3, 0, 0, -20), { lift: 0.7 }); c.restore(); } sheet(c, "#7c5232", poly(10, 19, 30, 19, 26, 30, 20, 40, 14, 30)); curve(c, "#e8d5b0", 1.6, 14, 24, 20, 30, 26, 23); curve(c, "#e8d5b0", 1.6, 16, 30, 20, 26, 23, 33); },
    receipts(c) { sheet(c, "#fbf8ee", poly(8, 7, 21, 2, 34, 9, 38, 22, 31, 35, 17, 38, 4, 29, 3, 16)); pen(c, "#9b9b95", 1.5, 10, 13, 20, 10); pen(c, "#9b9b95", 1.5, 24, 14, 32, 20); pen(c, "#9b9b95", 1.5, 10, 24, 18, 27); letters(c, "$$$", 21, 21, 10, "#c7372f"); },
    hammer(c) { c.save(); c.translate(20, 20); c.rotate(0.6); sheet(c, "#c98a4b", round(-3, -10, 7, 30, 3)); sheet(c, "#707a87", poly(-13, -18, 10, -18, 16, -13, 10, -8, -13, -8)); c.restore(); },
    leak(c) { sheet(c, "#4fa6d8", (k) => { k.moveTo(20, 1); k.bezierCurveTo(28, 14, 35, 20, 35, 27); k.bezierCurveTo(35, 43, 5, 43, 5, 27); k.bezierCurveTo(5, 20, 12, 14, 20, 1); }); curve(c, "#fff", 3, 11, 27, 12, 34, 18, 35); letters(c, "$", 22, 25, 14, "#174a6b"); },
    flatpack(c) { sheet(c, "#c79a63", box(3, 8, 34, 26)); c.strokeStyle = "#5b3f22"; c.lineWidth = 1.6; c.strokeRect(9, 13, 12, 16); pen(c, "#5b3f22", 1.4, 15, 13, 15, 29); letters(c, "?", 29, 21, 14, "#5b3f22"); },
    plank(c) { sheet(c, "#e6cfa4", box(3, 15, 34, 10)); dot(c, "#8a6a3e", 8, 20, 1.6); dot(c, "#8a6a3e", 32, 20, 1.6); },
    crystal(c) { sheet(c, "#9d7be0", poly(20, 1, 32, 13, 28, 37, 12, 37, 8, 13)); sheet(c, "#c9b3f5", poly(20, 1, 22, 15, 18, 37, 12, 37, 8, 13), { lift: 0 }); },
    oil(c) { sheet(c, "#8a5326", round(9, 14, 22, 24, 4)); sheet(c, "#222", box(14, 3, 12, 12)); sheet(c, "#f7efe6", box(11, 20, 18, 12), { lift: 0.3 }); sheet(c, "#8fbf7a", oval(20, 26, 4.5, 3, -0.6), { lift: 0.2 }); },
    drop(c) { sheet(c, "#c9a2e8", (k) => { k.moveTo(20, 4); k.bezierCurveTo(27, 16, 32, 20, 32, 26); k.bezierCurveTo(32, 39, 8, 39, 8, 26); k.bezierCurveTo(8, 20, 13, 16, 20, 4); }); },
    gong(c) { sheet(c, "#b98a2c", oval(20, 20, 19)); sheet(c, "#dcb04a", oval(20, 20, 14), { lift: 0.5 }); sheet(c, "#b98a2c", oval(20, 20, 6), { lift: 0.5 }); },
    candle(c) { sheet(c, "#f7e7ee", round(8, 15, 24, 23, 3)); sheet(c, "#d7a8c9", box(8, 22, 24, 10), { lift: 0.3 }); sheet(c, "#f0873c", oval(20, 8, 4, 7), { lift: 0.5 }); dot(c, "#ffe98f", 20, 10, 2.2); letters(c, "VIBE", 20, 27, 7, "#6b3a5e", { wobble: 0 }); },
    energygel(c) { sheet(c, "#f25fa5", poly(9, 6, 31, 6, 33, 37, 7, 37)); sheet(c, "#d8ff3e", box(8, 2, 24, 6), { lift: 0.6 }); sheet(c, "#d8ff3e", poly(22, 12, 12, 25, 19, 25, 17, 34, 28, 20, 21, 20), { lift: 0.4 }); },
    foamroller(c) { sheet(c, "#3aa0c9", oval(20, 20, 18)); dot(c, "#1f2c3a", 20, 20, 7); for (let i = 0; i < 8; i++) dot(c, "#7fd0ec", 20 + Math.cos(i * 0.785) * 13, 20 + Math.sin(i * 0.785) * 13, 2.2); },
    shoe(c) { sheet(c, "#ff5fa2", poly(4, 10, 16, 10, 22, 19, 37, 23, 38, 30, 3, 30)); sheet(c, "#d8ff3e", box(2, 29, 37, 6)); pen(c, "#fff", 2, 17, 14, 13, 18); pen(c, "#fff", 2, 21, 18, 17, 22); },
    watch(c) { sheet(c, "#2d3550", box(13, 0, 14, 40)); sheet(c, "#1f2330", round(6, 9, 28, 22, 5)); letters(c, "STAND", 20, 20.5, 7.4, "#57ff9a", { wobble: 0 }); },
  };

  // [art, name, kind, overrides]
  const make = (art, name, kind, over = {}) => Object.assign({}, KINDS[kind], { art, name, kind }, over);
  T.THROWS = {
    skater: [make("wheel", "Skate wheel", "lob"), make("yoyo", "Yo-yo", "back"), make("skateboard", "Runaway board", "roll"), make("soda", "Jumbo soda", "heavy", { fx: "splash" })],
    goth: [make("polish", "Black nail polish", "lob"), make("poetry", "Unsent poetry", "split", { child: "page" }), make("boot", "Platform boot", "heavy"), make("pigeon", "Raven (pigeon)", "home")],
    dialup: [make("floppy", "Floppy disk", "lob"), make("discs", "1,000 free hours", "split", { child: "disc" }), make("monitor", "40-pound monitor", "heavy"), make("download", "Download: 99%", "timer")],
    fifth: [make("mic", "Headset mic", "lob"), make("gel", "Hair gel", "bounce", { ammo: 4, damage: 26, bounces: 2 }), make("teddy", "Fan-mail teddy", "burst", { child: "teddy" }), make("pyro", "Pyro budget", "home", { fx: "glitter" })],
    sleepover: [make("clip", "Butterfly clips", "triple"), make("bracelet", "Slap bracelet", "straight"), make("phone", "See-through phone", "back"), make("order", "12 prank pizzas", "rain", { child: "pizza" })],
    gymteacher: [make("dodgeball", "Dodgeball", "bounce"), make("medicine", "Medicine ball", "heavy"), make("kickball", "Kickball", "roll"), make("stopwatch", "The mile run", "timer")],
    remote: [make("coffee", "Cold coffee", "lob", { fx: "splash" }), make("invite", "Recurring meeting", "split", { child: "invite" }), make("chair", "Office chair", "roll"), make("call", "\u201cQuick call?\u201d", "timer")],
    parent: [make("pouch", "Snack pouch", "lob", { fx: "splash" }), make("bricks", "Toy bricks", "burst", { child: "brick" }), make("stroller", "Stroller", "roll"), make("feelings", "Big feelings", "timer")],
    plant: [make("succulent", "Succulent", "lob"), make("vine", "Trailing vine", "back"), make("soil", "Potting mix", "heavy"), make("fern", "Root-bound fern", "dig")],
    homeowner: [make("receipts", "Ball of receipts", "lob", { damage: 22 }), make("hammer", "The good hammer", "back"), make("leak", "Water damage", "dig", { fx: "splash" }), make("flatpack", "Flat-pack wardrobe", "burst", { child: "plank" })],
    guru: [make("crystal", "Crystal", "lob", { fx: "glitter" }), make("oil", "Essential oils", "split", { child: "drop" }), make("gong", "Gong", "heavy"), make("candle", "Manifested candle", "home")],
    marathon: [make("energygel", "Energy gel", "bounce"), make("foamroller", "Foam roller", "roll"), make("shoe", "Running shoe", "straight"), make("watch", "\u201cTime to stand!\u201d", "timer")],
  };

  const cache = {};
  T.throwArt = (id) => cache[id] || (cache[id] = cutout(40, 40, 2, 2, ART[id]));
  T.ART_IDS = Object.keys(ART);
})();
