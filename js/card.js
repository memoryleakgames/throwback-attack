// The school report card you get for beating a run of five.
(function () {
  "use strict";
  const T = window.TA;
  const INK = "#1e2328", S = 1080;

  const letter = (v, steps) => ["A+", "A", "B", "C", "D"][steps.findIndex((s) => v >= s)] || "F";
  // run: { me, throws, hits, self, gone (ground cells), life (total left over 5 wins) }
  T.grade = (run) => {
    const aim = run.hits / Math.max(1, run.throws), life = run.life / 5, flat = run.gone / 84000;
    return {
      rows: [
        ["Aim", letter(aim, [0.8, 0.65, 0.5, 0.35, 0.2]), `${Math.round(aim * 100)}% of throws hit`],
        ["Property damage", letter(flat, [0.75, 0.6, 0.45, 0.32, 0.2]), `${flat.toFixed(1)} playsets flattened`],
        ["Works well with others", letter(life, [80, 65, 50, 35, 20]), `${Math.round(life)} life left per fight`],
        ["Self-awareness", letter(-run.self, [0, -1, -2, -3, -4]), run.self ? `Hit self: ${run.self}` : "Never hit self"],
      ],
      remark: T.TEXT.remarks.find((r) => run.throws <= r[0])[1],
    };
  };

  function box(c, x, y, w, h, col, shadow = 14) {
    c.fillStyle = "#000";
    c.fillRect(x + shadow, y + shadow, w, h);
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
    c.lineWidth = 8;
    c.strokeStyle = "#000";
    c.strokeRect(x, y, w, h);
  }

  T.drawReport = (cv, run, arena) => {
    const c = cv.getContext("2d"), g = T.grade(run), bg = T.art[`${arena}-poster`], me = T.art[`${run.me}-hero`], who = T.CAST[run.me];
    const put = (s, x, y, font, col = INK, align = "left") => { c.font = `${font}px Rubik, sans-serif`; c.fillStyle = col; c.textAlign = align; c.fillText(s, x, y); };
    c.textBaseline = "alphabetic";
    c.fillStyle = "#4c5966";
    c.fillRect(0, 0, S, S);
    if (T.artOk(`${arena}-poster`)) c.drawImage(bg, (S - (bg.width * S) / bg.height) / 2, 0, (bg.width * S) / bg.height, S);
    box(c, 54, 54, 958, 958, "#fff6dc");
    put("Throwback Attack", 100, 150, "800 66");
    put("Report card", 100, 206, "700 38", "#b3301f");
    put(`Name: ${who.name}`, 100, 270, "600 32");
    put(`Class: ${who.era === "then" ? "Then" : "Now"}`, 100, 314, "600 32");
    box(c, 752, 96, 216, 270, who.era === "then" ? "#c9222c" : "#1f5fc4", 8);
    if (T.artOk(`${run.me}-hero`)) { const k = Math.min(196 / me.width, 250 / me.height); c.drawImage(me, 860 - (me.width * k) / 2, 356 - me.height * k, me.width * k, me.height * k); }
    g.rows.forEach(([name, mark, why], i) => {
      const y = 440 + i * 92;
      c.fillStyle = "#8fb0d0";
      c.fillRect(100, y + 34, 868, 3);
      put(name, 100, y - 8, "700 36");
      put(why, 100, y + 22, "500 25", "#5a5f66");
      c.save();
      c.translate(905, y + 18);
      c.rotate(-0.08);
      put(mark, 0, 0, "800 74", "#c7301f", "center");
      c.restore();
    });
    put("Teacher's remarks", 100, 808, "700 26", "#5a5f66");
    c.font = "600 29px Rubik, sans-serif";
    c.fillStyle = "#27548a";
    let line = "", y = 850;
    for (const w of g.remark.split(" ")) {
      if (line && c.measureText(`${line} ${w}`).width > 600) { c.fillText(line, 100, y); y += 37; line = w; } else line = line ? `${line} ${w}` : w;
    }
    c.fillText(line, 100, y);
    box(c, 752, 784, 216, 148, "#ffc845", 8);
    put(String(run.throws), 860, 866, "800 82", INK, "center");
    put("throws", 860, 908, "700 28", INK, "center");
    put("memoryleakgames.com/throwback-attack", 533, 988, "700 27", INK, "center");
    return g;
  };
})();
