// Page wiring: menus, the ladder, controls, layout and saving.
(function () {
  "use strict";
  const T = window.TA;
  const { W, H, sound, pickOf } = T;
  const $ = (id) => document.getElementById(id);
  const IDS = Object.keys(T.CAST);
  const ARENAS = Object.keys(T.ARENAS);

  // ---------- saved on this device only ----------
  const KEY = "throwback-attack";
  let save = { assist: 1, muted: false, me: "skater", foe: "remote", level: 0 };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* private mode */ }
  if (!T.CAST[save.me]) save.me = "skater";
  if (!T.CAST[save.foe]) save.foe = "remote";
  if (save.ladder && !(T.CAST[save.ladder.me] && save.ladder.foes.every((f) => T.CAST[f]) && save.ladder.arenas.every((a) => T.ARENAS[a]))) save.ladder = null;
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  // ---------- game ----------
  let mode = null; // ladder | quick | two
  let match = null; // the last quick or 2-player match, for a rematch
  const game = new T.Game($("game"), {
    banner(f) {
      $("banner").textContent = f.cpu ? "Uh-oh." : mode === "two" ? `${f.name.replace("The ", "")}, your turn` : "Your turn";
      $("live").textContent = `${f.name}'s turn.`;
    },
    change: refresh,
    over(w) {
      $("banner").textContent = "";
      setTimeout(() => { if (game.state === "over") showOver(w); }, 1500);
    },
    say: (t) => { $("live").textContent = t; },
  });
  game.assist = save.assist;
  sound.muted = save.muted;

  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // ---------- screens ----------
  const SCREENS = ["title", "pick", "setup", "vs", "over", "report", "menu"];
  let current = "title";
  function show(name) {
    current = name;
    for (const s of SCREENS) $(`s-${s}`).hidden = s !== name;
    document.body.classList.toggle("on-title", name === "title");
    document.body.classList.toggle("on-menu", !!name && (!game.fighters.length || (name !== "menu" && name !== "over")));
    game.paused = name === "menu";
    const b = name && $(`s-${name}`).querySelector(".primary:not([hidden])");
    if (b && !document.body.classList.contains("touch")) b.focus({ preventScroll: true });
    layout();
  }

  function home() {
    game.stop();
    if (game.arenaId !== "mall") game.setArena("mall");
    const duo = [pickOf(IDS.slice(0, 6)), pickOf(IDS.slice(6))]; // one from then, one from now
    game.poses = [[duo[0], 130, { aim: 0.8, size: 1 }], [duo[1], 1010, { aim: 0.6, size: 1, face: -1, mood: "glee" }]];
    const l = save.ladder;
    $("go-resume").hidden = !l;
    if (l) $("go-resume").textContent = `Continue (fight ${l.n + 1} of 5)`;
    $("go-ladder").textContent = l ? "New run" : "Play";
    $("go-ladder").classList.toggle("primary", !l);
    $("best").textContent = save.best ? `Your best run: ${save.best} throws.` : "Pick a character. Beat five strangers. Get a report card.";
    show("title");
  }

  // ---------- choosing characters ----------
  let picking = null; // { title, id, label, back, done }
  IDS.forEach((id) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `face ${T.CAST[id].era}`;
    b.dataset.id = id;
    b.setAttribute("aria-label", T.CAST[id].name);
    const cv = document.createElement("canvas");
    cv.width = 150;
    cv.height = 150;
    T.drawFighter(cv.getContext("2d"), id, 72, 272, { size: 1.5, aim: -1.3, lift: 4 });
    b.append(cv);
    b.onclick = () => { picking.id = id; sound.pick(); drawPick(); };
    $("cast").append(b);
  });
  function pick(o) {
    picking = o;
    drawPick();
    show("pick");
  }
  function drawPick() {
    const id = picking.id, who = T.CAST[id];
    $("pick-title").textContent = picking.title;
    for (const b of $("cast").children) { b.classList.toggle("on", b.dataset.id === id); b.setAttribute("aria-pressed", b.dataset.id === id); }
    const c = $("who-art").getContext("2d");
    c.clearRect(0, 0, 260, 340);
    T.drawFighter(c, id, 108, 328, { size: 1.78, res: 2, aim: 0.4 });
    $("who-name").textContent = who.name;
    $("who-bio").textContent = who.bio;
    $("who-throws").replaceChildren(...T.THROWS[id].map((t) => {
      const li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span");
      b.textContent = t.name;
      s.textContent = t.tip;
      li.append(b, s);
      return li;
    }));
    $("pick-go").textContent = picking.label;
  }
  $("pick-go").onclick = () => picking.done(picking.id);
  $("pick-back").onclick = () => picking.back();

  // ---------- arena and difficulty ----------
  let arena = "random";
  function buildArenas() {
    if ($("arenas").children.length) return;
    for (const id of ARENAS.concat("random")) {
      const b = document.createElement("button"), cv = document.createElement("canvas"), s = document.createElement("span");
      b.type = "button";
      b.className = "arena";
      b.dataset.id = id;
      cv.width = 320;
      cv.height = 180;
      const c = cv.getContext("2d");
      if (id === "random") { T.paper.sheet(c, "#c99a63", T.paper.box(0, 0, 320, 180), { lift: 0 }); T.paper.letters(c, "?", 160, 95, 130, "#fff6dc"); } else c.drawImage(T.arenaThumb(id), 0, 0, 320, 180);
      s.textContent = id === "random" ? "Surprise me" : T.ARENAS[id].name;
      b.append(cv, s);
      b.onclick = () => { arena = id; sound.pick(); drawSetup(); };
      $("arenas").append(b);
    }
    T.TEXT.levels.forEach((l, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = l[0];
      b.onclick = () => { save.level = i; keep(); sound.pick(); drawSetup(); };
      $("levels").append(b);
    });
    $("levels").append(document.createElement("p"));
  }
  function drawSetup() {
    for (const b of $("arenas").children) { b.classList.toggle("on", b.dataset.id === arena); b.setAttribute("aria-pressed", b.dataset.id === arena); }
    $("levels").hidden = mode === "two";
    [...$("levels").children].forEach((b, i) => {
      if (i === 3) b.textContent = T.TEXT.levels[save.level][1];
      else { b.classList.toggle("on", i === save.level); b.setAttribute("aria-pressed", i === save.level); }
    });
  }
  function setup(a, b) {
    buildArenas();
    drawSetup();
    show("setup");
    $("setup-back").onclick = () => chooseTwo(mode, a, b);
    $("setup-go").onclick = () => {
      match = { a, b, arena, level: save.level, first: Math.random() < 0.5 ? 0 : 1 };
      fight();
    };
  }
  function chooseTwo(m, a = save.me, b = save.foe) {
    mode = m;
    const two = m === "two";
    const second = (id) => {
      save.me = a = id;
      keep();
      pick({ title: two ? "Player 2, pick a character" : "Pick your opponent", id: b, label: "Choose", back: () => chooseTwo(m, a, b), done: (f) => { save.foe = f; keep(); setup(a, f); } });
    };
    pick({ title: two ? "Player 1, pick a character" : "Pick your character", id: a, label: "Choose", back: home, done: second });
  }
  function fight() {
    const m = match, two = mode === "two", same = m.a === m.b;
    const name = (id, n) => T.CAST[id].name + (same ? ` ${n}` : "");
    show(null);
    game.start(m.arena === "random" ? pickOf(ARENAS) : m.arena, [
      { id: m.a, name: name(m.a, 1), cpu: null },
      { id: m.b, name: name(m.b, 2), cpu: two ? null : T.LEVELS[m.level] },
    ], m.first);
  }

  // ---------- ladder: 5 random opponents, 5 different arenas ----------
  function newLadder(me) {
    save.me = me;
    save.ladder = { me, foes: shuffle(IDS.filter((i) => i !== me)).slice(0, 5), arenas: shuffle(ARENAS).slice(0, 5), n: 0, throws: 0, hits: 0, self: 0, torn: 0, life: 0 };
    keep();
    versus();
  }
  function versus() {
    mode = "ladder";
    const l = save.ladder, foe = T.CAST[l.foes[l.n]], place = T.ARENAS[l.arenas[l.n]];
    game.stop();
    T.drawVersus($("vs-art"), l.me, l.foes[l.n], l.arenas[l.n]);
    $("vs-kicker").textContent = `Fight ${l.n + 1} of 5`;
    $("vs-name").textContent = foe.name;
    $("vs-bio").textContent = foe.bio;
    $("vs-arena").textContent = `${place.name}.`;
    $("vs-joke").textContent = place.joke;
    show("vs");
  }
  $("vs-go").onclick = () => {
    const l = save.ladder;
    show(null);
    game.start(l.arenas[l.n], [{ id: l.me, name: T.CAST[l.me].name, cpu: null }, { id: l.foes[l.n], name: T.CAST[l.foes[l.n]].name, cpu: T.ladderSkill(l.n) }], 0);
  };

  let report = null;
  function showOver(w) {
    const f = game.fighters[w], won = w === 0 || mode === "two";
    sound[won ? "win" : "lose"]();
    $("over-title").textContent = mode === "two" ? `${f.name} wins!` : won ? "You win!" : `${f.name} wins.`;
    let go;
    if (mode !== "ladder") {
      $("over-line").textContent = won ? "The cardboard did not survive." : pickOf(T.TEXT.lost);
      $("over-go").textContent = "Rematch";
      go = () => { match.first = 1 - match.first; fight(); };
    } else {
      const l = save.ladder, s = game.fighters[0].stats;
      l.throws += s.throws;
      l.hits += s.hits;
      l.self += s.self;
      l.torn += game.torn;
      if (!won) {
        $("over-line").textContent = pickOf(T.TEXT.lost);
        $("over-go").textContent = "Try again";
        go = versus;
      } else {
        l.life += game.fighters[0].life;
        l.n++;
        const done = l.n === 5;
        $("over-line").textContent = done ? "That's all five. Grades are in." : T.TEXT.between[l.n - 1];
        $("over-go").textContent = done ? "See your report card" : "Next fight";
        go = done ? showReport : versus;
        if (done) {
          report = Object.assign({ record: !save.best || l.throws < save.best }, l);
          if (report.record) save.best = l.throws;
          save.ladder = null;
        }
      }
      keep();
    }
    $("over-go").onclick = go;
    show("over");
  }

  // ---------- report card ----------
  function showReport() {
    game.stop();
    show("report");
    const g = T.drawReport($("report"), report);
    $("report").setAttribute("aria-label", `Report card. ${g.rows.map((r) => `${r[0]}: ${r[1]}`).join(". ")}. ${report.throws} throws. ${g.remark}`);
    $("report-line").textContent = report.record ? `${report.throws} throws. Your best yet!` : `${report.throws} throws. Your best is ${save.best}.`;
    $("share-status").textContent = "";
    report.text = `Throwback Attack report card: ${T.CAST[report.me].name} beat 5 opponents in ${report.throws} throws.\n${g.rows.map((r) => `${r[0]}: ${r[1]}`).join("\n")}\nhttps://memoryleakgames.com/throwback-attack/`;
    // Made ready now: iPhone only allows sharing straight from the tap.
    report.file = null;
    $("report").toBlob((b) => { if (b) report.file = new File([b], "throwback-attack-report-card.png", { type: "image/png" }); });
  }
  $("share").onclick = async () => {
    const status = (t) => { $("share-status").textContent = t; };
    const withPic = report.file && navigator.canShare && navigator.canShare({ files: [report.file] });
    if (navigator.share && document.body.classList.contains("touch")) {
      try { await navigator.share(withPic ? { text: report.text, files: [report.file] } : { text: report.text }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(report.text); status("Copied. Paste it anywhere."); } catch (e) { status("Couldn't copy. Try Save picture."); }
  };
  $("save").onclick = () => {
    if (!report.file) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(report.file);
    a.download = report.file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  // ---------- buttons ----------
  $("go-resume").onclick = versus;
  $("go-ladder").onclick = () => { mode = "ladder"; pick({ title: "Pick your character", id: save.me, label: "Let's go", back: home, done: newLadder }); };
  $("go-two").onclick = () => chooseTwo("two");
  $("go-quick").onclick = () => chooseTwo("quick");
  $("over-quit").onclick = $("report-quit").onclick = home;

  function menu() {
    const playing = game.fighters.length > 0;
    $("menu-title").textContent = playing ? "Paused" : "How to play";
    $("menu-close").textContent = playing ? "Keep throwing" : "Got it";
    $("menu-quit").hidden = !playing;
    drawOptions();
    game.held.clear();
    show("menu");
  }
  function closeMenu() { if (game.fighters.length) show(null); else home(); }
  $("go-help").onclick = $("menu-btn").onclick = menu;
  $("menu-close").onclick = closeMenu;
  $("menu-quit").onclick = home;
  T.TEXT.assist.forEach((name, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.onclick = () => { save.assist = game.assist = i; keep(); drawOptions(); game.render(); };
    $("assist").append(b);
  });
  function drawOptions() {
    [...$("assist").children].forEach((b, i) => { b.classList.toggle("on", i === game.assist); b.setAttribute("aria-pressed", i === game.assist); });
    $("mute").textContent = sound.muted ? "Sound: off" : "Sound: on";
    $("mute").setAttribute("aria-pressed", sound.muted);
  }
  function toggleMute() { sound.mute(!sound.muted); save.muted = sound.muted; keep(); drawOptions(); }
  $("mute").onclick = toggleMute;
  if (document.documentElement.requestFullscreen) {
    $("full").hidden = false;
    $("full").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
  }

  // ---------- play controls ----------
  for (let i = 0; i < 4; i++) {
    const b = document.createElement("button"), cv = document.createElement("canvas"), s = document.createElement("span");
    b.type = "button";
    b.className = "throw";
    cv.width = cv.height = 96;
    b.append(cv, s);
    b.onclick = () => { game.choose(i); b.blur(); };
    $("throws").append(b);
  }
  // Shows the side whose turn it is; against the computer, always the player.
  function refresh() {
    const me = game.me;
    if (!me) return;
    const f = me.cpu ? game.fighters[0] : me, yours = game.state === "aiming";
    document.body.classList.toggle("busy", !yours);
    $("angle").textContent = `${Math.round(f.angle)}°`;
    $("power").textContent = Math.round(f.power);
    [...$("throws").children].forEach((b, i) => {
      const t = f.throws[i], n = f.ammo[i];
      if (b.dataset.art !== t.art) {
        b.dataset.art = t.art;
        const c = b.firstChild.getContext("2d");
        c.clearRect(0, 0, 96, 96);
        T.paper.stamp(c, T.throwArt(t.art), 47, 47, { scale: 1.95, lift: 2 });
      }
      b.disabled = n <= 0;
      b.classList.toggle("on", i === f.pick);
      b.setAttribute("aria-pressed", i === f.pick);
      b.setAttribute("aria-label", `${t.name}, ${n === Infinity ? "never runs out" : `${n} left`}. ${t.tip}`);
      b.lastChild.textContent = n === Infinity ? "∞" : n;
    });
    const t = f.throws[f.pick];
    if ($("tip").dataset.for !== t.name) {
      $("tip").dataset.for = t.name;
      const b = document.createElement("b");
      b.textContent = t.name;
      $("tip").replaceChildren(b, t.tip);
    }
    game.fighters.forEach((p, i) => {
      const el = $(`life${i}`), bar = el.querySelector("i");
      el.querySelector(".nm").textContent = `${p.name.replace(/^The /, "")} ${p.life}`;
      el.classList.toggle("on", p === me);
      bar.style.width = `${p.life}%`;
      bar.className = p.life > 55 ? "" : p.life > 25 ? "mid" : "low";
    });
  }
  $("fire").onclick = () => { if (game.state === "aiming") game.fire(); $("fire").blur(); };
  for (const b of document.querySelectorAll("[data-hold]")) {
    const code = `t_${b.dataset.hold}`;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); game.hold(code, true); });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, () => game.hold(code, false));
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    b.addEventListener("click", (e) => { if (e.detail === 0 && game.state === "aiming") game.nudge(b.dataset.hold, 1); }); // keyboard press
  }
  let from = null;
  $("game").addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; $("game").setPointerCapture(e.pointerId); });
  $("game").addEventListener("pointermove", (e) => {
    // Full power is about a third of the picture, with a sensible minimum on phones.
    if (from) { const k = Math.min(1 / game.css, 2); game.drag((from[0] - e.clientX) * k, (from[1] - e.clientY) * k); }
  });
  for (const ev of ["pointerup", "pointercancel"]) $("game").addEventListener(ev, () => { from = null; });

  addEventListener("keydown", (e) => {
    sound.unlock();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") { if (current === "menu") closeMenu(); else if (!current) menu(); return; }
    if (e.code === "KeyM") return toggleMute();
    if (current) return;
    if (e.code === "Space" && e.target.closest && e.target.closest("#menu-btn")) return;
    if (game.keyDown(e) || e.code === "Space") e.preventDefault();
  });
  addEventListener("keyup", (e) => game.keyUp(e));
  addEventListener("blur", () => { game.held.clear(); game.fine = false; });
  for (const ev of ["pointerdown", "touchend", "click"]) addEventListener(ev, () => sound.unlock(), { capture: true, passive: true });
  const touch = () => document.body.classList.add("touch");
  if (matchMedia("(pointer: coarse)").matches) touch();
  addEventListener("touchstart", touch, { once: true, passive: true });

  // ---------- layout ----------
  function layout() {
    const css = getComputedStyle($("app"));
    const w = innerWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), h = innerHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const bare = document.body.classList.contains("on-menu");
    const side = w / h > 1.9 || (h < 480 && w > h), tall = h > w * 1.05 || w < 700;
    document.body.classList.toggle("side", side);
    document.body.classList.toggle("under", !side);
    document.body.classList.toggle("tall", !side && tall);
    const roomW = side ? w - 244 : w, roomH = side ? h : h - (tall ? 265 : 96);
    let width = Math.min(roomW, (roomH * W) / H);
    if (bare) width = Math.ceil(Math.max(innerWidth, (innerHeight * W) / H)); // behind menus, cover the screen
    width = Math.max(200, Math.floor(width));
    $("stage").style.width = `${width}px`;
    $("stage").style.height = `${Math.ceil((width * H) / W)}px`;
    for (const p of document.querySelectorAll(".panel")) p.hidden = bare;
    if (game.cssW !== width) { game.cssW = width; game.resize(width); }
  }
  addEventListener("resize", layout);

  document.body.style.backgroundImage = `url(${T.paper.fibres().toDataURL()})`; // cardboard all around
  T.game = game; // handy for testing
  home();
  // Lettering on the scenery needs the font, so repaint once it arrives.
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load("800 20px Rubik"), document.fonts.load("600 20px Rubik")]).then(() => { if (current === "title") { game.setArena("mall"); } }).catch(() => {});
  }
})();
