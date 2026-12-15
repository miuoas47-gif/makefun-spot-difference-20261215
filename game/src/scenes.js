// scenes.js — the five paintings of the Twinlight Atelier.
// Every scene is painted twice from the same code: once as the original
// (twin = false) and once as its twin (twin = true). The twin quietly
// changes exactly the spots listed in `diffs`; everything else is drawn
// by identical instructions, so the two panels can never drift apart
// anywhere the player is not meant to look.

export const PANEL_W = 560;
export const PANEL_H = 420;

// A tiny painter vocabulary shared by all five scenes. Keeping the
// primitives here means each scene reads as a list of things in a place,
// not as raw canvas calls.
export function painter(ctx) {
  const g = {
    ctx,
    sky(stops) {
      const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
      for (const [at, color] of stops) grad.addColorStop(at, color);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    },
    circ(x, y, r, fill) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
    },
    ring(x, y, r, stroke, width = 3) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
    },
    ell(x, y, rx, ry, fill, rot = 0) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
    },
    rect(x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); },
    rrect(x, y, w, h, r, fill) {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = fill; ctx.fill();
    },
    poly(points, fill) {
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    },
    line(x1, y1, x2, y2, stroke, width = 3, cap = 'round') {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = cap; ctx.stroke();
    },
    curve(points, stroke, width = 3) {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length - 1; i++) {
        const mx = (points[i][0] + points[i + 1][0]) / 2;
        const my = (points[i][1] + points[i + 1][1]) / 2;
        ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
      }
      ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
      ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
    },
    star(x, y, r, fill, points = 5) {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const rad = i % 2 ? r * 0.45 : r;
        const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
        const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    },
    cloud(x, y, s, fill) {
      g.ell(x, y, 34 * s, 15 * s, fill);
      g.ell(x - 24 * s, y + 5 * s, 24 * s, 11 * s, fill);
      g.ell(x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
      g.ell(x + 2 * s, y - 10 * s, 22 * s, 13 * s, fill);
    },
    glow(x, y, r, color) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    },
    text(str, x, y, size, fill, align = 'center', font = 'Georgia, serif') {
      ctx.fillStyle = fill;
      ctx.font = `700 ${size}px ${font}`;
      ctx.textAlign = align; ctx.textBaseline = 'middle';
      ctx.fillText(str, x, y);
    },
  };
  return g;
}

