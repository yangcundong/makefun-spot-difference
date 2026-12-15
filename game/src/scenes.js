// Six hand-painted postcard scenes. Each scene paints an identical base on both
// panels, then every difference draws variant `a` on the left panel and variant
// `b` on the right. Panel space is 560 x 440. All art is procedural canvas.

export const PANEL_W = 560;
export const PANEL_H = 440;

// ---------- small drawing helpers ----------
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 34 * s, 15 * s, fill);
  ell(c, x - 24 * s, y + 5 * s, 24 * s, 11 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ell(c, x + 2 * s, y - 9 * s, 24 * s, 13 * s, fill);
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.2 * s; c.lineCap = 'round'; c.stroke();
}
function lantern(c, x, y, s, body, glow) {
  if (glow) { const g = c.createRadialGradient(x, y, 2, x, y, 30 * s);
    g.addColorStop(0, 'rgba(255,196,96,0.55)'); g.addColorStop(1, 'rgba(255,196,96,0)');
    c.fillStyle = g; c.fillRect(x - 32 * s, y - 32 * s, 64 * s, 64 * s); }
  ell(c, x, y, 11 * s, 13 * s, body);
  c.strokeStyle = 'rgba(90,40,20,0.45)'; c.lineWidth = 1.2 * s;
  for (const k of [-0.55, 0, 0.55]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(k) * 11 * s + 1, 13 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  rr(c, x - 6 * s, y - 16 * s, 12 * s, 4 * s, 2 * s); c.fillStyle = '#7a3b22'; c.fill();
  rr(c, x - 6 * s, y + 12 * s, 12 * s, 4 * s, 2 * s); c.fill();
  line(c, x, y + 16 * s, x, y + 24 * s, '#c94f38', 2 * s);
}
function flower(c, x, y, s, petal, heart) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ell(c, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5.5 * s, 4 * s, petal, a);
  }
  circ(c, x, y, 3.6 * s, heart);
}
function tree(c, x, y, s, leaf, trunk = '#6b4530') {
  rr(c, x - 4 * s, y - 34 * s, 8 * s, 36 * s, 3 * s); c.fillStyle = trunk; c.fill();
  circ(c, x, y - 58 * s, 27 * s, leaf);
  circ(c, x - 22 * s, y - 42 * s, 19 * s, leaf);
  circ(c, x + 22 * s, y - 42 * s, 19 * s, leaf);
  circ(c, x - 8 * s, y - 70 * s, 15 * s, leaf);
}
function windowLit(c, x, y, w, h, lit) {
  rr(c, x, y, w, h, 3); c.fillStyle = lit ? '#ffd98a' : '#33415e'; c.fill();
  c.strokeStyle = 'rgba(40,26,18,0.7)'; c.lineWidth = 2; c.stroke();
  line(c, x + w / 2, y, x + w / 2, y + h, 'rgba(40,26,18,0.55)', 1.6);
  line(c, x, y + h / 2, x + w, y + h / 2, 'rgba(40,26,18,0.55)', 1.6);
}

// ---------- 1 · Harbor at Dawn ----------
function paintHarbor(c, t) {
  c.fillStyle = grad(c, 0, 300, [[0, '#7fb2e0'], [0.55, '#cfe3f2'], [1, '#fde9c8']]);
  c.fillRect(0, 0, PANEL_W, 300);
  circ(c, 448, 74, 30, '#fff3c4'); circ(c, 448, 74, 44, 'rgba(255,232,160,0.35)');
  cloud(c, 110, 58, 1.05, 'rgba(255,255,255,0.92)');
  cloud(c, 300, 40, 0.75, 'rgba(255,255,255,0.8)');
  cloud(c, 500, 128, 0.7, 'rgba(255,248,235,0.85)');
  bird(c, 196, 96, 1, '#46617f'); bird(c, 238, 76, 0.8, '#46617f');
  // distant headland + lighthouse rock
  poly(c, [[0, 300], [0, 238], [90, 214], [190, 238], [250, 300]], '#7d9b8a');
  poly(c, [[0, 300], [0, 262], [120, 240], [220, 300]], '#64826f');
  poly(c, [[452, 302], [486, 252], [528, 252], [560, 302]], '#5d6b7a');
  // sea
  c.fillStyle = grad(c, 296, 440, [[0, '#5fa8c9'], [0.4, '#3f84ad'], [1, '#2b6288']]);
  c.fillRect(0, 296, PANEL_W, 144);
  const rnd = seeded(7);
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 540 + 8, y = 308 + rnd() * 118, w = 10 + rnd() * 22;
    const bob = Math.sin(t * 1.6 + i * 1.7) * 1.6;
    c.beginPath(); c.moveTo(x, y + bob); c.lineTo(x + w, y + bob); c.stroke();
  }
  // sun glitter path
  for (let i = 0; i < 16; i++) {
    const y = 306 + i * 8.4, w = 16 + i * 3.4;
    ell(c, 448 + Math.sin(t * 2 + i) * 5, y, w / 2, 2.2, 'rgba(255,226,150,0.5)');
  }
  // pier
  rr(c, 0, 384, 210, 14, 4); c.fillStyle = '#8a6248'; c.fill();
  for (let x = 14; x < 205; x += 34) { rr(c, x, 396, 9, 34, 3); c.fillStyle = '#6e4c36'; c.fill(); }
  for (let x = 8; x < 205; x += 26) line(c, x, 386, x, 396, 'rgba(60,38,24,0.5)', 2);
  // crates + barrel on pier
  rr(c, 26, 352, 34, 32, 3); c.fillStyle = '#b08355'; c.fill();
  rr(c, 62, 362, 28, 22, 3); c.fillStyle = '#9a7148'; c.fill();
  line(c, 26, 352, 60, 384, 'rgba(70,45,26,0.6)', 2.4); line(c, 60, 352, 26, 384, 'rgba(70,45,26,0.6)', 2.4);
  ell(c, 112, 366, 13, 18, '#7d5a3e'); ell(c, 112, 350, 13, 5, '#97714e');
  line(c, 99, 360, 125, 360, '#4e3826', 3); line(c, 99, 374, 125, 374, '#4e3826', 3);
  // small distant boat
  poly(c, [[330, 322], [368, 322], [358, 334], [340, 334]], '#8c4a3a');
  poly(c, [[349, 320], [349, 296], [364, 320]], '#fdf6e3');
  line(c, 349, 322, 349, 294, '#5a4230', 2.4);
}
function lighthouse(c, stripe) {
  poly(c, [[492, 254], [498, 168], [516, 168], [522, 254]], '#f6efe2');
  c.save();
  c.beginPath(); c.moveTo(492, 254); c.lineTo(498, 168); c.lineTo(516, 168); c.lineTo(522, 254); c.closePath(); c.clip();
  c.fillStyle = stripe;
  c.fillRect(488, 186, 40, 17); c.fillRect(488, 222, 40, 17);
  c.restore();
  rr(c, 494, 150, 26, 20, 3); c.fillStyle = '#33415e'; c.fill();
  circ(c, 507, 160, 6, '#ffe9a3');
  poly(c, [[490, 152], [507, 134], [524, 152]], '#b54434');
  windowLit(c, 501, 240, 12, 14, true);
}
const harbor = {
  name: 'Harbor at Dawn', sub: 'First light over the fishing boats', time: 150,
  paint: paintHarbor,
  diffs: [
    { x: 150, y: 300, r: 52, label: 'the sail', a: (c) => boat(c, '#e2574c'), b: (c) => boat(c, '#3f7fbf') },
    { x: 507, y: 196, r: 46, label: 'the lighthouse stripes', a: (c) => lighthouse(c, '#d94f3d'), b: (c) => lighthouse(c, '#2e7d6b') },
    { x: 150, y: 132, r: 34, label: 'a gull', a: (c) => bird(c, 150, 132, 1.25, '#3d5875'), b: () => {} },
    { x: 268, y: 372, r: 34, label: 'the buoy', a: (c) => buoy(c, '#e2574c'), b: (c) => buoy(c, '#f2b134') },
    { x: 392, y: 210, r: 40, label: 'the kite', a: (c) => kite(c, '#ef7aa0'), b: () => {} },
  ],
};
function boat(c, sail) {
  ell(c, 150, 352, 62, 7, 'rgba(20,50,80,0.35)');
  poly(c, [[92, 330], [208, 330], [188, 354], [112, 354]], '#9c5638');
  poly(c, [[92, 330], [208, 330], [202, 340], [98, 340]], '#c47a4d');
  line(c, 150, 330, 150, 238, '#5a4230', 4);
  poly(c, [[154, 244], [154, 324], [202, 324]], sail);
  poly(c, [[154, 244], [154, 324], [178, 324]], 'rgba(255,255,255,0.28)');
  poly(c, [[146, 256], [146, 324], [106, 324]], '#fdf6e3');
  poly(c, [[150, 238], [172, 244], [150, 252]], '#f2b134');
  circ(c, 132, 342, 4, '#f6efe2'); circ(c, 152, 342, 4, '#f6efe2'); circ(c, 172, 342, 4, '#f6efe2');
}
function buoy(c, col) {
  ell(c, 268, 392, 20, 4, 'rgba(20,50,80,0.35)');
  poly(c, [[252, 388], [284, 388], [276, 362], [260, 362]], col);
  rr(c, 256, 372, 24, 7, 3); c.fillStyle = '#fdf6e3'; c.fill();
  circ(c, 268, 356, 6, '#ffe9a3'); line(c, 268, 362, 268, 350, '#5a4230', 3);
}
function kite(c, col) {
  c.strokeStyle = 'rgba(70,60,90,0.55)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(392, 232); c.quadraticCurveTo(360, 300, 316, 366); c.stroke();
  poly(c, [[392, 182], [416, 210], [392, 240], [368, 210]], col);
  poly(c, [[392, 182], [416, 210], [392, 210]], 'rgba(255,255,255,0.35)');
  line(c, 368, 210, 416, 210, 'rgba(90,40,60,0.5)', 2);
  for (let i = 0; i < 4; i++) {
    const x = 392 + (i % 2 ? 7 : -7), y = 248 + i * 13;
    poly(c, [[x - 7, y], [x + 7, y], [x, y + 9]], i % 2 ? '#f2b134' : '#3f7fbf');
  }
}

