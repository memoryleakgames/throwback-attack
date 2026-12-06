// Arenas. tools/pack.py reads the JSON between the two markers, so keep it valid JSON.
// A landscape is made up for each fight (js/land.js): style = how the ground is cut, land = shapes it may start from,
// rooms = most holes cut through it (blocks only), props = giant things to bury in it. The world is 1600 x 900.
(function () {
  "use strict";
  const T = (window.TA = window.TA || {});
  T.W = 1600;
  T.H = 900;
  T.ARENAS = /*json*/ {
    "mall": { "name": "The food court", "joke": "Everything is closed except the pretzel place. The pretzel place will outlive us all.", "tune": [0, 4, 7, 4, 9, 7],
      "style": "block", "land": ["terraces", "tower", "canyon", "stairs"], "rooms": 3, "props": ["pretzel", "burger", "fries", "bigcup", "cone"] },
    "bedroom": { "name": "Your old bedroom", "joke": "Your parents turned it into a home gym. About a week after you left.", "tune": [0, 3, 7, 10, 7, 3, 0, 7],
      "style": "soft", "land": ["valley", "peak", "twin", "waves"], "props": ["lavalamp", "books", "gamepad", "piggy", "dino"] },
    "yard": { "name": "The backyard", "joke": "The hose water tastes like pennies and freedom.", "tune": [0, 2, 4, 7, 9, 7, 4, 7],
      "style": "earth", "land": ["valley", "peak", "twin", "gorge", "steps"], "props": ["gnome", "pot", "sneaker", "can", "tennis"] },
    "rink": { "name": "The roller rink", "joke": "Couples skate only. Everyone else, please lean on the wall and look at your shoes.", "tune": [0, 0, 7, 5, 3, 5, 7, 12],
      "style": "curve", "land": ["bowl", "pipes", "waves", "ramp"], "props": ["gumball", "discoball", "arcade", "slush", "quad"] },
    "gym": { "name": "The school gym", "joke": "Smells exactly the same. Nobody has ever found the source.", "tune": [7, 7, 7, 4, 7, 12, 7, 4],
      "style": "block", "land": ["bleachers", "blocks", "pyramid", "wall"], "rooms": 1, "props": ["basketball", "trophy", "safetycone", "vault", "dumbbell"] },
    "office": { "name": "The open office", "joke": "There is a ping-pong table. Using it has been noted.", "tune": [0, 4, 7, 4, 9, 7, 4, 2],
      "style": "block", "land": ["cubicles", "towers", "canyon", "desks"], "rooms": 2, "props": ["mug", "stapler", "notes", "deskphone", "duck"] }
  } /*end*/;
})();
