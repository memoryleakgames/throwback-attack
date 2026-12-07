// The pictures: loading, the weapons and how a figure is put together.
(function () {
  "use strict";
  const T = window.TA;
  const ART = (T.art = {});
  T.FIGURES = Object.keys(T.CAST); // six Then, six Now

  // Loads pictures by name, once each. Resolves when they have loaded or failed (the game still runs).
  const coming = {};
  T.need = (...names) => Promise.all(names.map((n) => coming[n] || (coming[n] = new Promise((done) => {
    const i = (ART[n] = new Image());
    i.onload = done;
    i.onerror = () => { i.bad = true; delete coming[n]; done(); };
    i.src = `art/${n}.webp?v=${T.V}`;
  }))));
  T.needArena = (id) => T.need(...["face", "core", "poster", "rubble", "fringe"].map((k) => `${id}-${k}`), ...T.ARENAS[id].props.concat(id === "yard" ? "yardstick" : []).map((p) => `prop-${p}`));
  const ok = (T.artOk = (n) => ART[n] && ART[n].complete && !ART[n].bad && ART[n].width > 0);

  // Order of the pictures in things.webp, 8 across and 9 down. tools/pack.py reads this line.
  const CELLS = "rock dodgeball boombox jack tapes tape rollerskate top clock yoyo board soda calendar chair mail poetry page boot pigeon discs disc monitor download gel teddy pyro bracelet phone order pizza medicine kickball stopwatch bricks brick stroller feelings vine soil fern hammer leak flatpack plank oil drop gong candle shoe foamroller watch burrito eyeliner puffs tea dough icepack coffee nuggets mister ducttape juice energygel shaken plane tradecard stickyhand cushion cusha cushb".split(" ");
  // A throwable centred on 0,0, size = world px across its square
  T.drawThing = (c, id, size) => {
    const n = CELLS.indexOf(id);
    if (ok("things")) c.drawImage(ART.things, (n % 8) * 160, Math.floor(n / 8) * 160, 160, 160, -size / 2, -size / 2, size, size);
  };
  T.cell = (id) => [(CELLS.indexOf(id) % 8) * 160, Math.floor(CELLS.indexOf(id) / 8) * 160];
  T.thingStyle = (id) => {
    const n = CELLS.indexOf(id);
    return `background:url(art/things.webp?v=${T.V}) ${((n % 8) * 100) / 7}% ${(Math.floor(n / 8) * 100) / 8}% / 800% 900%${id === "plane" ? ";filter:drop-shadow(0 0 1px #223) drop-shadow(0 0 1px #223)" : ""}`; // white paper needs an outline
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
    { id: "plane", name: "Paper airplane", tip: "Glides on the wind. Do you like me? Yes / No.", kind: "glide", ammo: 2, size: 1.15, crater: 46, radius: 84, damage: 30 },
    { id: "stickyhand", name: "Sticky hand", tip: "Yanks them your way. Never been washed.", kind: "grab", ammo: 2, crater: 22, radius: 70, damage: 15 },
    { id: "tradecard", name: "Lopsided trade", tip: "Hit them to swap places. No trade-backs.", kind: "swap", ammo: 1, crater: 0, radius: 76, damage: 0 },
    { id: "cushion", name: "Cushion fort", tip: "Builds a wall. Mom needs those back by six.", kind: "build", ammo: 1, size: 1.2, crater: 0, radius: 76, damage: 0 },
  ];
  T.SPECIALS = {
    skater: [
      { id: "yoyo", name: "Yo-yo", tip: "Comes back. Aim past them.", kind: "back", ammo: 2, crater: 48, radius: 88, damage: 32, line: "Walk the dog. ON YOU." },
      { id: "board", name: "Runaway board", tip: "Rolls fast. No rider, no brakes.", kind: "roll", speed: 340, ammo: 2, size: 1.3, crater: 72, radius: 110, damage: 36, line: "My board! Go get it, board!" },
      { id: "soda", name: "Jumbo soda", tip: "Shaken. Sends people flying.", kind: "lob", splash: ["#7a3b1c", "#f3dcb8"], lift: true, ammo: 1, size: 1.25, crater: 60, radius: 160, damage: 34, line: "Free refills, dude!" },
    ],
    remote: [
      { id: "calendar", name: "Recurring meeting", tip: "Goes off three times in the same spot.", kind: "again", notes: ["Meeting!", "Moved to 3:30!", "Quick follow-up!"], ammo: 2, crater: 48, radius: 84, damage: 17, line: "Let's make this a weekly thing." },
      { id: "chair", name: "Office chair", tip: "Ergonomic. Unstoppable.", kind: "roll", speed: 250, ammo: 2, size: 1.45, crater: 74, radius: 112, damage: 36, line: "Please, have a seat." },
      { id: "mail", name: "Reply all", tip: "Nine emails fall on one spot.", kind: "rain", note: "Reply all!", child: "mail", ammo: 1, crater: 32, radius: 58, damage: 11, line: "Sorry! That went to EVERYONE." },
    ],
    goth: [
      { id: "poetry", name: "Unsent poetry", tip: "Opens in mid-air. Five sad pages.", kind: "split", child: "page", ammo: 2, crater: 40, radius: 74, damage: 15, line: "Roses are dead. Violets are too." },
      { id: "boot", name: "Platform boot", tip: "Four inches of sole. No soul.", kind: "lob", ammo: 1, size: 1.4, crater: 96, radius: 152, damage: 46, line: "These boots were made for this." },
      { id: "pigeon", name: "Raven", tip: "Finds them by itself. May be a pigeon.", kind: "home", ammo: 2, size: 1.15, crater: 52, radius: 90, damage: 30, line: "Fly, my raven! It IS a raven!" },
    ],
    dialup: [
      { id: "discs", name: "1,000 free hours", tip: "Splits into five discs you never asked for.", kind: "split", child: "disc", ammo: 2, crater: 40, radius: 74, damage: 15, line: "First month's free!" },
      { id: "monitor", name: "40-pound monitor", tip: "Lift with your knees. Throw with them too.", kind: "lob", ammo: 1, size: 1.4, crater: 98, radius: 152, damage: 46, line: "It took two dads to carry this." },
      { id: "download", name: "Download: 99%", tip: "Sits at 99% for ages. Then finishes.", kind: "timer", fuse: 5, ammo: 2, size: 1.2, crater: 84, radius: 140, damage: 42, line: "Nobody touch ANYTHING." },
    ],
    fifth: [
      { id: "gel", name: "Hair gel", tip: "Firm hold. Bounces six times.", kind: "bounce", bounces: 6, ammo: 2, crater: 64, radius: 100, damage: 35, line: "Wet look! Coming through!" },
      { id: "teddy", name: "Fan-mail teddy", tip: "Bursts into fan mail. Mostly from his mom.", kind: "burst", child: "mail", ammo: 2, crater: 44, radius: 82, damage: 19, sub: { crater: 30, radius: 58, damage: 11 }, line: "I love my fan!" },
      { id: "pyro", name: "Pyro budget", tip: "Flies fast and flat. There goes the tour.", kind: "straight", ammo: 1, size: 1.3, crater: 92, radius: 146, damage: 44, line: "Cue the fireworks!" },
    ],
    sleepover: [
      { id: "bracelet", name: "Slap bracelet", tip: "Flies flat. Banned at four schools.", kind: "straight", ammo: 2, crater: 46, radius: 86, damage: 33, line: "Slap!" },
      { id: "phone", name: "See-through phone", tip: "Comes back on its cord. Aim past them.", kind: "back", ammo: 2, size: 1.2, crater: 54, radius: 94, damage: 34, line: "It's for YOU!" },
      { id: "order", name: "12 prank pizzas", tip: "Delivered to one spot, from above.", kind: "rain", note: "Who ordered these?", child: "pizza", ammo: 1, size: 1.3, crater: 32, radius: 58, damage: 11, line: "Yes hi, I'd like to order twelve." },
    ],
    gymteacher: [
      { id: "medicine", name: "Medicine ball", tip: "Contains no medicine.", kind: "lob", ammo: 1, size: 1.35, crater: 98, radius: 152, damage: 46, line: "Catch it with your CHEST!" },
      { id: "kickball", name: "Kickball", tip: "Lands, then rolls fast.", kind: "roll", speed: 320, ammo: 2, size: 1.15, crater: 68, radius: 106, damage: 35, line: "Rolling it right down the middle!" },
      { id: "stopwatch", name: "The mile run", tip: "Goes off every lap. Three laps.", kind: "again", notes: ["Lap one!", "Lap two!", "Lap three! Walk it off!"], ammo: 2, crater: 48, radius: 84, damage: 17, line: "And... GO!" },
    ],
    parent: [
      { id: "bricks", name: "Toy bricks", tip: "Scatter everywhere. Found by feet.", kind: "burst", child: "brick", ammo: 2, crater: 40, radius: 78, damage: 16, sub: { crater: 32, radius: 60, damage: 12 }, line: "It's clean-up time!" },
      { id: "stroller", name: "The good stroller", tip: "Cost more than a car. Rolls like one.", kind: "roll", speed: 270, ammo: 2, size: 1.45, crater: 74, radius: 112, damage: 36, line: "The brake's on! Is the brake on?" },
      { id: "feelings", name: "Big feelings", tip: "Three-second warning. Then the whole store knows.", kind: "timer", fuse: 3, ammo: 1, size: 1.25, crater: 100, radius: 160, damage: 46, line: "Somebody's about to have a moment." },
    ],
    plant: [
      { id: "vine", name: "Trailing vine", tip: "Swings back. Aim past them.", kind: "back", ammo: 2, size: 1.25, crater: 50, radius: 92, damage: 33, line: "It grew toward you!" },
      { id: "soil", name: "Potting mix", tip: "Forty pounds of premium dirt.", kind: "lob", splash: ["#4c2f1a", "#8a5e38"], ammo: 1, size: 1.35, crater: 94, radius: 150, damage: 46, line: "Well-draining! Unlike you!" },
      { id: "fern", name: "Root-bound Gerald", tip: "Digs in deep, then lets go.", kind: "dig", ammo: 2, size: 1.2, crater: 82, radius: 124, damage: 36, line: "Go, Gerald! Find water!" },
    ],
    homeowner: [
      { id: "hammer", name: "The good hammer", tip: "Comes back, unlike when you lend it.", kind: "back", ammo: 2, size: 1.2, crater: 54, radius: 94, damage: 34, line: "And I want that BACK!" },
      { id: "leak", name: "Water damage", tip: "Soaks in, then sends people flying.", kind: "dig", splash: ["#3fa8ee", "#d8f4ff"], lift: true, ammo: 1, size: 1.15, crater: 84, radius: 150, damage: 38, line: "It's probably just condensation!" },
      { id: "flatpack", name: "Flat-pack wardrobe", tip: "Comes apart by itself. Two screws left over.", kind: "burst", child: "plank", ammo: 2, size: 1.3, crater: 44, radius: 80, damage: 18, sub: { crater: 32, radius: 60, damage: 11 }, line: "Some assembly required!" },
    ],
    guru: [
      { id: "oil", name: "Essential oils", tip: "Splits into five drops. Fixes nothing.", kind: "split", child: "drop", ammo: 2, crater: 40, radius: 74, damage: 15, line: "Two drops for calm. Five for you." },
      { id: "gong", name: "Sound bath", tip: "Rings three times in the same spot.", kind: "again", notes: ["Gong.", "Goooong.", "GOOOOOOONG."], ammo: 2, size: 1.2, crater: 48, radius: 84, damage: 17, line: "Let the sound move you. Over there." },
      { id: "candle", name: "Manifested candle", tip: "Finds them because you believed it would.", kind: "home", ammo: 2, crater: 52, radius: 90, damage: 30, line: "I visualized this." },
    ],
    marathon: [
      { id: "shoe", name: "Carbon-plated shoe", tip: "Flies fast and flat. Costs $300.", kind: "straight", ammo: 2, crater: 48, radius: 86, damage: 33, line: "They're four percent faster!" },
      { id: "foamroller", name: "Foam roller", tip: "Rolls. It hurts because it's working.", kind: "roll", speed: 300, ammo: 2, size: 1.2, crater: 70, radius: 108, damage: 35, line: "Roll it out!" },
      { id: "watch", name: "Time to stand!", tip: "Buzzes after three seconds. Stand up or fly up.", kind: "timer", fuse: 3, lift: true, ammo: 1, size: 1.15, crater: 88, radius: 156, damage: 42, line: "You've been sitting for an hour!" },
    ],
  };
  // Once a fight, instead of throwing: half your life back.
  const refill = (id, name, tip, line) => ({ id, name, tip: `Heals 50. ${tip}`, line, kind: "heal", ammo: 1, radius: 0 });
  T.REFILLS = {
    skater: refill("burrito", "Microwave burrito", "Lava outside, ice inside.", "Ow. Cold. Ow. Hot. Ow."),
    goth: refill("eyeliner", "Fresh eyeliner", "Reapplied. Restored.", "I can feel nothing again."),
    dialup: refill("puffs", "Cheesy puffs", "The orange dust is the medicine.", "Don't touch my keyboard now."),
    fifth: refill("tea", "Honey lemon tea", "Saves the voice for his one line.", "Mi mi mi. I'm back!"),
    sleepover: refill("dough", "Raw cookie dough", "The label says not to. The label wasn't invited.", "Worth it. So worth it."),
    gymteacher: refill("icepack", "Ice pack", "Fixes everything. Broken leg? Ice.", "Put some ice on it! I did!"),
    remote: refill("coffee", "Third coffee", "It's 9:40 in the morning.", "I can hear colors."),
    parent: refill("nuggets", "Leftover dino nuggets", "Off the kid's plate. Counts as dinner.", "This is the best meal I've had all week."),
    plant: refill("mister", "Plant mister", "Humidity: good for the ferns, good for you.", "I'm thriving. Look, new growth!"),
    homeowner: refill("ducttape", "Duct tape", "Holds the pipe. Holds the knee.", "That'll hold till spring."),
    guru: refill("juice", "$19 green juice", "Tastes like a lawn. Priced like one.", "My cells are applauding."),
    marathon: refill("energygel", "Energy goo", "Technically food.", "Salted watermelon! Disgusting! GO!"),
  };
  T.TRAILS = {
    plane: "#ffffff", stickyhand: "#35e05a", tradecard: "#ffc21f", cushion: "#e8a04a",
    rock: "#dfe6ea", dodgeball: "#ff4a3d", boombox: "#8fd3ff", jack: "#ffd23f", tapes: "#ff8fc0", tape: "#ff8fc0", rollerskate: "#ff8fc0", top: "#4aa3ff",
    clock: "#ff4a3d", yoyo: "#4be07a", board: "#a98bff", soda: "#ff9a3c", calendar: "#4aa3ff", chair: "#9fb4c4", mail: "#ffffff",
    poetry: "#b98aff", page: "#f0e6ff", boot: "#a77be0", pigeon: "#b9c6dc", discs: "#8fe0ff", disc: "#8fe0ff", monitor: "#4dff6a", download: "#6f9cff", gel: "#3fc4f0", teddy: "#ffb070", pyro: "#ffb02e",
    bracelet: "#c4ff2e", phone: "#ff8fc0", order: "#ffd04a", pizza: "#ffd04a", medicine: "#d99a60", kickball: "#ff8a2f", stopwatch: "#ff4a3d", bricks: "#ffcf1f", brick: "#ffcf1f", stroller: "#7fd0c4", feelings: "#ff4a3d",
    vine: "#6fd858", soil: "#b5835a", fern: "#6fd858", hammer: "#ff6a5a", leak: "#4fb8ff", flatpack: "#e6c48c", plank: "#e6c48c", oil: "#c79bff", drop: "#c79bff", gong: "#ffcf5a", candle: "#ffb0d0", shoe: "#ff5f9a", foamroller: "#4fd0ff", watch: "#57ff9a",
  };
  T.weaponsFor = (id) => T.SHARED.concat(T.SPECIALS[id], T.REFILLS[id]);
  // How much the wind moves things: nothing for these, double for those, normal for the rest.
  const HEAVY = "boombox monitor medicine boot soil gong hammer rock stickyhand".split(" "), LIGHT = "page poetry mail disc discs drop pizza calendar teddy vine order plane".split(" ");
  T.drift = (id) => (HEAVY.includes(id) ? 0 : LIGHT.includes(id) ? 2 : 1);
  // For the weapon menu: how much wind moves a throw (its pieces too, when they do the falling), and the most each blast can do.
  T.windOn = (w) => Math.max(T.drift(w.id), w.child && w.kind !== "burst" ? T.drift(w.child) : 0);
  T.harm = (w) => {
    const n = { triple: 3, split: 5, rain: 9, again: 3 }[w.kind];
    return w.kind === "burst" ? `${w.damage}+6×${w.sub.damage}` : n ? `${n}×${w.damage}` : String(w.damage);
  };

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
  T.drawFigure = (c, id, k, { mood = "ok", aim = 0, nod = 0, held = null, breath = 0, far = 0 } = {}) => { // breath lifts everything above the legs; far swings the other arm
    c.save();
    c.translate(1.72 * k, -(5.2 + breath) * k);
    c.rotate(-far);
    part(c, id, "far", k, 1.72, 5.2);
    c.restore();
    part(c, id, "legs", k);
    part(c, id, "torso", k, 0, -breath);
    c.save();
    c.translate(0, -(6.3 + breath * 1.3) * k);
    c.rotate(nod);
    part(c, id, mood, k, 0, 6.3);
    c.restore();
    c.save();
    c.translate(T.SHOULDER_AT[0] * k, -(T.SHOULDER_AT[1] + breath) * k);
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

  // ---- standing about. Everyone breathes and shifts their weight; every few seconds each does their own thing.
  // p = 0 to 1 through the habit, t = seconds. up is in px, angles in radians, breath in figure units.
  const bump = (p) => Math.sin(Math.min(1, Math.max(0, p)) * Math.PI), S = Math.sin;
  const HABITS = {
    skater: (p, t) => ({ up: Math.abs(S(p * 9.42)) * 11, lean: S(p * 18.8) * 0.12, arm: bump(p) * 0.9, far: bump(p) * 0.6 }), // tiny ollies
    goth: (p) => ({ breath: p < 0.35 ? bump(p / 0.7) * 0.22 : -bump((p - 0.35) / 0.65) * 0.16, nod: p < 0.35 ? -0.1 * bump(p / 0.7) : bump((p - 0.35) / 0.65) * 0.36, arm: p > 0.35 ? -bump((p - 0.35) / 0.65) * 0.35 : 0 }), // a huge sigh
    dialup: (p, t) => ({ arm: bump(p) * 1.0 + S(t * 26) * 0.12 * bump(p), far: bump(p) * 0.7 - S(t * 26) * 0.12 * bump(p), nod: bump(p) * 0.2 }), // typing
    fifth: (p, t) => ({ lean: S(p * 25.1) * 0.16, arm: S(p * 12.6) > 0 ? 2.6 : 0.4, far: S(p * 12.6) > 0 ? 0.2 : 1.4, up: Math.abs(S(p * 25.1)) * 4 }), // the dance routine
    sleepover: (p, t) => ({ up: Math.abs(S(p * 18.8)) * 13, arm: bump(p) * 2.4, far: bump(p) * 2, nod: S(t * 18) * 0.08 }), // excited
    gymteacher: (p) => ({ breath: -Math.abs(S(p * 9.42)) * 0.75, arm: Math.abs(S(p * 9.42)) * 0.95, far: Math.abs(S(p * 9.42)) * 0.8 }), // squats
    remote: (p, t) => (p < 0.78 ? { nod: p * p * 0.85, lean: p * 0.06, breath: -p * 0.1 } : { nod: -0.22 * bump((p - 0.78) / 0.22), up: bump((p - 0.78) / 0.15) * 6, arm: bump((p - 0.78) / 0.22) * 0.8 }), // nods off, jerks awake
    parent: (p, t) => ({ lean: S(p * 18.8) * 0.13, nod: bump(p) * 0.16, arm: bump(p) * 0.55, far: bump(p) * 0.4 }), // rocks the baby
    plant: (p, t) => ({ lean: bump(p) * 0.2, nod: bump(p) * 0.22 + S(t * 5) * 0.04, arm: bump(p) * 0.9 }), // leans in to check the soil
    homeowner: (p) => ({ arm: p < 0.9 ? 0.9 + Math.abs(S(p * 14)) * 1.1 : 0, lean: Math.abs(S(p * 14)) * -0.05, nod: 0.1 }), // hammers the air
    guru: (p) => ({ up: bump(p) * 20, arm: bump(p) * 2.5, far: bump(p) * 2.2, nod: -bump(p) * 0.12 }), // floats, slightly
    marathon: (p, t) => ({ up: Math.abs(S(t * 13)) * 7, lean: S(t * 13) * 0.07, arm: 0.7 + S(t * 13) * 0.75, far: 0.5 - S(t * 13) * 0.6 }), // jogs on the spot
  };
  T.idle = (f, t, active, talking) => {
    const base = { breath: S(t * 2.1) * 0.05, lean: S(t * 0.9) * 0.018 + (active ? S(t * 5) * 0.012 : 0), nod: S(t * 0.7) * S(t * 0.23) * 0.09, arm: S(t * 2.1) * 0.05, far: S(t * 2.1 + 1) * 0.05, up: 0 };
    const long = 2.4, at = t % 7.5;
    if (active || talking || at > long) return base; // busy
    const h = HABITS[f.id](at / long, t), k = Math.min(1, at * 6, (long - at) * 6);
    for (const n in h) base[n] += h[n] * k;
    return base;
  };
})();