// ---------- 2 · Market Morning ----------
function paintMarket(c, t) {
  c.fillStyle = grad(c, 0, 440, [[0, '#ffe9bd'], [0.5, '#ffd9a0'], [1, '#f7c489']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  circ(c, 66, 58, 26, '#fff0b8'); circ(c, 66, 58, 40, 'rgba(255,224,140,0.4)');
  // back buildings
  const houses = [[-6, 120, 118, '#e8a37c'], [104, 96, 104, '#d98c6a'], [356, 104, 100, '#e5b083'], [448, 126, 118, '#d9906c']];
  for (const [x, y, w, col] of houses) {
    rr(c, x, y, w, 240, 4); c.fillStyle = col; c.fill();
    poly(c, [[x - 6, y + 4], [x + w / 2, y - 34], [x + w + 6, y + 4]], '#a8503c');
    for (let wy = y + 26; wy < y + 130; wy += 52)
      for (let wx = x + 14; wx < x + w - 26; wx += 40) windowLit(c, wx, wy, 22, 30, (wx + wy) % 3 === 0);
  }
  // church tower centre-back
  rr(c, 248, 92, 64, 210, 4); c.fillStyle = '#e9c39a'; c.fill();
  poly(c, [[242, 96], [280, 30], [318, 96]], '#7d5a8c');
  circ(c, 280, 128, 17, '#fdf6e3'); circ(c, 280, 128, 17, 'rgba(0,0,0,0)');
  c.strokeStyle = '#7a5a40'; c.lineWidth = 2.4; c.beginPath(); c.arc(280, 128, 17, 0, Math.PI * 2); c.stroke();
  line(c, 280, 128, 280, 116, '#5a4230', 3); line(c, 280, 128, 289, 132, '#5a4230', 3);
  windowLit(c, 268, 168, 24, 38, true);
  // cobbled square
  c.fillStyle = grad(c, 330, 440, [[0, '#c99a72'], [1, '#a97a55']]);
  c.fillRect(0, 330, PANEL_W, 110);
  const rnd = seeded(21);
  c.strokeStyle = 'rgba(90,60,38,0.35)'; c.lineWidth = 1.6;
  for (let i = 0; i < 60; i++) {
    const x = rnd() * 540 + 6, y = 338 + rnd() * 96;
    c.beginPath(); c.ellipse(x, y, 14 + rnd() * 12, 5 + rnd() * 3, 0, 0, Math.PI * 2); c.stroke();
  }
  // bunting strings
  for (const [y0, sag] of [[66, 34], [104, 26]]) {
    c.strokeStyle = 'rgba(90,60,40,0.6)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-4, y0); c.quadraticCurveTo(280, y0 + sag * 2, 564, y0); c.stroke();
    const cols = ['#e2574c', '#f2b134', '#3f9d7a', '#4a7fc9', '#ef7aa0'];
    for (let i = 0; i < 13; i++) {
      const u = (i + 0.5) / 13, x = -4 + u * 568;
      const y = y0 + sag * 2 * 2 * u * (1 - u) + Math.sin(t * 2 + i) * 1.4;
      poly(c, [[x - 9, y], [x + 9, y], [x, y + 20]], cols[i % cols.length]);
    }
  }
  stall(c, 30, 268, '#c94f38', '#fdf0d5');
  stall(c, 396, 268, '#2e7d6b', '#fdf0d5');
  // crates of produce in front
  crate(c, 44, 388, '#e2574c'); crate(c, 104, 396, '#f2b134');
  crate(c, 408, 392, '#7fb069'); crate(c, 468, 386, '#ef7aa0');
}
function stall(c, x, y, stripe, cloth) {
  rr(c, x, y + 52, 134, 62, 4); c.fillStyle = '#8a6248'; c.fill();
  rr(c, x - 4, y + 44, 142, 14, 4); c.fillStyle = cloth; c.fill();
  line(c, x + 6, y + 52, x + 6, y - 6, '#6e4c36', 5);
  line(c, x + 128, y + 52, x + 128, y - 6, '#6e4c36', 5);
  for (let i = 0; i < 6; i++) {
    const sx = x - 10 + i * 26;
    poly(c, [[sx, y - 8], [sx + 26, y - 8], [sx + 20, y + 22], [sx + 6, y + 22]], i % 2 ? cloth : stripe);
    circ(c, sx + 13, y + 22, 7, i % 2 ? cloth : stripe);
  }
  // goods on the counter
  const cols = ['#e2574c', '#f2b134', '#7fb069', '#ef7aa0', '#f28c38'];
  for (let i = 0; i < 10; i++) circ(c, x + 14 + i * 12, y + 40 - (i % 3) * 4, 6.5, cols[i % cols.length]);
}
function crate(c, x, y, fruit) {
  rr(c, x, y, 52, 30, 3); c.fillStyle = '#a97a4e'; c.fill();
  for (let i = 0; i < 5; i++) circ(c, x + 9 + i * 10, y + 2, 6, fruit);
  line(c, x, y + 12, x + 52, y + 12, 'rgba(70,45,26,0.55)', 2.4);
  line(c, x, y + 22, x + 52, y + 22, 'rgba(70,45,26,0.55)', 2.4);
}
const market = {
  name: 'Market Morning', sub: 'Bunting, bread and bright stalls', time: 150,
  paint: paintMarket,
  diffs: [
    { x: 280, y: 196, r: 44, label: 'the centre stall awning', a: (c) => stall(c, 213, 216, '#7d5a8c', '#fdf0d5'), b: (c) => stall(c, 213, 216, '#e08a2e', '#fdf0d5') },
    { x: 280, y: 52, r: 30, label: 'the tower flag', a: (c) => { line(c, 280, 34, 280, 12, '#5a4230', 3); poly(c, [[280, 12], [304, 18], [280, 26]], '#e2574c'); }, b: () => {} },
    { x: 182, y: 382, r: 38, label: 'the cat', a: (c) => cat(c, 182, 392, '#e8913a'), b: (c) => cat(c, 182, 392, '#5a5a6e') },
    { x: 352, y: 368, r: 36, label: 'the flower buckets', a: (c) => buckets(c, true), b: (c) => buckets(c, false) },
    { x: 96, y: 176, r: 34, label: 'a hanging sign', a: (c) => sign(c, 'bread'), b: (c) => sign(c, 'fish') },
    { x: 470, y: 196, r: 36, label: 'the balloons', a: (c) => balloons(c, 3), b: (c) => balloons(c, 2) },
  ],
};
function cat(c, x, y, fur) {
  ell(c, x, y + 16, 26, 5, 'rgba(80,50,30,0.3)');
  ell(c, x, y, 17, 13, fur);
  circ(c, x + 15, y - 10, 10, fur);
  poly(c, [[x + 7, y - 17], [x + 10, y - 27], [x + 15, y - 18]], fur);
  poly(c, [[x + 17, y - 18], [x + 22, y - 27], [x + 24, y - 16]], fur);
  c.strokeStyle = fur; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 15, y + 2); c.quadraticCurveTo(x - 30, y - 8, x - 24, y - 24); c.stroke();
  circ(c, x + 18, y - 11, 1.8, '#2b2b33'); circ(c, x + 23, y - 11, 1.8, '#2b2b33');
  line(c, x - 6, y - 12, x - 6, y + 8, 'rgba(0,0,0,0.18)', 3);
  line(c, x + 2, y - 13, x + 2, y + 9, 'rgba(0,0,0,0.18)', 3);
}
function buckets(c, flowers) {
  for (const [x, col] of [[330, '#8a97a5'], [356, '#7d8a99']]) {
    poly(c, [[x, 356], [x + 22, 356], [x + 18, 392], [x + 4, 392]], col);
    ell(c, x + 11, 356, 11, 3.4, '#5d6b7a');
  }
  if (flowers) {
    flower(c, 336, 344, 1.15, '#ef7aa0', '#f2b134');
    flower(c, 350, 336, 1.0, '#e2574c', '#ffe9a3');
    flower(c, 366, 342, 1.1, '#b388d9', '#f2b134');
    flower(c, 356, 350, 0.9, '#fdf6e3', '#f28c38');
  }
}
function sign(c, kind) {
  line(c, 78, 150, 118, 150, '#6e4c36', 4);
  line(c, 86, 150, 86, 160, '#6e4c36', 2.4); line(c, 110, 150, 110, 160, '#6e4c36', 2.4);
  rr(c, 72, 160, 52, 34, 6); c.fillStyle = '#7d5a3e'; c.fill();
  c.strokeStyle = '#f2d8a7'; c.lineWidth = 2; c.stroke();
  if (kind === 'bread') {
    ell(c, 98, 178, 16, 9, '#e8b06a');
    line(c, 90, 172, 94, 178, '#b57e3e', 2.4); line(c, 99, 171, 103, 177, '#b57e3e', 2.4);
  } else {
    ell(c, 96, 177, 14, 7, '#7fb2d9');
    poly(c, [[108, 177], [118, 169], [118, 185]], '#5a93c4');
    circ(c, 88, 175, 2, '#2b3a4a');
  }
}
function balloons(c, n) {
  const cols = ['#e2574c', '#4a7fc9', '#f2b134'];
  const pos = [[452, 178], [478, 166], [492, 192]];
  for (let i = 0; i < n; i++) {
    const [x, y] = pos[i];
    c.strokeStyle = 'rgba(90,60,40,0.6)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y + 20); c.quadraticCurveTo(x - 4, y + 44, 472, 252); c.stroke();
    ell(c, x, y, 15, 19, cols[i]);
    ell(c, x - 5, y - 7, 4.5, 7, 'rgba(255,255,255,0.45)', -0.4);
    poly(c, [[x - 3, y + 19], [x + 3, y + 19], [x, y + 24]], cols[i]);
  }
}

// ---------- 3 · Garden Tea Party ----------
function paintGarden(c, t) {
  c.fillStyle = grad(c, 0, 440, [[0, '#bfe6f2'], [0.45, '#e6f4d8'], [1, '#cdebb8']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  circ(c, 500, 56, 24, '#fff3c4'); circ(c, 500, 56, 38, 'rgba(255,232,160,0.4)');
  cloud(c, 120, 52, 0.95, 'rgba(255,255,255,0.95)');
  cloud(c, 330, 76, 0.7, 'rgba(255,255,255,0.85)');
  // hedge wall + arch
  rr(c, -6, 150, 572, 130, 26); c.fillStyle = '#4e8a52'; c.fill();
  const rnd = seeded(33);
  for (let i = 0; i < 90; i++) circ(c, rnd() * 560, 158 + rnd() * 112, 9 + rnd() * 12, i % 3 ? '#57955c' : '#437a48');
  for (let i = 0; i < 26; i++) flower(c, rnd() * 550 + 5, 166 + rnd() * 100, 0.75, ['#ef7aa0', '#fdf6e3', '#f2b134'][i % 3], '#e2574c');
  // lawn
  c.fillStyle = grad(c, 272, 440, [[0, '#8fce6e'], [1, '#5da34c']]);
  c.fillRect(0, 272, PANEL_W, 168);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 556 + 2, y = 282 + rnd() * 150;
    line(c, x, y, x - 2, y - 7, 'rgba(46,110,52,0.55)', 1.8);
    line(c, x + 3, y, x + 5, y - 6, 'rgba(46,110,52,0.45)', 1.8);
  }
  for (let i = 0; i < 22; i++) flower(c, rnd() * 540 + 10, 300 + rnd() * 128, 0.8, ['#ffffff', '#ffd1e3', '#ffe9a3'][i % 3], '#f2a03d');
  // stone path
  for (let i = 0; i < 5; i++) ell(c, 280 + Math.sin(i * 1.4) * 16, 300 + i * 32, 34 + i * 7, 11 + i * 2, '#d8cbb2');
  tree(c, 58, 300, 1.5, '#3f7d46');
  tree(c, 506, 296, 1.35, '#478a4e');
  for (let i = 0; i < 8; i++) circ(c, 30 + rnd() * 60, 210 + rnd() * 50, 4, '#e2574c');
  for (let i = 0; i < 8; i++) circ(c, 478 + rnd() * 56, 214 + rnd() * 46, 4, '#f28c38');
  // tea table
  ell(c, 280, 392, 118, 16, 'rgba(40,90,44,0.35)');
  rr(c, 272, 348, 16, 44, 4); c.fillStyle = '#8a6248'; c.fill();
  ell(c, 280, 348, 112, 24, '#fdf6e3');
  ell(c, 280, 344, 112, 24, '#fffaf0');
  c.strokeStyle = '#e8cfa0'; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(280, 344, 96, 19, 0, 0, Math.PI * 2); c.stroke();
  // chairs
  chair(c, 150, 356); chair(c, 410, 356);
  // string of paper lanterns between trees
  c.strokeStyle = 'rgba(90,70,40,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(70, 196); c.quadraticCurveTo(280, 262, 494, 192); c.stroke();
  const cols = ['#ef7aa0', '#f2b134', '#7fc9a9', '#f28c38', '#b388d9', '#e2574c'];
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6, x = 70 + u * 424;
    const y = 196 + (262 - 196) * 2 * u * (1 - u) - 4 * u + Math.sin(t * 1.8 + i * 2) * 1.6;
    lantern(c, x, y + 16, 0.82, cols[i], false);
  }
  // butterflies (identical on both panels)
  butterfly(c, 120 + Math.sin(t * 0.9) * 14, 300 + Math.cos(t * 1.3) * 8, '#b388d9', t);
  butterfly(c, 448 + Math.cos(t * 0.7) * 12, 322 + Math.sin(t * 1.1) * 7, '#f28c38', t + 2);
}
function chair(c, x, y) {
  rr(c, x - 22, y - 44, 44, 40, 8); c.fillStyle = '#c98d5f'; c.fill();
  rr(c, x - 16, y - 38, 32, 28, 6); c.fillStyle = '#e0aa76'; c.fill();
  rr(c, x - 24, y - 6, 48, 10, 4); c.fillStyle = '#b57e4e'; c.fill();
  line(c, x - 18, y + 4, x - 20, y + 34, '#8a6248', 5);
  line(c, x + 18, y + 4, x + 20, y + 34, '#8a6248', 5);
}
function butterfly(c, x, y, col, t) {
  const flap = 0.55 + Math.abs(Math.sin(t * 9)) * 0.45;
  ell(c, x - 8 * flap, y - 3, 9 * flap, 6, col, -0.5);
  ell(c, x + 8 * flap, y - 3, 9 * flap, 6, col, 0.5);
  ell(c, x - 6 * flap, y + 5, 6.5 * flap, 4.5, col, 0.5);
  ell(c, x + 6 * flap, y + 5, 6.5 * flap, 4.5, col, -0.5);
  ell(c, x, y + 1, 2.2, 7, '#4a3560');
}
function teapot(c, col) {
  ell(c, 246, 330, 24, 17, col);
  ell(c, 246, 316, 13, 6, col);
  circ(c, 246, 309, 4.5, '#f2b134');
  poly(c, [[224, 326], [206, 316], [222, 338]], col);
  c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.arc(272, 330, 11, -1.2, 1.2); c.stroke();
  ell(c, 238, 324, 7, 10, 'rgba(255,255,255,0.35)', -0.4);
  flower(c, 250, 334, 0.85, '#ffffff', '#f2b134');
}
function cup(c, x, y, col) {
  ell(c, x, y + 12, 15, 4, '#e8cfa0');
  poly(c, [[x - 11, y], [x + 11, y], [x + 8, y + 12], [x - 8, y + 12]], col);
  ell(c, x, y, 11, 3.4, '#8a5a34');
  c.strokeStyle = col; c.lineWidth = 3;
  c.beginPath(); c.arc(x + 13, y + 6, 5, -1.2, 1.2); c.stroke();
}
const garden = {
  name: 'Garden Tea Party', sub: 'Lanterns, lawn and lemon cake', time: 140,
  paint: paintGarden,
  diffs: [
    { x: 246, y: 328, r: 40, label: 'the teapot', a: (c) => teapot(c, '#e2574c'), b: (c) => teapot(c, '#4a7fc9') },
    { x: 322, y: 330, r: 38, label: 'the cake', a: (c) => cake(c, 3), b: (c) => cake(c, 2) },
    { x: 196, y: 338, r: 30, label: 'a teacup', a: (c) => cup(c, 196, 334, '#ef7aa0'), b: () => {} },
    { x: 368, y: 340, r: 30, label: 'the other teacup', a: (c) => cup(c, 368, 336, '#7fc9a9'), b: (c) => cup(c, 368, 336, '#f2b134') },
    { x: 280, y: 196, r: 40, label: 'the garden arch sign', a: (c) => archSign(c, true), b: (c) => archSign(c, false) },
    { x: 96, y: 398, r: 36, label: 'the watering can', a: (c) => wateringCan(c, '#4a9d8f'), b: () => {} },
  ],
};
function cake(c, berries) {
  ell(c, 322, 346, 30, 6, '#e8cfa0');
  rr(c, 298, 322, 48, 22, 5); c.fillStyle = '#f7d774'; c.fill();
  rr(c, 298, 322, 48, 9, 5); c.fillStyle = '#fff3f8'; c.fill();
  for (let i = 0; i < 6; i++) circ(c, 304 + i * 8, 333, 3.4, '#fff3f8');
  const pos = [[308, 318], [322, 314], [336, 318]];
  for (let i = 0; i < berries; i++) {
    circ(c, pos[i][0], pos[i][1], 5.5, '#d94f6b');
    poly(c, [[pos[i][0] - 4, pos[i][1] - 5], [pos[i][0] + 4, pos[i][1] - 5], [pos[i][0], pos[i][1] - 10]], '#4e8a52');
  }
}
function archSign(c, heart) {
  line(c, 238, 268, 238, 196, '#7d5a3e', 6);
  line(c, 322, 268, 322, 196, '#7d5a3e', 6);
  c.strokeStyle = '#7d5a3e'; c.lineWidth = 6;
  c.beginPath(); c.arc(280, 196, 42, Math.PI, 0); c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    flower(c, 280 + Math.cos(a) * 42, 196 + Math.sin(a) * 42, 0.8, i % 2 ? '#ef7aa0' : '#fdf6e3', '#f2b134');
  }
  rr(c, 248, 176, 64, 26, 7); c.fillStyle = '#8a6248'; c.fill();
  c.strokeStyle = '#f2d8a7'; c.lineWidth = 2; c.stroke();
  if (heart) {
    c.beginPath();
    c.moveTo(280, 196);
    c.bezierCurveTo(262, 182, 272, 172, 280, 182);
    c.bezierCurveTo(288, 172, 298, 182, 280, 196);
    c.fillStyle = '#e2574c'; c.fill();
  } else {
    star(c, 280, 189, 10, '#f2b134');
  }
}
function wateringCan(c, col) {
  rr(c, 76, 392, 42, 30, 7); c.fillStyle = col; c.fill();
  poly(c, [[78, 398], [54, 382], [58, 376], [82, 390]], col);
  circ(c, 55, 378, 6, col);
  c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.arc(122, 406, 13, -1.3, 1.3); c.stroke();
  c.beginPath(); c.arc(97, 392, 15, Math.PI, 0); c.stroke();
  flower(c, 97, 408, 0.95, '#ffffff', '#f2b134');
  for (let i = 0; i < 5; i++) circ(c, 44 - i * 3, 392 + i * 6, 2.2, 'rgba(90,160,220,0.8)');
}

