// Menus, controls, the on-screen display and saving.
(function () {
  "use strict";
  const T = window.TA, { sound, TEXT, CAST } = T;
  const $ = (id) => document.getElementById(id);
  const KEY = "throwback-attack";
  const save = { assist: 1, level: 0, muted: false, pick: "skater" };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* private mode */ }
  if (!T.FIGURES.includes(save.pick)) save.pick = "skater";
  if (!TEXT.levels[save.level]) save.level = 0;
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
  const bodyIs = (k, on) => document.body.classList.toggle(k, on);
  const touch = matchMedia("(pointer: coarse)");

  let two = false, screen = "title", back = "title", starter = 0, overTimer = 0;

  const game = (T.game = new T.Game($("game"), {
    banner(f) {
      $("turn").textContent = f.cpu ? "Their turn" : two ? `Player ${f.i + 1}'s turn` : "Your turn";
      $("live").textContent = $("turn").textContent;
    },
    change: hud,
    over(w) {
      const f = game.fighters[w], won = two || w === 0;
      overTimer = setTimeout(() => {
        $("over-t").textContent = two ? `${f.name} wins!` : won ? "You win!" : "You lose!";
        $("over-l").textContent = T.pickOf(won ? TEXT.won : TEXT.lost);
        show("over");
      }, 3600);
      if (won) sound.win(); else sound.lose();
    },
    say(t) { $("live").textContent = t; },
  }));
  game.assist = save.assist;
  sound.muted = save.muted;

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
    set($("w-ammo"), n === Infinity ? "∞" : `×${n}`);
    if ($("w-pic").dataset.id !== w.id) { $("w-pic").dataset.id = w.id; $("w-pic").style.cssText = T.thingStyle(w.id); }
    set($("angle"), `${Math.round(f.angle)}°`);
    set($("power"), String(Math.round(f.power)));
    $("pfill").style.width = `${f.power}%`;
    bodyIs("wait", game.state !== "aiming");
    bodyIs("p2-turn", game.cur === 1);
  }

  function show(name) {
    screen = name;
    for (const s of ["title", "pick", "over", "menu"]) $(`s-${s}`).hidden = s !== name;
    bodyIs("on-menu", name !== "fight");
    bodyIs("on-title", name === "title");
    game.paused = name === "menu";
    if ($("weapons").open) $("weapons").close();
    const b = name !== "fight" && $(`s-${name}`).querySelector(".primary");
    if (b && !touch.matches) b.focus({ preventScroll: true });
  }

  function fight() {
    clearTimeout(overTimer);
    const other = T.FIGURES.find((i) => i !== save.pick);
    keep();
    show("fight");
    game.start("mall", [{ id: save.pick, name: CAST[save.pick].name, cpu: null }, { id: other, name: CAST[other].name, cpu: two ? null : T.LEVELS[save.level] }], starter);
    $("place").textContent = game.arena.name;
    starter = 1 - starter;
  }
  function leave() {
    clearTimeout(overTimer);
    game.stop();
    game.setArena("mall");
  }

  // ---- choosing a figure: toy packs on a shelf
  function packs() {
    $("packs").innerHTML = T.FIGURES.map((id) => {
      const c = CAST[id];
      return `<button type="button" class="pack ${c.era}" data-id="${id}" aria-pressed="${id === save.pick}"><span class="hook"></span>
        <b class="era">${c.era === "then" ? "Then" : "Now"}</b><strong>${c.name}</strong>
        <span class="blister"><img src="art/${id}-hero.webp?v=${T.V}" alt=""></span>
        <span class="info"><span class="bio">${c.bio}</span><span class="with">${T.SPECIALS[id].map((w) => `<i style="${T.thingStyle(w.id)}" title="${w.name}"></i>`).join("")}</span><span class="perks">${c.pack.map((p) => `<span>${p}</span>`).join("")}</span></span></button>`;
    }).join("");
    $("pick-t").textContent = two ? "Player 1, pick a side" : "Pick a side";
    $("levels").hidden = two;
    $("levels").innerHTML = TEXT.levels.map((l, i) => `<button type="button" data-n="${i}" aria-pressed="${i === save.level}">${l[0]}</button>`).join("");
    $("level-tip").textContent = two ? "Player 2 gets the other one. Take turns on this device." : TEXT.levels[save.level][1];
  }
  $("packs").onclick = (e) => { const b = e.target.closest(".pack"); if (b) { save.pick = b.dataset.id; sound.clack(); packs(); } };
  $("levels").onclick = (e) => { if (e.target.dataset.n) { save.level = +e.target.dataset.n; sound.pick(); packs(); } };
  const choose = (n) => { two = n; packs(); show("pick"); };

  // ---- weapon menu
  function weapons() {
    if (game.state !== "aiming" || game.paused) return;
    const f = game.me, m = T.SHARED.length;
    const cell = (w, i) => `<button type="button" data-n="${i}" aria-pressed="${i === f.pick}" ${f.ammo[i] > 0 ? "" : "disabled"}><i class="pic" style="${T.thingStyle(w.id)}"></i><span><b>${w.name}</b><small>${w.tip}</small></span><em>${f.ammo[i] === Infinity ? "∞" : `×${f.ammo[i]}`}</em></button>`;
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
    options();
    show("menu");
  }
  function options() {
    $("mute").textContent = save.muted ? "Sound off" : "Sound on";
    $("mute").setAttribute("aria-pressed", save.muted);
    $("assist").innerHTML = TEXT.assist.map((t, i) => `<button type="button" data-n="${i}" aria-pressed="${i === save.assist}">${t}</button>`).join("");
  }
  const mute = () => { save.muted = !save.muted; sound.mute(save.muted); keep(); options(); };
  $("assist").onclick = (e) => { if (e.target.dataset.n) { game.assist = save.assist = +e.target.dataset.n; keep(); options(); } };
  $("mute").onclick = mute;
  $("menu-close").onclick = () => { show(back); if (document.activeElement) document.activeElement.blur(); };
  $("menu-quit").onclick = () => { leave(); show("title"); };
  $("menu-btn").onclick = () => menu("fight");
  $("go-help").onclick = () => menu("title");
  $("go-one").onclick = () => choose(false);
  $("go-two").onclick = () => choose(true);
  $("pick-back").onclick = () => show("title");
  $("pick-go").onclick = fight;
  $("again").onclick = fight;
  $("over-quit").onclick = () => { leave(); choose(two); };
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
    if (e.key === "Escape") {
      if (screen === "fight") { if (game.state !== "over") menu("fight"); } else if (screen === "menu") show(back); else if (screen === "pick") show("title");
      return;
    }
    if (screen !== "fight") return;
    if (e.code === "KeyW") { e.preventDefault(); weapons(); return; }
    if (game.keyDown(e)) e.preventDefault();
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

  fit(); // first, so the ground is painted at the right detail
  show("title");
  T.ready = T.loadArt().then(() => { game.setArena("mall"); fit(); });
})();
