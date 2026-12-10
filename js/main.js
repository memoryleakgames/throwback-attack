// Menus, controls, the on-screen display and saving.
(function () {
  "use strict";
  const T = window.TA, { sound, TEXT, CAST } = T;
  const $ = (id) => document.getElementById(id);
  const KEY = "throwback-attack";
  const save = { assist: 1, level: 0, muted: false, pick: "skater", foe: "remote", run: null, best: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* private mode */ }
  const IDS = T.FIGURES, PLACES = Object.keys(T.ARENAS);
  if (!IDS.includes(save.pick)) save.pick = "skater";
  if (!IDS.includes(save.foe)) save.foe = "remote";
  if (save.run && !(IDS.includes(save.run.me) && save.run.foes.every((i) => IDS.includes(i)) && save.run.arenas.every((a) => T.ARENAS[a]))) save.run = null;
  if (!TEXT.levels[save.level]) save.level = 0;
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
  const bodyIs = (k, on) => document.body.classList.toggle(k, on);
  const touch = matchMedia("(pointer: coarse)");

  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((v) => v[1]);
  // Most damage, and how much the wind moves it
  const BOOM = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0l1.7 4.4L14 2.3l-2.1 4.2L16 8l-4.1 1.5L14 13.7l-4.3-2.1L8 16l-1.7-4.4L2 13.7l2.1-4.2L0 8l4.1-1.5L2 2.3l4.3 2.1z"/></svg>';
  const BREEZE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="gust" d="M0 5.5h9a2.2 2.2 0 1 0-2.2-2.5M0 9h13a2.2 2.2 0 1 1-2.2 2.5M0 12.5h6.5"/></svg>';
  const facts = (w) => {
    if (w.kind === "heal") return `<span class="heal">+50 life</span>`;
    const n = T.windOn(w);
    return `<span><span class="sr-only">Most damage </span>${BOOM}${T.harm(w)}</span><span class="w${n}"><span class="sr-only">Moved by wind: </span>${BREEZE}${["None", "Some", "Lots"][n]}</span>`;
  };
  const hero = (id, cls = "") => `<img class="${cls}" src="art/${id}-hero.webp?v=${T.V}" alt="">`;

  let mode = "run"; // run | quick | two
  let screen = "title", back = "title", starter = 0, overTimer = 0, next = null, report = null, place = "any";
  let bout = null; // { arena, me, foe, skill }: the fight on now, for "Play again"

  const game = (T.game = new T.Game($("game"), {
    banner(f) {
      $("turn").textContent = f.cpu ? "Their turn" : mode === "two" ? `Player ${f.i + 1}'s turn` : "Your turn";
      $("live").textContent = $("turn").textContent;
    },
    change: hud,
    over(w) {
      const won = mode === "two" || w === 0, fights = score(w);
      overTimer = setTimeout(() => {
        $("over-t").textContent = mode === "two" ? `Player ${w + 1} wins!` : won ? "You win!" : "You lose!";
        $("over-l").textContent = mode === "run" && won ? (fights < 5 ? TEXT.between[fights - 1] : TEXT.beaten) : T.pickOf(won ? TEXT.won : TEXT.lost);
        $("again").textContent = mode !== "run" ? "Play again" : !won ? "Try again" : fights < 5 ? "Next fight" : "See report card";
        $("over-quit").textContent = mode === "run" ? "Main menu" : "Change figures";
        next = mode !== "run" || !won ? () => fight(bout) : fights < 5 ? versus : showReport;
        show("over");
      }, 3600);
      if (won) sound.win(); else sound.lose();
    },
    say(t) { $("live").textContent = t; },
    hurt(f) { input.rumble(mode === "two" ? f.i : f.i === 0 ? undefined : -1, 220, 0.8); },
  }));
  game.assist = save.assist;
  if (save.shake === undefined) save.shake = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  sound.muted = save.muted; // then the shared Settings take over (end of this file)

  function hud() {
    const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };
    for (const f of game.fighters) {
      const el = $(`life${f.i}`);
      set(el.querySelector(".nm"), f.name);
      set(el.querySelector(".num"), String(f.life));
      for (const b of el.querySelectorAll(".fill, .chip")) b.style.width = `${f.life}%`;
      el.classList.toggle("on", f.i === game.cur);
      el.classList.toggle("low", f.life <= 30);
    }
    const f = game.me;
    if (!f) return;
    const w = f.throws[f.pick], n = f.ammo[f.pick];
    set($("w-name"), w.name);
    if ($("w-facts").dataset.id !== w.id) { $("w-facts").dataset.id = w.id; $("w-facts").innerHTML = facts(w); }
    set($("w-ammo"), n === Infinity ? "∞" : `×${n}`);
    if ($("w-pic").dataset.id !== w.id) { $("w-pic").dataset.id = w.id; $("w-pic").style.cssText = T.thingStyle(w.id); }
    set($("angle"), `${Math.round(f.angle)}°`);
    set($("power"), String(Math.round(f.power)));
    $("pfill").style.width = `${f.power}%`;
    set($("fire"), w.kind === "heal" ? "Use" : "Throw");
    const gust = Math.round(game.wind * 3), n3 = Math.abs(gust);
    $("wind").dataset.n = n3;
    $("wind").classList.toggle("left", gust < 0);
    $("wind").setAttribute("aria-label", n3 ? `Wind: ${["", "light", "medium", "strong"][n3]}, blowing ${gust < 0 ? "left" : "right"}` : "No wind");
    bodyIs("wait", game.state !== "aiming");
    bodyIs("p2-turn", game.cur === 1);
  }

  function show(name) {
    screen = name;
    for (const s of ["title", "pick", "setup", "vs", "over", "report", "menu"]) $(`s-${s}`).hidden = s !== name;
    bodyIs("on-menu", name !== "fight");
    bodyIs("on-title", name === "title");
    if (name === "title") title();
    game.paused = name === "menu";
    if ($("weapons").open) $("weapons").close();
    const b = name !== "fight" && $(`s-${name}`).querySelector(".primary");
    if (b && !touch.matches) b.focus({ preventScroll: true });
    if (typeof syncMenu === "function") syncMenu();
  }

  function title() {
    const run = save.run;
    $("go-run").textContent = run ? `Fight ${run.n + 1} of 5` : "Play";
    $("go-new").hidden = !run;
    $("best").textContent = save.best ? `Your best run: ${save.best} throws.` : "Beat five strangers. Get a report card.";
  }

  // Waits for the pictures, then starts.
  async function fight(b) {
    clearTimeout(overTimer);
    bout = b;
    keep();
    bodyIs("loading", true);
    const ticket = (fight.ticket = {});
    await Promise.all([T.need(b.me, b.foe), T.needArena(b.arena)]);
    bodyIs("loading", false);
    if (fight.ticket !== ticket) return;
    show("fight");
    const side = (id, cpu) => ({ id, name: CAST[id].name, cpu });
    game.start(b.arena, [side(b.me, null), side(b.foe, b.skill)], mode === "run" ? 0 : starter);
    $("place").textContent = mode === "run" ? `Fight ${save.run.n + 1} of 5` : game.arena.name;
    starter = 1 - starter;
  }
  function leave() {
    clearTimeout(overTimer);
    game.stop();
    game.setArena(game.arenaId);
  }
  const home = () => { leave(); show("title"); };

  // ---- a run: five random opponents in five different places
  function newRun(me) {
    save.run = { me, foes: shuffle(IDS.filter((i) => i !== me)).slice(0, 5), arenas: shuffle(PLACES).slice(0, 5), n: 0, throws: 0, hits: 0, self: 0, gone: 0, life: 0 };
    keep();
    versus();
  }
  async function versus() {
    mode = "run";
    const run = save.run, foe = run.foes[run.n], arena = run.arenas[run.n];
    leave();
    show("vs");
    $("vs-me").innerHTML = hero(run.me);
    $("vs-foe").innerHTML = hero(foe);
    $("vs-n").textContent = `Fight ${run.n + 1} of 5`;
    $("vs-t").textContent = CAST[foe].name;
    $("vs-bio").textContent = CAST[foe].bio;
    $("vs-place").textContent = T.ARENAS[arena].name;
    $("vs-joke").textContent = T.ARENAS[arena].joke;
    T.need(run.me, foe);
    await T.needArena(arena);
    if (screen === "vs" && save.run === run) game.setArena(arena); // the place appears behind the card
  }
  // Adds a finished fight to the run. Returns how many are won.
  function score(w) {
    const run = save.run;
    if (mode !== "run") return 0;
    const f = game.fighters[0];
    for (const k of ["throws", "hits", "self"]) run[k] += f.stats[k];
    if (w === 0) {
      run.gone += game.gone;
      run.life += f.life;
      run.n++;
    }
    const n = run.n;
    if (n === 5) {
      report = Object.assign({ record: !save.best || run.throws < save.best }, run);
      if (report.record) save.best = run.throws;
      save.run = null;
    }
    keep();
    return n;
  }
  async function showReport() {
    await T.need(`${report.me}-hero`);
    if (document.fonts && document.fonts.load) await Promise.all(["800 66px Rubik", "600 30px Rubik"].map((f) => document.fonts.load(f))).catch(() => {});
    const g = T.drawReport($("report"), report, game.arenaId), name = CAST[report.me].name;
    leave();
    show("report");
    $("report").setAttribute("aria-label", `Report card. ${g.rows.map((q) => `${q[0]}: ${q[1]}`).join(". ")}. ${report.throws} throws. ${g.remark}`);
    $("report-l").textContent = report.record ? `${report.throws} throws. Your best yet!` : `${report.throws} throws. Your best is ${save.best}.`;
    $("share-s").textContent = "";
    report.text = `Throwback Attack report card: ${name} beat 5 opponents in ${report.throws} throws.\n${g.rows.map((q) => `${q[0]}: ${q[1]}`).join("\n")}\nhttps://memoryleakgames.com/throwback-attack/`;
    report.file = null;
    $("save-pic").hidden = true;
    try { // opened from disk, browsers refuse to save a canvas with pictures on it
      $("report").toBlob((b) => { if (b) { report.file = new File([b], "throwback-attack-report-card.png", { type: "image/png" }); $("save-pic").hidden = false; } });
    } catch (e) { /* no picture to save */ }
  }
  $("share").onclick = async () => {
    const say = (t) => { $("share-s").textContent = t; };
    if (navigator.share && touch.matches) {
      const pic = report.file && navigator.canShare && navigator.canShare({ files: [report.file] });
      try { await navigator.share(pic ? { text: report.text, files: [report.file] } : { text: report.text }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(report.text); say("Copied. Paste it anywhere."); } catch (e) { say("Couldn't copy. Try Save picture."); }
  };
  $("save-pic").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(report.file);
    a.download = report.file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $("report-quit").onclick = home;
  $("report-new").onclick = () => startRun();

  // ---- choosing a figure: boxed figures on two shop shelves, and the one you're holding
  let picking = null; // { title, key, go, back, done }
  const pic = (id, kind) => `art/${id}-${kind}.webp?v=${T.V}`;
  function pick(p) { picking = p; packs(); show("pick"); }
  function packs() {
    const id = save[picking.key], c = CAST[id];
    const mini = (i) => `<button type="button" class="mini" data-id="${i}" aria-label="${CAST[i].name}"><img src="${pic(i, "mini")}" alt=""><i>${TEXT.prices[i]}</i></button>`;
    const row = (era, label) => `<div class="row ${era}"><b class="era">${label}</b>${IDS.filter((i) => CAST[i].era === era).map(mini).join("")}</div>`;
    if (!$("packs").childElementCount) $("packs").innerHTML = row("then", "Then") + row("now", "Now");
    for (const b of $("packs").querySelectorAll(".mini")) b.setAttribute("aria-pressed", b.dataset.id === id);
    $("pack").className = "pack";
    $("pack").innerHTML = `<img src="${pic(id, "box")}" style="background-image:url(${pic(id, "mini")})" alt="${c.name}, boxed. ${c.pack.join(". ")}."><span class="pop">${hero(id)}</span>`;
    $("pick-n").textContent = c.name;
    $("pick-b").textContent = c.bio;
    $("pick-w").innerHTML = T.SPECIALS[id].concat(T.REFILLS[id]).map((w) => `<li>${w.name}</li>`).join("");
    $("pick-t").textContent = picking.title;
    $("pick-go").textContent = picking.go;
  }
  $("packs").onclick = (e) => { const b = e.target.closest(".mini"); if (b) { save[picking.key] = b.dataset.id; sound.clack(); packs(); } };
  $("pick-any").onclick = () => { save[picking.key] = T.pickOf(IDS.filter((i) => i !== save[picking.key] && i !== (picking.key === "foe" && save.pick))); sound.clack(); packs(); };
  $("pick-go").onclick = () => { // out of the box, then on
    if ($("pack").classList.contains("open")) return;
    const p = picking;
    keep();
    sound.pick();
    $("pack").classList.add("open");
    $("pack").classList.toggle("calm", !save.shake);
    setTimeout(() => { if (screen === "pick" && picking === p && $("pack").classList.contains("open")) p.done(); }, 780);
  };
  $("pick-back").onclick = () => picking.back();

  const startRun = () => { mode = "run"; pick({ title: "Pick your figure", key: "pick", go: "Let's go", back: home, done: () => newRun(save.pick) }); };
  function choose(m) {
    mode = m;
    if (m === "two") { input.assign(0, null); input.assign(1, null); } // controllers are handed out on the first turns
    const first = () => pick({ title: m === "two" ? "Player 1" : "Pick your figure", key: "pick", go: "Next", back: home, done: second });
    const second = () => pick({ title: m === "two" ? "Player 2" : "Pick their figure", key: "foe", go: "Next", back: first, done: setup });
    $("setup-back").onclick = second;
    first();
  }

  // ---- choosing a place
  function setup() {
    $("places").innerHTML = ["any", ...PLACES].map((a) => `<button type="button" data-id="${a}" aria-pressed="${a === place}" ${a === "any" ? "" : `style="background-image:url(art/${a}-small.webp?v=${T.V})"`}><b>${a === "any" ? "Surprise me" : T.ARENAS[a].name}</b></button>`).join("");
    $("lv").hidden = mode === "two";
    $("levels").innerHTML = TEXT.levels.map((l, i) => `<button type="button" data-n="${i}" aria-pressed="${i === save.level}">${l[0]}</button>`).join("");
    $("level-tip").textContent = TEXT.levels[save.level][1];
    if (screen !== "setup") show("setup");
  }
  $("places").onclick = (e) => { const b = e.target.closest("button"); if (b) { place = b.dataset.id; sound.pick(); setup(); } };
  $("levels").onclick = (e) => { if (e.target.dataset.n) { save.level = +e.target.dataset.n; sound.pick(); setup(); } };
  $("setup-go").onclick = () => fight({ arena: place === "any" ? T.pickOf(PLACES) : place, me: save.pick, foe: save.foe, skill: mode === "two" ? null : T.LEVELS[save.level] });

  // ---- weapon menu
  function weapons() {
    if (game.state !== "aiming" || game.paused) return;
    const f = game.me, m = T.SHARED.length;
    const cell = (w, i) => `<button type="button" data-n="${i}" aria-pressed="${i === f.pick}" ${game.canUse(f, i) ? "" : "disabled"}><i class="pic" style="${T.thingStyle(w.id)}"></i><span><b>${w.name}</b><span class="facts">${facts(w)}</span><small>${w.tip}</small></span><em>${f.ammo[i] === Infinity ? "∞" : `×${f.ammo[i]}`}</em></button>`;
    const all = f.throws.map(cell);
    $("wgrid").innerHTML = `<div class="ws">${all.slice(0, m).join("")}</div><h3>Only ${f.name.replace("The", "the")} has these</h3><div class="ws sp">${all.slice(m).join("")}</div>`;
    game.held.clear();
    $("weapons").showModal();
    $("wgrid").querySelector("[aria-pressed=true]").focus();
  }
  $("wgrid").onclick = (e) => { const b = e.target.closest("button"); if (b) { game.choose(+b.dataset.n); $("weapons").close(); } };
  $("weapons-x").onclick = () => $("weapons").close();
  $("weapons").onclick = (e) => { if (e.target === $("weapons")) $("weapons").close(); };
  $("weapons").onclose = () => document.activeElement && document.activeElement.blur();
  $("weapon-btn").onclick = weapons;

  // ---- menu and help
  function menu(from) {
    back = from;
    $("menu-t").textContent = from === "fight" ? "Paused" : "How to play";
    $("menu-close").textContent = from === "fight" ? "Keep playing" : "Got it";
    $("menu-quit").hidden = from !== "fight";
    padKeys();
    options();
    show("menu");
  }
  function options() {
    $("mute").textContent = save.muted ? "Sound off" : "Sound on";
    $("mute").setAttribute("aria-pressed", save.muted);
    $("shake").innerHTML = ["Off", "On"].map((t, i) => `<button type="button" data-n="${i}" aria-pressed="${i === +save.shake}">${t}</button>`).join("");
    $("assist").innerHTML = TEXT.assist.map((t, i) => `<button type="button" data-n="${i}" aria-pressed="${i === save.assist}">${t}</button>`).join("");
  }
  // M and the Sound button change the Sound setting shared by every MemoryLeak game.
  const mute = () => MLI.settings.set({ sound: save.muted });
  $("assist").onclick = (e) => { if (e.target.dataset.n) { game.assist = save.assist = +e.target.dataset.n; keep(); options(); } };
  $("shake").onclick = (e) => { if (e.target.dataset.n) { save.shake = e.target.dataset.n === "1"; calm(); keep(); options(); } };
  $("mute").onclick = mute;
  $("menu-close").onclick = () => { show(back); if (document.activeElement) document.activeElement.blur(); };
  $("menu-quit").onclick = home;
  $("menu-btn").onclick = () => menu("fight");
  $("go-help").onclick = () => menu("title");
  $("go-run").onclick = () => (save.run ? versus() : startRun());
  $("go-new").onclick = startRun;
  $("go-quick").onclick = () => choose("quick");
  $("go-two").onclick = () => choose("two");
  $("vs-go").onclick = () => { const run = save.run; fight({ arena: run.arenas[run.n], me: run.me, foe: run.foes[run.n], skill: T.ladderSkill(run.n) }); };
  $("vs-quit").onclick = home;
  $("again").onclick = () => next();
  $("over-quit").onclick = () => { if (mode === "run") home(); else { leave(); choose(mode); } };
  if (document.documentElement.requestFullscreen) {
    $("full").hidden = false;
    $("full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  }

  // ---- controls
  for (const e of ["pointerdown", "touchend", "keydown"]) addEventListener(e, () => sound.unlock(), true);
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "KeyM") { if (!e.repeat) mute(); return; }
    if ($("weapons").open) { if (e.code === "KeyW") $("weapons").close(); return; }
    if ($("settings").open) return;
    // Esc is Back in menus and pause in a fight: js/input.js handles it (see pauseKey and the [data-ml-back] buttons).
    if (screen !== "fight") return;
    // Two players with their own devices: each one only moves on their own turn.
    if (mode === "two" && !allowed("kb", game.cur)) return;
    if (e.code === "KeyW") { e.preventDefault(); weapons(); return; }
    if (game.keyDown(e)) {
      e.preventDefault();
      if (mode === "two" && e.key !== "Shift") claim("kb", game.cur);
    }
  });
  addEventListener("keyup", (e) => game.keyUp(e));
  addEventListener("blur", () => game.held.clear());
  for (const b of document.querySelectorAll("[data-hold]")) {
    const code = `t_${b.dataset.hold}`;
    b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); game.hold(code, true); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => game.hold(code, false);
    b.oncontextmenu = (e) => e.preventDefault();
    b.onclick = (e) => { if (!e.detail) { game.hold(code, true); game.hold(code, false); } }; // keyboard and screen readers
  }
  $("fire").onclick = () => { if (game.state === "aiming" && !game.paused) game.fire(); $("fire").blur(); };
  const cv = $("game");
  let from = null;
  cv.onpointerdown = (e) => { if (game.state === "aiming" && screen === "fight") { from = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); } };
  cv.onpointermove = (e) => { if (from) { const k = Math.max(game.css, 0.6); game.drag((from[0] - e.clientX) / k, (from[1] - e.clientY) / k); } };
  cv.onpointerup = cv.onpointercancel = () => { from = null; };
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener("visibilitychange", () => { if (document.hidden && screen === "fight" && game.state !== "over") menu("fight"); });

  const fit = () => game.resize();
  addEventListener("resize", fit);
  addEventListener("orientationchange", () => setTimeout(fit, 250));
  if (/[?&]fps/.test(location.search)) { // open with ?fps to see the speed on a phone
    $("fps").hidden = false;
    setInterval(() => { $("fps").textContent = `${Math.round(1 / (game.avg || 1))} fps, ${game.canvas.width}px${game.lite ? ", lite" : ""}`; }, 400);
  }

  // ---- controllers, Settings and TV (studio standard; js/input.js is a copy of site/brand/input.js)
  // Controller: D-pad or left stick up/down = angle, left/right = power, bottom button = throw,
  // bumpers = previous/next weapon, top button = weapon menu, left trigger = tiny steps, Start = pause,
  // Select = how to play. Menus move with the D-pad; Back is the right button (or Esc).
  const MLI = window.ML.input;
  const input = MLI.create({
    players: 2,
    actions: { weapons: { keys: [], pad: [3] } },
    onPauseKey: pauseKey,
    onMenuBack() { const d = topDialog(); if (d) d.close(); },
  });
  T.input = input;
  const topDialog = () => ($("settings").open ? $("settings") : $("weapons").open ? $("weapons") : null);
  function pauseKey() {
    if (document.body.classList.contains("loading") || topDialog()) return;
    if (screen === "fight") { if (game.state !== "over") menu("fight"); } else if (screen === "menu" && back === "fight") $("menu-close").click();
  }

  // Two players: a device belongs to the player who first uses it on their turn. A player with no device
  // of their own can use any (one shared keyboard or controller). Once you have one, the other player's
  // device, or one not claimed yet while they have none, does nothing on your turn.
  const owner = (src) => (input.source(0) === src ? 0 : input.source(1) === src ? 1 : -1);
  function allowed(src, p) {
    const o = owner(src);
    if (o === p || !input.source(p)) return true;
    if (o !== -1) return false;
    return !!input.source(1 - p);
  }
  function claim(src, p) { if (owner(src) === -1 && !input.source(p)) input.assign(p, src); }

  // Settings shared by every MemoryLeak game: sound, volume, text size, motion, shake, swap, rumble.
  function openSettings() {
    $("settings-panel").replaceChildren(MLI.settingsPanel());
    $("settings").showModal();
    const first = $("settings-panel").querySelector("input:checked");
    if (first) first.focus();
    syncMenu();
  }
  for (const b of document.querySelectorAll("[data-settings]")) b.onclick = openSettings;
  $("settings-x").onclick = () => $("settings").close();
  $("settings").onclose = () => { syncMenu(); const b = screen !== "fight" && $(`s-${screen}`).querySelector("[data-settings]"); if (b) b.focus(); };
  const calm = () => { const s = MLI.settings.get(); game.calm = !save.shake || !s.shake; };
  function applySettings(s) {
    save.muted = !s.sound;
    sound.volume(s.volume);
    sound.mute(save.muted);
    calm();
    keep();
    options();
    // Large and TV text: the menus and the fight display are zoomed (TV: body text 1/30 of the screen height).
    const dz = s.text === "tv" ? Math.max(1.6, innerHeight / 30 / 16) : s.text === "large" ? 1.25 : 1;
    document.documentElement.style.setProperty("--ta-dz", dz.toFixed(2));
    // The wide cards (places, versus, report card) are about 880px across: zoom them only as far as fits.
    document.documentElement.style.setProperty("--ta-wide", Math.max(1, Math.min(dz, (innerWidth * 0.9) / 880)).toFixed(2));
    game.top = 54 * dz;
    fit();
  }
  try { // before the shared Settings, Throwback Attack had its own mute; carry it over once
    const shared = JSON.parse(localStorage.getItem("ml.settings") || "{}") || {};
    if (!("sound" in shared) && save.muted) MLI.settings.set({ sound: false });
  } catch (e) { /* storage off */ }
  MLI.settings.onChange(applySettings);
  addEventListener("resize", () => applySettings(MLI.settings.get()));

  // How to play names the buttons of the controller in use.
  function padKeys() {
    const b = (a) => `<b>${input.label(a, undefined, "pad")}</b>`;
    $("pad-keys").innerHTML = `<b>D-pad</b> or <b>left stick</b>: up and down for angle, left and right for power. ` +
      `${b("confirm")} throw, ${b("prev")} / ${b("next")} weapon, ${b("weapons")} weapon menu, hold ${b("fine")} for tiny steps, ${b("pause")} pause.`;
  }

  let lastMenu = null;
  function syncMenu() {
    const m = topDialog() || (screen === "fight" ? null : $(`s-${screen}`));
    if (m !== lastMenu) input.menu(m);
    lastMenu = m;
    return m;
  }
  const PAD_ACTS = ["up", "down", "left", "right", "confirm", "prev", "next", "weapons", "fine"];
  function releasePad() {
    for (const a of ["angleUp", "angleDown", "powerUp", "powerDown"]) game.hold(`p_${a}`, false);
    game.padFine = false;
  }
  // Runs every frame.
  function padFrame() {
    requestAnimationFrame(padFrame);
    input.update();
    const wasMenu = lastMenu, m = syncMenu();
    document.documentElement.classList.toggle("ml-pad", input.device() === "pad");
    if (MLI.tvHint()) { $("tv-tip").hidden = false; setTimeout(() => ($("tv-tip").hidden = true), 9000); }
    const pads = input.sources().filter((s) => s !== "kb");
    const hit = (a, list = pads) => list.some((s) => input.pressed(a, s));
    if (m === $("weapons") && hit("weapons")) { $("weapons").close(); return; }
    if (hit("help") && !topDialog()) { // Select: how to play (in a fight that is the pause menu)
      if (screen === "fight") pauseKey(); else if (screen === "title") menu("title"); else if (screen === "menu") $("menu-close").click();
      return;
    }
    // Gameplay only when no menu is open now or was open last frame, so the press that closed a menu doesn't throw.
    const f = game.me;
    if (m || wasMenu || game.state !== "aiming" || game.paused || !f || f.cpu) { releasePad(); return; }
    const p = game.cur;
    const mine = mode === "two" ? pads.filter((s) => allowed(s, p)) : pads;
    if (mode === "two") for (const s of mine) if (PAD_ACTS.some((a) => input.down(a, s))) claim(s, p);
    const held = (a) => mine.some((s) => input.down(a, s));
    game.hold("p_angleUp", held("up"));
    game.hold("p_angleDown", held("down"));
    game.hold("p_powerUp", held("right"));
    game.hold("p_powerDown", held("left"));
    game.padFine = held("fine");
    if (hit("prev", mine)) game.cycle(-1);
    if (hit("next", mine)) game.cycle(1);
    if (hit("weapons", mine)) { releasePad(); weapons(); }
    else if (hit("confirm", mine)) game.fire();
  }
  requestAnimationFrame(padFrame);

  game.hud = document.querySelector(".hud-bottom");
  applySettings(MLI.settings.get()); // also fits the canvas first, so the ground is painted at the right detail
  show("title");
  const opening = save.run ? save.run.arenas[save.run.n] : T.pickOf(PLACES);
  T.ready = Promise.all([T.needArena(opening), T.need("things", "fire")]).then(() => { if (!game.arena) game.setArena(opening); fit(); });
})();