// ---------- 4 · Alpine Cabin ----------
function paintAlpine(c, t) {
  c.fillStyle = grad(c, 0, 440, [[0, '#2e4470'], [0.45, '#7d9cc4'], [0.75, '#e8d9c0'], [1, '#f4e8d4']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const rnd = seeded(55);
  for (let i = 0; i < 60; i++) {
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.3));
    circ(c, rnd() * 560, rnd() * 150, 1.5, `rgba(255,250,230,${tw})`);
  }
  circ(c, 84, 64, 24, '#fdf6dd'); circ(c, 96, 56, 20, '#43598a');
  // mountain ranges
  poly(c, [[-10, 300], [110, 130], [220, 300]], '#5d7396');
  poly(c, [[84, 168], [110, 130], [138, 170], [122, 162], [110, 176], [96, 160]], '#f4f8fc');
  poly(c, [[150, 300], [300, 96], [440, 300]], '#4c6285');
  poly(c, [[262, 142], [300, 96], [340, 144], [320, 134], [302, 152], [284, 132]], '#ffffff');
  poly(c, [[380, 300], [492, 158], [570, 300]], '#5d7396');
  poly(c, [[466, 190], [492, 158], [520, 192], [504, 184], [492, 198], [480, 182]], '#f4f8fc');
  // snowy ground
  c.fillStyle = grad(c, 292, 440, [[0, '#eef4fa'], [1, '#c9d9ea']]);
  c.fillRect(0, 292, PANEL_W, 148);
  ell(c, 110, 356, 150, 34, 'rgba(255,255,255,0.65)');
  ell(c, 470, 404, 170, 40, 'rgba(255,255,255,0.55)');
  // pine forest edges
  for (const [x, s] of [[26, 1.15], [64, 0.9], [502, 1.05], [538, 1.3], [468, 0.8]]) pine(c, x, 356, s);
  // frozen pond
  ell(c, 428, 398, 92, 26, '#a9cbe4');
  ell(c, 428, 394, 92, 24, '#bcd9ee');
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    c.beginPath(); c.moveTo(366 + i * 26, 402 - (i % 2) * 8);
    c.lineTo(392 + i * 26, 396 + (i % 2) * 7); c.stroke();
  }
  // falling snow (same on both panels)
  for (let i = 0; i < 42; i++) {
    const x = (i * 67 + Math.sin(t + i) * 9) % 560;
    const y = (i * 41 + t * 26) % 440;
    circ(c, x, y, 1.6 + (i % 3) * 0.7, 'rgba(255,255,255,0.85)');
  }
  // footprints to the cabin door
  for (let i = 0; i < 6; i++) ell(c, 238 + i * 7 + (i % 2) * 9, 428 - i * 12, 5, 3, 'rgba(140,165,195,0.7)', 0.4);
}
function pine(c, x, y, s) {
  rr(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, 3 * s); c.fillStyle = '#5d4230'; c.fill();
  for (let i = 0; i < 3; i++) {
    const w = (40 - i * 9) * s, top = y - (86 - i * 26) * s, bot = y - (30 - i * 22) * s;
    poly(c, [[x - w, bot], [x, top], [x + w, bot]], i % 2 ? '#2f6b4f' : '#35755a');
    poly(c, [[x - w * 0.42, bot - (bot - top) * 0.52], [x, top], [x + w * 0.42, bot - (bot - top) * 0.52]], 'rgba(244,248,252,0.85)');
  }
}
function cabin(c, doorCol, wreath) {
  ell(c, 210, 372, 130, 15, 'rgba(120,150,185,0.4)');
  rr(c, 118, 258, 184, 108, 5); c.fillStyle = '#8a5f3f'; c.fill();
  for (let y = 274; y < 362; y += 17) line(c, 120, y, 300, y, 'rgba(70,44,26,0.5)', 2.6);
  poly(c, [[100, 264], [210, 186], [320, 264]], '#6e4a30');
  poly(c, [[100, 264], [210, 186], [320, 264], [302, 264], [210, 202], [118, 264]], '#f4f8fc');
  rr(c, 262, 196, 24, 44, 3); c.fillStyle = '#9a8a7d'; c.fill();
  rr(c, 258, 190, 32, 10, 3); c.fillStyle = '#f4f8fc'; c.fill();
  windowLit(c, 136, 288, 36, 40, true);
  windowLit(c, 250, 288, 36, 40, true);
  rr(c, 192, 292, 38, 74, 5); c.fillStyle = doorCol; c.fill();
  c.strokeStyle = 'rgba(50,30,18,0.6)'; c.lineWidth = 2.4; c.stroke();
  circ(c, 222, 332, 3.4, '#f2b134');
  if (wreath) {
    c.strokeStyle = '#2f6b4f'; c.lineWidth = 7;
    c.beginPath(); c.arc(211, 312, 11, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(c, 211 + Math.cos(a) * 11, 312 + Math.sin(a) * 11, 2.6, '#e2574c');
    }
  }
  // warm light spill
  ell(c, 211, 374, 52, 9, 'rgba(255,214,130,0.4)');
}
const alpine = {
  name: 'Alpine Cabin', sub: 'Snowfall and lamplit windows', time: 140,
  paint: paintAlpine,
  diffs: [
    { x: 211, y: 292, r: 96, label: 'the cabin door', a: (c) => cabin(c, '#b54434', true), b: (c) => cabin(c, '#2e7d6b', false) },
    { x: 274, y: 150, r: 42, label: 'the chimney smoke', a: (c) => smoke(c, 4), b: (c) => smoke(c, 2) },
    { x: 96, y: 386, r: 40, label: 'the snowman', a: (c) => snowman(c, '#e2574c'), b: (c) => snowman(c, '#4a7fc9') },
    { x: 428, y: 392, r: 44, label: 'the skater', a: (c) => skater(c), b: () => {} },
    { x: 352, y: 330, r: 38, label: 'the sled', a: (c) => sled(c, '#c94f38'), b: (c) => sled(c, '#7d5a8c') },
    { x: 150, y: 120, r: 34, label: 'a shooting star', a: (c) => shootingStar(c), b: () => {} },
    { x: 486, y: 292, r: 40, label: 'the decorated pine', a: (c) => decoratedPine(c), b: (c) => pine(c, 486, 340, 1.0) },
  ],
};
function smoke(c, puffs) {
  for (let i = 0; i < puffs; i++) {
    const x = 274 + i * 13, y = 182 - i * 17, r = 9 + i * 4.5;
    circ(c, x, y, r, `rgba(244,248,252,${0.92 - i * 0.14})`);
  }
}
function snowman(c, scarf) {
  ell(c, 96, 424, 34, 6, 'rgba(120,150,185,0.45)');
  circ(c, 96, 400, 24, '#ffffff'); circ(c, 96, 362, 17, '#ffffff');
  circ(c, 90, 358, 2.2, '#2b2b33'); circ(c, 102, 358, 2.2, '#2b2b33');
  poly(c, [[96, 362], [114, 366], [96, 368]], '#f28c38');
  rr(c, 78, 376, 36, 9, 4); c.fillStyle = scarf; c.fill();
  rr(c, 104, 382, 9, 24, 4); c.fillStyle = scarf; c.fill();
  circ(c, 96, 396, 2.6, '#2b2b33'); circ(c, 96, 408, 2.6, '#2b2b33');
  line(c, 76, 392, 52, 374, '#6e4a30', 4); line(c, 116, 392, 140, 378, '#6e4a30', 4);
  rr(c, 80, 338, 32, 6, 3); c.fillStyle = '#33415e'; c.fill();
  rr(c, 86, 318, 20, 22, 3); c.fillStyle = '#33415e'; c.fill();
}
function skater(c) {
  ell(c, 428, 420, 30, 5, 'rgba(110,150,190,0.5)');
  line(c, 428, 392, 414, 416, '#33415e', 6);
  line(c, 428, 392, 446, 410, '#33415e', 6);
  line(c, 414, 416, 406, 418, '#e8eef4', 3); line(c, 446, 410, 456, 412, '#e8eef4', 3);
  poly(c, [[416, 392], [440, 392], [434, 360], [422, 360]], '#d94f6b');
  line(c, 424, 368, 402, 380, '#d94f6b', 6);
  line(c, 434, 368, 454, 354, '#d94f6b', 6);
  circ(c, 428, 350, 10, '#f2c49b');
  ell(c, 428, 342, 11, 6, '#f2b134');
  circ(c, 428, 334, 4.5, '#fdf6e3');
}
function sled(c, col) {
  c.strokeStyle = '#8a97a5'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(318, 356); c.lineTo(380, 356); c.quadraticCurveTo(394, 356, 392, 342); c.stroke();
  line(c, 330, 356, 330, 344, '#6e4c36', 4); line(c, 366, 356, 366, 344, '#6e4c36', 4);
  rr(c, 318, 334, 66, 11, 5); c.fillStyle = col; c.fill();
  for (let i = 0; i < 4; i++) line(c, 330 + i * 15, 335, 330 + i * 15, 344, 'rgba(255,255,255,0.4)', 2.4);
  rr(c, 332, 316, 34, 20, 5); c.fillStyle = '#f2b134'; c.fill();
  line(c, 349, 316, 349, 336, '#e2574c', 4); line(c, 332, 326, 366, 326, '#e2574c', 4);
}
function shootingStar(c) {
  const g = c.createLinearGradient(108, 142, 196, 96);
  g.addColorStop(0, 'rgba(255,244,200,0)'); g.addColorStop(1, 'rgba(255,244,200,0.95)');
  c.strokeStyle = g; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(108, 142); c.lineTo(190, 100); c.stroke();
  star(c, 196, 97, 10, '#fff3c4');
}
function decoratedPine(c) {
  pine(c, 486, 340, 1.0);
  const cols = ['#e2574c', '#f2b134', '#4a7fc9', '#ef7aa0'];
  const pos = [[486, 268], [472, 292], [500, 292], [464, 318], [486, 312], [508, 318]];
  pos.forEach(([x, y], i) => circ(c, x, y, 4.6, cols[i % cols.length]));
  star(c, 486, 250, 10, '#ffd94d');
}