// Deterministic pseudo-random scatter (stars, snow, bubbles) so both
// panels — and every repaint — place every speck identically.
export function scatter(seed, count, x0, y0, x1, y1) {
  const out = [];
  let s = seed >>> 0;
  const next = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < count; i++) {
    out.push([x0 + next() * (x1 - x0), y0 + next() * (y1 - y0), next()]);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Scene 1 — Harbor Dawn (7 differences, the gentle opener)           */
/* ------------------------------------------------------------------ */
function paintHarbor(g, twin) {
  g.sky([[0, '#7fb2d9'], [0.45, '#f6c98b'], [0.72, '#f9e3b8'], [1, '#f9e3b8']]);
  // the sun — difference: it wears a face in the original only
  g.glow(452, 78, 86, 'rgba(255,214,120,.55)');
  g.circ(452, 78, 31, '#ffd166');
  g.ring(452, 78, 31, '#f2a541', 3);
  if (!twin) {
    g.circ(442, 73, 3.4, '#8a5a12'); g.circ(462, 73, 3.4, '#8a5a12');
    g.curve([[441, 86], [452, 93], [463, 86]], '#8a5a12', 3);
    g.circ(434, 83, 5, 'rgba(244,140,90,.65)'); g.circ(470, 83, 5, 'rgba(244,140,90,.65)');
  }
  g.cloud(120, 62, 1, 'rgba(255,251,240,.92)');
  g.cloud(300, 44, 0.75, 'rgba(255,251,240,.8)');
  g.cloud(508, 150, 0.7, 'rgba(255,244,224,.75)');
  // gulls — difference: the middle gull is missing from the twin
  const gull = (x, y, s) => {
    g.curve([[x - 13 * s, y], [x - 4 * s, y - 7 * s], [x, y]], '#33566b', 2.6);
    g.curve([[x, y], [x + 4 * s, y - 7 * s], [x + 13 * s, y]], '#33566b', 2.6);
  };
  gull(168, 104, 1); gull(232, 78, 0.8); gull(352, 116, 0.9);
  if (!twin) gull(202, 132, 0.7);
  // distant headland + sea
  g.poly([[0, 238], [150, 196], [300, 228], [560, 206], [560, 262], [0, 262]], '#5d7f8c');
  const sea = g.ctx.createLinearGradient(0, 248, 0, 420);
  sea.addColorStop(0, '#3d8fa8'); sea.addColorStop(1, '#1d5d78');
  g.ctx.fillStyle = sea; g.ctx.fillRect(0, 248, PANEL_W, 172);
  g.ell(452, 286, 46, 7, 'rgba(255,209,102,.5)');
  g.ell(452, 312, 34, 5, 'rgba(255,209,102,.38)');
  g.ell(452, 338, 24, 4, 'rgba(255,209,102,.3)');
  for (const [x, y, k] of scatter(11, 26, 12, 262, 548, 404)) {
    g.curve([[x, y], [x + 9, y - 3.5], [x + 18, y]], 'rgba(255,255,255,.4)', 2);
    void k;
  }
  // lighthouse on its rocks — difference: one red band is painted out
  g.poly([[34, 330], [74, 286], [128, 292], [156, 330], [150, 352], [44, 352]], '#5b4a52');
  g.poly([[52, 330], [84, 300], [118, 304], [138, 330]], '#6e5a63');
  g.poly([[76, 292], [82, 168], [110, 168], [116, 292]], '#fdf6e9');
  g.poly([[78.5, 262], [80, 232], [112, 232], [113.5, 262]], '#e4572e');
  if (!twin) g.poly([[80.6, 212], [81.6, 190], [110.4, 190], [111.4, 212]], '#e4572e');
  g.rect(88, 244, 15, 20, '#33566b'); g.ring(95.5, 254, 8, '#f2a541', 2);
  g.rect(78, 152, 36, 18, '#33566b');
  g.circ(96, 161, 7, '#ffe9a8');
  g.poly([[72, 152], [96, 128], [120, 152]], '#c73e1d');
  g.circ(96, 126, 4, '#c73e1d');
  // harbour houses along the quay
  const house = (x, w, h, wall, roof) => {
    g.rect(x, 330 - h, w, h, wall);
    g.poly([[x - 5, 330 - h], [x + w / 2, 330 - h - 24], [x + w + 5, 330 - h]], roof);
  };
  house(168, 62, 58, '#f4e3c2', '#b4552d');
  house(238, 54, 46, '#e8b4a0', '#7c4a63');
  // difference: this cottage window is lit in the original, dark in the twin
  g.rrect(186, 292, 22, 26, 3, twin ? '#33566b' : '#ffd166');
  g.line(197, 292, 197, 318, '#8a5a2b', 3); g.line(186, 305, 208, 305, '#8a5a2b', 3);
  g.rrect(254, 300, 16, 20, 3, '#ffd166');
  g.rect(300, 306, 40, 24, '#d9c8a8');
  g.poly([[296, 306], [320, 288], [344, 306]], '#5d7f8c');
  g.rect(0, 330, PANEL_W, 14, '#8a6a48');
  for (let x = 8; x < PANEL_W; x += 34) g.line(x, 330, x, 344, '#6e5233', 3);
  // big sailboat — difference: the sail changes colour
  g.line(316, 356, 316, 252, '#5e3c17', 4);
  g.poly([[322, 258], [322, 344], [376, 344]], twin ? '#7fd1c4' : '#fdf6e9');
  g.poly([[310, 268], [310, 344], [272, 344]], '#f6c98b');
  g.poly([[316, 252], [316, 232], [340, 242]], twin ? '#fdf6e9' : '#e4572e');
  g.poly([[258, 352], [388, 352], [368, 378], [278, 378]], '#7c4a2d');
  g.rect(258, 346, 130, 8, '#a9713f');
  g.circ(300, 365, 6, '#ffd166'); g.circ(326, 365, 6, '#ffd166'); g.circ(352, 365, 6, '#ffd166');
  // little rowing boat with a fisherman
  g.poly([[404, 384], [478, 384], [462, 404], [420, 404]], '#2a9d8f');
  g.circ(438, 362, 9, '#f2c49b');
  g.ell(438, 354, 13, 5, '#e9b44c');
  g.poly([[428, 384], [432, 370], [446, 370], [450, 384]], '#33566b');
  g.line(446, 374, 486, 352, '#5e3c17', 3);
  g.line(486, 352, 486, 378, 'rgba(255,255,255,.75)', 1.6);
  g.circ(486, 382, 3.4, '#e4572e');
  // buoy — difference: striped in the original, plain in the twin
  g.ell(516, 398, 20, 5, 'rgba(255,255,255,.35)');
  g.poly([[504, 396], [528, 396], [522, 366], [510, 366]], twin ? '#e4572e' : '#fdf6e9');
  if (!twin) { g.rect(507, 380, 18, 7, '#e4572e'); g.rect(510, 368, 12, 6, '#e4572e'); }
  g.circ(516, 360, 5, '#ffd166');
  // crates and barrels on the quay
  g.rect(28, 356, 34, 30, '#b07f45'); g.line(28, 356, 62, 386, '#8a5a2b', 3); g.line(62, 356, 28, 386, '#8a5a2b', 3);
  g.rrect(70, 352, 26, 36, 7, '#7c4a2d'); g.line(70, 364, 96, 364, '#5e3c17', 3); g.line(70, 377, 96, 377, '#5e3c17', 3);
  g.ring(150, 376, 13, '#d9c8a8', 5); g.ring(150, 376, 7, '#c9b184', 4);
}

const harbor = {
  id: 'harbor',
  name: 'Harbor Dawn',
  sub: 'A sleepy quay, a smiling sun, seven small lies.',
  seconds: 150,
  paint: paintHarbor,
  diffs: [
    { x: 452, y: 78, r: 40, label: 'the sun lost its smile' },
    { x: 96, y: 201, r: 34, label: 'a lighthouse band was painted out' },
    { x: 202, y: 132, r: 30, label: 'one gull flew away' },
    { x: 197, y: 305, r: 30, label: 'the cottage window went dark' },
    { x: 344, y: 302, r: 36, label: 'the big sail changed colour' },
    { x: 328, y: 242, r: 28, label: 'the pennant swapped its colour' },
    { x: 516, y: 380, r: 32, label: 'the buoy lost its stripes' },
  ],
};

/* ------------------------------------------------------------------ */
/* Scene 2 — The Cat Café Window (9 differences)                       */
/* ------------------------------------------------------------------ */
function paintCafe(g, twin) {
  g.sky([[0, '#f3dcc0'], [1, '#eac9a4']]);
  for (let x = 0; x < PANEL_W; x += 56) g.line(x, 0, x, 420, 'rgba(180,130,80,.16)', 2);
  g.rect(0, 336, PANEL_W, 84, '#9c6642');
  for (let x = -40; x < PANEL_W; x += 72) g.line(x, 420, x + 46, 336, 'rgba(90,50,20,.35)', 3);
  g.line(0, 336, PANEL_W, 336, '#7c4a2d', 5);
  // big arched window with a street view
  g.rrect(36, 44, 196, 238, 90, '#8a5a2b');
  g.rrect(48, 56, 172, 214, 80, '#bfe0ea');
  g.circ(176, 104, 22, '#ffd166');
  g.cloud(102, 96, 0.62, 'rgba(255,255,255,.9)');
  g.poly([[48, 270], [48, 196], [104, 168], [150, 200], [220, 182], [220, 270]], '#7fa8a0');
  g.rect(66, 214, 34, 40, '#e8b4a0'); g.poly([[62, 214], [83, 196], [104, 214]], '#b4552d');
  g.rect(160, 226, 38, 34, '#f4e3c2'); g.poly([[156, 226], [179, 208], [202, 226]], '#7c4a63');
  // difference: a bird on the sill, gone in the twin
  if (!twin) {
    g.ell(196, 258, 13, 9, '#e4572e');
    g.circ(207, 250, 7, '#f0784a');
    g.poly([[213, 250], [222, 253], [213, 256]], '#e9b44c');
    g.circ(209, 248, 1.8, '#241a2e');
    g.poly([[185, 254], [172, 246], [186, 262]], '#c73e1d');
  }
  g.line(134, 58, 134, 270, '#8a5a2b', 6);
  g.line(50, 168, 218, 168, '#8a5a2b', 6);
  // window-box flowers
  g.rrect(52, 282, 164, 22, 5, '#7c4a2d');
  for (const x of [70, 96, 122, 148, 174, 198]) {
    g.circ(x, 278, 8, '#4e7d4a');
    g.circ(x + 4, 272, 5.5, x % 52 ? '#e88ca0' : '#ffd166');
  }
  // menu board — difference: the star of the day
  g.rrect(262, 52, 118, 148, 8, '#33544a');
  g.text('MENU', 321, 76, 19, '#f7ecd9');
  g.line(282, 92, 360, 92, '#e9b44c', 2.5);
  for (const [y, w] of [[112, 66], [132, 52], [152, 70]]) {
    g.rrect(284, y, w, 7, 3.5, 'rgba(247,236,217,.75)');
    g.rrect(284 + w + 8, y, 18, 7, 3.5, 'rgba(233,180,76,.9)');
  }
  if (!twin) g.star(321, 182, 12, '#ffd166');
  // wall clock — difference: the hands tell another time
  g.circ(472, 88, 40, '#fdf6e9'); g.ring(472, 88, 40, '#7c4a2d', 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.circ(472 + Math.sin(a) * 31, 88 - Math.cos(a) * 31, i % 3 ? 2 : 3.4, '#7c4a2d');
  }
  if (!twin) { g.line(472, 88, 472, 62, '#241a2e', 4.5); g.line(472, 88, 492, 100, '#241a2e', 4); }
  else { g.line(472, 88, 452, 100, '#241a2e', 4.5); g.line(472, 88, 472, 114, '#241a2e', 4); }
  g.circ(472, 88, 4.5, '#e4572e');
  // hanging lamp — difference: lit or dark
  g.line(472, 0, 472, 148, '#5e3c17', 3.5);
  if (!twin) g.glow(472, 182, 74, 'rgba(255,205,110,.5)');
  g.poly([[438, 182], [506, 182], [490, 148], [454, 148]], '#2a9d8f');
  g.circ(472, 188, 10, twin ? '#9db8b2' : '#ffe9a8');
  // shelf of books and jars — difference: one spine changes colour
  g.rect(258, 238, 268, 10, '#8a5a2b');
  const spines = ['#b4552d', '#2a7d8f', '#e9b44c', '#7c4a63', '#4e7d4a', '#e4572e', '#33566b'];
  spines.forEach((c, i) => {
    const col = twin && i === 3 ? '#2a9d8f' : c;
    g.rrect(266 + i * 21, 196 - (i % 3) * 5, 17, 42 + (i % 3) * 5, 2, col);
    g.line(266 + i * 21, 206 - (i % 3) * 5, 283 + i * 21, 206 - (i % 3) * 5, 'rgba(255,255,255,.55)', 2.5);
  });
  g.rrect(424, 202, 30, 36, 6, '#cfe4e8'); g.rect(428, 194, 22, 9, 3, '#b4552d');
  g.circ(439, 224, 8, '#e88ca0');
  g.rrect(464, 210, 26, 28, 6, '#f4e3c2'); g.rect(468, 202, 18, 9, 3, '#2a7d8f');
  // plant in the corner — difference: its one flower
  g.poly([[492, 336], [500, 292], [534, 292], [542, 336]], '#b4552d');
  g.rect(496, 284, 42, 12, 4, '#8f3f1f');
  for (const [x, y, r] of [[502, 262, -0.7], [517, 246, 0], [533, 262, 0.7], [510, 272, -0.35], [526, 272, 0.35]]) {
    g.ell(x, y, 9, 24, '#4e7d4a', r);
  }
  g.circ(517, 232, 9, twin ? '#7fb2d9' : '#e88ca0');
  g.circ(517, 232, 3.6, '#ffd166');
  // round café table, teapot and cups — difference: the teapot's colour
  g.ell(330, 398, 118, 16, 'rgba(90,50,20,.25)');
  g.rect(322, 322, 16, 66, '#5e3c17');
  g.ell(330, 392, 44, 8, '#5e3c17');
  g.ell(330, 318, 112, 20, '#fdf6e9');
  g.ell(330, 313, 112, 20, '#fffaf0');
  g.ell(300, 296, 30, 21, twin ? '#2a7d8f' : '#e4572e');
  g.circ(300, 276, 7, twin ? '#1d5d78' : '#c73e1d');
  g.curve([[272, 292], [254, 284], [250, 268]], twin ? '#2a7d8f' : '#e4572e', 8);
  g.curve([[328, 288], [346, 292], [344, 308]], twin ? '#1d5d78' : '#c73e1d', 6);
  g.curve([[296, 262], [290, 248], [298, 236]], 'rgba(120,110,130,.55)', 3.5);
  g.curve([[310, 262], [316, 248], [308, 236]], 'rgba(120,110,130,.45)', 3.5);
  const cup = (x, c) => {
    g.ell(x, 316, 17, 4.5, '#e3d0a8');
    g.poly([[x - 12, 302], [x + 12, 302], [x + 9, 315], [x - 9, 315]], c);
    g.ell(x, 302, 12, 3.6, '#6e4525');
  };
  cup(368, '#7fd1c4'); cup(404, '#e88ca0');
  // the resident cat asleep on the rug — difference: its bell
  g.ell(128, 386, 104, 24, '#7c4a63');
  g.ell(128, 384, 88, 19, '#96617f');
  g.ell(128, 382, 66, 14, '#b47d9c');
  g.ell(126, 366, 52, 24, '#e8a25e');
  g.circ(76, 356, 21, '#e8a25e');
  g.poly([[60, 344], [64, 324], [78, 338]], '#e8a25e');
  g.poly([[84, 338], [96, 322], [98, 342]], '#e8a25e');
  g.poly([[64, 340], [66, 330], [74, 338]], '#e88ca0');
  g.curve([[66, 356], [72, 360], [78, 356]], '#7c4a2d', 2.6);
  g.curve([[86, 356], [92, 360], [98, 356]], '#7c4a2d', 2.6);
  g.circ(82, 364, 2.6, '#c73e1d');
  for (const x of [118, 138, 158]) g.curve([[x, 346], [x + 4, 362], [x, 380]], '#c97e3d', 5);
  g.curve([[174, 372], [204, 366], [210, 344]], '#e8a25e', 11);
  g.curve([[204, 352], [210, 344], [208, 336]], '#c97e3d', 11);
  g.line(88, 372, 104, 378, '#c73e1d', 6);
  if (!twin) { g.circ(97, 382, 6, '#ffd166'); g.circ(97, 384, 2, '#8a5a12'); }
  // chair with a cushion — difference: the cushion pattern
  g.rect(452, 300, 12, 74, '#7c4a2d'); g.rect(508, 300, 12, 74, '#7c4a2d');
  g.rect(446, 292, 80, 14, '#8a5a2b');
  g.rrect(450, 262, 72, 34, 10, twin ? '#2a7d8f' : '#e9b44c');
  if (!twin) { g.circ(470, 279, 5, '#c98a2d'); g.circ(492, 279, 5, '#c98a2d'); g.circ(481, 270, 4, '#c98a2d'); }
  g.line(452, 262, 452, 236, '#7c4a2d', 9); g.line(520, 262, 520, 236, '#7c4a2d', 9);
  g.rrect(446, 228, 80, 13, 6, '#8a5a2b');
}

const cafe = {
  id: 'cafe',
  name: 'The Cat Café Window',
  sub: 'Warm light, one sleeping cat, nine quiet swaps.',
  seconds: 165,
  paint: paintCafe,
  diffs: [
    { x: 196, y: 254, r: 32, label: 'the sill bird flew off' },
    { x: 321, y: 182, r: 30, label: 'the menu lost its star' },
    { x: 472, y: 88, r: 44, label: 'the clock tells another time' },
    { x: 472, y: 180, r: 38, label: 'the hanging lamp went dark' },
    { x: 337, y: 214, r: 30, label: 'a book changed its jacket' },
    { x: 517, y: 232, r: 30, label: 'the plant bloomed blue instead' },
    { x: 300, y: 292, r: 40, label: 'the teapot changed colour' },
    { x: 97, y: 380, r: 30, label: 'the cat lost its bell' },
    { x: 486, y: 279, r: 38, label: 'the cushion lost its spots' },
  ],
};

/* ------------------------------------------------------------------ */
/* Scene 3 — Lantern Night Market (10 differences)                     */
/* ------------------------------------------------------------------ */
function paintMarket(g, twin) {
  g.sky([[0, '#1d2447'], [0.55, '#3a2c5c'], [1, '#5c3358']]);
  for (const [x, y, k] of scatter(23, 70, 8, 8, 552, 190)) {
    g.circ(x, y, 0.9 + k * 1.7, `rgba(255,244,200,${0.35 + k * 0.6})`);
  }
  // crescent moon — difference: it faces the other way in the twin
  g.glow(84, 70, 66, 'rgba(255,236,170,.35)');
  g.circ(84, 70, 27, '#ffeec2');
  g.circ(twin ? 68 : 100, 62, 23, '#232a52');
  g.star(150, 52, 7, '#ffe9a8'); g.star(492, 44, 6, '#ffe9a8');
  // rooftops behind the stalls
  g.poly([[0, 210], [70, 158], [150, 210], [230, 166], [330, 210], [420, 160], [560, 214], [560, 420], [0, 420]], '#2c2145');
  for (const [x, y] of [[60, 196], [120, 204], [272, 198], [368, 204], [478, 196], [516, 208]]) {
    g.rrect(x, y, 15, 19, 2, '#ffd98a');
  }
  // strings of festoon lights
  const string = (y, sag, flip) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const x = 16 + i * 52.8;
      pts.push([x, y + Math.sin((i / 10) * Math.PI) * sag]);
    }
    g.curve(pts, 'rgba(20,14,34,.8)', 2.4);
    pts.slice(1, -1).forEach(([x, yy], i) => {
      const cols = ['#ffd166', '#ff8fab', '#7fd1c4', '#ffb35c'];
      g.glow(x, yy + 10, 17, 'rgba(255,205,110,.4)');
      g.circ(x, yy + 10, 5.5, cols[(i + flip) % 4]);
    });
  };
  string(96, 34, 0);
  string(138, 26, 2);
  // ground
  g.rect(0, 356, PANEL_W, 64, '#3d2a4a');
  for (const [x, y] of scatter(31, 30, 10, 366, 550, 414)) g.ell(x, y, 13, 3.4, 'rgba(255,220,170,.12)');
  // left stall: spice pyramids — difference: one pyramid changes spice
  const stall = (x, w, awnA, awnB) => {
    g.rect(x, 252, 10, 112, '#5e3c17'); g.rect(x + w - 10, 252, 10, 112, '#5e3c17');
    g.rect(x - 6, 322, w + 12, 14, '#7c4a2d');
    g.rect(x - 6, 336, w + 12, 30, '#66401f');
    for (let i = 0; i < 6; i++) {
      g.poly([[x - 12 + i * (w + 24) / 6, 252], [x - 12 + (i + 1) * (w + 24) / 6, 252],
        [x - 4 + (i + 1) * (w + 24) / 6, 214], [x - 20 + i * (w + 24) / 6, 214]], i % 2 ? awnA : awnB);
    }
    for (let i = 0; i < 6; i++) g.circ(x - 2 + i * (w + 24) / 6, 254, 8, i % 2 ? awnA : awnB);
  };
  stall(30, 168, '#e4572e', '#f7ecd9');
  const spice = (x, c) => {
    g.poly([[x - 24, 322], [x, 282], [x + 24, 322]], c);
    g.ell(x, 322, 27, 6, '#8a5a2b');
  };
  spice(66, '#e9b44c');
  spice(114, twin ? '#4e7d4a' : '#c73e1d');
  spice(162, '#7c4a63');
  g.circ(66, 268, 12, '#ffd166'); g.text('✦', 66, 269, 15, '#8a5a12');
  // hanging lanterns over the left stall — difference: one goes dark
  const lantern = (x, y, c, lit = true) => {
    g.line(x, y - 34, x, y - 14, '#1d1226', 2.4);
    if (lit) g.glow(x, y, 34, 'rgba(255,190,90,.45)');
    g.ell(x, y, 15, 18, lit ? c : '#5a4a66');
    g.ell(x, y, 7, 18, lit ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.06)');
    g.rect(x - 6, y - 21, 12, 5, '#3a2440'); g.rect(x - 6, y + 16, 12, 5, '#3a2440');
    g.line(x, y + 21, x, y + 30, '#e9b44c', 2.4);
  };
  lantern(58, 196, '#ff8fab');
  lantern(114, 188, '#ffd166', !twin);
  lantern(170, 196, '#7fd1c4');
  // centre stall: jars and bottles — difference: a jar's contents
  stall(216, 150, '#2a7d8f', '#f7ecd9');
  const jar = (x, h, c) => {
    g.rrect(x, 322 - h, 26, h, 6, 'rgba(210,235,240,.85)');
    g.rrect(x + 3, 322 - h + 12, 20, h - 15, 5, c);
    g.rect(x + 2, 318 - h, 22, 7, 3, '#b4552d');
  };
  jar(232, 52, '#e4572e');
  jar(266, 64, twin ? '#7fd1c4' : '#e9b44c');
  jar(300, 46, '#96617f');
  jar(332, 58, '#4e7d4a');
  // sign over the centre stall — difference: its painted symbol
  g.rrect(252, 228, 84, 30, 7, '#f7ecd9');
  if (!twin) g.star(294, 243, 12, '#e4572e');
  else { g.circ(294, 243, 10, '#2a7d8f'); g.circ(298, 240, 8, '#f7ecd9'); }
  // right stall: fruit crates — difference: apples become oranges
  stall(392, 146, '#7c4a63', '#f2c49b');
  const crate = (x, y, fruit) => {
    g.rect(x, y, 62, 30, '#a9713f');
    g.line(x, y + 10, x + 62, y + 10, '#7c4a2d', 3);
    g.line(x, y + 20, x + 62, y + 20, '#7c4a2d', 3);
    for (const dx of [12, 28, 44]) { g.circ(x + dx, y - 4, 9, fruit); g.ell(x + dx + 4, y - 13, 5, 3, '#4e7d4a', -0.5); }
  };
  crate(400, 318, twin ? '#f2994a' : '#d64541');
  crate(470, 318, '#a8c256');
  crate(436, 352, '#7c4a9e');
  lantern(428, 192, '#ffb35c');
  lantern(502, 192, '#ff8fab');
  // a cat sitting on the centre counter — difference: its tail curls away
  g.ell(372, 306, 17, 15, '#241a2e');
  g.circ(372, 286, 12, '#241a2e');
  g.poly([[362, 279], [364, 266], [372, 276]], '#241a2e');
  g.poly([[374, 276], [382, 266], [384, 279]], '#241a2e');
  g.circ(367, 286, 2.2, '#ffd166'); g.circ(377, 286, 2.2, '#ffd166');
  if (!twin) g.curve([[386, 314], [404, 310], [406, 292]], '#241a2e', 7);
  else g.curve([[358, 314], [342, 312], [340, 298]], '#241a2e', 7);
  // balloon seller's bunch at the far left — difference: one balloon
  g.line(24, 356, 18, 300, 'rgba(255,255,255,.6)', 1.8);
  g.line(24, 356, 34, 296, 'rgba(255,255,255,.6)', 1.8);
  g.ell(16, 282, 14, 17, '#ff8fab');
  if (!twin) { g.ell(38, 276, 14, 17, '#7fd1c4'); g.line(24, 356, 38, 294, 'rgba(255,255,255,.6)', 1.8); }
  g.ell(27, 256, 13, 16, '#ffd166');
  // shoppers as friendly silhouettes with baskets
  const shopper = (x, coat, skin, hat) => {
    g.circ(x, 330, 11, skin);
    g.ell(x, 321, 14, 5, hat);
    g.poly([[x - 15, 420], [x - 11, 344], [x + 11, 344], [x + 15, 420]], coat);
    g.rrect(x + 13, 366, 24, 20, 4, '#a9713f');
    g.circ(x + 20, 364, 6, '#d64541'); g.circ(x + 30, 364, 6, '#f2994a');
  };
  shopper(196, '#2a7d8f', '#f2c49b', '#e9b44c');
  shopper(520, '#96617f', '#c98a5e', '#f7ecd9');
  // paper fan stall trinket — difference: the fan's colour
  g.poly([[150, 392], [118, 352], [182, 352]], twin ? '#7fd1c4' : '#ff8fab');
  for (const dx of [-24, -12, 0, 12, 24]) g.line(150, 392, 150 + dx, 354, 'rgba(90,40,60,.45)', 2.2);
  g.circ(150, 392, 5, '#7c4a2d');
  // steam over a soup pot — difference: the swirl is missing
  g.rrect(238, 382, 52, 30, 8, '#4a4a5c');
  g.ell(264, 382, 26, 6, '#f2994a');
  if (!twin) {
    g.curve([[252, 372], [246, 358], [254, 346]], 'rgba(255,255,255,.65)', 3.4);
    g.curve([[276, 372], [282, 358], [274, 346]], 'rgba(255,255,255,.5)', 3.4);
  }
}

