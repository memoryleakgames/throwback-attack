# Throwback Attack

Studio-wide rules (stack, look, palette, tone, git) are in `../CLAUDE.md`. This file adds game-specific detail.
Meant for repo `memoryleakgames/throwback-attack`, served from `main` at https://memoryleakgames.com/throwback-attack/,
so pushing to `main` publishes: ask first. `DESIGN.md` summarises the approved design; change it when the rules change.
A separate game from Block Lobbers: never change that repo from here.

**Status (6 Dec 2026):** complete (12 figures, 6 arenas, run, quick match, 2 players), waiting for the owner's OK to
publish. An earlier paper-craft version is commit `64290ef`.

## Layout
Classic scripts sharing `window.TA`; load order arenas, writing, audio, toys, terrain, game, fx, render, card, main. Bump `V`
and every `?v=` in `index.html` with each release.
- `js/arenas.js` – arenas: blocks, spawns, jokes. The marked part must stay valid JSON, because `tools/blender/ground.py`
  and `tools/pack.py` read it. Change a block and its ground must be rendered again.
- `js/writing.js` – `T.CAST` (all 12 people), `T.CHATS` (call and reply openings) and `T.TEXT`.
- `js/toys.js` – loads `art/` as each fight needs it (`T.need`), the shared weapons and specials (balance numbers), and puts a figure together from parts.
- `js/terrain.js` – 2px solid grid plus picture layers (far, core, face, litter) flattened into one. `loosen()` finds
  ground no longer joined to the bottom, which then falls. No pixel reads, so it works opened from disk.
- `js/game.js` – turns, flight, weapon behaviour, collapses and the computer (`T.LEVELS`). `fly()` is shared by real
  throws, the aim line and the computer, so they always agree.
- `js/fx.js` – explosions, rubble, camera, and the automatic drop in detail on slow devices.
- `js/render.js` – drawing. `js/card.js` – the report card. `js/main.js` – menus, the run, controls, saving (localStorage `throwback-attack`).

## Making the art
Blender 4.5, run as `blender -b --factory-startup --python tools/blender/<file>.py -- <args>` (args in each file):
`toys.py` (figures in parts, throwables, rubble; ten figures and all their specials are in `cast.py`, helpers in
`toykit.py`), `ground.py` (each arena's look is in `SKINS`), `fire.py` (a real gas simulation), `mall.py` and `scenes.py`
(the poster scenes; run `tools/poster.py` on each result). `tools/pack.py <folder>` turns a folder with toys/, ground/,
fire/ and posters/ in it into `art/*.webp`. `tools/make_images.py` makes the icons and preview images from `art/`.

## Worth knowing
- The world is 1600x900; figures are 118 tall. The bottom 26px never breaks, so nobody falls out.
- Add `?fps` to the address to see speed, canvas width and whether "lite" mode kicked in.
- `TA.game.step(1/120)` then `TA.game.render()` runs a fight by hand. `TA.ready` resolves when the art has loaded.
