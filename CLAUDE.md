# Throwback Attack

Studio-wide rules (stack, look, palette, tone, git) are in `../CLAUDE.md`. This file adds game-specific detail.
Meant for repo `memoryleakgames/throwback-attack`, served from `main` at https://memoryleakgames.com/throwback-attack/,
so pushing to `main` publishes: ask first. `DESIGN.md` summarises the approved design; change it when the rules change.
A separate game from Block Lobbers: never change that repo from here.

**Status (6 Dec 2026):** playable food court slice with two figures, for the owner to judge before the other ten figures
and five arenas are made. The first, paper-craft version (12 characters, 6 arenas, ladder, report card) is commit `64290ef`;
bring its ladder, report card, arenas' jokes and throws back from there.

## Layout
Classic scripts sharing `window.TA`; load order arenas, writing, audio, toys, terrain, game, fx, render, main. Bump `V`
and every `?v=` in `index.html` with each release.
- `js/arenas.js` – arena blocks in world px. Must match the lists at the top of `tools/blender/ground.py`.
- `js/writing.js` – `T.CAST` (all 12 people), `T.CHATS` (call and reply openings) and `T.TEXT`.
- `js/toys.js` – loads `art/`, the shared weapons and specials (balance numbers), and puts a figure together from parts.
- `js/terrain.js` – 2px solid grid plus picture layers (far, core, face, litter) flattened into one. `loosen()` finds
  ground no longer joined to the bottom, which then falls. No pixel reads, so it works opened from disk.
- `js/game.js` – turns, flight, weapon behaviour, collapses and the computer (`T.LEVELS`). `fly()` is shared by real
  throws, the aim line and the computer, so they always agree.
- `js/fx.js` – explosions, rubble, camera, and the automatic drop in detail on slow devices.
- `js/render.js` – drawing. `js/main.js` – menus, controls, saving (localStorage `throwback-attack`).

## Making the art
Blender 4.5, run as `blender -b --factory-startup --python tools/blender/<file>.py -- <args>` (args in each file):
`toys.py` (figures in parts, throwables, rubble), `ground.py`, `fire.py` (a real gas simulation), `mall.py` (the poster
scene, then `tools/poster.py`). `tools/pack.py` turns the renders into `art/*.webp`.
`tools/toybox.html` is the approved still mock-up. Icons, `images/` and their makers still show the paper version.

## Worth knowing
- The world is 1600x900; figures are 118 tall. The bottom 26px never breaks, so nobody falls out.
- Add `?fps` to the address to see speed, canvas width and whether "lite" mode kicked in.
- `TA.game.step(1/120)` then `TA.game.render()` runs a fight by hand. `TA.ready` resolves when the art has loaded.