const market = {
  id: 'market',
  name: 'Lantern Night Market',
  sub: 'Festoon lights, spice pyramids, ten things out of place.',
  seconds: 180,
  paint: paintMarket,
  diffs: [
    { x: 84, y: 70, r: 40, label: 'the crescent moon turned around' },
    { x: 114, y: 188, r: 34, label: 'a lantern went dark' },
    { x: 114, y: 300, r: 36, label: 'the chilli pyramid became herbs' },
    { x: 279, y: 284, r: 36, label: 'a jar changed its contents' },
    { x: 294, y: 243, r: 34, label: 'the stall sign was repainted' },
    { x: 431, y: 314, r: 38, label: 'apples became oranges' },
    { x: 396, y: 302, r: 34, label: 'the counter cat curled its tail the other way' },
    { x: 38, y: 276, r: 32, label: 'a balloon drifted off' },
    { x: 150, y: 368, r: 38, label: 'the paper fan changed colour' },
    { x: 264, y: 358, r: 34, label: 'the soup stopped steaming' },
  ],
};

/* ------------------------------------------------------------------ */
/* Scene 4 — Alpine Observatory (12 differences)                       */
/* ------------------------------------------------------------------ */
function paintAlpine(g, twin) {
  g.sky([[0, '#101c3f'], [0.5, '#274067'], [1, '#3d5a7a']]);
  for (const [x, y, k] of scatter(41, 110, 6, 6, 554, 230)) {
    g.circ(x, y, 0.8 + k * 1.6, `rgba(255,250,225,${0.3 + k * 0.65})`);
  }
  // aurora ribbons — difference: one ribbon fades out in the twin
  const ribbon = (base, color, amp) => {
    const pts = [];
    for (let x = -10; x <= 570; x += 36) pts.push([x, base + Math.sin(x / 90) * amp]);
    g.curve(pts, color, 17);
  };
  ribbon(58, 'rgba(110,255,190,.30)', 16);
  ribbon(92, 'rgba(160,140,255,.28)', 20);
  ribbon(126, 'rgba(110,220,255,.16)', 14);
  if (!twin) {
    // a bright knot where the violet ribbon folds over itself
    g.glow(280, 92, 46, 'rgba(190,160,255,.55)');
    g.ell(280, 92, 30, 11, 'rgba(215,195,255,.75)', -0.18);
    g.ell(280, 92, 17, 6, 'rgba(245,240,255,.9)', -0.18);
  }
  // constellation — difference: its brightest star
  const con = [[392, 54], [428, 40], [458, 66], [486, 52], [512, 82]];
  for (let i = 0; i < con.length - 1; i++) g.line(con[i][0], con[i][1], con[i + 1][0], con[i + 1][1], 'rgba(255,240,190,.5)', 1.8);
  con.forEach(([x, y], i) => g.star(x, y, i === 2 ? 8 : 5, '#ffeec2'));
  if (!twin) g.star(458, 66, 13, 'rgba(255,220,130,.85)');
  // moon — difference: full in the original, crescent in the twin
  g.glow(70, 66, 60, 'rgba(255,240,200,.35)');
  g.circ(70, 66, 25, '#fdf3d8');
  g.circ(60, 58, 5, '#e8d9ae'); g.circ(80, 76, 4, '#e8d9ae'); g.circ(74, 52, 3, '#e8d9ae');
  if (twin) g.circ(88, 58, 21, '#16244a');
  // mountains
  const peak = (x, w, h, rock) => {
    g.poly([[x, 300], [x + w / 2, 300 - h], [x + w, 300]], rock);
    g.poly([[x + w / 2 - 26, 300 - h + 44], [x + w / 2, 300 - h], [x + w / 2 + 26, 300 - h + 44],
      [x + w / 2 + 10, 300 - h + 34], [x + w / 2, 300 - h + 46], [x + w / 2 - 12, 300 - h + 34]], '#f4f8ff');
  };
  peak(-40, 260, 190, '#44597a');
  peak(150, 300, 230, '#37496a');
  peak(360, 260, 175, '#4a6084');
  // snowy ground
  g.poly([[0, 296], [160, 282], [360, 292], [560, 284], [560, 420], [0, 420]], '#e8f0fa');
  g.ell(120, 356, 90, 13, 'rgba(170,200,235,.5)');
  g.ell(430, 386, 110, 14, 'rgba(170,200,235,.45)');
  for (const [x, y, k] of scatter(53, 40, 8, 300, 552, 414)) {
    g.circ(x, y, 1 + k * 1.6, 'rgba(255,255,255,.85)');
  }
  // observatory: stone tower, dome, telescope — differences: the
  // telescope's tilt and the dome window's light
  g.poly([[356, 330], [364, 238], [436, 238], [444, 330]], '#8d93a8');
  for (const y of [262, 286, 310]) g.line(360, y, 440, y, 'rgba(60,66,88,.4)', 2.4);
  g.rrect(388, 286, 24, 44, 10, '#4a3626');
  g.circ(406, 308, 3, '#e9b44c');
  g.rrect(374, 252, 16, 20, 4, twin ? '#33415e' : '#ffd98a');
  g.rrect(412, 252, 16, 20, 4, '#ffd98a');
  g.ctx.beginPath(); g.ctx.arc(400, 240, 52, Math.PI, 0); g.ctx.closePath();
  g.ctx.fillStyle = '#c8d2e4'; g.ctx.fill();
  g.ctx.beginPath(); g.ctx.arc(400, 240, 52, Math.PI, 0);
  g.ctx.strokeStyle = '#8d93a8'; g.ctx.lineWidth = 4; g.ctx.stroke();
  g.rect(344, 236, 112, 9, '#6e7690');
  // slit + telescope poking out
  g.poly([[388, 240], [396, 196], [414, 200], [410, 240]], '#2c3852');
  if (!twin) {
    g.line(404, 214, 448, 168, '#e9b44c', 13);
    g.line(448, 168, 458, 158, '#b4552d', 15);
    g.circ(462, 154, 6, '#7fd1c4');
  } else {
    g.line(404, 214, 438, 186, '#e9b44c', 13);
    g.line(438, 186, 446, 176, '#b4552d', 15);
    g.circ(450, 172, 6, '#7fd1c4');
  }
  // cabin with chimney — difference: its smoke curls
  g.rect(64, 300, 104, 62, '#7c4a2d');
  for (const y of [314, 328, 342]) g.line(64, y, 168, y, 'rgba(60,34,14,.5)', 2.6);
  g.poly([[52, 302], [116, 258], [180, 302]], '#5e3c17');
  g.poly([[52, 302], [116, 258], [180, 302], [168, 302], [116, 268], [64, 302]], '#f4f8ff');
  g.rect(140, 252, 16, 30, '#8d6a4a');
  if (!twin) {
    g.circ(150, 240, 8, 'rgba(240,246,255,.85)');
    g.circ(160, 226, 11, 'rgba(240,246,255,.7)');
    g.circ(174, 210, 14, 'rgba(240,246,255,.5)');
  }
  g.rrect(80, 318, 24, 24, 3, '#ffd98a');
  g.line(92, 318, 92, 342, '#7c4a2d', 3); g.line(80, 330, 104, 330, '#7c4a2d', 3);
  g.rrect(122, 316, 24, 46, 4, '#4a3626');
  g.circ(141, 340, 3, '#e9b44c');
  // string of cabin lights — difference: one bulb's colour
  const bulbs = ['#ff8fab', '#ffd166', '#7fd1c4', '#ffb35c', '#ff8fab', '#ffd166'];
  bulbs.forEach((c, i) => {
    const x = 62 + i * 22, y = 306 + Math.sin(i / 5 * Math.PI) * 7;
    g.circ(x, y, 4.6, twin && i === 2 ? '#5a6a8a' : c);
  });
  // pines — difference: one wears baubles in the original
  const pine = (x, y, s) => {
    g.rect(x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#5e3c17');
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * s, top = y - (96 - i * 26) * s;
      g.poly([[x - w / 2, top + 34 * s], [x, top], [x + w / 2, top + 34 * s]], i % 2 ? '#2e5d4b' : '#35705a');
      g.poly([[x - w / 4, top + 17 * s], [x, top], [x + w / 4, top + 17 * s]], 'rgba(244,248,255,.85)');
    }
  };
  pine(216, 356, 1.05);
  pine(262, 338, 0.8);
  pine(492, 352, 1.1);
  pine(532, 332, 0.75);
  if (!twin) {
    for (const [x, y, c] of [[204, 312, '#ff8fab'], [228, 322, '#ffd166'], [216, 292, '#7fd1c4'], [206, 336, '#ffb35c'], [230, 300, '#ff8fab']]) {
      g.circ(x, y, 4.6, c);
    }
    g.star(216, 254, 8, '#ffd166');
  }
  // owl on a branch — difference: its eyes are shut in the twin
  g.line(288, 300, 344, 292, '#5e3c17', 6);
  g.ell(316, 272, 17, 21, '#8a6a4a');
  g.ell(316, 278, 11, 14, '#e8d9ae');
  g.poly([[302, 256], [306, 244], [312, 254]], '#8a6a4a');
  g.poly([[320, 254], [328, 244], [330, 256]], '#8a6a4a');
  if (!twin) { g.circ(309, 268, 4.6, '#241a2e'); g.circ(323, 268, 4.6, '#241a2e'); g.circ(310.5, 266.5, 1.5, '#fff'); g.circ(324.5, 266.5, 1.5, '#fff'); }
  else { g.curve([[304, 268], [309, 271], [314, 268]], '#241a2e', 2.6); g.curve([[318, 268], [323, 271], [328, 268]], '#241a2e', 2.6); }
  g.poly([[312, 274], [320, 274], [316, 280]], '#e9b44c');
  // fox in the snow — difference: the white tip of its tail
  g.ell(150, 392, 34, 16, '#e07840');
  g.circ(184, 380, 15, '#e07840');
  g.poly([[174, 370], [176, 354], [186, 366]], '#e07840');
  g.poly([[188, 366], [198, 354], [198, 372]], '#e07840');
  g.poly([[196, 384], [210, 390], [195, 394]], '#fdf6e9');
  g.circ(190, 378, 2.6, '#241a2e');
  g.curve([[120, 388], [92, 382], [84, 362]], '#e07840', 15);
  if (!twin) g.curve([[92, 374], [84, 362], [86, 354]], '#fdf6e9', 14);
  g.line(140, 404, 140, 414, '#b4552d', 6); g.line(168, 404, 168, 414, '#b4552d', 6);
  // sled and lantern by the path — difference: the lantern's glow
  g.line(300, 398, 372, 398, '#b4552d', 5);
  g.curve([[372, 398], [384, 398], [386, 388]], '#b4552d', 5);
  g.rect(308, 380, 56, 8, '#8a5a2b');
  g.line(316, 388, 316, 398, '#8a5a2b', 5); g.line(356, 388, 356, 398, '#8a5a2b', 5);
  g.rrect(326, 358, 26, 22, 4, '#2a7d8f');
  if (!twin) g.glow(402, 372, 40, 'rgba(255,205,110,.55)');
  g.line(402, 398, 402, 380, '#5e3c17', 4);
  g.rrect(392, 356, 20, 24, 4, '#3a2440');
  g.rrect(396, 360, 12, 16, 3, twin ? '#5a6a8a' : '#ffe9a8');
  // snowman — difference: his carrot nose points up in the twin
  g.circ(470, 392, 24, '#ffffff'); g.circ(470, 356, 16, '#ffffff');
  g.circ(464, 352, 2.6, '#241a2e'); g.circ(476, 352, 2.6, '#241a2e');
  if (!twin) g.poly([[470, 356], [490, 360], [470, 362]], '#f2994a');
  else g.poly([[468, 354], [476, 336], [474, 356]], '#f2994a');
  g.rect(452, 338, 36, 6, '#241a2e'); g.rect(460, 318, 20, 21, '#241a2e');
  g.rect(460, 333, 20, 6, '#c73e1d');
  g.circ(470, 384, 3.2, '#241a2e'); g.circ(470, 396, 3.2, '#241a2e');
  g.line(448, 380, 424, 364, '#5e3c17', 4); g.line(492, 380, 514, 362, '#5e3c17', 4);
  g.rrect(454, 366, 32, 9, 4, '#c73e1d');
}

