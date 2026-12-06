// Writes the words for the toy boxes, taken from the game: node tools/boxes.js <folder>/toys
const fs = require("fs"), path = require("path");
global.window = { TA: {} };
global.Image = function () {};
for (const f of ["arenas", "writing", "toys"]) eval(fs.readFileSync(path.join(__dirname, `../js/${f}.js`), "utf8"));
const T = window.TA, out = {};
for (const [id, c] of Object.entries(T.CAST)) out[id] = { name: c.name, era: c.era, pack: c.pack, things: T.SPECIALS[id].concat(T.REFILLS[id]).map((w) => w.id) };
fs.writeFileSync(path.join(process.argv[2], "boxes.json"), JSON.stringify(out));
