# Throwback Attack

Studio-wide rules (stack, look, palette, tone, git) are in `../CLAUDE.md`. This file adds game-specific detail.
Repo `memoryleakgames/throwback-attack`, served from `main` at https://memoryleakgames.com/throwback-attack/,
so pushing to `main` publishes: ask first. `DESIGN.md` summarises the approved design; change it when the rules change.
A separate game from Block Lobbers: never change that repo from here.

**Status (6 Dec 2026):** live. New landscapes in all six playsets and boxed figures
on the picker are in. No walking, crates or replays (owner). An earlier paper-craft version is commit `64290ef`.

## Layout
Classic scripts sharing `window.TA`; load order arenas, writing, audio, toys, props, land, terrain, game, fx, render, card, main. Bump `V`
and every `?v=` in `index.html` with each release.
- `js/arenas.js` – each place's ground style, landscape shapes, props and joke. The marked part must stay valid JSON: `tools/pack.py` reads it.
- `js/writing.js` – `T.CAST` (all 12 people), `T.CHATS` (call and reply openings) and `T.TEXT`.
- `js/toys.js` – loads `art/` as each fight needs it (`T.need`), the shared weapons and specials (balance numbers), and puts a figure together from parts.
- `js/land.js` – makes up a landscape for every fight: fills the 2px grid, then paints what the grid says. Things with writing on them
  are never mirrored (`TURNS`). A place with several shapes also mixes two, or makes one up ("wild"). `js/props.js` is made by `tools/pack.py`.
- `js/terrain.js` – 2px solid grid plus picture layers (far, core, face, litter) flattened into one. `loosen()` finds
  ground no longer joined to the bottom, which then falls. No pixel reads, so it works opened from disk.
- `js/game.js` – turns, flight, weapon behaviour, collapses and the computer (`T.LEVELS`). `fly()` is shared by real
  throws, the aim line and the computer, so they always agree.
- `js/fx.js` – explosions, rubble, camera, and the automatic drop in detail on slow devices.
- `js/render.js` – drawing. `js/card.js` – the report card. `js/main.js` – menus, the run, controls, saving (localStorage `throwback-attack`).

## Making the art
Blender 4.5, run as `blender -b --factory-startup --python tools/blender/<file>.py -- <args>` (args in each file):
`toys.py` (figures in parts, throwables, rubble; ten figures and all their specials are in `cast.py`, helpers in
`toykit.py`), `boxes.py` (the toy boxes, through `toys.py`; run `node tools/boxes.js <folder>/toys` first, and again if a name, box joke or weapon changes), `land.py` (the backyard) and `sets.py` (the other five): walls, insides, top edges and buried props, `fire.py` (a real gas simulation), `mall.py` and `scenes.py`
(the poster scenes; run `tools/poster.py` on each result). `tools/pack.py <folder>` turns a folder with toys/, land/, fire/ and posters/ in it into `art/*.webp`. `tools/make_images.py` makes the icons and preview images from `art/`.

## Worth knowing
- The world is 1600x900; figures are 84 tall. The bottom 26px never breaks, so nobody falls out.
- Windows "Animation effects" is off on the owner's PC, so browsers there ask for reduced motion. That only sets the starting value of
  the "Big shakes" switch (shake, flash, slow motion); idles and wind always show.
- Wind is the same for both players, then changes. `T.drift` says which things it moves; `T.windOn` and `T.harm` are what the menu shows.
- The camera slides up (`rise` in `js/fx.js`) when someone in a deep hole would be behind the controls.
- Add `?fps` to the address to see speed, canvas width and whether "lite" mode kicked in.
- `TA.game.step(1/120)` then `TA.game.render()` runs a fight by hand. `TA.ready` resolves when the art has loaded.
- Controllers, Settings and TV (studio standard, Dec 2026): `js/input.js` is a copy of the studio helper (master
  `site/brand/input.js`; never load it from /brand/). Controller: D-pad/left stick up-down = angle, left-right = power,
  bottom button = throw, bumpers = weapon, top button = weapon menu, left trigger = tiny steps, Start = pause,
  Select = how to play. Esc/Back in menus presses the `[data-ml-back]` button; Esc/P/Start in a fight pauses.
  In 2-player mode a device belongs to the player who first uses it on their turn (`allowed`/`claim` in main.js).
  Sound, volume, text size, motion, screen shake, swap and rumble are the shared settings (`ml.settings`); the
  game's own "Big shakes" switch stays, and either one off means calm. Large/TV text zooms the frame (`--ta-dz`,
  wide cards `--ta-wide`) and `game.top` keeps heads clear of the bigger life cards.
