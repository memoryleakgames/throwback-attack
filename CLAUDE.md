# Throwback Attack

Studio-wide rules (stack, look, palette, tone, git) are in `../CLAUDE.md`. This file adds game-specific detail.
Meant for repo `memoryleakgames/throwback-attack`, served from `main` at https://memoryleakgames.com/throwback-attack/,
so pushing to `main` publishes: ask first. `DESIGN.md` summarises the approved design; change it when the rules change.
A separate game from Block Lobbers: never change that repo from here.

## Layout
Classic scripts sharing `window.TA`; load order paper, writing, audio, terrain, fighters, throws, arenas, game, render,
card, main. Bump the `?v=` on every asset in `index.html` with each release.
- `js/paper.js` – paper-craft drawing helpers (sheet, cutout, stamp, letters, tape, fibres, corrugated).
- `js/writing.js` – `T.CAST` (names, bios, throws, lines) and `T.TEXT` (all other copy).
- `js/audio.js` – synthesized sound, with the iPhone unlock.
- `js/terrain.js` – three layers torn together (shadow, corrugated core, coloured face) and a 2px collision grid.
- `js/fighters.js`, `js/throws.js`, `js/arenas.js` – the art. `T.KINDS` in throws.js holds behaviour and balance numbers.
- `js/game.js` – turns, flight, throw behaviours, props and the computer opponent (`T.LEVELS`, `T.ladderSkill`).
  `fly()` is shared by real throws, the aim line and the computer, so they always agree.
- `js/render.js` – draws a fight. `js/card.js` – thumbnails, versus picture, report card, grades, link preview.
- `js/main.js` – menus, the run, sharing, controls, layout, saving (localStorage `throwback-attack`).
- `tools/cast.html`, `throws.html`, `arenas.html` – art check sheets; `mock.html` – the design mock-up;
  `shot.sh` – screenshots a page; `make_images.py` – renders `images/social-card.png`, `images/home-card.png`, `icons/`.

## Worth knowing
- The world is 1120x630. `FLOOR` is the box lip and can't be torn, so nobody falls out.
- Body classes pick the layout: `side` (wide, short screens: controls either side), `under`, `tall` (portrait).
- Pictures with writing on them are never mirrored (`WORDY` in render.js).
- `T.game` is exposed for testing: `TA.game.step(1/120)` then `TA.game.render()` runs a fight by hand.
