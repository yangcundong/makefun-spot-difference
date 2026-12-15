// Twin Lanterns — a spot-the-difference game of six painted postcards.
// Click (or tap) either panel where the two pictures disagree. Find them all
// before the lantern clock runs out; wrong clicks cost time, hints cost score.

import { SCENES, PANEL_W, PANEL_H, rr } from './scenes.js';
import { sfxFind, sfxMiss, sfxHint, sfxClick, sfxClear, sfxOver, sfxTick, setMuted, isMuted } from './audio.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const PANEL_Y = 168;
const LEFT_X = 44;
const RIGHT_X = W - 44 - PANEL_W;
const MISS_TIME_PENALTY = 6;
const HINT_SCORE_COST = 150;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  mode: 'menu',           // menu | playing | paused | clear | over | finale
  level: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  combo: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  timeTotal: 1,
  elapsed: 0,
  message: '',
  messageUntil: 0,
  marks: [],              // {x, y, born, kind:'found'|'miss'|'hint'}
  particles: [],
  shakeUntil: 0,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, on: false },
  stars: {},              // level index -> 1..3
  unlocked: 0,
  lastTickSecond: -1,
  clearInfo: null,
};

try {
  const saved = JSON.parse(localStorage.getItem('twin-lanterns') || '{}');
  if (saved.stars) state.stars = saved.stars;
  if (typeof saved.unlocked === 'number') state.unlocked = Math.min(saved.unlocked, SCENES.length - 1);
} catch { /* private mode: play without saving */ }

function save() {
  try {
    localStorage.setItem('twin-lanterns', JSON.stringify({ stars: state.stars, unlocked: state.unlocked }));
  } catch { /* ignore */ }
}

const scene = () => SCENES[state.level];
const remaining = () => scene().diffs.length - state.found.size;

function startLevel(index, keepScore = false) {
  state.level = index;
  state.found = new Set();
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.timeTotal = scene().time;
  state.timeLeft = scene().time;
  state.elapsed = 0;
  state.marks = [];
  state.particles = [];
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  state.mode = 'playing';
  say(`${scene().name} — find ${scene().diffs.length} differences!`, 2.6);
}

function say(text, seconds = 2) {
  state.message = text;
  state.messageUntil = performance.now() / 1000 + seconds;
}

function burst(x, y, colors, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 150;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.9 + Math.random() * 0.5, age: 0,
      r: 2 + Math.random() * 3.4, color: colors[i % colors.length],
    });
  }
}

function panelPoint(px, py) {
  if (py < PANEL_Y || py > PANEL_Y + PANEL_H) return null;
  if (px >= LEFT_X && px <= LEFT_X + PANEL_W) return { x: px - LEFT_X, y: py - PANEL_Y, side: 0 };
  if (px >= RIGHT_X && px <= RIGHT_X + PANEL_W) return { x: px - RIGHT_X, y: py - PANEL_Y, side: 1 };
  return null;
}

function guess(x, y) {
  if (state.mode !== 'playing') return;
  const diffs = scene().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  const now = performance.now() / 1000;
  if (best >= 0 && bestDist <= Math.max(diffs[best].r, 30)) {
    state.found.add(best);
    state.combo += 1;
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    state.marks.push({ x: diffs[best].x, y: diffs[best].y, r: diffs[best].r, born: now, kind: 'found' });
    burst(LEFT_X + diffs[best].x, PANEL_Y + diffs[best].y, ['#ffd94d', '#ef7aa0', '#7fc9e8', '#9be15d']);
    burst(RIGHT_X + diffs[best].x, PANEL_Y + diffs[best].y, ['#ffd94d', '#ef7aa0', '#7fc9e8', '#9be15d']);
    sfxFind(state.combo - 1);
    say(remaining() ? `Found ${diffs[best].label}!  +${gained}   ·   ${remaining()} to go` : `Found ${diffs[best].label}!`, 1.8);
    if (remaining() === 0) levelClear();
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - MISS_TIME_PENALTY);
    state.marks.push({ x, y, r: 20, born: now, kind: 'miss' });
    state.shakeUntil = now + 0.32;
    sfxMiss();
    say(`Not there — minus ${MISS_TIME_PENALTY} seconds`, 1.4);
    if (state.timeLeft <= 0) gameOver();
  }
}

