// Arenas, in world px. tools/blender/ground.py reads the JSON between the two markers, so keep it valid JSON.
// ground: [x, top, width]. slabs: [x, top, width], 48 thick. pillars: [x, top, height], 36 wide. Even numbers only.
// spawns: two choices a side, each [x, look for a floor below y]. Nothing a figure stands on is higher than y 402.
(function () {
  "use strict";
  const T = (window.TA = window.TA || {});
  T.W = 1600;
  T.H = 900;
  T.ARENAS = /*json*/ {
    "mall": { "name": "The food court", "joke": "Everything is closed except the pretzel place. The pretzel place will outlive us all.", "tune": [0, 4, 7, 4, 9, 7],
      "ground": [[0, 668, 300], [300, 692, 340], [640, 716, 320], [960, 692, 410], [1370, 668, 230]],
      "slabs": [[0, 470, 350], [660, 522, 260], [1110, 402, 490]],
      "pillars": [[70, 518, 150], [250, 518, 150], [772, 570, 146], [1200, 450, 242], [1480, 450, 218]],
      "spawns": [[[200, 400], [470, 600]], [[1340, 340], [1040, 600]]] },
    "bedroom": { "name": "Your old bedroom", "joke": "Your parents turned it into a home gym. About a week after you left.", "tune": [0, 3, 7, 10, 7, 3, 0, 7],
      "ground": [[0, 692, 420], [420, 668, 360], [780, 692, 420], [1200, 716, 400]],
      "slabs": [[0, 420, 330], [560, 500, 420], [1270, 440, 330]],
      "pillars": [[30, 468, 224], [262, 468, 224], [620, 548, 120], [900, 548, 144], [1310, 488, 228], [1520, 488, 228]],
      "spawns": [[[160, 360], [420, 600]], [[1440, 380], [1120, 600]]] },
    "yard": { "name": "The backyard", "joke": "The hose water tastes like pennies and freedom.", "tune": [0, 2, 4, 7, 9, 7, 4, 7],
      "ground": [[0, 640, 260], [260, 676, 240], [500, 712, 560], [1060, 676, 260], [1320, 632, 280]],
      "slabs": [[170, 452, 250], [600, 486, 360], [1240, 420, 240]],
      "pillars": [[220, 500, 140], [360, 500, 176], [640, 534, 178], [884, 534, 178], [1342, 468, 164]],
      "spawns": [[[300, 400], [90, 580]], [[1360, 360], [1150, 600]]] },
    "rink": { "name": "The roller rink", "joke": "Couples skate only. Everyone else, please lean on the wall and look at your shoes.", "tune": [0, 0, 7, 5, 3, 5, 7, 12],
      "ground": [[0, 660, 220], [220, 684, 200], [420, 708, 760], [1180, 684, 200], [1380, 660, 220]],
      "slabs": [[0, 440, 260], [500, 520, 600], [1340, 440, 260]],
      "pillars": [[40, 488, 172], [170, 488, 172], [540, 568, 140], [782, 568, 140], [1024, 568, 140], [1394, 488, 172], [1520, 488, 172]],
      "spawns": [[[130, 380], [350, 600]], [[1470, 380], [1250, 600]]] },
    "gym": { "name": "The school gym", "joke": "Smells exactly the same. Nobody has ever found the source.", "tune": [7, 7, 7, 4, 7, 12, 7, 4],
      "ground": [[0, 596, 160], [160, 632, 160], [320, 668, 160], [480, 704, 640], [1120, 668, 160], [1280, 632, 160], [1440, 596, 160]],
      "slabs": [[0, 410, 230], [620, 470, 360], [1370, 410, 230]],
      "pillars": [[60, 458, 138], [660, 518, 186], [904, 518, 186], [1504, 458, 138]],
      "spawns": [[[110, 360], [400, 600]], [[1490, 360], [1200, 600]]] },
    "office": { "name": "The open office", "joke": "There is a ping-pong table. Using it has been noted.", "tune": [0, 4, 7, 4, 9, 7, 4, 2],
      "ground": [[0, 700, 520], [520, 676, 560], [1080, 700, 520]],
      "slabs": [[60, 528, 300], [180, 402, 240], [700, 500, 220], [1180, 440, 420]],
      "pillars": [[90, 576, 124], [300, 576, 124], [230, 450, 78], [320, 450, 78], [730, 548, 128], [854, 548, 128], [1220, 488, 212], [1520, 488, 212]],
      "spawns": [[[300, 360], [460, 600]], [[1400, 380], [1010, 600]]] }
  } /*end*/;
})();