// ---------- 5 · Night Fair ----------
function paintFair(c, t) {
  c.fillStyle = grad(c, 0, 440, [[0, '#1d1b3d'], [0.55, '#3a2a5e'], [1, '#5e3560']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const rnd = seeded(77);
  for (let i = 0; i < 80; i++) {
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.2 + i * 1.9));
    circ(c, rnd() * 560, rnd() * 210, 1.4, `rgba(255,246,220,${tw})`);
  }
  circ(c, 512, 52, 21, '#fdf6dd'); circ(c, 501, 45, 18, '#2a2450');
  // ferris wheel (turns slowly, identical on both panels)
  ferris(c, 150, 196, 118, t * 0.12);
  // carousel right
  carousel(c, 428, 300, t);
  // ground
  c.fillStyle = grad(c, 352, 440, [[0, '#4a2c50'], [1, '#33203e']]);
  c.fillRect(0, 352, PANEL_W, 88);
  ell(c, 280, 404, 300, 30, 'rgba(255,190,110,0.13)');
  for (let i = 0; i < 40; i++) circ(c, rnd() * 556 + 2, 360 + rnd() * 74, 2, 'rgba(255,220,170,0.25)');
  // string lights across the top
  for (const [y0, sag] of [[26, 40], [64, 30]]) {
    c.strokeStyle = 'rgba(20,14,36,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-4, y0); c.quadraticCurveTo(280, y0 + sag * 2, 564, y0); c.stroke();
    const cols = ['#ffd94d', '#ef7aa0', '#7fc9e8', '#9be15d', '#f28c38'];
    for (let i = 0; i < 15; i++) {
      const u = (i + 0.5) / 15, x = -4 + u * 568;
      const y = y0 + sag * 4 * u * (1 - u);
      const glow = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.3);
      circ(c, x, y + 7, 9, `rgba(255,214,120,${0.16 * glow})`);
      circ(c, x, y + 7, 3.6, cols[i % cols.length]);
    }
  }
  // ticket booth centre
  booth(c, 280, 356);
}
function ferris(c, cx, cy, r, rot) {
  line(c, cx, cy, cx - 58, cy + 158, '#8a7bb8', 7);
  line(c, cx, cy, cx + 58, cy + 158, '#8a7bb8', 7);
  c.strokeStyle = '#c9b8e8'; c.lineWidth = 4;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(201,184,232,0.5)'; c.lineWidth = 2.4; c.stroke();
  const cols = ['#e2574c', '#f2b134', '#4a9d8f', '#4a7fc9', '#ef7aa0', '#9be15d', '#f28c38', '#b388d9'];
  for (let i = 0; i < 8; i++) {
    const a = rot + (i / 8) * Math.PI * 2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    line(c, cx, cy, x, y, 'rgba(201,184,232,0.65)', 2.6);
    rr(c, x - 15, y + 2, 30, 22, 7); c.fillStyle = cols[i]; c.fill();
    ell(c, x, y + 3, 15, 5, 'rgba(255,255,255,0.35)');
    circ(c, x, y - 2, 3.4, '#ffe9a3');
  }
  circ(c, cx, cy, 13, '#ffd94d'); star(c, cx, cy, 9, '#e08a2e');
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    circ(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.6, i % 2 ? '#ffd94d' : '#ef7aa0');
  }
}
function carousel(c, cx, base, t) {
  ell(c, cx, base + 58, 104, 14, 'rgba(20,10,30,0.45)');
  rr(c, cx - 88, base + 40, 176, 16, 7); c.fillStyle = '#7d4a6b'; c.fill();
  rr(c, cx - 10, base - 96, 20, 140, 6); c.fillStyle = '#c9a86a'; c.fill();
  for (let i = 0; i < 6; i++) {
    const u = i / 5, x = cx - 76 + u * 152;
    const bob = Math.sin(t * 2.4 + i * 1.05) * 7;
    line(c, x, base - 84, x, base + 42, '#e8d9b0', 3);
    horse(c, x, base + 6 + bob, ['#fdf6e3', '#f2c49b', '#d9c8e8'][i % 3], ['#e2574c', '#4a7fc9', '#4a9d8f'][i % 3]);
  }
  // striped canopy
  for (let i = 0; i < 8; i++) {
    const x0 = cx - 104 + i * 26;
    poly(c, [[cx, base - 148], [x0, base - 82], [x0 + 26, base - 82]], i % 2 ? '#fdf0d5' : '#c94f6b');
  }
  for (let i = 0; i < 9; i++) circ(c, cx - 104 + i * 26, base - 80, 6.5, i % 2 ? '#fdf0d5' : '#c94f6b');
  circ(c, cx, base - 152, 7, '#ffd94d');
  for (let i = 0; i < 12; i++) circ(c, cx - 96 + i * 17.5, base - 70, 2.8, i % 2 ? '#ffd94d' : '#7fc9e8');
}
function horse(c, x, y, body, saddle) {
  ell(c, x, y, 17, 9, body);
  poly(c, [[x + 12, y - 4], [x + 22, y - 16], [x + 26, y - 12], [x + 18, y + 2]], body);
  circ(c, x + 24, y - 14, 5.5, body);
  poly(c, [[x + 19, y - 18], [x + 22, y - 24], [x + 24, y - 17]], body);
  rr(c, x - 7, y - 11, 14, 8, 3); c.fillStyle = saddle; c.fill();
  line(c, x - 12, y + 6, x - 16, y + 18, body, 4.4);
  line(c, x + 11, y + 6, x + 16, y + 17, body, 4.4);
  c.strokeStyle = saddle; c.lineWidth = 4.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 16, y - 4); c.quadraticCurveTo(x - 26, y + 2, x - 23, y + 14); c.stroke();
  circ(c, x + 26, y - 15, 1.5, '#2b2b33');
}
function booth(c, cx, base) {
  rr(c, cx - 44, base - 78, 88, 80, 5); c.fillStyle = '#8c4a5e'; c.fill();
  for (let i = 0; i < 5; i++) {
    const x = cx - 52 + i * 21;
    poly(c, [[x, base - 96], [x + 21, base - 96], [x + 17, base - 74], [x + 4, base - 74]], i % 2 ? '#fdf0d5' : '#e08a2e');
  }
  windowLit(c, cx - 28, base - 64, 56, 40, true);
  rr(c, cx - 34, base - 18, 68, 10, 4); c.fillStyle = '#6e3850'; c.fill();
  circ(c, cx, base - 104, 9, '#ffd94d'); star(c, cx, base - 104, 6.5, '#e08a2e');
}
const fair = {
  name: 'Night Fair', sub: 'Ferris lights and carousel horses', time: 130,
  paint: paintFair,
  diffs: [
    { x: 150, y: 196, r: 60, label: 'the ferris hub star', a: (c) => star(c, 150, 196, 16, '#e2574c'), b: (c) => star(c, 150, 196, 16, '#4a9d8f') },
    { x: 428, y: 168, r: 42, label: 'the carousel flag', a: (c) => { line(c, 428, 146, 428, 118, '#e8d9b0', 3); poly(c, [[428, 118], [454, 126], [428, 136]], '#e2574c'); }, b: () => {} },
    { x: 280, y: 300, r: 46, label: 'the booth sign', a: (c) => boothSign(c, 'tickets'), b: (c) => boothSign(c, 'prizes') },
    { x: 84, y: 398, r: 40, label: 'the popcorn cart', a: (c) => popcorn(c, true), b: (c) => popcorn(c, false) },
    { x: 492, y: 404, r: 38, label: 'the strongman bell', a: (c) => bellGame(c, 150), b: (c) => bellGame(c, 196) },
    { x: 330, y: 120, r: 36, label: 'a firework', a: (c) => firework(c, '#ef7aa0'), b: () => {} },
    { x: 196, y: 404, r: 36, label: 'the balloon seller', a: (c) => balloonsAt(c, 196, 404, 3), b: (c) => balloonsAt(c, 196, 404, 2) },
  ],
};
function boothSign(c, kind) {
  rr(c, 238, 284, 84, 30, 8); c.fillStyle = '#2a2450'; c.fill();
  c.strokeStyle = '#ffd94d'; c.lineWidth = 2.2; c.stroke();
  c.fillStyle = '#ffd94d'; c.font = 'bold 15px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(kind === 'tickets' ? 'TICKETS' : 'PRIZES', 280, 300);
}
function popcorn(c, full) {
  rr(c, 52, 386, 64, 44, 6); c.fillStyle = '#c94f38'; c.fill();
  rr(c, 58, 356, 52, 34, 5); c.fillStyle = 'rgba(190,225,245,0.85)'; c.fill();
  c.strokeStyle = '#8c3a2a'; c.lineWidth = 3; c.stroke();
  if (full) {
    const rnd = seeded(9);
    for (let i = 0; i < 16; i++) circ(c, 64 + rnd() * 40, 362 + rnd() * 22, 5, i % 3 ? '#fff3d6' : '#f2d8a7');
  }
  circ(c, 66, 438, 9, '#33415e'); circ(c, 102, 438, 9, '#33415e');
  poly(c, [[52, 356], [116, 356], [108, 342], [60, 342]], '#e08a2e');
  star(c, 84, 408, 10, '#ffd94d');
}
function bellGame(c, puckY) {
  rr(c, 484, 330, 14, 96, 5); c.fillStyle = '#7d5a8c'; c.fill();
  for (let i = 0; i < 5; i++) circ(c, 491, 348 + i * 17, 3.2, ['#e2574c', '#f2b134', '#9be15d', '#4a7fc9', '#ef7aa0'][i]);
  circ(c, 491, puckY + 220, 8, '#ffd94d');
  ell(c, 491, 322, 15, 11, '#f2b134');
  circ(c, 491, 308, 5, '#e08a2e');
  rr(c, 462, 422, 58, 12, 5); c.fillStyle = '#5e4470'; c.fill();
}
function firework(c, col) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x2 = 330 + Math.cos(a) * 34, y2 = 120 + Math.sin(a) * 34;
    line(c, 330 + Math.cos(a) * 10, 120 + Math.sin(a) * 10, x2, y2, col, 3);
    circ(c, x2, y2, 3.4, '#ffd94d');
  }
  circ(c, 330, 120, 5, '#fff3c4');
}
function balloonsAt(c, x, y, n) {
  const cols = ['#ef7aa0', '#7fc9e8', '#ffd94d'];
  const pos = [[x - 16, y - 58], [x + 4, y - 72], [x + 22, y - 52]];
  for (let i = 0; i < n; i++) {
    const [bx, by] = pos[i];
    c.strokeStyle = 'rgba(240,230,210,0.65)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(bx, by + 18); c.quadraticCurveTo(bx - 3, by + 40, x, y - 6); c.stroke();
    ell(c, bx, by, 14, 18, cols[i]);
    ell(c, bx - 5, by - 6, 4, 6.5, 'rgba(255,255,255,0.5)', -0.4);
  }
  circ(c, x, y - 16, 9, '#f2c49b');
  ell(c, x, y - 24, 10, 5, '#4a7fc9');
  rr(c, x - 10, y - 8, 20, 30, 6); c.fillStyle = '#4a9d8f'; c.fill();
}