function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0 || remaining() === 0) return;
  const open = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  const pick = open[Math.floor(Math.random() * open.length)];
  const d = scene().diffs[pick];
  state.hintsLeft -= 1;
  state.score = Math.max(state.levelStartScore, state.score - HINT_SCORE_COST);
  state.combo = 0;
  state.marks.push({ x: d.x, y: d.y, r: Math.max(d.r, 34), born: performance.now() / 1000, kind: 'hint' });
  sfxHint();
  say(`Hint: look for ${d.label}  (−${HINT_SCORE_COST})`, 2.2);
}

function levelClear() {
  const timeBonus = Math.round(state.timeLeft) * 5;
  const flawless = state.mistakes === 0 ? 250 : 0;
  state.score += timeBonus + flawless;
  const ratio = state.timeLeft / state.timeTotal;
  const stars = ratio > 0.45 && state.mistakes <= 2 ? 3 : ratio > 0.2 ? 2 : 1;
  state.stars[state.level] = Math.max(state.stars[state.level] || 0, stars);
  state.unlocked = Math.max(state.unlocked, Math.min(state.level + 1, SCENES.length - 1));
  save();
  state.clearInfo = { timeBonus, flawless, stars, mistakes: state.mistakes, timeLeft: Math.ceil(state.timeLeft) };
  state.mode = state.level === SCENES.length - 1 ? 'finale' : 'clear';
  sfxClear();
  for (let i = 0; i < 5; i++) {
    setTimeout(() => burst(180 + i * 230, 190 + (i % 2) * 90,
      ['#ffd94d', '#ef7aa0', '#7fc9e8', '#9be15d', '#f28c38'], 34), i * 130);
  }
}

function gameOver() {
  state.mode = 'over';
  sfxOver();
  say('The lanterns went out…', 3);
}

