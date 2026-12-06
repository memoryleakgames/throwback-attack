// Pictures: arena thumbnails, the "versus" picture, the report card (1080 x 1080) and the link preview.
(function () {
  "use strict";
  const T = window.TA;
  const P = T.paper;
  const { W, H } = T;
  const INK = "#1E2328";

  // A still of an arena: holes = [[x, y, r]...], cast = [[id, x, options]...]. Returns a function from x to ground height.
  T.still = (c, id, holes = [], cast = []) => {
    const a = T.ARENAS[id], back = T.worldLayer();
    a.back(back.getContext("2d"));
    c.drawImage(back, 0, 0, W, H);
    c.fillStyle = "rgba(235,240,235,.26)";
    c.fillRect(0, 0, W, H);
    const g = new T.Terrain(a);
    for (const p of a.props) {
      const s = T.propSize(p.id), y = p.stand ? g.floor(p.x, 300) - s.h / 2 : p.y;
      if (!p.stand) P.pen(c, "#fffaf0", 2, p.x, p.rope ? y - p.rope : 0, p.x, y - s.h * 0.4);
      P.stamp(c, T.propArt(p.id), p.x, y, { lift: 6 });
    }
    const feet = cast.map((f) => g.floor(f[1], 200));
    for (const h of holes) g.tear(h[0], h[1], h[2]);
    g.draw(c);
    cast.forEach((f, i) => T.drawFighter(c, f[0], f[1], feet[i], f[2]));
  };

  const thumbs = {};
  T.arenaThumb = (id) => {
    if (!thumbs[id]) {
      const full = P.layer(W / 2, H / 2), c = full.getContext("2d");
      c.scale(0.5, 0.5);
      T.still(c, id);
      thumbs[id] = full;
    }
    return thumbs[id];
  };

  // Two fighters squaring up in front of an arena, filling a canvas.
  T.drawVersus = (cv, me, foe, arena) => {
    const c = cv.getContext("2d"), k = cv.width / W;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.drawImage(T.arenaThumb(arena), 0, 0, W, H);
    c.fillStyle = "rgba(250,247,240,.35)";
    c.fillRect(0, 0, W, H);
    T.drawFighter(c, me, 270, 600, { size: 3, res: 3, aim: 0.5 });
    T.drawFighter(c, foe, 850, 600, { size: 3, res: 3, aim: 0.5, face: -1, mood: "glee" });
  };

  const letter = (v, steps) => ["A+", "A", "B", "C", "D"][steps.findIndex((s) => v >= s)] || "F";
  // run: { me, foes, throws, hits, self, torn, life (total left over 5 wins) }
  T.grade = (run) => {
    const aim = run.hits / Math.max(1, run.throws), life = run.life / 5;
    return {
      rows: [
        ["Aim", letter(aim, [0.8, 0.65, 0.5, 0.35, 0.2]), `${Math.round(aim * 100)}% of throws hit`],
        ["Property damage", letter(run.torn, [16000, 12500, 9500, 6500, 3500]), `${(run.torn / 5000).toFixed(1)} shoeboxes ruined`],
        ["Works well with others", letter(life, [80, 65, 50, 35, 20]), `${Math.round(life)} life left per fight`],
        ["Self-awareness", letter(-run.self, [0, -1, -2, -3, -4]), run.self ? `Hit self: ${run.self}` : "Never hit self"],
      ],
      remark: T.TEXT.remarks.find((r) => run.throws <= r[0])[1],
    };
  };

  function wrap(c, text, x, y, width, lh) {
    let line = "";
    for (const w of text.split(" ")) {
      if (line && c.measureText(`${line} ${w}`).width > width) { c.fillText(line, x, y); y += lh; line = w; } else line = line ? `${line} ${w}` : w;
    }
    c.fillText(line, x, y);
  }

  T.drawReport = (cv, run) => {
    const c = cv.getContext("2d"), g = T.grade(run);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#A8794A";
    c.fillRect(0, 0, 1080, 1080);
    c.fillStyle = c.createPattern(P.fibres(), "repeat");
    c.fillRect(0, 0, 1080, 1080);
    P.sheet(c, "#FFF6DC", P.box(50, 46, 980, 988), { lift: 12 });
    P.tape(c, 90, 60, 130, -0.6);
    P.tape(c, 990, 60, 130, 0.6);
    c.textBaseline = "alphabetic";
    const put = (s, x, y, font, col = INK, align = "left") => { c.font = `${font}px Rubik, sans-serif`; c.fillStyle = col; c.textAlign = align; c.fillText(s, x, y); };
    put("Throwback Attack", 100, 150, "800 66");
    put("Report card", 100, 206, "700 38", "#B3402F");
    put(`Name: ${T.CAST[run.me].name}`, 100, 272, "600 32");
    P.pen(c, "#8fb0d0", 3, 100, 300, 690, 300);
    T.drawFighter(c, run.me, 860, 356, { size: 1.72, res: 3, aim: 0.7, mood: "glee", lift: 5 });
    g.rows.forEach(([name, mark, why], i) => {
      const y = 420 + i * 98;
      P.pen(c, "#8fb0d0", 3, 100, y + 32, 980, y + 32);
      put(name, 100, y - 8, "700 36");
      put(why, 100, y + 22, "500 24", "#5a5f66");
      P.letters(c, mark, 900, y - 8, 66, "#C7372F");
    });
    put("Teacher's remarks", 100, 808, "700 26", "#5a5f66");
    c.font = "600 29px Rubik, sans-serif";
    c.fillStyle = "#27548A";
    wrap(c, g.remark, 100, 850, 600, 37);
    P.sheet(c, "#FFC845", P.box(740, 790, 240, 150), { lift: 5 });
    put(String(run.throws), 860, 876, "800 82", INK, "center");
    put("throws", 860, 918, "700 28", INK, "center");
    put("memoryleakgames.com/throwback-attack", 540, 1000, "700 27", INK, "center");
    return g;
  };

  // Link preview (1200 x 630) and home page card (1200 x 675).
  T.drawPreview = (cv, w, h) => {
    cv.width = w;
    cv.height = h;
    const c = cv.getContext("2d"), k = w / W;
    c.setTransform(k, 0, 0, k, 0, (h - H * k) / 2);
    T.still(c, "mall", [[470, 486, 46], [520, 520, 34], [640, 480, 34], [745, 500, 30]], [["skater", 225, { aim: 0.75, mood: "glee", size: 1.15, res: 2.5 }], ["remote", 900, { aim: -0.6, mood: "hurt", face: -1, size: 1.15, res: 2.5 }]]);
    const r = P.rng(5);
    for (let i = 0; i < 60; i++) {
      const a = r() * 6.3, d = 20 + r() * 130;
      c.save();
      c.translate(500 + Math.cos(a) * d, 440 - Math.abs(Math.sin(a)) * d);
      c.rotate(r() * 6);
      P.sheet(c, ["#d7607a", "#f1e2c4", "#c98d5a", "#ffd23f", "#59b6a7"][i % 5], P.poly(0, 0, 6 + r() * 11, 2, 3 + r() * 8, 6 + r() * 10), { lift: 2 });
      c.restore();
    }
    [["floppy", 350, 290, -0.4], ["dodgeball", 455, 372, 0], ["disc", 690, 372, 0.4], ["coffee", 790, 290, 0.3], ["succulent", 575, 400, -0.3]].forEach(([id, x, y, rot]) => P.stamp(c, T.throwArt(id), x, y, { scale: 1.55, rot, lift: 10 }));
    c.save();
    c.translate(560, 148);
    c.rotate(-0.025);
    P.sheet(c, "#FFF6DC", P.box(-425, -82, 850, 164), { lift: 9 });
    P.letters(c, "THROWBACK ATTACK", 0, -16, 69, "#C7372F", { wobble: 0.07 });
    P.letters(c, "The past and the present finally throw things at each other.", 0, 48, 22, INK, { wobble: 0 });
    c.restore();
    P.tape(c, 143, 84, 100, -0.6);
    P.tape(c, 977, 64, 100, 0.55);
  };
})();
