// Arenas. Every number here is world px and must match tools/blender/ground.py, which draws the same blocks.
(function () {
  "use strict";
  const T = (window.TA = window.TA || {});
  T.W = 1600;
  T.H = 900;

  T.ARENAS = {
    mall: {
      name: "The Food Court", art: "mall", tune: [0, 4, 7, 4, 9, 7],
      ground: [[0, 668, 300], [300, 692, 340], [640, 716, 320], [960, 692, 410], [1370, 668, 230]], // x, top, width
      slabs: [[0, 470, 350], [660, 522, 260], [1110, 402, 490]], // 48 thick
      pillars: [[70, 518, 150], [250, 518, 150], [772, 570, 146], [1200, 450, 242], [1480, 450, 218]], // x, top, height; 36 wide
      spawns: [[[200, 400], [470, 600]], [[1340, 340], [1040, 600]]], // [x, look for a floor below y], two choices a side
    },
  };
})();
