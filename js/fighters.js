// The paper dolls. Art is drawn on a 120 x 170 card, feet at (60, 161), facing right.
// The throwing arm is a separate piece on a brass pin at PIN.
(function () {
  "use strict";
  const T = window.TA;
  const { sheet, poly, box, oval, round, pen, curve, dot, letters, cutout } = T.paper;
  const INK = "#2b211c";
  const PIN = (T.PIN = { x: 74, y: 88 });

  // ---- shared parts ----
  function legs(c, color, o = {}) {
    const w = o.w || 15, y = o.y || 118, b = o.b || 154;
    sheet(c, color, poly(46, y, 60, y, 60 - (o.flare || 0) * 0.2, b, 60 - w - (o.flare || 0), b));
    sheet(c, color, poly(60, y, 75, y, 60 + w + 2 + (o.flare || 0), b, 60 + (o.flare || 0) * 0.2, b));
  }
  function shoes(c, color, sole = "#fff", o = {}) {
    const sp = o.spread || 0;
    for (const x of [42 - sp, 62 + sp]) {
      sheet(c, color, round(x, 150, 21, 11, 5));
      sheet(c, sole, box(x, 158, 21, 3.5), { lift: 0.5 });
    }
  }
  function torso(c, color, o = {}) {
    const w = o.w || 0;
    sheet(c, color, poly(44 - w, 76, 76 + w, 76, 79 + w, o.b || 122, 41 - w, o.b || 122));
  }
  function backArm(c, sleeve, skin, o = {}) {
    sheet(c, skin, round(33, 100, 11, o.len || 20, 5));
    sheet(c, sleeve, round(32, 78, 14, o.sleeve || 22, 6));
  }
  function head(c, skin, o = {}) {
    sheet(c, skin, box(54, 66, 12, 14), { lift: 0.6 });
    sheet(c, skin, oval(61, 44, o.rx || 25, o.ry || 27));
    sheet(c, skin, oval(38, 47, 4.5, 6), { lift: 0.5 });
  }
  // mood: ok | hurt | glee
  function face(c, mood, o = {}) {
    const ex = [62, 77], y = 44;
    if (mood === "hurt") {
      for (const x of ex) { pen(c, INK, 2.4, x - 4, y - 4, x + 3, y); pen(c, INK, 2.4, x - 4, y + 4, x + 3, y); }
      sheet(c, "#6b2b2b", oval(70, 59, 6, 5), { lift: 0.3 });
    } else {
      for (const x of ex) {
        dot(c, "#fff", x, y, 5);
        dot(c, INK, x + 1.6, y + (o.bored ? 1.5 : 0.5), 2.7);
        if (o.bored) { c.fillStyle = o.lid || "#c98f6b"; c.fillRect(x - 5.5, y - 6, 11, 5); }
      }
      if (mood === "glee") sheet(c, "#7a2f2f", (k) => { k.arc(70, 54, 8, 0, Math.PI); k.closePath(); }, { lift: 0.3 });
      else curve(c, INK, 2.2, 63, 58, 70, o.frown ? 54 : 62, 77, 57);
    }
    if (o.brow !== false) for (const x of ex) pen(c, o.brow || INK, 2.6, x - 5, y - 9 + (o.worry ? 2 : 0), x + 5, y - 10 - (o.worry ? 2 : 0));
  }
  function arm(c, sleeve, skin, o = {}) {
    // Points right from (12, 12); the game rotates it.
    sheet(c, skin, round(22, 6, 30, 11, 5));
    sheet(c, skin, oval(53, 11.5, 7.5));
    sheet(c, sleeve, round(4, 3, o.long ? 42 : 25, 17, 7));
    sheet(c, "#d8b04a", oval(12, 11.5, 4), { lift: 0.8 }); // brass pin
    pen(c, "#8f6d1e", 1, 9.5, 11.5, 14.5, 11.5);
  }

  // Lettering that still reads correctly when the doll faces left.
  let mirrored = false;
  function label(c, text, x, y, size, color) {
    c.save();
    c.translate(x, y);
    if (mirrored) c.scale(-1, 1);
    letters(c, text, 0, 0, size, color, { wobble: 0 });
    c.restore();
  }

  const F = (T.FIGHTERS = {});

  F.skater = {
    draw(c, m) {
      legs(c, "#4a6fa8", { flare: 11, w: 17, b: 160 });
      pen(c, "#d7a63a", 1.3, 50, 128, 40, 156); pen(c, "#d7a63a", 1.3, 72, 128, 84, 156);
      backArm(c, "#f3efe2", "#e9b48c");
      torso(c, "#d6452e", { w: 3, b: 130 });
      sheet(c, "#f7c93c", poly(44, 98, 60, 88, 78, 98, 78, 106, 60, 96, 43, 106), { lift: 0.5 });
      pen(c, "#b8bcc4", 2.4, 46, 127, 48, 140, 56, 143, 64, 130); // wallet chain
      head(c, "#e9b48c");
      for (const [x, y, r] of [[40, 26, -0.5], [50, 18, -0.2], [61, 15, 0], [72, 18, 0.25], [81, 26, 0.5]]) {
        c.save(); c.translate(x, y); c.rotate(r);
        sheet(c, "#6b4426", poly(-9, 13, 9, 13, 2, -10), { lift: 0.8 });
        sheet(c, "#f5dd7a", poly(-4, 0, 5, 0, 2, -11), { lift: 0 });
        c.restore();
      }
      face(c, m, { bored: true, lid: "#e9b48c", brow: "#6b4426" });
      sheet(c, "#2fa7a0", box(54, 69, 14, 4), { lift: 0.6 });
    },
    arm: (c) => arm(c, "#f3efe2", "#e9b48c"),
  };

  F.goth = {
    draw(c, m) {
      legs(c, "#3a3340", { w: 13 });
      for (let y = 124; y < 150; y += 8) { pen(c, "#8c2f6b", 2.6, 48, y, 58, y); pen(c, "#8c2f6b", 2.6, 63, y, 73, y); }
      sheet(c, "#221d27", round(37, 142, 24, 19, 4)); sheet(c, "#221d27", round(62, 142, 24, 19, 4));
      for (const x of [43, 49, 55, 68, 74, 80]) dot(c, "#c9ccd4", x, 147, 1.7);
      sheet(c, "#2b2431", (k) => { k.moveTo(34, 26); k.quadraticCurveTo(26, 76, 34, 96); k.lineTo(88, 96); k.quadraticCurveTo(96, 70, 84, 26); k.closePath(); });
      backArm(c, "#3b3144", "#f1dccb", { sleeve: 34, len: 24 });
      torso(c, "#3b3144");
      sheet(c, "#5d2a63", poly(38, 116, 82, 116, 89, 136, 76, 131, 66, 138, 54, 131, 42, 138, 31, 134));
      dot(c, "#d9dbe2", 61, 92, 5); dot(c, "#3b3144", 63.5, 91, 4);
      head(c, "#f1dccb");
      sheet(c, "#2b2431", (k) => { k.moveTo(34, 50); k.quadraticCurveTo(32, 14, 62, 14); k.quadraticCurveTo(90, 15, 88, 46); k.lineTo(80, 31); k.lineTo(56, 31); k.lineTo(45, 64); k.lineTo(35, 66); k.closePath(); });
      sheet(c, "#c0307a", poly(50, 17, 57, 16, 52, 45, 44, 60), { lift: 0.3 });
      face(c, m, { frown: true, bored: true, lid: "#7a4f86", brow: false });
      sheet(c, "#17131a", box(53, 69, 16, 5), { lift: 0.6 });
      for (const x of [56, 61, 66]) dot(c, "#d9dbe2", x, 71.5, 1.5);
    },
    arm: (c) => arm(c, "#3b3144", "#f1dccb", { long: true }),
  };

  F.remote = {
    draw(c, m) {
      legs(c, "#9cc7e0", { w: 18 });
      for (const [x, y] of [[50, 128], [55, 141], [47, 148], [67, 130], [73, 143], [66, 150]]) dot(c, "#fff6d8", x, y, 3);
      for (const x of [39, 62]) { sheet(c, "#f1a3b4", round(x, 148, 25, 13, 6)); sheet(c, "#f7c3cf", oval(x + 19, 147, 5, 6), { lift: 0.5 }); dot(c, INK, x + 20, 153, 1.5); }
      backArm(c, "#e9eef5", "#8a5a3c", { sleeve: 32 });
      torso(c, "#e9eef5");
      sheet(c, "#fff", poly(50, 74, 60, 86, 70, 74), { lift: 0.8 });
      sheet(c, "#27548a", poly(57, 82, 65, 82, 68, 108, 61, 115, 54, 108), { lift: 0.8 });
      head(c, "#8a5a3c");
      sheet(c, "#2c1d18", (k) => { k.moveTo(35, 43); k.quadraticCurveTo(31, 12, 62, 13); k.quadraticCurveTo(88, 13, 87, 36); k.lineTo(76, 29); k.lineTo(48, 30); k.lineTo(42, 46); k.closePath(); });
      face(c, m, { worry: true, bored: true, lid: "#744a30" });
      c.strokeStyle = "#333"; c.lineWidth = 2.2; c.strokeRect(55, 38, 13, 12); c.strokeRect(71, 38, 13, 12);
      c.strokeStyle = "#39404a"; c.lineWidth = 4; c.beginPath(); c.arc(60, 42, 28, Math.PI * 1.02, Math.PI * 1.85); c.stroke();
      sheet(c, "#39404a", round(31, 37, 11, 18, 5));
      pen(c, "#39404a", 2.4, 37, 54, 46, 67, 60, 66);
    },
    arm: (c) => arm(c, "#e9eef5", "#8a5a3c", { long: true }),
  };

  F.dialup = {
    draw(c, m) {
      legs(c, "#b79a6a", { w: 15 });
      sheet(c, "#a3875a", box(36, 132, 10, 12), { lift: 1 }); sheet(c, "#a3875a", box(74, 132, 10, 12), { lift: 1 });
      shoes(c, "#f4f4ee", "#6fb4d8");
      backArm(c, "#5a8f4e", "#f0c5a0");
      torso(c, "#5a8f4e", { w: 2 });
      sheet(c, "#1d3b2c", round(47, 90, 28, 20, 2), { lift: 0.8 });
      pen(c, "#7dff8a", 2, 51, 96, 55, 99, 51, 102); pen(c, "#7dff8a", 2, 58, 103, 66, 103);
      head(c, "#f0c5a0");
      sheet(c, "#b5562b", (k) => { k.moveTo(35, 45); k.quadraticCurveTo(28, 10, 62, 12); k.quadraticCurveTo(92, 12, 87, 34); k.quadraticCurveTo(62, 26, 46, 33); k.lineTo(42, 50); k.closePath(); });
      face(c, m, { brow: "#b5562b" });
      for (const [x, y] of [[56, 55], [60, 58], [81, 54]]) dot(c, "#d08a5c", x, y, 1.3);
      c.strokeStyle = "#5b4a3a"; c.lineWidth = 3; for (const x of [62, 77]) { c.beginPath(); c.arc(x, 44, 7.5, 0, 7); c.stroke(); }
      sheet(c, "#fff", box(66, 41, 6, 5), { lift: 0.3 }); // taped bridge
    },
    arm: (c) => arm(c, "#5a8f4e", "#f0c5a0"),
  };

  F.fifth = {
    draw(c, m) {
      legs(c, "#f4f4f4", { w: 18, flare: 3 });
      shoes(c, "#fdfdfd", "#b7c3d4");
      backArm(c, "#dfe6ef", "#d9a077", { sleeve: 34 });
      torso(c, "#4fb3d9", { w: -2 });
      sheet(c, "#eef2f7", poly(40, 76, 54, 76, 51, 126, 36, 126)); sheet(c, "#eef2f7", poly(67, 76, 80, 76, 85, 126, 70, 126));
      sheet(c, "#f7c93c", oval(60, 101, 7), { lift: 0.8 }); label(c, "5", 60, 102, 12, INK);
      pen(c, "#d8b04a", 1.5, 54, 78, 60, 94, 66, 78);
      head(c, "#d9a077");
      sheet(c, "#5d3d22", (k) => { k.moveTo(36, 42); k.quadraticCurveTo(32, 18, 60, 18); k.quadraticCurveTo(86, 18, 86, 34); k.lineTo(46, 34); k.closePath(); });
      for (let i = 0; i < 6; i++) sheet(c, "#ffe98f", poly(38 + i * 8, 24, 47 + i * 8, 24, 43 + i * 8, 8 + (i % 2) * 3), { lift: 0.7 });
      face(c, m, { brow: "#5d3d22" });
      pen(c, "#22252b", 2.4, 38, 46, 46, 62, 60, 65); dot(c, "#22252b", 61, 65, 4);
      dot(c, "#e8f3ff", 38, 54, 2);
    },
    arm: (c) => arm(c, "#dfe6ef", "#d9a077", { long: true }),
  };

  F.sleepover = {
    draw(c, m) {
      legs(c, "#c59be8", { w: 18 });
      for (const [x, y] of [[49, 130], [53, 144], [68, 128], [72, 142]]) { dot(c, "#fff3a6", x, y, 3); dot(c, "#c59be8", x + 1.6, y - 1, 2.4); }
      for (const x of [39, 62]) { sheet(c, "#ff8fc0", round(x, 149, 24, 12, 6)); for (let i = 0; i < 5; i++) dot(c, "#ffc3de", x + 3 + i * 4.5, 150, 2.8); }
      sheet(c, "#3a2418", (k) => { k.moveTo(34, 30); k.quadraticCurveTo(22, 70, 32, 88); k.lineTo(46, 88); k.lineTo(46, 30); k.closePath(); });
      backArm(c, "#ffb02e", "#b97a50");
      torso(c, "#ffb02e", { w: 3, b: 126 });
      c.fillStyle = "#e0485a"; c.beginPath(); c.moveTo(61, 112); c.bezierCurveTo(40, 98, 52, 84, 61, 94); c.bezierCurveTo(70, 84, 82, 98, 61, 112); c.fill();
      head(c, "#b97a50");
      sheet(c, "#3a2418", (k) => { k.moveTo(34, 48); k.quadraticCurveTo(30, 13, 62, 14); k.quadraticCurveTo(90, 14, 87, 38); k.quadraticCurveTo(72, 34, 62, 22); k.quadraticCurveTo(54, 34, 43, 40); k.lineTo(42, 52); k.closePath(); });
      sheet(c, "#3a2418", oval(38, 16, 10)); sheet(c, "#3a2418", oval(82, 14, 10));
      for (const [x, y, q] of [[48, 25, "#5fd0e8"], [61, 18, "#ff7fb8"], [75, 24, "#9be36b"]]) {
        sheet(c, q, oval(x - 4, y, 4.5, 3.6, 0.6), { lift: 0.7 }); sheet(c, q, oval(x + 4, y, 4.5, 3.6, -0.6), { lift: 0.7 });
      }
      face(c, m, { brow: "#3a2418" });
      dot(c, "rgba(240,90,120,.4)", 56, 54, 4); dot(c, "rgba(240,90,120,.4)", 83, 53, 3.5);
      pen(c, "#2b211c", 1.6, 54, 72, 58, 75, 62, 72, 66, 75, 70, 72); // tattoo choker
    },
    arm: (c) => { arm(c, "#ffb02e", "#b97a50"); for (const [x, q] of [[38, "#5fd0e8"], [42, "#ff7fb8"], [46, "#9be36b"]]) pen(c, q, 2.6, x, 6.5, x, 16.5); },
  };

  F.gymteacher = {
    draw(c, m) {
      sheet(c, "#f0b58d", box(44, 128, 13, 24)); sheet(c, "#f0b58d", box(64, 128, 13, 24));
      sheet(c, "#fff", box(43, 138, 15, 14)); sheet(c, "#fff", box(63, 138, 15, 14));
      pen(c, "#c7372f", 2.4, 44, 142, 57, 142); pen(c, "#c7372f", 2.4, 64, 142, 77, 142);
      shoes(c, "#eeeae0", "#777");
      sheet(c, "#c7372f", poly(40, 112, 80, 112, 84, 134, 62, 134, 60, 126, 58, 134, 36, 134));
      backArm(c, "#f1ede1", "#f0b58d");
      sheet(c, "#f1ede1", (k) => { k.moveTo(42, 76); k.lineTo(78, 76); k.quadraticCurveTo(94, 106, 82, 118); k.lineTo(39, 118); k.lineTo(40, 90); k.closePath(); });
      sheet(c, "#c7372f", box(52, 74, 18, 6), { lift: 0.5 });
      pen(c, "#2f5fb3", 2, 52, 78, 62, 98, 70, 78); sheet(c, "#f0c02e", round(57, 96, 12, 8, 3), { lift: 0.8 });
      head(c, "#f0b58d", { rx: 24, ry: 26 });
      sheet(c, "#c7372f", (k) => { k.moveTo(36, 34); k.quadraticCurveTo(38, 11, 62, 12); k.quadraticCurveTo(84, 12, 86, 32); k.closePath(); });
      sheet(c, "#a12a24", poly(62, 28, 100, 31, 99, 37, 62, 35)); label(c, "PE", 61, 23, 12, "#fff");
      face(c, m, { frown: true, brow: "#7a4b2a" });
      sheet(c, "#7a4b2a", (k) => { k.moveTo(58, 56); k.quadraticCurveTo(70, 45, 83, 55); k.quadraticCurveTo(70, 56, 58, 56); k.closePath(); }, { lift: 0.8 });
    },
    arm: (c) => arm(c, "#f1ede1", "#f0b58d"),
  };

  F.parent = {
    draw(c, m) {
      legs(c, "#5f7f7a", { w: 13 });
      shoes(c, "#c98a4b", "#e8cfa5");
      backArm(c, "#e3c27a", "#e7b591", { sleeve: 30 });
      torso(c, "#e3c27a", { w: 3, b: 128 });
      // baby carrier with a very calm baby
      sheet(c, "#7d8b99", round(44, 88, 34, 34, 8)); pen(c, "#66737f", 5, 47, 78, 51, 92); pen(c, "#66737f", 5, 73, 78, 70, 92);
      sheet(c, "#f2caa8", oval(61, 92, 11, 10)); dot(c, INK, 58, 92, 1.5); dot(c, INK, 66, 92, 1.5); curve(c, INK, 1.4, 59, 96, 62, 98, 65, 96); curve(c, "#8a5a36", 2, 59, 83, 62, 79, 64, 83);
      head(c, "#e7b591");
      sheet(c, "#8a5a36", (k) => { k.moveTo(35, 47); k.quadraticCurveTo(30, 16, 62, 15); k.quadraticCurveTo(90, 16, 86, 36); k.quadraticCurveTo(62, 22, 43, 44); k.closePath(); });
      sheet(c, "#8a5a36", oval(57, 9, 12, 10)); pen(c, "#6b4426", 1.6, 49, 7, 62, 13); pen(c, "#8a5a36", 2, 66, 4, 73, -0.5); pen(c, "#8a5a36", 2, 47, 3, 42, 0);
      face(c, m, { worry: true, brow: "#8a5a36" });
      pen(c, "rgba(120,70,90,.55)", 2, 58, 51, 66, 51); pen(c, "rgba(120,70,90,.55)", 2, 73, 51, 81, 51);
      dot(c, "#9acb62", 47, 84, 3); dot(c, "#e77f43", 79, 110, 3.4); // snack stains
    },
    arm: (c) => arm(c, "#e3c27a", "#e7b591", { long: true }),
  };

  F.plant = {
    draw(c, m) {
      legs(c, "#7c5a44", { w: 18, flare: 2 });
      shoes(c, "#3f5a45", "#2c3f31");
      backArm(c, "#f3ead6", "#6f4630");
      torso(c, "#f3ead6");
      sheet(c, "#4f8a5b", poly(47, 90, 74, 90, 80, 130, 41, 130)); pen(c, "#4f8a5b", 4, 49, 91, 47, 77); pen(c, "#4f8a5b", 4, 72, 91, 74, 77);
      sheet(c, "#3f734a", round(51, 106, 19, 13, 3), { lift: 0.8 });
      for (const a of [-0.5, 0, 0.5]) { c.save(); c.translate(60, 107); c.rotate(a); sheet(c, "#93c95f", oval(0, -8, 3.4, 8), { lift: 0.6 }); c.restore(); }
      sheet(c, "#1f1714", oval(60, 30, 37, 29)); for (let i = 0; i < 11; i++) { const a = Math.PI + (i / 10) * Math.PI; sheet(c, "#1f1714", oval(60 + Math.cos(a) * 33, 32 + Math.sin(a) * 25, 8), { lift: 0.5 }); }
      head(c, "#6f4630", { rx: 24, ry: 25 });
      sheet(c, "#f0b429", (k) => { k.moveTo(36, 34); k.quadraticCurveTo(60, 16, 85, 32); k.lineTo(85, 24); k.quadraticCurveTo(60, 8, 37, 25); k.closePath(); });
      for (const x of [47, 60, 73]) dot(c, "#d1495b", x, 22 + Math.abs(x - 60) * 0.13, 2.4);
      face(c, m, {});
      sheet(c, "#93c95f", oval(38, 57, 3.5, 6), { lift: 0.8 });
    },
    arm: (c) => arm(c, "#f3ead6", "#6f4630"),
  };

  F.homeowner = {
    draw(c, m) {
      legs(c, "#8d8a72", { w: 16 });
      shoes(c, "#b9b9b4", "#666");
      for (const [x, y] of [[48, 134], [71, 146], [44, 153]]) dot(c, "#f4f1e8", x, y, 2.4);
      backArm(c, "#b23a3a", "#f3cba8", { sleeve: 30 });
      torso(c, "#b23a3a", { w: 3 });
      c.globalAlpha = 0.5; for (const y of [86, 98, 110]) pen(c, "#2b2b3b", 3.4, 42, y, 79, y); for (const x of [49, 60, 71]) pen(c, "#2b2b3b", 3.4, x, 78, x, 121); c.globalAlpha = 1;
      sheet(c, "#a8743c", box(38, 115, 46, 8)); sheet(c, "#f0c02e", round(40, 116, 13, 13, 2)); dot(c, INK, 46, 122, 3); // tape measure
      sheet(c, "#a8743c", box(66, 119, 14, 14), { lift: 1 });
      head(c, "#f3cba8");
      sheet(c, "#c9a24e", (k) => { k.moveTo(37, 56); k.quadraticCurveTo(44, 74, 66, 73); k.quadraticCurveTo(86, 72, 86, 52); k.quadraticCurveTo(72, 50, 70, 53); k.quadraticCurveTo(50, 52, 46, 45); k.closePath(); }, { lift: 0.8 });
      sheet(c, "#c9a24e", (k) => { k.moveTo(36, 44); k.quadraticCurveTo(36, 16, 60, 16); k.quadraticCurveTo(80, 16, 84, 28); k.quadraticCurveTo(60, 24, 45, 42); k.closePath(); });
      face(c, m, { worry: true, brow: "#a8843c" });
      pen(c, "#f0b429", 5, 30, 36, 46, 30); pen(c, "#333", 3, 44, 31, 48, 29.5); // pencil behind the ear
    },
    arm: (c) => arm(c, "#b23a3a", "#f3cba8", { long: true }),
  };

  F.guru = {
    draw(c, m) {
      legs(c, "#efe6da", { w: 20, flare: 5 });
      sheet(c, "#e6b48f", round(41, 153, 20, 8, 4)); sheet(c, "#e6b48f", round(63, 153, 20, 8, 4));
      sheet(c, "#f2e2b8", (k) => { k.moveTo(36, 26); k.quadraticCurveTo(22, 74, 30, 104); k.lineTo(50, 98); k.lineTo(50, 26); k.closePath(); });
      backArm(c, "#d7a8c9", "#e6b48f", { sleeve: 34 });
      torso(c, "#f7efe6", { b: 124 });
      sheet(c, "#d7a8c9", poly(41, 75, 54, 75, 50, 138, 30, 138)); sheet(c, "#d7a8c9", poly(68, 75, 79, 75, 90, 138, 72, 138));
      for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; dot(c, "#8a5a36", 60 - Math.cos(a) * 11, 78 + Math.sin(a) * 20, 2.3); }
      sheet(c, "#9d7be0", poly(60, 97, 65, 103, 60, 113, 55, 103), { lift: 0.8 });
      head(c, "#e6b48f");
      sheet(c, "#f2e2b8", (k) => { k.moveTo(34, 54); k.quadraticCurveTo(28, 13, 60, 14); k.quadraticCurveTo(88, 14, 88, 46); k.quadraticCurveTo(78, 36, 60, 20); k.quadraticCurveTo(48, 36, 42, 60); k.closePath(); });
      pen(c, "#9d7be0", 2.5, 37, 31, 60, 25, 86, 33); dot(c, "#5fd0c0", 62, 26, 3.6);
      if (m === "hurt") face(c, m, { brow: false });
      else { for (const x of [62, 77]) curve(c, INK, 2.2, x - 5, 44, x, 48, x + 5, 44); if (m === "glee") face(c, "glee", { brow: "#b79b5a" }); else curve(c, INK, 2.2, 62, 56, 70, 63, 78, 55); }
    },
    arm: (c) => arm(c, "#d7a8c9", "#e6b48f", { long: true }),
  };

  F.marathon = {
    draw(c, m) {
      sheet(c, "#a5693f", poly(45, 126, 58, 126, 56, 152, 45, 152)); sheet(c, "#a5693f", poly(64, 126, 77, 126, 76, 152, 65, 152));
      sheet(c, "#3a3f55", box(44, 138, 13, 14)); sheet(c, "#3a3f55", box(64, 138, 13, 14));
      shoes(c, "#ff5fa2", "#d8ff3e");
      sheet(c, "#2d3550", poly(42, 112, 79, 112, 83, 132, 63, 132, 60, 124, 57, 132, 38, 132));
      sheet(c, "#a5693f", round(32, 80, 12, 40, 6));
      torso(c, "#d8ff3e", { w: -3, b: 118 });
      sheet(c, "#fff", box(46, 90, 30, 19), { lift: 0.8 }); label(c, "4827", 61, 100, 11, INK);
      head(c, "#a5693f");
      sheet(c, "#231a17", (k) => { k.moveTo(35, 44); k.quadraticCurveTo(34, 14, 62, 14); k.quadraticCurveTo(86, 14, 87, 34); k.lineTo(46, 33); k.lineTo(42, 46); k.closePath(); });
      sheet(c, "#231a17", oval(30, 30, 7, 15, 0.5));
      sheet(c, "#ff5fa2", (k) => { k.moveTo(35, 38); k.quadraticCurveTo(60, 22, 87, 32); k.lineTo(87, 25); k.quadraticCurveTo(60, 15, 36, 30); k.closePath(); });
      face(c, m, {});
      for (const [x, y] of [[92, 36], [96, 48]]) sheet(c, "#8fd6f5", oval(x, y, 2.6, 4.4, 0.4), { lift: 0.4 });
    },
    arm: (c) => { arm(c, "#a5693f", "#a5693f"); sheet(c, "#1f2330", round(36, 4, 10, 14, 2), { lift: 0.8 }); dot(c, "#57ff9a", 41, 11, 2.4); },
  };

  // Returns ready-to-stamp cut-outs. scale = pixels per art unit.
  const cache = {};
  T.fighterArt = (id, mood = "ok", scale = 1.5, flip = false) => {
    const key = `${id}|${mood}|${scale}|${flip}`;
    if (!cache[key]) {
      mirrored = flip;
      cache[key] = {
        body: cutout(124, 172, scale, 2.6, (c) => { c.translate(0, 6); F[id].draw(c, mood); }),
        arm: cutout(62, 24, scale, 2.2, (c) => F[id].arm(c)),
      };
    }
    return cache[key];
  };

  // Feet at (x, y). face = 1 right, -1 left. aim = arm angle in radians up from straight ahead.
  T.drawFighter = (c, id, x, y, o = {}) => {
    const k = o.size || 0.68;
    const art = T.fighterArt(id, o.mood, o.res || 1.5, o.face === -1);
    c.save();
    c.translate(x, y);
    c.scale((o.face || 1) * k, k);
    c.rotate(o.tilt || 0);
    const arm = () => T.paper.stamp(c, art.arm, PIN.x - 60, PIN.y - 161, { ax: 12, ay: 11.5, rot: -(o.aim || 0), lift: 3 });
    const high = (o.aim || 0) > 0.95; // a raised arm goes behind the head, so it never covers the face
    if (high) arm();
    T.paper.stamp(c, art.body, 0, 0, { ax: 60, ay: 167, lift: o.lift === undefined ? 7 : o.lift });
    if (!high) arm();
    c.restore();
  };
})();