const alpine = {
  id: 'alpine',
  name: 'Alpine Observatory',
  sub: 'Aurora, a fox, a snowman — twelve cold little lies.',
  seconds: 195,
  paint: paintAlpine,
  diffs: [
    { x: 280, y: 92, r: 44, label: 'the aurora lost its bright knot' },
    { x: 458, y: 66, r: 34, label: 'the constellation lost its brightest star' },
    { x: 70, y: 66, r: 40, label: 'the moon became a crescent' },
    { x: 440, y: 172, r: 40, label: 'the telescope tilted down' },
    { x: 382, y: 262, r: 30, label: 'a tower window went dark' },
    { x: 162, y: 226, r: 38, label: 'the chimney smoke vanished' },
    { x: 106, y: 312, r: 30, label: 'a cabin light burned out' },
    { x: 216, y: 300, r: 44, label: 'the pine lost its baubles' },
    { x: 316, y: 268, r: 34, label: 'the owl closed its eyes' },
    { x: 88, y: 364, r: 34, label: 'the fox lost its white tail-tip' },
    { x: 402, y: 368, r: 34, label: 'the path lantern went out' },
    { x: 478, y: 352, r: 34, label: 'the snowman’s nose points up' },
  ],
};

/* ------------------------------------------------------------------ */
/* Scene 5 — The Reef Post Office (12 differences, the finale)         */
/* ------------------------------------------------------------------ */
function paintReef(g, twin) {
  g.sky([[0, '#7fd1d9'], [0.4, '#2a9db8'], [1, '#14607e']]);
  // sun rays slanting through the water
  for (const x of [60, 170, 300, 430]) {
    g.poly([[x, 0], [x + 46, 0], [x + 120, 300], [x + 40, 300]], 'rgba(255,246,200,.13)');
  }
  for (const [x, y, k] of scatter(67, 46, 10, 20, 550, 330)) {
    g.ring(x, y, 2 + k * 4.5, 'rgba(255,255,255,.5)', 1.6);
    g.circ(x - 1.5, y - 1.5, 1.1, 'rgba(255,255,255,.8)');
  }
  // sandy floor with ripples and shells
  g.poly([[0, 352], [140, 336], [320, 348], [560, 338], [560, 420], [0, 420]], '#f2ddae');
  for (const [x, y] of scatter(71, 16, 16, 362, 544, 410)) {
    g.curve([[x, y], [x + 16, y - 4], [x + 32, y]], 'rgba(190,150,90,.55)', 2.4);
  }
  // coral gardens left and right
  const coral = (x, y, s, c1, c2) => {
    g.curve([[x, y], [x - 4 * s, y - 34 * s], [x - 18 * s, y - 52 * s]], c1, 11 * s);
    g.curve([[x, y], [x + 2 * s, y - 40 * s], [x + 4 * s, y - 66 * s]], c1, 12 * s);
    g.curve([[x, y], [x + 14 * s, y - 30 * s], [x + 26 * s, y - 44 * s]], c2, 10 * s);
    g.circ(x - 18 * s, y - 54 * s, 7 * s, c2);
    g.circ(x + 4 * s, y - 68 * s, 8 * s, c2);
    g.circ(x + 27 * s, y - 46 * s, 6.5 * s, c1);
  };
  coral(52, 366, 1.15, '#ff8fab', '#ffb35c');
  coral(516, 372, 1.3, '#b47dcc', '#ff8fab');
  coral(120, 386, 0.8, '#ffb35c', '#ff8fab');
  // seaweed fronds
  const weed = (x, h, c) => {
    g.curve([[x, 372], [x - 12, 372 - h * 0.4], [x + 10, 372 - h * 0.75], [x - 4, 372 - h]], c, 9);
  };
  weed(168, 120, '#2e8d6b'); weed(192, 92, '#3aa87e'); weed(452, 110, '#2e8d6b'); weed(428, 80, '#3aa87e');
  // the post office: a shell-roofed hut with a round door
  g.rrect(226, 252, 150, 104, 14, '#fdf0d5');
  g.poly([[214, 258], [301, 196], [388, 258]], '#e4572e');
  g.poly([[214, 258], [301, 196], [388, 258], [372, 258], [301, 210], [230, 258]], '#f0784a');
  for (const x of [252, 282, 312, 342]) g.line(x, 246 - Math.abs(x - 301) * 0.32, x, 258, 'rgba(150,60,30,.5)', 3);
  // sign — difference: the envelope becomes a shell
  g.rrect(258, 222, 86, 30, 8, '#14607e');
  if (!twin) {
    g.rrect(284, 230, 34, 15, 2, '#fdf6e9');
    g.poly([[284, 230], [301, 241], [318, 230]], '#e9b44c');
  } else {
    g.ctx.beginPath(); g.ctx.arc(301, 245, 12, Math.PI, 0); g.ctx.closePath();
    g.ctx.fillStyle = '#ffd9e2'; g.ctx.fill();
    for (const dx of [-8, -4, 0, 4, 8]) g.line(301, 245, 301 + dx, 234, '#e88ca0', 2);
  }
  g.ctx.beginPath(); g.ctx.arc(301, 356, 34, Math.PI, 0); g.ctx.lineTo(335, 356); g.ctx.lineTo(267, 356); g.ctx.closePath();
  g.ctx.fillStyle = '#7c4a2d'; g.ctx.fill();
  g.ring(301, 338, 10, '#e9b44c', 3.4);
  g.circ(301, 338, 3.4, '#e9b44c');
  g.rrect(240, 282, 30, 30, 12, '#bfe8ef'); g.ring(255, 297, 15, '#8a5a2b', 4);
  g.line(240, 297, 270, 297, '#8a5a2b', 3);
  // difference: this porthole glows in the original only
  g.rrect(332, 282, 30, 30, 12, twin ? '#5d8a99' : '#ffe9a8');
  g.ring(347, 297, 15, '#8a5a2b', 4);
  g.line(347, 282, 347, 312, '#8a5a2b', 3);
  // mailbox on a post — difference: its flag
  g.rect(398, 318, 9, 52, '#7c4a2d');
  g.rrect(376, 282, 54, 38, 9, '#2a7d8f');
  g.ctx.beginPath(); g.ctx.arc(403, 282, 27, Math.PI, 0); g.ctx.closePath();
  g.ctx.fillStyle = '#3599ad'; g.ctx.fill();
  g.rrect(388, 294, 30, 7, 3.5, '#14607e');
  if (!twin) { g.rect(426, 262, 5, 26, '#8a5a2b'); g.poly([[431, 262], [448, 268], [431, 276]], '#e4572e'); }
  else { g.rect(426, 282, 5, 24, '#8a5a2b'); g.poly([[431, 296], [448, 302], [431, 308]], '#e4572e'); }
  // turtle postman with a mailbag — difference: the stamp on the bag
  g.ell(128, 300, 52, 34, '#4e9d6b');
  g.ell(128, 294, 44, 27, '#67b983');
  for (const [x, y] of [[104, 284], [132, 278], [152, 292], [118, 302], [144, 308]]) {
    g.poly([[x - 11, y], [x, y - 9], [x + 11, y], [x, y + 9]], 'rgba(46,110,72,.65)');
  }
  g.circ(186, 288, 17, '#8fce9f');
  g.circ(191, 284, 3, '#123524'); g.circ(192, 283, 1.1, '#fff');
  g.curve([[192, 296], [198, 298], [202, 294]], '#2e6e48', 2.6);
  g.ell(96, 330, 17, 9, '#8fce9f', 0.5);
  g.ell(164, 330, 17, 9, '#8fce9f', -0.5);
  g.ell(84, 272, 15, 8, '#8fce9f', -0.6);
  // little cap
  g.ctx.beginPath(); g.ctx.arc(186, 276, 15, Math.PI, 0); g.ctx.closePath();
  g.ctx.fillStyle = '#e4572e'; g.ctx.fill();
  g.ell(202, 276, 10, 4, '#c73e1d');
  // mailbag
  g.rrect(108, 306, 44, 34, 6, '#b07f45');
  g.poly([[108, 306], [152, 306], [130, 324]], '#96683a');
  if (!twin) { g.rrect(134, 320, 14, 12, 2, '#fdf6e9'); g.star(141, 326, 4.6, '#e4572e'); }
  else { g.rrect(134, 320, 14, 12, 2, '#fdf6e9'); g.circ(141, 326, 4, '#2a7d8f'); }
  // octopus clerk waving from behind the coral — difference: her bow
  g.ell(488, 286, 30, 34, '#c97bb8');
  for (const dx of [-22, -8, 8, 22]) {
    g.curve([[488 + dx, 314], [488 + dx * 1.4, 334], [488 + dx * 1.7, 326]], '#c97bb8', 11);
  }
  g.curve([[516, 276], [540, 258], [536, 236]], '#c97bb8', 12);
  g.circ(477, 282, 4.6, '#2c1430'); g.circ(499, 282, 4.6, '#2c1430');
  g.circ(478.5, 280.5, 1.5, '#fff'); g.circ(500.5, 280.5, 1.5, '#fff');
  g.curve([[480, 296], [488, 301], [496, 296]], '#7c3a6e', 3);
  g.circ(466, 293, 6, 'rgba(255,150,180,.65)'); g.circ(510, 293, 6, 'rgba(255,150,180,.65)');
  if (!twin) {
    g.poly([[488, 250], [468, 238], [470, 258]], '#ffd166');
    g.poly([[488, 250], [508, 238], [506, 258]], '#ffd166');
    g.circ(488, 250, 6, '#e9b44c');
  }
  // school of small fish — difference: one fish swims the other way
  const fish = (x, y, s, c, dir = 1) => {
    g.ell(x, y, 15 * s, 8 * s, c);
    g.poly([[x - 13 * s * dir, y], [x - 24 * s * dir, y - 8 * s], [x - 24 * s * dir, y + 8 * s]], c);
    g.circ(x + 8 * s * dir, y - 2 * s, 2.2 * s, '#12303e');
    g.curve([[x + 2 * s * dir, y - 6 * s], [x - 2 * s * dir, y], [x + 2 * s * dir, y + 6 * s]], 'rgba(255,255,255,.6)', 2.4 * s);
  };
  fish(96, 120, 1, '#ffb35c'); fish(150, 96, 0.85, '#ff8fab'); fish(204, 124, 0.9, '#ffd166');
  fish(120, 162, 0.8, '#7fd1c4');
  fish(258, 88, 0.95, '#ffb35c', twin ? -1 : 1);
  fish(430, 108, 0.9, '#ff8fab'); fish(482, 140, 0.8, '#ffd166'); fish(396, 150, 0.75, '#7fd1c4');
  // seahorse — difference: its belly curls the other way / colour swap
  g.curve([[66, 208], [52, 232], [58, 256], [76, 262]], twin ? '#7fd1c4' : '#f2c14e', 13);
  g.circ(70, 202, 11, twin ? '#7fd1c4' : '#f2c14e');
  g.poly([[78, 198], [94, 202], [78, 208]], twin ? '#4fb3a5' : '#e0a83a');
  g.circ(73, 199, 2.4, '#12303e');
  g.poly([[60, 192], [54, 180], [66, 186]], twin ? '#4fb3a5' : '#e0a83a');
  g.ell(48, 232, 10, 6, 'rgba(255,255,255,.55)', -0.7);
  // starfish on the sand — difference: five arms or four
  g.star(210, 388, 21, '#f2994a', twin ? 4 : 5);
  g.circ(210, 388, 4, '#d97c2e');
  for (const [x, y] of [[198, 380], [222, 380], [210, 398]]) g.circ(x, y, 2.4, '#ffe0b8');
  // open clam with a pearl — difference: the pearl
  g.ell(316, 398, 30, 13, '#c9a8d8');
  g.ctx.beginPath(); g.ctx.arc(316, 398, 30, Math.PI * 1.08, Math.PI * 1.92); g.ctx.closePath();
  g.ctx.fillStyle = '#b48ec4'; g.ctx.fill();
  g.ell(316, 394, 24, 9, '#f6e8ff');
  if (!twin) { g.circ(316, 386, 9, '#ffffff'); g.circ(313, 383, 3, '#e8f4ff'); }
  // anchor half-buried — difference: its rope
  g.ring(462, 356, 9, '#5a6a7a', 5);
  g.line(462, 365, 462, 404, '#5a6a7a', 7);
  g.line(440, 378, 484, 378, '#5a6a7a', 6);
  g.curve([[436, 392], [446, 408], [462, 406]], '#5a6a7a', 7);
  g.curve([[488, 392], [478, 408], [462, 406]], '#5a6a7a', 7);
  if (!twin) g.curve([[462, 350], [486, 336], [512, 344]], '#c9a86a', 4.5);
  // treasure of letters spilling from a crate — difference: one letter
  g.rect(30, 384, 58, 30, '#96683a');
  g.line(30, 396, 88, 396, '#7c4a2d', 3);
  const letter = (x, y, rot) => {
    g.ctx.save(); g.ctx.translate(x, y); g.ctx.rotate(rot);
    g.rrect(-15, -10, 30, 20, 2, '#fdf6e9');
    g.poly([[-15, -10], [0, 2], [15, -10]], '#e3d0a8');
    g.ctx.restore();
  };
  letter(44, 380, -0.25); letter(72, 378, 0.2);
  if (!twin) letter(58, 364, 0.05);
  // jellyfish drifting top-right — difference: its spots
  g.ctx.beginPath(); g.ctx.arc(516, 62, 24, Math.PI, 0); g.ctx.closePath();
  g.ctx.fillStyle = 'rgba(255,170,205,.85)'; g.ctx.fill();
  for (const dx of [-16, -6, 5, 15]) {
    g.curve([[516 + dx, 62], [510 + dx, 84], [520 + dx, 104]], 'rgba(255,150,195,.8)', 4);
  }
  if (!twin) { g.circ(504, 48, 4.4, 'rgba(255,255,255,.75)'); g.circ(524, 42, 3.4, 'rgba(255,255,255,.75)'); g.circ(516, 56, 2.8, 'rgba(255,255,255,.7)'); }
}

