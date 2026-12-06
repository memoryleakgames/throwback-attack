// The pictures: loading, the weapons and how a figure is put together.
(function () {
  "use strict";
  const T = window.TA;
  const ART = (T.art = {});
  T.FIGURES = ["skater", "remote"];

  // Resolves when every picture has loaded (or failed: the game still runs).
  T.loadArt = () => Promise.all(["skater", "remote", "things", "rubble", "fire", "mall-face", "mall-core", "mall-poster"].map((n) => new Promise((done) => {
    const i = (ART[n] = new Image());
    i.onload = done;
    i.onerror = () => { i.bad = true; done(); };
    i.src = `art/${n}.webp?v=${T.V}`;
  })));
  const ok = (T.artOk = (n) => ART[n] && ART[n].complete && !ART[n].bad && ART[n].width > 0);

  const CELLS = "rock dodgeball boombox jack tapes tape rollerskate top clock yoyo board soda calendar chair mail".split(" ");
  // A throwable centred on 0,0, size = world px across its square
  T.drawThing = (c, id, size) => {
    const n = CELLS.indexOf(id);
    if (ok("things")) c.drawImage(ART.things, (n % 5) * 160, Math.floor(n / 5) * 160, 160, 160, -size / 2, -size / 2, size, size);
  };
  T.thingStyle = (id) => {
    const n = CELLS.indexOf(id);
    return `background:url(art/things.webp?v=${T.V}) ${(n % 5) * 25}% ${Math.floor(n / 5) * 50}% / 500% 300%`;
  };

  // kind = how it behaves (game.js). crater, radius, damage in world px and life points.
  T.SHARED = [
    { id: "rock", name: "Pet rock", tip: "Flies true. Loves you.", kind: "lob", ammo: Infinity, crater: 42, radius: 78, damage: 25 },
    { id: "dodgeball", name: "Dodgeball", tip: "Bounces. So do the memories.", kind: "bounce", bounces: 3, ammo: 4, crater: 46, radius: 84, damage: 29 },
    { id: "boombox", name: "Boombox", tip: "Big boom. It's in the name.", kind: "lob", ammo: 2, size: 1.35, crater: 88, radius: 145, damage: 42 },
    { id: "jack", name: "Jacks", tip: "Three at once. Barefoot beware.", kind: "triple", ammo: 3, crater: 30, radius: 58, damage: 15 },
    { id: "tapes", name: "Box of tapes", tip: "Bursts into a mixtape.", kind: "burst", child: "tape", ammo: 2, crater: 34, radius: 68, damage: 14, sub: { crater: 28, radius: 54, damage: 9 } },
    { id: "rollerskate", name: "Roller skate", tip: "Lands, then keeps rolling.", kind: "roll", ammo: 3, crater: 48, radius: 84, damage: 28 },
    { id: "top", name: "Spinning top", tip: "Drills down, then goes off.", kind: "dig", ammo: 3, crater: 62, radius: 92, damage: 28 },
    { id: "clock", name: "Alarm clock", tip: "Goes off in four seconds. No snooze.", kind: "timer", fuse: 4, ammo: 2, crater: 70, radius: 120, damage: 36 },
  ];
  T.SPECIALS = {
    skater: [
      { id: "yoyo", name: "Yo-yo", tip: "Comes back. Aim past them.", kind: "back", ammo: 2, crater: 48, radius: 88, damage: 32, line: "Walk the dog. ON YOU." },
      { id: "board", name: "Runaway board", tip: "Rolls fast. No rider, no brakes.", kind: "roll", speed: 340, ammo: 2, size: 1.3, crater: 72, radius: 110, damage: 36, line: "My board! Go get it, board!" },
      { id: "soda", name: "Jumbo soda", tip: "Shaken. Sends people flying.", kind: "lob", fx: "soda", ammo: 1, size: 1.25, crater: 60, radius: 160, damage: 34, line: "Free refills, dude!" },
    ],
    remote: [
      { id: "calendar", name: "Recurring meeting", tip: "Goes off three times in the same spot.", kind: "again", ammo: 2, crater: 48, radius: 84, damage: 17, line: "Let's make this a weekly thing." },
      { id: "chair", name: "Office chair", tip: "Ergonomic. Unstoppable.", kind: "roll", speed: 250, ammo: 2, size: 1.45, crater: 74, radius: 112, damage: 36, line: "Please, have a seat." },
      { id: "mail", name: "Reply all", tip: "Nine emails fall on one spot.", kind: "rain", child: "mail", ammo: 1, crater: 32, radius: 58, damage: 11, line: "Sorry! That went to EVERYONE." },
    ],
  };
  T.TRAILS = {
    rock: "#dfe6ea", dodgeball: "#ff4a3d", boombox: "#8fd3ff", jack: "#ffd23f", tapes: "#ff8fc0", tape: "#ff8fc0", rollerskate: "#ff8fc0", top: "#4aa3ff",
    clock: "#ff4a3d", yoyo: "#4be07a", board: "#a98bff", soda: "#ff9a3c", calendar: "#4aa3ff", chair: "#9fb4c4", mail: "#ffffff",
  };
  T.weaponsFor = (id) => T.SHARED.concat(T.SPECIALS[id]);

  // ---- figures: 10 units tall, each part drawn in a 13-unit square with the feet 1 unit above the bottom
  const PARTS = { legs: 0, torso: 1, far: 2, arm: 3, ok: 4, hurt: 5, glee: 6 };
  const MIDDLE = { legs: [0, 2.2], torso: [0, 4.9], far: [1.8, 4.3], arm: [1.6, 5.2], ok: [0, 8], hurt: [0, 8], glee: [0, 8] };
  T.SHOULDER_AT = [-1.42, 5.12];
  // One part, with the unit point (px, py) of the figure placed at 0,0
  const part = (T.drawPart = (c, id, name, k, px = 0, py = 0) => {
    if (ok(id)) c.drawImage(ART[id], PARTS[name] * 312, 0, 312, 312, (-6.5 - px) * k, (-12 + py) * k, 13 * k, 13 * k);
  });
  T.partMiddle = (name) => MIDDLE[name];

  // Feet at 0,0, facing right. k = px per unit; aim = arm angle in radians, up is positive; nod tips the head.
  T.drawFigure = (c, id, k, { mood = "ok", aim = 0, nod = 0, held = null } = {}) => {
    part(c, id, "far", k);
    part(c, id, "legs", k);
    part(c, id, "torso", k);
    c.save();
    c.translate(0, -6.3 * k);
    c.rotate(nod);
    part(c, id, mood, k, 0, 6.3);
    c.restore();
    c.save();
    c.translate(T.SHOULDER_AT[0] * k, -T.SHOULDER_AT[1] * k);
    c.rotate(-aim);
    if (held) {
      c.save();
      c.translate(3.9 * k, -0.5 * k);
      c.rotate(aim);
      held(c);
      c.restore();
    }
    part(c, id, "arm", k, 0, 5.2);
    c.restore();
  };
})();