// ---------- 6 · Library Nook ----------
function paintLibrary(c, t) {
  c.fillStyle = grad(c, 0, 440, [[0, '#5e4632'], [0.6, '#7a5a3e'], [1, '#8c6a48']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // wallpaper diamonds
  c.strokeStyle = 'rgba(240,214,170,0.13)'; c.lineWidth = 1.6;
  for (let x = -40; x < 600; x += 44) for (let y = 0; y < 330; y += 44) {
    c.beginPath();
    c.moveTo(x + 22, y); c.lineTo(x + 44, y + 22); c.lineTo(x + 22, y + 44); c.lineTo(x, y + 22);
    c.closePath(); c.stroke();
  }
  // floor + rug
  c.fillStyle = grad(c, 348, 440, [[0, '#6e4c30'], [1, '#54381f']]);
  c.fillRect(0, 348, PANEL_W, 92);
  for (let x = 0; x < 560; x += 56) line(c, x, 350, x - 18, 440, 'rgba(40,24,12,0.4)', 2.4);
  ell(c, 280, 402, 196, 34, '#8c3a4a');
  ell(c, 280, 402, 172, 27, '#a34a5a');
  ell(c, 280, 402, 120, 18, '#8c3a4a');
  // bookshelves left and right
  shelf(c, 18, 44, 150, 300, 11);
  shelf(c, 392, 44, 150, 300, 23);
  // arched window centre
  windowArch(c, 280, 168, t);
  // fireplace glow bottom centre-left is a diff; armchair + side table base
  armchair(c, 280, 356, '#7d4a5e');
  // hanging lamp
  line(c, 280, 0, 280, 44, '#3a2a1c', 3.4);
  poly(c, [[248, 76], [312, 76], [294, 44], [266, 44]], '#2e7d6b');
  circ(c, 280, 80, 8, '#ffe9a3');
  const g = c.createRadialGradient(280, 84, 4, 280, 84, 130);
  g.addColorStop(0, 'rgba(255,220,150,0.4)'); g.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = g; c.fillRect(150, 0, 260, 220);
}
function shelf(c, x, y, w, h, seed) {
  rr(c, x, y, w, h, 5); c.fillStyle = '#4e3826'; c.fill();
  rr(c, x + 7, y + 7, w - 14, h - 14, 4); c.fillStyle = '#5d4430'; c.fill();
  const rnd = seeded(seed);
  const cols = ['#b54434', '#2e7d6b', '#4a7fc9', '#e0a83e', '#7d5a8c', '#c96a3a', '#5a8a4a', '#8c3a4a'];
  for (let row = 0; row < 4; row++) {
    const shelfY = y + 16 + row * 72;
    let bx = x + 13;
    while (bx < x + w - 24) {
      const bw = 9 + rnd() * 8, bh = 44 + rnd() * 14;
      rr(c, bx, shelfY + 58 - bh, bw, bh, 2);
      c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.fill();
      line(c, bx + 2, shelfY + 58 - bh + 8, bx + bw - 2, shelfY + 58 - bh + 8, 'rgba(255,240,200,0.65)', 2);
      bx += bw + 2.5;
      if (rnd() < 0.12) bx += 12;
    }
    rr(c, x + 9, shelfY + 58, w - 18, 7, 3); c.fillStyle = '#6e4c30'; c.fill();
  }
}
function windowArch(c, cx, cy, t) {
  c.save();
  c.beginPath();
  c.moveTo(cx - 62, cy + 104); c.lineTo(cx - 62, cy - 30);
  c.arc(cx, cy - 30, 62, Math.PI, 0);
  c.lineTo(cx + 62, cy + 104); c.closePath(); c.clip();
  c.fillStyle = grad(c, cy - 92, cy + 104, [[0, '#2a3a63'], [0.7, '#5e7bab'], [1, '#c9d9ea']]);
  c.fillRect(cx - 62, cy - 92, 124, 196);
  const rnd = seeded(4);
  for (let i = 0; i < 26; i++) circ(c, cx - 56 + rnd() * 112, cy - 86 + rnd() * 110, 1.4, 'rgba(255,250,230,0.9)');
  circ(c, cx + 30, cy - 56, 15, '#fdf6dd'); circ(c, cx + 22, cy - 62, 13, '#33477a');
  poly(c, [[cx - 62, cy + 104], [cx - 20, cy + 40], [cx + 26, cy + 104]], '#e8eff7');
  poly(c, [[cx - 6, cy + 104], [cx + 38, cy + 52], [cx + 62, cy + 104]], '#dbe7f2');
  for (let i = 0; i < 20; i++) {
    const x = cx - 58 + ((i * 37) % 116);
    const y = cy - 88 + ((i * 53 + t * 22) % 190);
    circ(c, x, y, 1.8, 'rgba(255,255,255,0.9)');
  }
  c.restore();
  c.strokeStyle = '#4e3826'; c.lineWidth = 7;
  c.beginPath();
  c.moveTo(cx - 62, cy + 104); c.lineTo(cx - 62, cy - 30);
  c.arc(cx, cy - 30, 62, Math.PI, 0);
  c.lineTo(cx + 62, cy + 104); c.stroke();
  line(c, cx, cy - 92, cx, cy + 104, '#4e3826', 5);
  line(c, cx - 62, cy + 16, cx + 62, cy + 16, '#4e3826', 5);
  // curtains
  for (const side of [-1, 1]) {
    poly(c, [[cx + side * 62, cy - 88], [cx + side * 34, cy - 78], [cx + side * 48, cy + 60], [cx + side * 64, cy + 104]], '#8c3a4a');
    poly(c, [[cx + side * 56, cy - 84], [cx + side * 42, cy - 76], [cx + side * 52, cy + 40]], 'rgba(255,200,190,0.25)');
  }
}
function armchair(c, x, y, col) {
  ell(c, x, y + 52, 74, 12, 'rgba(30,16,8,0.4)');
  rr(c, x - 52, y - 62, 104, 92, 26); c.fillStyle = col; c.fill();
  rr(c, x - 40, y - 50, 80, 66, 20); c.fillStyle = 'rgba(255,220,210,0.16)'; c.fill();
  rr(c, x - 66, y - 18, 30, 62, 14); c.fillStyle = col; c.fill();
  rr(c, x + 36, y - 18, 30, 62, 14); c.fillStyle = col; c.fill();
  rr(c, x - 44, y + 8, 88, 34, 14); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fill();
  for (const dx of [-30, 0, 30]) circ(c, x + dx, y - 34, 3.4, 'rgba(0,0,0,0.3)');
  line(c, x - 40, y + 44, x - 44, y + 58, '#4e3826', 6);
  line(c, x + 40, y + 44, x + 44, y + 58, '#4e3826', 6);
}
const library = {
  name: 'Library Nook', sub: 'Lamplight, leather and quiet snow', time: 130,
  paint: paintLibrary,
  diffs: [
    { x: 280, y: 322, r: 52, label: 'the cushion', a: (c) => cushion(c, '#e0a83e'), b: (c) => cushion(c, '#2e7d6b') },
    { x: 186, y: 368, r: 44, label: 'the sleeping cat', a: (c) => sleepingCat(c), b: () => {} },
    { x: 382, y: 352, r: 46, label: 'the side table lamp', a: (c) => tableLamp(c, true), b: (c) => tableLamp(c, false) },
    { x: 93, y: 116, r: 42, label: 'the globe', a: (c) => globe(c, '#4a9dc9'), b: (c) => globe(c, '#c98a4a') },
    { x: 467, y: 116, r: 42, label: 'the clock', a: (c) => wallClock(c, 4, 5), b: (c) => wallClock(c, 9, 5) },
    { x: 280, y: 120, r: 40, label: 'the window wreath', a: (c) => windowWreath(c), b: () => {} },
    { x: 120, y: 300, r: 40, label: 'the book stack', a: (c) => bookStack(c, 4), b: (c) => bookStack(c, 3) },
    { x: 452, y: 312, r: 42, label: 'the plant', a: (c) => plant(c, true), b: (c) => plant(c, false) },
  ],
};
function cushion(c, col) {
  rr(c, 248, 296, 64, 52, 16); c.fillStyle = col; c.fill();
  c.strokeStyle = 'rgba(80,50,20,0.45)'; c.lineWidth = 2.4; c.stroke();
  flower(c, 280, 322, 1.5, '#fdf6e3', '#c94f38');
  for (const [x, y] of [[256, 304], [304, 304], [256, 340], [304, 340]]) circ(c, x, y, 3, 'rgba(80,50,20,0.5)');
}
function sleepingCat(c) {
  ell(c, 186, 388, 44, 15, '#e8913a');
  circ(c, 220, 380, 15, '#e8913a');
  poly(c, [[210, 368], [213, 356], [219, 367]], '#e8913a');
  poly(c, [[223, 367], [228, 356], [231, 369]], '#e8913a');
  c.strokeStyle = '#c9742a'; c.lineWidth = 3; c.lineCap = 'round';
  for (const dx of [-24, -8, 8]) { c.beginPath(); c.arc(186 + dx, 388, 10, -0.6, 0.9); c.stroke(); }
  c.strokeStyle = '#e8913a'; c.lineWidth = 7;
  c.beginPath(); c.arc(186, 390, 40, 0.25, 1.5); c.stroke();
  line(c, 214, 380, 220, 380, '#7a4a20', 2.4); line(c, 226, 380, 231, 380, '#7a4a20', 2.4);
  c.fillStyle = 'rgba(240,230,255,0.85)'; c.font = 'italic bold 17px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('z', 244, 356); c.font = 'italic bold 13px Georgia, serif'; c.fillText('z', 256, 342);
}
function tableLamp(c, lit) {
  rr(c, 352, 376, 60, 9, 4); c.fillStyle = '#4e3826'; c.fill();
  line(c, 360, 385, 356, 420, '#4e3826', 6); line(c, 404, 385, 408, 420, '#4e3826', 6);
  if (lit) {
    const g = c.createRadialGradient(382, 330, 4, 382, 330, 84);
    g.addColorStop(0, 'rgba(255,220,150,0.55)'); g.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = g; c.fillRect(298, 246, 168, 168);
  }
  line(c, 382, 376, 382, 338, '#8c6a3a', 5);
  ell(c, 382, 378, 16, 5, '#8c6a3a');
  poly(c, [[356, 340], [408, 340], [394, 304], [370, 304]], lit ? '#f2c46b' : '#9a8a7d');
  ell(c, 382, 340, 26, 5, lit ? '#ffe9a3' : '#7d6f61');
  // mug beside the lamp
  rr(c, 356, 360, 17, 15, 4); c.fillStyle = '#b54434'; c.fill();
  c.strokeStyle = '#b54434'; c.lineWidth = 3;
  c.beginPath(); c.arc(376, 367, 5, -1.2, 1.2); c.stroke();
  if (lit) {
    c.strokeStyle = 'rgba(255,246,230,0.75)'; c.lineWidth = 2.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(362, 354); c.quadraticCurveTo(358, 346, 363, 338); c.stroke();
  }
}
function globe(c, ocean) {
  circ(c, 93, 108, 30, ocean);
  ell(c, 80, 96, 13, 9, '#7fb069', -0.4);
  ell(c, 104, 118, 11, 8, '#7fb069', 0.5);
  ell(c, 92, 126, 8, 5, '#8fce6e', 0.2);
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.8;
  c.beginPath(); c.ellipse(93, 108, 30, 11, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.ellipse(93, 108, 12, 30, 0.35, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#c9a86a'; c.lineWidth = 4;
  c.beginPath(); c.arc(93, 108, 34, 0.5, 2.4); c.stroke();
  line(c, 93, 142, 93, 152, '#8c6a3a', 5);
  ell(c, 93, 155, 22, 5, '#8c6a3a');
}
function wallClock(c, hour, minute) {
  circ(c, 467, 112, 30, '#fdf6e3');
  c.strokeStyle = '#4e3826'; c.lineWidth = 5;
  c.beginPath(); c.arc(467, 112, 30, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 467 + Math.cos(a) * 23, 112 + Math.sin(a) * 23, 467 + Math.cos(a) * 27, 112 + Math.sin(a) * 27, '#7a5a40', 2.4);
  }
  const ha = ((hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const ma = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  line(c, 467, 112, 467 + Math.cos(ha) * 15, 112 + Math.sin(ha) * 15, '#4e3826', 4.4);
  line(c, 467, 112, 467 + Math.cos(ma) * 22, 112 + Math.sin(ma) * 22, '#4e3826', 3);
  circ(c, 467, 112, 3.4, '#b54434');
  rr(c, 459, 146, 16, 26, 7); c.fillStyle = '#6e4c30'; c.fill();
  circ(c, 467, 164, 6, '#c9a86a');
}
function windowWreath(c) {
  c.strokeStyle = '#2f6b4f'; c.lineWidth = 11;
  c.beginPath(); c.arc(280, 118, 27, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    circ(c, 280 + Math.cos(a) * 27, 118 + Math.sin(a) * 27, 4, i % 2 ? '#e2574c' : '#f2b134');
  }
  poly(c, [[280, 148], [264, 136], [266, 154]], '#c94f38');
  poly(c, [[280, 148], [296, 136], [294, 154]], '#c94f38');
  circ(c, 280, 147, 5, '#a83a2c');
}
function bookStack(c, n) {
  const cols = ['#b54434', '#2e7d6b', '#4a7fc9', '#e0a83e'];
  for (let i = 0; i < n; i++) {
    const w = 64 - i * 6, y = 330 - i * 17;
    rr(c, 120 - w / 2, y, w, 16, 3); c.fillStyle = cols[i % cols.length]; c.fill();
    rr(c, 120 - w / 2 + 5, y + 3, w - 10, 10, 2); c.fillStyle = '#fdf6e3'; c.fill();
    line(c, 120 - w / 2 + 12, y + 8, 120 + w / 2 - 12, y + 8, 'rgba(120,90,60,0.5)', 2);
  }
  circ(c, 120, 330 - n * 17 - 6, 7, '#f2b134');
  star(c, 120, 330 - n * 17 - 6, 5, '#e08a2e');
}
function plant(c, flowers) {
  poly(c, [[428, 348], [476, 348], [468, 392], [436, 392]], '#b5643a');
  rr(c, 424, 338, 56, 13, 5); c.fillStyle = '#c9744a'; c.fill();
  const leaves = [[452, 300, 0], [428, 314, -0.7], [476, 314, 0.7], [438, 292, -0.35], [466, 292, 0.35]];
  for (const [x, y, rot] of leaves) ell(c, x, y, 10, 26, '#3f7d46', rot);
  for (const [x, y, rot] of leaves) ell(c, x, y - 4, 5, 17, '#57955c', rot);
  if (flowers) {
    flower(c, 440, 296, 1.05, '#ef7aa0', '#f2b134');
    flower(c, 464, 288, 0.95, '#e2574c', '#ffe9a3');
    flower(c, 452, 314, 0.85, '#fdf6e3', '#f28c38');
  }
}

export const SCENES = [harbor, market, garden, alpine, fair, library];