// ---------- buttons ----------
const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h, label, ...opts });
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.save();
  rr(ctx, x, y + (hover ? -1.5 : 0), w, h, h / 2);
  ctx.fillStyle = opts.primary ? (hover ? '#f2b134' : '#e8a33d') : (hover ? 'rgba(255,240,210,0.22)' : 'rgba(255,240,210,0.12)');
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#ffd98a' : 'rgba(255,224,170,0.45)';
  ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = opts.primary ? '#3a2410' : '#f7ead0';
  ctx.font = `bold ${opts.font || 19}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + (hover ? -1.5 : 0) + 1);
  ctx.restore();
  return hover;
}

const mouse = { x: -99, y: -99 };

function toCanvas(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointermove', (evt) => {
  const p = toCanvas(evt);
  mouse.x = p.x; mouse.y = p.y;
});
canvas.addEventListener('pointerdown', (evt) => {
  const p = toCanvas(evt);
  mouse.x = p.x; mouse.y = p.y;
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      handleButton(b.id);
      return;
    }
  }
  const hit = panelPoint(p.x, p.y);
  if (hit) guess(hit.x, hit.y);
});

function handleButton(id) {
  sfxClick();
  if (id === 'play') startLevel(state.unlocked);
  else if (id.startsWith('level:')) startLevel(Number(id.slice(6)));
  else if (id === 'hint') useHint();
  else if (id === 'pause') { if (state.mode === 'playing') state.mode = 'paused'; }
  else if (id === 'resume') state.mode = 'playing';
  else if (id === 'restart') {
    const keep = state.levelStartScore;
    startLevel(state.level, true);
    state.score = keep;
    state.levelStartScore = keep;
  }
  else if (id === 'menu') state.mode = 'menu';
  else if (id === 'next') startLevel(Math.min(state.level + 1, SCENES.length - 1), true);
  else if (id === 'again') startLevel(0);
  else if (id === 'mute') setMuted(!isMuted());
}

window.addEventListener('keydown', (evt) => {
  const k = evt.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') {
    if (state.mode === 'playing') state.mode = 'paused';
    else if (state.mode === 'paused') state.mode = 'playing';
  } else if (k === 'm') setMuted(!isMuted());
  else if (k === 'enter' || k === ' ') {
    evt.preventDefault();
    if (state.mode === 'menu') startLevel(state.unlocked);
    else if (state.mode === 'clear') handleButton('next');
    else if (state.mode === 'over') handleButton('restart');
    else if (state.cursor.on) guess(state.cursor.x, state.cursor.y);
  } else if (k.startsWith('arrow')) {
    evt.preventDefault();
    state.cursor.on = true;
    const step = evt.shiftKey ? 26 : 10;
    if (k === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - step);
    if (k === 'arrowright') state.cursor.x = Math.min(PANEL_W, state.cursor.x + step);
    if (k === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - step);
    if (k === 'arrowdown') state.cursor.y = Math.min(PANEL_H, state.cursor.y + step);
  }
});

// ---------- rendering ----------
function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H) * 0.985;
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function drawBackdrop(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a45');
  g.addColorStop(0.6, '#1b1336');
  g.addColorStop(1, '#120c26');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // drifting lantern glows
  for (let i = 0; i < 14; i++) {
    const x = (i * 173 + Math.sin(t * 0.24 + i * 2.1) * 26) % (W + 80) - 40;
    const y = 60 + ((i * 97) % 600) + Math.cos(t * 0.3 + i) * 12;
    const r = 26 + (i % 4) * 12;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, r);
    glow.addColorStop(0, 'rgba(255,196,96,0.20)');
    glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function drawPanel(x, side, t, now) {
  // postcard frame
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  rr(ctx, x - 10, PANEL_Y - 10, PANEL_W + 20, PANEL_H + 20, 18);
  ctx.fillStyle = '#f7ead0';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 10);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  scene().paint(ctx, t);
  for (const d of scene().diffs) (side === 0 ? d.a : d.b)(ctx);
  // found rings + transient marks, mirrored on both panels
  for (const m of state.marks) {
    const age = now - m.born;
    if (m.kind === 'found') {
      const pop = 1 + Math.max(0, 0.55 - age) * 0.9;
      ring(m.x, m.y, Math.max(m.r, 30) * pop, '#ffd94d', 4.5);
      ring(m.x, m.y, Math.max(m.r, 30) * pop + 6, 'rgba(255,120,90,0.85)', 2.2);
    } else if (m.kind === 'miss' && age < 0.8) {
      ctx.strokeStyle = `rgba(255,84,84,${1 - age / 0.8})`;
      ctx.lineWidth = 4; ctx.lineCap = 'round';
      const s = 11;
      ctx.beginPath();
      ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
      ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
      ctx.stroke();
    } else if (m.kind === 'hint' && age < 2.4) {
      const pulse = m.r + Math.sin(age * 7) * 7;
      ring(m.x, m.y, pulse, `rgba(127,201,232,${Math.max(0, 1 - age / 2.4)})`, 3.6);
      ring(m.x, m.y, pulse * (0.55 + (age % 0.8) / 0.8 * 0.6), `rgba(255,255,255,${Math.max(0, 0.8 - age / 3)})`, 2);
    }
  }
  if (state.cursor.on && state.mode === 'playing') {
    ring(state.cursor.x, state.cursor.y, 17, 'rgba(255,255,255,0.9)', 2.4);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(state.cursor.x - 24, state.cursor.y); ctx.lineTo(state.cursor.x - 8, state.cursor.y);
    ctx.moveTo(state.cursor.x + 8, state.cursor.y); ctx.lineTo(state.cursor.x + 24, state.cursor.y);
    ctx.moveTo(state.cursor.x, state.cursor.y - 24); ctx.lineTo(state.cursor.x, state.cursor.y - 8);
    ctx.moveTo(state.cursor.x, state.cursor.y + 8); ctx.lineTo(state.cursor.x, state.cursor.y + 24);
    ctx.stroke();
  }
  ctx.restore();
}

function ring(x, y, r, stroke, w) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = w;
  ctx.stroke();
}

function drawHud(now) {
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('🏮 Twin Lanterns', 44, 44);
  ctx.fillStyle = 'rgba(247,234,208,0.85)';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(`${scene().name} · ${scene().sub}`, 46, 78);

  // big remaining counter, centre
  const left = remaining();
  ctx.textAlign = 'center';
  rr(ctx, W / 2 - 132, 22, 264, 66, 33);
  ctx.fillStyle = 'rgba(255,214,120,0.14)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(left === 0 ? '✦ All found! ✦' : `${left} difference${left === 1 ? '' : 's'} left`, W / 2, 56);
  // found pips
  const total = scene().diffs.length;
  for (let i = 0; i < total; i++) {
    const x = W / 2 + (i - (total - 1) / 2) * 30;
    ctx.beginPath(); ctx.arc(x, 108, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? '#ffd94d' : 'rgba(255,240,210,0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    if (i < state.found.size) {
      ctx.fillStyle = '#7a4a10'; ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText('✓', x, 109);
    }
  }

  // score + combo, right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${state.score}`, W - 44, 44);
  ctx.fillStyle = 'rgba(247,234,208,0.8)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(state.combo > 1 ? `SCORE · combo ×${state.combo} 🔥` : 'SCORE', W - 44, 74);

  // timer bar across the top of the panels
  const frac = Math.max(0, state.timeLeft / state.timeTotal);
  rr(ctx, 44, 128, W - 88, 16, 8);
  ctx.fillStyle = 'rgba(255,240,210,0.14)'; ctx.fill();
  const urgent = state.timeLeft <= 20 && state.mode === 'playing';
  const pulse = urgent ? 0.65 + 0.35 * Math.sin(now * 9) : 1;
  rr(ctx, 44, 128, (W - 88) * frac, 16, 8);
  ctx.fillStyle = urgent ? `rgba(255,92,84,${pulse})` : frac > 0.35 ? '#7fc9a9' : '#f2b134';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = urgent ? '#ffb3ab' : '#e9f5ec';
  ctx.font = 'bold 15px Georgia, serif';
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  ctx.fillText(`⏳ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, W / 2, 137);

  // bottom bar: message + controls
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(247,234,208,0.92)';
  ctx.font = 'italic 19px Georgia, serif';
  const msg = now < state.messageUntil ? state.message
    : 'Click either picture where they disagree · H hint · P pause · arrows + Enter also work';
  ctx.fillText(msg, 46, H - 38);
  ctx.fillStyle = 'rgba(247,234,208,0.65)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Postcard ${state.level + 1} of ${SCENES.length}   ·   mistakes ${state.mistakes}`, 46, H - 70);

  button('hint', W - 470, H - 62, 150, 42, `💡 Hint ×${state.hintsLeft}`);
  button('pause', W - 306, H - 62, 120, 42, '⏸ Pause');
  button('restart', W - 172, H - 62, 128, 42, '↻ Restart');
  button('mute', W - 64, 96, 44, 34, isMuted() ? '🔇' : '🔊', { font: 16 });
}