const reef = {
  id: 'reef',
  name: 'The Reef Post Office',
  sub: 'A turtle postman, an octopus clerk, twelve sunken secrets.',
  seconds: 210,
  paint: paintReef,
  diffs: [
    { x: 301, y: 237, r: 36, label: 'the sign’s envelope became a shell' },
    { x: 347, y: 297, r: 32, label: 'a porthole went dark' },
    { x: 438, y: 282, r: 36, label: 'the mailbox flag dropped' },
    { x: 141, y: 326, r: 30, label: 'the stamp on the mailbag changed' },
    { x: 488, y: 248, r: 36, label: 'the octopus lost her bow' },
    { x: 258, y: 88, r: 34, label: 'one fish swims against the school' },
    { x: 64, y: 228, r: 40, label: 'the seahorse changed colour' },
    { x: 210, y: 388, r: 36, label: 'the starfish lost an arm' },
    { x: 316, y: 388, r: 38, label: 'the clam’s pearl is gone' },
    { x: 488, y: 340, r: 38, label: 'the anchor lost its rope' },
    { x: 58, y: 368, r: 36, label: 'a letter slipped from the crate' },
    { x: 514, y: 50, r: 38, label: 'the jellyfish lost its spots' },
  ],
};

export const SCENES = [harbor, cafe, market, alpine, reef];
