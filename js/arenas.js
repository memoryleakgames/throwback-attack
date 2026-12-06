// Arenas: back(c) paints the layered paper backdrop, ground(c) the part that can be torn.
// props: hung ones fall when hit; standing ones give cover, and drop when their ground goes.
(function () {
  "use strict";
  const T = window.TA;
  const P = T.paper;
  const { sheet, poly, box, oval, round, pen, curve, dot, letters, tape, cutout } = P;
  const A = (T.ARENAS = {});
  const INK = "#2b211c";

  const wall = (c, color) => sheet(c, color, box(-20, -20, 1160, 680), { lift: 0 });
  function sign(c, x, y, w, h, bg, text, size, color, rot = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    sheet(c, bg, box(-w / 2, -h / 2, w, h), { lift: 4 });
    const lines = text.split("\n");
    lines.forEach((l, i) => letters(c, l, 0, (i - (lines.length - 1) / 2) * size * 1.15 + 1, size, color));
    c.restore();
  }
  // Ground from a list of x, y corners, then closed along the bottom. paint() only marks the ground itself.
  function earth(c, color, pts, paint) {
    sheet(c, color, (k) => {
      k.moveTo(-10, pts[1]);
      for (let i = 0; i < pts.length; i += 2) k.lineTo(pts[i], pts[i + 1]);
      k.lineTo(1130, pts[pts.length - 1]);
      k.lineTo(1130, 640); k.lineTo(-10, 640); k.closePath();
    }, { lift: 0 });
    c.save();
    c.globalCompositeOperation = "source-atop";
    paint(c);
    c.fillStyle = "rgba(50,25,25,.13)"; c.fillRect(0, 560, 1120, 80);
    c.restore();
  }
  const grain = (c) => { c.fillStyle = c.createPattern(P.fibres(), "repeat"); c.fillRect(0, 0, 1120, 640); };
  function boards(c, a, b, w = 64, y0 = 300) {
    for (let y = y0, r = 0; y < 640; y += 22, r++) for (let x = -60 + (r % 2) * (w / 2); x < 1130; x += w, 0) {
      c.fillStyle = (Math.round(x / w) + r) % 3 ? a : b; c.fillRect(x, y, w - 1.5, 20.5);
    }
  }

  // Prop pictures: [width, height, draw]
  const PROP = {
    saleA: [110, 72, (c) => burstSign(c, "SALE", 22)],
    saleB: [130, 80, (c) => burstSign(c, "EVERYTHING\nMUST GO", 15)],
    saleC: [120, 74, (c) => burstSign(c, "EST. 1987", 18)],
    planter: [70, 84, (c) => { for (const a of [-1.1, -0.6, 0, 0.6, 1.1]) { c.save(); c.translate(35, 54); c.rotate(a); sheet(c, "#4f9a5e", oval(0, -26, 8, 26)); c.restore(); } sheet(c, "#b9724a", poly(16, 52, 54, 52, 49, 84, 21, 84)); }],
    fan: [170, 50, (c) => { pen(c, "#8a6a4a", 6, 85, 0, 85, 22); for (const s of [-1, 1]) sheet(c, "#b98a5c", poly(85, 22, 85 + s * 82, 16, 85 + s * 84, 30, 85, 34)); sheet(c, "#f6e7b0", oval(85, 34, 16, 12)); }],
    planet: [64, 48, (c) => { sheet(c, "#c8f59a", oval(32, 24, 17)); c.strokeStyle = "#f0a05c"; c.lineWidth = 5; c.beginPath(); c.ellipse(32, 24, 29, 8, -0.25, 0, 7); c.stroke(); sheet(c, "#c8f59a", (k) => { k.arc(32, 24, 17, Math.PI, 0); }, { lift: 0 }); }],
    treadmill: [130, 92, (c) => { pen(c, "#59606d", 8, 108, 84, 118, 22); sheet(c, "#2d3440", round(92, 6, 36, 20, 4)); dot(c, "#57ff9a", 110, 16, 3); sheet(c, "#3a4250", round(2, 78, 120, 14, 5)); sheet(c, "#8fb0d0", poly(98, 26, 118, 26, 122, 52, 100, 48)); sheet(c, "#e8a0b4", poly(108, 20, 124, 24, 126, 60, 112, 56)); }],
    tire: [72, 72, (c) => { sheet(c, "#33343c", (k) => { k.arc(36, 36, 34, 0, 7); k.closePath(); k.moveTo(54, 36); k.arc(36, 36, 18, 0, 7, true); }); for (let i = 0; i < 12; i++) pen(c, "#54565f", 3, 36 + Math.cos(i * 0.5236) * 28, 36 + Math.sin(i * 0.5236) * 28, 36 + Math.cos(i * 0.5236) * 33, 36 + Math.sin(i * 0.5236) * 33); }],
    zapper: [40, 66, (c) => { sheet(c, "#454a55", poly(4, 14, 20, 0, 36, 14)); sheet(c, "#9a7dff", box(8, 14, 24, 42)); for (const x of [13, 20, 27]) pen(c, "#e4dcff", 2, x, 17, x, 53); sheet(c, "#454a55", box(4, 55, 32, 9)); }],
    grill: [74, 84, (c) => { pen(c, "#555", 5, 24, 50, 12, 82); pen(c, "#555", 5, 50, 50, 62, 82); sheet(c, "#c7372f", (k) => { k.arc(37, 34, 33, 0, Math.PI); k.closePath(); }); sheet(c, "#a82c26", (k) => { k.arc(37, 32, 33, Math.PI, 0); k.closePath(); }); pen(c, "#333", 4, 30, 2, 44, 2); }],
    tramp: [190, 46, (c) => { for (const x of [14, 60, 130, 176]) pen(c, "#8d949e", 6, x, 12, x, 44); sheet(c, "#2f333d", box(10, 6, 170, 8)); sheet(c, "#3f7fd0", round(2, 2, 186, 10, 5)); }],
    disco: [78, 78, (c) => { sheet(c, "#b9c4d6", oval(39, 39, 37)); c.save(); c.beginPath(); c.arc(39, 39, 37, 0, 7); c.clip(); const q = ["#f4a7c3", "#a7e0f4", "#f6e58a", "#dfe6f0", "#9fb0c8"]; for (let y = 0, i = 0; y < 8; y++) for (let x = 0; x < 8; x++, i++) { c.fillStyle = q[(i * 7 + y * 3) % 5]; c.fillRect(x * 10, y * 10, 8.6, 8.6); } c.restore(); }],
    speaker: [58, 104, (c) => { sheet(c, "#2c2638", box(1, 1, 56, 102)); for (const [y, r] of [[26, 15], [70, 23]]) { sheet(c, "#564a6b", oval(29, y, r)); dot(c, "#2c2638", 29, y, r * 0.45); } }],
    hoop: [110, 96, (c) => { sheet(c, "#f7f3e8", box(4, 2, 102, 66)); c.strokeStyle = "#cf3b32"; c.lineWidth = 5; c.strokeRect(36, 26, 38, 28); pen(c, "#f0642f", 7, 30, 62, 80, 62); for (let i = 0; i < 5; i++) pen(c, "#fff", 2, 34 + i * 10.5, 64, 40 + i * 7.5, 92); pen(c, "#fff", 2, 36, 76, 74, 76); }],
    score: [150, 70, (c) => { sheet(c, "#26313f", box(2, 2, 146, 66)); letters(c, "HOME  AWAY", 75, 18, 14, "#f3efe2", { wobble: 0 }); letters(c, "00", 40, 46, 30, "#ff5a3c", { wobble: 0 }); letters(c, "97", 110, 46, 30, "#ff5a3c", { wobble: 0 }); }],
    vault: [104, 74, (c) => { for (let i = 0; i < 4; i++) sheet(c, i ? "#c99a5f" : "#8a4b34", poly(16 - i * 4, i * 18 + 2, 88 + i * 4, i * 18 + 2, 92 + i * 4, i * 18 + 19, 12 - i * 4, i * 18 + 19)); }],
    lamp: [74, 60, (c) => { sheet(c, "#f0b429", poly(24, 4, 50, 4, 72, 46, 2, 46)); sheet(c, "#fff3c4", oval(37, 48, 14, 9)); }],
    family: [230, 54, (c) => { sheet(c, "#3f9a8a", box(2, 2, 226, 50)); letters(c, "WE'RE A FAMILY", 115, 27, 23, "#fff"); }],
    cooler: [46, 104, (c) => { sheet(c, "#e8edf2", box(4, 44, 38, 58)); sheet(c, "#8fd0ee", round(7, 2, 32, 42, 9)); dot(c, "#cf3b32", 17, 58, 4); dot(c, "#3f7fd0", 29, 58, 4); for (const [x, y] of [[18, 16], [28, 26], [20, 32]]) dot(c, "#dff4ff", x, y, 3); }],
  };
  function burstSign(c, text, size) {
    const [w, h] = text.includes("\n") ? [130, 80] : text.length > 5 ? [120, 74] : [110, 72];
    sheet(c, "#ffd23f", (k) => { for (let i = 0; i < 28; i++) { const q = i % 2 ? 1 : 0.8, a = (i / 28) * 6.2832; k.lineTo(w / 2 + Math.cos(a) * q * w / 2, h / 2 + Math.sin(a) * q * h / 2); } k.closePath(); });
    text.split("\n").forEach((l, i, a) => letters(c, l, w / 2, h / 2 + (i - (a.length - 1) / 2) * 18, size, "#c4342b"));
  }
  const propCache = {};
  T.propArt = (id) => propCache[id] || (propCache[id] = cutout(PROP[id][0], PROP[id][1], T.RES, 2.4, PROP[id][2]));
  T.propSize = (id) => ({ w: PROP[id][0], h: PROP[id][1] });

  // ---------------------------------------------------------------- food court
  A.mall = {
    name: "The food court",
    joke: "Everything is closed except the pretzel place. The pretzel place will outlive us all.",
    scraps: ["#d7607a", "#f1e2c4", "#c98d5a", "#7bbf9a"],
    tune: [0, 4, 7, 11, 12, 11, 7, 4],
    spawns: [225, 900],
    props: [{ id: "saleA", x: 300, y: 130 }, { id: "saleB", x: 560, y: 104 }, { id: "saleC", x: 815, y: 130 }, { id: "planter", x: 360, stand: true }, { id: "planter", x: 775, stand: true }],
    back(c) {
      wall(c, "#8fcfc6");
      sheet(c, "#bfe9f2", poly(250, -10, 870, -10, 790, 96, 330, 96), { lift: 5 });
      for (const x of [400, 480, 560, 640, 720]) pen(c, "#fffaf0", 6, 560 + (x - 560) * 1.35, -8, x, 94);
      sheet(c, "#f3b7a4", box(-20, 190, 1160, 46), { lift: 6 });
      for (let x = 8; x < 1120; x += 34) sheet(c, "#fff3df", box(x, 140, 7, 52), { lift: 1.5 });
      sheet(c, "#e58a73", box(-20, 132, 1160, 13), { lift: 4 });
      for (const [x, col, name, ink] of [[120, "#7a5ca8", "PRETZEL PLACE", "#ffe08a"], [390, "#3f7f8f", "CLOSED", "#f3efe2"], [730, "#d9694f", "ALSO CLOSED", "#fff3df"], [1000, "#4f6d9a", "PHONE CASES", "#c9f0d0"]]) {
        sheet(c, "#5a4a52", box(x - 112, 262, 224, 250), { lift: 4 });
        if (name.includes("CLOSED")) for (let y = 306; y < 500; y += 15) sheet(c, "#b9b4ae", box(x - 102, y, 204, 12), { lift: 1 });
        else {
          sheet(c, "#ffe9b0", box(x - 102, 306, 204, 200), { lift: 0 });
          for (let i = 0; i < 3; i++) sheet(c, "#e8c987", box(x - 92, 346 + i * 44, 184, 7), { lift: 2 });
          for (let i = 0; i < 15; i++) {
            const px = x - 80 + (i % 5) * 40, py = 334 + Math.floor(i / 5) * 44;
            if (name[1] === "R") { c.strokeStyle = "#9a5a26"; c.lineWidth = 5; c.beginPath(); c.arc(px - 5, py, 6, 0, 7); c.moveTo(px + 11, py); c.arc(px + 5, py, 6, 0, 7); c.stroke(); }
            else sheet(c, ["#ef7fa8", "#59b6a7", "#f0b429"][i % 3], round(px - 6, py - 12, 12, 22, 3), { lift: 1 });
          }
        }
        sign(c, x, 282, 232, 44, col, name, 23, ink, x % 20 ? 0.012 : -0.012);
      }
      tape(c, 20, 18, 90, -0.7); tape(c, 1100, 18, 90, 0.7);
    },
    ground(c) {
      earth(c, "#c98d5a", [-10, 452, 150, 452, 150, 430, 300, 430, 300, 474, 392, 474, 392, 500, 450, 500, 450, 462, 670, 462, 670, 500, 730, 500, 730, 474, 820, 474, 820, 420, 980, 420, 980, 452, 1130, 452], () => {
        for (let y = 420, r = 0; y < 640; y += 30, r++) for (let x = -10, i = 0; x < 1130; x += 38, i++) { c.fillStyle = (i + r) % 2 ? "#f1e2c4" : "#d7607a"; c.fillRect(x, y, 38, 30); }
        grain(c);
        sheet(c, "#7bbf9a", box(150, 430, 150, 24), { lift: 3 }); sheet(c, "#7bbf9a", box(820, 420, 160, 24), { lift: 3 });
        sheet(c, "#5aa7d6", box(450, 462, 220, 22), { lift: 3 });
        for (let x = 458; x < 670; x += 24) curve(c, "#d8f2ff", 3, x, 474, x + 8, 466, x + 16, 474);
      });
    },
  };

  // ---------------------------------------------------------------- old bedroom
  A.bedroom = {
    name: "Your old bedroom",
    joke: "Your parents turned it into a home gym. About a week after you left.",
    scraps: ["#6f86c9", "#e9c27e", "#f2a0b5", "#fff3df"],
    tune: [0, 3, 7, 10, 7, 3, 0, 7],
    spawns: [170, 960],
    props: [{ id: "fan", x: 560, y: 70 }, { id: "planet", x: 330, y: 110 }, { id: "planet", x: 770, y: 140 }, { id: "treadmill", x: 745, stand: true }],
    back(c) {
      wall(c, "#b9a6dd");
      for (let x = 10; x < 1130; x += 56) sheet(c, "#ad99d4", box(x, -10, 20, 560), { lift: 0.5 });
      sheet(c, "#f6eee0", box(425, 150, 230, 190), { lift: 5 }); sheet(c, "#2f3f74", box(437, 162, 206, 166), { lift: 0 });
      for (const [x, y] of [[470, 190], [520, 220], [600, 185], [575, 260], [480, 280], [620, 300]]) dot(c, "#fff3c4", x, y, 2.6);
      sheet(c, "#fff3c4", oval(605, 225, 17), { lift: 2 }); pen(c, "#f6eee0", 8, 540, 160, 540, 330); pen(c, "#f6eee0", 8, 437, 245, 643, 245);
      sign(c, 130, 190, 130, 170, "#26222e", "SAD\nBAND\n4EVER", 26, "#e0485a", -0.05); tape(c, 130, 104, 46, 0.1);
      sign(c, 300, 260, 110, 140, "#ffd23f", "KEEP\nOUT\n(MOM)", 23, INK, 0.06); tape(c, 296, 190, 46, -0.08);
      sign(c, 790, 258, 120, 90, "#f7f3e8", "Hang in\nthere", 21, "#4f7fb8", 0.04); tape(c, 790, 212, 40, 0.1);
      sign(c, 975, 170, 210, 100, "#3fa796", "THIS IS A\nGYM NOW", 29, "#fff", -0.03); tape(c, 885, 130, 44, -0.6); tape(c, 1066, 124, 44, 0.6);
      sheet(c, "#8a6a4a", box(905, 268, 180, 9), { lift: 4 });
      for (let i = 0; i < 6; i++) { sheet(c, "#f0c02e", poly(918 + i * 28, 240, 936 + i * 28, 240, 931 + i * 28, 254, 923 + i * 28, 254), { lift: 1 }); sheet(c, "#b98a2c", box(921 + i * 28, 254, 12, 13), { lift: 1 }); }
      letters(c, "PARTICIPATION", 995, 292, 15, "#5a4a7c");
    },
    ground(c) {
      earth(c, "#e9c27e", [-10, 470, 60, 470, 60, 400, 270, 400, 270, 452, 320, 452, 320, 492, 520, 492, 520, 440, 640, 440, 640, 492, 850, 492, 850, 430, 1060, 430, 1060, 470, 1130, 470], () => {
        boards(c, "#e3b86f", "#d9a95e"); grain(c);
        sheet(c, "#6f86c9", box(60, 400, 210, 56), { lift: 3 }); sheet(c, "#fff3df", round(66, 396, 62, 20, 6), { lift: 2 }); // the bed
        for (let x = 140; x < 265; x += 30) { sheet(c, "#f7c93c", oval(x, 436, 7), { lift: 0.8 }); }
        sheet(c, "#a8743c", box(520, 440, 120, 60), { lift: 3 }); for (const y of [450, 470]) { sheet(c, "#c08a4e", box(528, y, 104, 16), { lift: 1 }); dot(c, "#f3e2c0", 580, y + 8, 3); }
        sheet(c, "#59606d", box(850, 430, 210, 22), { lift: 3 }); for (const x of [880, 1030]) sheet(c, "#2d3440", box(x - 8, 426, 16, 30), { lift: 2 }); // weights bench
        sheet(c, "#f2a0b5", oval(420, 506, 90, 12), { lift: 1 });
      });
    },
  };

  // ---------------------------------------------------------------- backyard
  A.yard = {
    name: "The backyard",
    joke: "The trampoline has no net, no padding and no survivors. It bounces anything.",
    scraps: ["#6fb75a", "#8a5f3a", "#a9d672", "#5d8f48"],
    tune: [0, 2, 4, 7, 9, 7, 4, 7],
    spawns: [190, 930],
    props: [{ id: "tire", x: 330, y: 300, rope: 130 }, { id: "zapper", x: 725, y: 275, rope: 70 }, { id: "tramp", x: 560, stand: true, bouncy: true }, { id: "grill", x: 800, stand: true }],
    back(c) {
      wall(c, "#8fd0ee");
      sheet(c, "#ffd86b", oval(950, 90, 46), { lift: 5 });
      for (const [x, y, s] of [[200, 70, 1], [600, 120, 0.8]]) { c.save(); c.translate(x, y); c.scale(s, s); sheet(c, "#fffdf6", (k) => { k.ellipse(0, 0, 44, 22, 0, 0, 7); k.closePath(); k.ellipse(42, 8, 34, 17, 0, 0, 7); k.closePath(); k.ellipse(-38, 10, 30, 14, 0, 0, 7); }, { lift: 6 }); pen(c, "#cfcabd", 1.5, 0, -22, 0, -150); c.restore(); }
      sheet(c, "#f0dcb0", box(590, 200, 330, 260), { lift: 4 }); sheet(c, "#b5563f", poly(565, 205, 755, 110, 945, 205), { lift: 6 });
      for (const x of [640, 830]) { sheet(c, "#fff", box(x, 245, 64, 58), { lift: 2 }); sheet(c, "#7fb5d5", box(x + 6, 251, 52, 46), { lift: 0 }); pen(c, "#fff", 4, x + 32, 250, x + 32, 298); }
      letters(c, "STILL NOT YOURS", 757, 184, 16, "#ffe9c8");
      sheet(c, "#8a5f3a", poly(300, 520, 312, 140, 350, 140, 366, 520), { lift: 5 }); sheet(c, "#8a5f3a", poly(312, 190, 180, 150, 184, 138, 340, 160), { lift: 3 });
      for (const [x, y, r, q] of [[230, 110, 70, "#5aa352"], [390, 100, 84, "#4f9448"], [310, 60, 90, "#68b55c"]]) sheet(c, q, (k) => { for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832, rr = r * (i % 2 ? 1 : 0.88); k.lineTo(x + Math.cos(a) * rr * 1.15, y + Math.sin(a) * rr * 0.75); } k.closePath(); }, { lift: 6 });
      for (let x = -6; x < 1130; x += 40) sheet(c, x % 80 ? "#d8a76a" : "#cf9c5e", poly(x, 360, x + 18, 344, x + 36, 360, x + 36, 560, x, 560), { lift: 2.5 });
      sign(c, 1030, 392, 120, 56, "#fff3df", "LOST\nFRISBEES: 9", 16, "#4d6b3a", 0.03);
    },
    ground(c) {
      const pts = [-10, 440];
      for (let x = 10; x <= 1130; x += 20) pts.push(x, Math.abs(x - 560) < 120 ? 496 : 452 + Math.sin(x / 95) * 22 - (x > 800 ? 18 : 0));
      earth(c, "#8a5f3a", pts, () => {
        for (let i = 0, r = P.rng(4); i < 130; i++) { c.fillStyle = r() < 0.5 ? "#7a5030" : "#9c7048"; c.beginPath(); c.ellipse(r() * 1120, 480 + r() * 150, 4 + r() * 9, 3 + r() * 5, r() * 3, 0, 7); c.fill(); }
        c.strokeStyle = "#6fb75a"; c.lineWidth = 44; c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke();
        for (let i = 0; i < pts.length; i += 2) for (const d of [0, 7, 14]) sheet(c, d === 7 ? "#5da34b" : "#7cc765", poly(pts[i] + d - 5, pts[i + 1] + 32, pts[i] + d, pts[i + 1] + 5, pts[i] + d + 5, pts[i + 1] + 32), { lift: 0.6 });
        sheet(c, "#e8dcc0", round(150, 560, 46, 12, 6)); sheet(c, "#e8dcc0", round(144, 553, 14, 12, 6)); sheet(c, "#e8dcc0", round(188, 566, 14, 12, 6)); // a bone; don't ask
        grain(c);
      });
    },
  };

  // ---------------------------------------------------------------- roller rink
  A.rink = {
    name: "The roller rink",
    joke: "Couples skate only. Everyone else, please lean on the wall and look at your shoes.",
    scraps: ["#e84fa0", "#31c7c0", "#f7c93c", "#4b3a8c"],
    tune: [0, 0, 7, 5, 3, 5, 7, 12],
    spawns: [180, 940],
    props: [{ id: "disco", x: 560, y: 130 }, { id: "speaker", x: 320, stand: true }, { id: "speaker", x: 800, stand: true }],
    back(c) {
      wall(c, "#3c2f70");
      for (const [x, q, a] of [[560, "#e84fa0", -0.62], [560, "#31c7c0", -0.2], [560, "#f7c93c", 0.22], [560, "#8f6bff", 0.62]]) { c.save(); c.translate(x, 130); c.rotate(a); c.globalAlpha = 0.5; sheet(c, q, poly(-6, 0, 6, 0, 80, 520, -80, 520), { lift: 0 }); c.restore(); }
      for (let i = 0, r = P.rng(12); i < 46; i++) { const x = r() * 1120, y = r() * 380; sheet(c, ["#ffe9a0", "#ff9fd0", "#9ff0ea"][i % 3], oval(x, y, 3 + r() * 4), { lift: 1 }); }
      sign(c, 200, 110, 250, 66, "#e84fa0", "SKATE O' RAMA", 27, "#fff8e0", -0.04);
      sign(c, 925, 110, 260, 66, "#31c7c0", "COUPLES ONLY", 27, "#2b2350", 0.04);
      sheet(c, "#5c4a9e", box(-20, 330, 1160, 200), { lift: 6 }); sheet(c, "#f7c93c", box(-20, 326, 1160, 11), { lift: 4 });
      for (let x = 20; x < 1120; x += 150) sheet(c, "#6f5cb5", box(x, 352, 120, 120), { lift: 2 });
      sign(c, 560, 412, 210, 62, "#fff3df", "RENTAL SKATES\n(STILL WARM)", 19, "#b03a6e", 0.015);
    },
    ground(c) {
      const pts = [-10, 420, 110, 420, 110, 440, 240, 440, 240, 470];
      for (let x = 260; x <= 860; x += 20) pts.push(x, 470 + Math.sin(((x - 260) / 600) * Math.PI) * 34);
      pts.push(880, 470, 880, 440, 1010, 440, 1010, 420, 1130, 420);
      earth(c, "#4b3a8c", pts, () => {
        const r = P.rng(21), q = ["#e84fa0", "#31c7c0", "#f7c93c", "#8f6bff", "#ff8a4c"];
        c.fillStyle = "#33276a"; c.fillRect(0, 400, 1120, 240);
        for (let i = 0; i < 190; i++) { // the carpet
          const x = r() * 1120, y = 425 + r() * 205, col = q[i % 5];
          if (i % 3 === 0) curve(c, col, 4, x, y, x + 9, y - 12, x + 18, y); else if (i % 3 === 1) sheet(c, col, poly(x, y, x + 12, y + 2, x + 5, y + 12), { lift: 0.4 }); else dot(c, col, x, y, 4);
        }
        c.strokeStyle = "#f0cd94"; c.lineWidth = 36; c.beginPath(); for (let i = 8; i < pts.length - 8; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke();
        c.strokeStyle = "#d9ac6a"; c.lineWidth = 3; c.stroke();
        grain(c);
      });
    },
  };

  // ---------------------------------------------------------------- school gym
  A.gym = {
    name: "The school gym",
    joke: "Smells exactly the same. Nobody has ever found the source.",
    scraps: ["#e0a75c", "#cf3b32", "#f3efe2", "#4f7fb8"],
    tune: [7, 7, 7, 4, 7, 12, 7, 4],
    spawns: [170, 950],
    props: [{ id: "hoop", x: 250, y: 200, rope: 60 }, { id: "score", x: 560, y: 90 }, { id: "hoop", x: 870, y: 200, rope: 60 }, { id: "vault", x: 560, stand: true }],
    back(c) {
      wall(c, "#f0e2bd");
      for (let y = 250; y < 560; y += 26) for (let x = (y / 26) % 2 ? -30 : 0; x < 1130; x += 60) sheet(c, "#e6d5a9", box(x, y, 57, 23), { lift: 0.5 });
      sheet(c, "#4f7fb8", box(-20, 232, 1160, 22), { lift: 2 });
      for (let i = 0; i < 4; i++) sheet(c, ["#b97f48", "#a9713c"][i % 2], box(390 - i * 22, 330 + i * 30, 340 + i * 44, 34), { lift: 4 }); // bleachers
      for (const [x, t, q] of [[90, "1983", "#cf3b32"], [400, "3RD\nPLACE", "#4f7fb8"], [720, "NICE\nTRY", "#3f9a8a"], [1030, "1991", "#cf3b32"]]) { c.save(); c.translate(x, 95); sheet(c, q, poly(-42, -62, 42, -62, 42, 46, 0, 70, -42, 46), { lift: 4 }); t.split("\n").forEach((l, i, a) => letters(c, l, 0, (i - (a.length - 1) / 2) * 24 - 4, 21, "#fff8e0")); c.restore(); }
      sign(c, 125, 282, 190, 84, "#fff8e8", "NO STREET SHOES.\nNO EXCUSES.", 18, "#cf3b32", -0.02);
      sign(c, 990, 282, 190, 84, "#fff8e8", "PICTURE DAY\nWAS YESTERDAY", 18, "#4f7fb8", 0.02);
    },
    ground(c) {
      earth(c, "#e0a75c", [-10, 420, 80, 420, 80, 440, 260, 440, 260, 470, 400, 470, 400, 488, 720, 488, 720, 470, 860, 470, 860, 440, 1040, 440, 1040, 420, 1130, 420], () => {
        boards(c, "#e0a75c", "#d4994c", 90, 410); grain(c);
        for (const x of [80, 860]) { sheet(c, "#4f7fb8", box(x, 440, 180, 24), { lift: 3 }); for (let i = 1; i < 4; i++) pen(c, "#3c669a", 2, x + i * 45, 441, x + i * 45, 463); } // mats
        c.strokeStyle = "#cf3b32"; c.lineWidth = 6; c.beginPath(); c.ellipse(560, 556, 120, 36, 0, 0, 7); c.stroke(); pen(c, "#cf3b32", 6, 560, 490, 560, 620);
      });
    },
  };

  // ---------------------------------------------------------------- office
  A.office = {
    name: "The open-plan office",
    joke: "There is a ping-pong table. Using it has been noted.",
    scraps: ["#8d99a8", "#c8d2dc", "#f0b429", "#3f9a8a"],
    tune: [0, 4, 7, 4, 9, 7, 4, 2],
    spawns: [160, 965],
    props: [{ id: "lamp", x: 285, y: 130 }, { id: "family", x: 560, y: 100 }, { id: "lamp", x: 835, y: 130 }, { id: "cooler", x: 790, stand: true }, { id: "planter", x: 335, stand: true }],
    back(c) {
      wall(c, "#e3e8ea");
      for (let i = 0; i < 4; i++) { const x = 24 + i * 276; sheet(c, "#fff", box(x, 170, 244, 190), { lift: 3 }); sheet(c, "#a9d4ea", box(x + 8, 178, 228, 174), { lift: 0 }); for (let b = 0; b < 5; b++) sheet(c, b % 2 ? "#7c9db8" : "#8dafc8", box(x + 12 + b * 45, 250 + ((b * 37 + i * 23) % 60), 40, 110), { lift: 1 }); pen(c, "#fff", 6, x + 122, 176, x + 122, 354); }
      sheet(c, "#e3e8ea", box(-20, 356, 1160, 200), { lift: 2 });
      sign(c, 146, 240, 190, 62, "#f0b429", "SYNERGY", 30, "#3a2c10", -0.02);
      sign(c, 440, 400, 170, 70, "#fffdf6", "DAYS SINCE LAST\nREORG: 0", 17, "#cf3b32", 0.02);
      sign(c, 690, 400, 180, 70, "#3f9a8a", "PIZZA INSTEAD\nOF RAISES", 19, "#fff", -0.02);
      sign(c, 976, 240, 200, 62, "#4f6d9a", "PLEASE BOOK A\nPHONE BOOTH", 19, "#fff", 0.015);
    },
    ground(c) {
      earth(c, "#8d99a8", [-10, 480, 50, 480, 50, 424, 260, 424, 260, 490, 420, 490, 420, 440, 548, 440, 548, 422, 572, 422, 572, 440, 700, 440, 700, 490, 860, 490, 860, 424, 1070, 424, 1070, 480, 1130, 480], () => {
        for (let y = 480, r = 0; y < 640; y += 32, r++) for (let x = 0, i = 0; x < 1120; x += 56, i++) { c.fillStyle = (i + r) % 2 ? "#8d99a8" : "#7f8c9c"; c.fillRect(x, y, 56, 32); }
        for (const x of [50, 860]) { sheet(c, "#b9c2cb", box(x, 424, 210, 66), { lift: 2 }); sheet(c, "#e8cfa0", box(x, 424, 210, 13), { lift: 3 }); for (let i = 0; i < 3; i++) sheet(c, "#a3adb8", box(x + 12 + i * 66, 446, 54, 36), { lift: 1 }); }
        sheet(c, "#2f7a5e", box(420, 440, 280, 18), { lift: 3 }); sheet(c, "#24604a", box(440, 458, 240, 34), { lift: 1 }); pen(c, "#fff", 3, 420, 449, 700, 449); sheet(c, "#f4f4f4", box(548, 422, 24, 20), { lift: 1 });
        grain(c);
      });
    },
  };
})();