function drawMenu(t) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('🏮 Twin Lanterns 🏮', W / 2, 104);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'italic 25px Georgia, serif';
  ctx.fillText('Six painted postcards, each printed twice — but never quite the same.', W / 2, 158);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = 'rgba(247,234,208,0.85)';
  ctx.fillText('Spot every difference before the lantern clock runs out. Wrong clicks cost 6 seconds;', W / 2, 196);
  ctx.fillText('streaks build combo points, and three hints wait in your pocket on every card.', W / 2, 224);

  // level cards
  const cardW = 176, cardH = 196, gap = 18;
  const x0 = (W - (cardW * 6 + gap * 5)) / 2;
  SCENES.forEach((s, i) => {
    const x = x0 + i * (cardW + gap), y = 262;
    const locked = i > state.unlocked;
    ctx.save();
    rr(ctx, x, y, cardW, cardH, 16);
    ctx.fillStyle = locked ? 'rgba(255,240,210,0.06)' : 'rgba(255,240,210,0.13)';
    ctx.fill();
    ctx.strokeStyle = locked ? 'rgba(255,224,170,0.25)' : 'rgba(255,217,138,0.7)';
    ctx.lineWidth = 2; ctx.stroke();
    // miniature of the scene
    ctx.save();
    rr(ctx, x + 10, y + 12, cardW - 20, 104, 10);
    ctx.clip();
    ctx.translate(x + 10, y + 12);
    ctx.scale((cardW - 20) / PANEL_W, 104 / PANEL_H);
    s.paint(ctx, t);
    for (const d of s.diffs) d.a(ctx);
    if (locked) { ctx.fillStyle = 'rgba(18,12,38,0.62)'; ctx.fillRect(0, 0, PANEL_W, PANEL_H); }
    ctx.restore();
    ctx.fillStyle = locked ? 'rgba(247,234,208,0.5)' : '#fff3d6';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(locked ? '🔒 Locked' : s.name, x + cardW / 2, y + 140);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = 'rgba(247,234,208,0.75)';
    ctx.fillText(`${s.diffs.length} differences · ${s.time}s`, x + cardW / 2, y + 164);
    const stars = state.stars[i] || 0;
    ctx.font = '19px Georgia, serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), x + cardW / 2, y + 186);
    ctx.restore();
    if (!locked) buttons.push({ id: `level:${i}`, x, y, w: cardW, h: cardH });
  });

  button('play', W / 2 - 150, 512, 300, 62, `▶  Play postcard ${state.unlocked + 1}`, { primary: true, font: 24 });
  ctx.fillStyle = 'rgba(247,234,208,0.65)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Mouse, touch, or arrow keys + Enter · H for a hint · M to mute', W / 2, 616);
  button('mute', W - 64, 30, 44, 34, isMuted() ? '🔇' : '🔊', { font: 16 });
}

function drawOverlayPanel(title, lines, t) {
  ctx.fillStyle = 'rgba(14,9,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  const w = 560, h = 330, x = (W - w) / 2, y = (H - h) / 2 - 26;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#2c1f4d'; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 24);
  ctx.strokeStyle = 'rgba(255,217,138,0.75)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(title, W / 2, y + 58);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '21px Georgia, serif';
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, y + 118 + i * 34));
  return { x, y, w, h };
}

function starRow(cx, cy, stars, t) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 74;
    const bob = Math.sin(t * 3 + i * 1.2) * 4;
    ctx.font = '54px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = i < stars ? '#ffd94d' : 'rgba(255,240,210,0.25)';
    ctx.fillText(i < stars ? '★' : '☆', x, cy + bob);
  }
}

function drawParticles(dt) {
  state.particles = state.particles.filter((p) => (p.age += dt) < p.life);
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- screenshot staging (?shot=cover|fair|library|clear|menu) ----------
function stageShot() {
  if (!shot) return false;
  setMuted(true);
  if (shot === 'menu') { state.unlocked = 5; state.stars = { 0: 3, 1: 2, 2: 3 }; state.mode = 'menu'; return true; }
  const setups = {
    cover: { level: 0, found: [0, 1, 3], score: 425, combo: 3, time: 96 },
    fair: { level: 4, found: [0, 2, 3, 5], score: 1875, combo: 4, time: 74 },
    library: { level: 5, found: [0, 1, 3, 4, 6], score: 2640, combo: 5, time: 58 },
    clear: { level: 2, found: [0, 1, 2, 3, 4, 5], score: 1420, combo: 6, time: 63 },
  };
  const s = setups[shot] || setups.cover;
  startLevel(s.level, true);
  state.score = s.score;
  state.combo = s.combo;
  state.timeLeft = s.time;
  const now = performance.now() / 1000;
  for (const i of s.found) {
    state.found.add(i);
    const d = scene().diffs[i];
    state.marks.push({ x: d.x, y: d.y, r: d.r, born: now - 2, kind: 'found' });
  }
  state.message = shot === 'clear' ? '' : `${remaining()} still hiding — keep looking!`;
  state.messageUntil = now + 999;
  if (shot === 'clear') {
    state.clearInfo = { timeBonus: 315, flawless: 0, stars: 3, mistakes: 1, timeLeft: 63 };
    state.mode = 'clear';
  }
  return true;
}
const staged = stageShot();

// ---------- main loop ----------
let last = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;
  const t = staged ? 2.35 : now;

  if (state.mode === 'playing' && !staged) {
    state.elapsed += dt;
    state.timeLeft -= dt;
    const secs = Math.ceil(state.timeLeft);
    if (secs <= 10 && secs > 0 && secs !== state.lastTickSecond) {
      state.lastTickSecond = secs;
      sfxTick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; gameOver(); }
  }

  buttons.length = 0;
  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) * 22;
    ctx.translate(Math.sin(now * 90) * k * 0.5, Math.cos(now * 110) * k * 0.32);
  }
  drawBackdrop(t);

  if (state.mode === 'menu') {
    drawMenu(t);
  } else {
    drawPanel(LEFT_X, 0, t, now);
    drawPanel(RIGHT_X, 1, t, now);
    // centre divider lantern string
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '26px Georgia, serif';
    ctx.fillText('🏮', W / 2, PANEL_Y + PANEL_H / 2 - 34);
    ctx.fillStyle = 'rgba(255,217,138,0.9)';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('vs', W / 2, PANEL_Y + PANEL_H / 2);
    ctx.font = '26px Georgia, serif';
    ctx.fillText('🏮', W / 2, PANEL_Y + PANEL_H / 2 + 34);
    drawHud(now);

    if (state.mode === 'paused') {
      const p = drawOverlayPanel('⏸ Paused', [`${scene().name} is waiting for you.`, `${remaining()} differences still hiding.`], t);
      button('resume', W / 2 - 190, p.y + p.h - 86, 180, 52, '▶ Resume', { primary: true });
      button('menu', W / 2 + 10, p.y + p.h - 86, 180, 52, 'Postcards');
    } else if (state.mode === 'clear' || state.mode === 'finale') {
      const info = state.clearInfo || { timeBonus: 0, flawless: 0, stars: 1, mistakes: 0, timeLeft: 0 };
      const finale = state.mode === 'finale';
      const p = drawOverlayPanel(
        finale ? '🎉 Every postcard solved!' : `✦ ${scene().name} complete!`,
        [
          `Time bonus +${info.timeBonus} (${info.timeLeft}s to spare)` +
            (info.flawless ? ` · flawless +${info.flawless}` : ` · ${info.mistakes} wrong click${info.mistakes === 1 ? '' : 's'}`),
          `Total score ${state.score}`,
        ], t);
      starRow(W / 2, p.y + 196, info.stars, t);
      if (finale) {
        button('again', W / 2 - 190, p.y + p.h - 86, 180, 52, '↻ Play again', { primary: true });
        button('menu', W / 2 + 10, p.y + p.h - 86, 180, 52, 'Postcards');
      } else {
        button('next', W / 2 - 190, p.y + p.h - 86, 180, 52, 'Next postcard ▶', { primary: true });
        button('menu', W / 2 + 10, p.y + p.h - 86, 180, 52, 'Postcards');
      }
    } else if (state.mode === 'over') {
      const p = drawOverlayPanel('🌙 The lanterns went out', [
        `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden on ${scene().name}.`,
        `Score ${state.score} — the postcard is yours to retry.`,
      ], t);
      button('restart', W / 2 - 190, p.y + p.h - 86, 180, 52, '↻ Try again', { primary: true });
      button('menu', W / 2 + 10, p.y + p.h - 86, 180, 52, 'Postcards');
    }
  }
  drawParticles(staged ? 0 : dt);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
