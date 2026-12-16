// main.js — Twin Conservatories: a spot-the-difference menagerie.
//
// Two near-identical "paintings" hang in a gallery. Each of the five
// chapters hides seven differences; click either painting to mark one.
// Found differences get a golden ring on BOTH panels, wrong clicks cost
// points and time, hints pulse a region, and a magnifying lens follows
// the mouse. Keyboard: arrows/WASD move the reticle, Enter marks,
// H hint, P pause, M mute, 1-5 jump between chapters.
//
// Deterministic screenshot modes (used for screenshots/, see shots.json):
//   ?shot=cover | harbour | alpine | observatory | win | title
// Each freezes the animation clock and pre-finds some differences so the
// render is identical on every machine.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { SoundEngine } from './audio.js';
import { grad, radial, rr, circ, ell, poly, line, glow, rng } from './art.js';

const W = 1600, H = 1000;
const PANELS = [
  { x: 24, y: 102, w: 752, h: 662 },
  { x: 824, y: 102, w: 752, h: 662 },
];
const INNER = 16; // frame thickness; scene rect is exactly 720 x 630

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// Offscreen scene canvases: painted once per frame, blitted to both the
// framed panels and the magnifying lens.
const sceneCanvas = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of sceneCanvas) { c.width = PANEL_W; c.height = PANEL_H; }

const sound = new SoundEngine();

const state = {
  screen: 'title',          // title | playing | paused | win | final
  level: 0,
  found: new Set(),
  foundAt: new Map(),       // id -> animation time found (ring pop)
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  levelScore: 0,
  totalScore: 0,
  combo: 0,
  lastFindAt: -99,
  elapsed: 0,               // seconds in current chapter
  totalElapsed: 0,
  message: '',
  messageUntil: 0,
  particles: [],
  wrongMarks: [],           // {side,x,y,until}
  hintMark: null,           // {diff, until}
  shakeUntil: 0,
  shakeSide: 0,
  mouse: { x: -999, y: -999, down: false },
  reticle: { side: 0, x: 360, y: 315, visible: false },
  stars: 0,
  completed: new Set(),
  best: 0,
  frozenT: null,            // screenshot mode clock
  shotMagnifier: null,
};
try { state.best = Number(localStorage.getItem('twin-conservatories-best') || 0); } catch { /* offline file:// may deny */ }

let buttons = [];
let animT = 0;
let lastFrame = performance.now();

const level = () => LEVELS[state.level];
const remaining = () => level().diffs.length - state.found.size;
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function announce(text) { if (statusEl) statusEl.textContent = text; }
function say(text, seconds = 3.2) {
  state.message = text;
  state.messageUntil = animT + seconds;
  announce(text);
}

function startLevel(i, keepTotal = true) {
  state.level = i;
  state.found = new Set();
  state.foundAt = new Map();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.levelScore = 0;
  state.combo = 0;
  state.elapsed = 0;
  state.particles = [];
  state.wrongMarks = [];
  state.hintMark = null;
  if (!keepTotal) { state.totalScore = 0; state.totalElapsed = 0; state.completed = new Set(); }
  state.screen = 'playing';
  sound.setLevel(i);
  say(`${level().title} — find ${level().diffs.length} differences.`, 4);
}

function panelSceneRect(side) {
  const p = PANELS[side];
  return { x: p.x + INNER, y: p.y + INNER, w: PANEL_W, h: PANEL_H };
}
function toScene(side, mx, my) {
  const r = panelSceneRect(side);
  return { x: mx - r.x, y: my - r.y };
}
function inScene(side, mx, my) {
  const s = toScene(side, mx, my);
  return s.x >= 0 && s.x <= PANEL_W && s.y >= 0 && s.y <= PANEL_H;
}

function burst(side, x, y) {
  const r = panelSceneRect(side);
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 150;
    state.particles.push({
      x: r.x + x, y: r.y + y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      born: animT, life: 0.7 + Math.random() * 0.6,
      size: 2 + Math.random() * 3.6,
      color: ['#ffd166', '#fff3b0', '#f6a8c1', '#8fd8e8'][i % 4],
    });
  }
}

function markAt(side, sx, sy) {
  if (state.screen !== 'playing') return;
  const diff = level().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - sx, d.y - sy) <= d.r,
  );
  if (diff) {
    state.found.add(diff.id);
    state.foundAt.set(diff.id, animT);
    state.combo = animT - state.lastFindAt < 9 ? state.combo + 1 : 1;
    state.lastFindAt = animT;
    const pts = 100 + (state.combo - 1) * 25;
    state.levelScore += pts;
    burst(0, diff.x, diff.y);
    burst(1, diff.x, diff.y);
    sound.found(state.combo);
    if (remaining() === 0) {
      finishLevel();
    } else {
      say(`Found it — ${diff.label}. +${pts}${state.combo > 1 ? `  (combo ×${state.combo})` : ''} · ${remaining()} remaining.`);
    }
  } else {
    // Clicking an already-found ring is not a mistake.
    const already = level().diffs.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - sx, d.y - sy) <= d.r,
    );
    if (already) { say('Already found — that ring is yours.'); return; }
    state.mistakes++;
    state.combo = 0;
    state.levelScore = Math.max(0, state.levelScore - 30);
    state.elapsed += 5;
    state.wrongMarks.push({ side, x: sx, y: sy, until: animT + 0.9 });
    state.shakeUntil = animT + 0.32;
    state.shakeSide = side;
    sound.wrong();
    say('Not there — −30 points and +5 seconds.');
  }
}

function useHint() {
  if (state.screen !== 'playing') return;
  if (state.hintsLeft <= 0) { say('No hints left in this chapter.'); return; }
  const open = level().diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const diff = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft--;
  state.hintsUsed++;
  state.levelScore = Math.max(0, state.levelScore - 50);
  state.hintMark = { diff, until: animT + 2.6 };
  sound.hint();
  say('The golden pulse is hiding something… (−50)');
}

function finishLevel() {
  const timeBonus = Math.max(0, 300 - Math.floor(state.elapsed) * 2);
  state.levelScore += timeBonus;
  state.totalScore += state.levelScore;
  state.totalElapsed += state.elapsed;
  state.completed.add(state.level);
  const faults = state.mistakes + state.hintsUsed;
  state.stars = faults <= 1 ? 3 : faults <= 4 ? 2 : 1;
  const isFinal = state.level === LEVELS.length - 1;
  state.screen = isFinal ? 'final' : 'win';
  sound.fanfare(isFinal);
  if (isFinal && state.totalScore > state.best) {
    state.best = state.totalScore;
    try { localStorage.setItem('twin-conservatories-best', String(state.best)); } catch { /* ignore */ }
  }
  say(isFinal ? 'The whole gallery is solved!' : `${level().title} complete!`, 6);
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, -apple-system, sans-serif';

function text(str, x, y, { font = `600 20px ${SANS}`, color = '#f5ecd7', align = 'left', spacing = 0 } = {}) {
  ctx.save();
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}

let wallCanvas = null;
function drawWall() {
  // The gallery wall never changes: paint it once, blit it every frame.
  if (wallCanvas) { ctx.drawImage(wallCanvas, 0, 0); return; }
  wallCanvas = document.createElement('canvas');
  wallCanvas.width = W; wallCanvas.height = H;
  const main = ctx;
  const wctx = wallCanvas.getContext('2d');
  // Temporarily redirect the shared helpers at the wall canvas.
  drawWallInto(wctx);
  main.drawImage(wallCanvas, 0, 0);
}

function drawWallInto(ctx) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#1d2b3a'], [0.55, '#233447'], [1, '#16222f']]);
  ctx.fillRect(0, 0, W, H);
  // Damask dot pattern
  const r = rng(5);
  ctx.fillStyle = 'rgba(245,220,170,0.05)';
  for (let y = 26; y < H; y += 52) {
    for (let x = (y % 104 === 26 ? 26 : 52); x < W; x += 52) {
      ctx.save(); ctx.translate(x + (r() - 0.5) * 2, y); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4.4, -4.4, 8.8, 8.8); ctx.restore();
    }
  }
  // Gallery spotlights over each painting
  for (const p of PANELS) {
    const cx = p.x + p.w / 2;
    const g = grad(ctx, cx, 0, cx, p.y + p.h, [[0, 'rgba(255,226,160,0.20)'], [1, 'rgba(255,226,160,0)']]);
    poly(ctx, [[cx - 70, 0], [cx + 70, 0], [cx + p.w / 2, p.y + p.h], [cx - p.w / 2, p.y + p.h]], g);
  }
  // Wainscot rail
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, 812, W, 3);
}

function drawFrame(side, t) {
  const p = PANELS[side];
  const shake = animT < state.shakeUntil && state.shakeSide === side
    ? Math.sin(animT * 90) * 5 * (state.shakeUntil - animT) * 3 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // Drop shadow + wooden frame + brass bevel
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
  rr(ctx, p.x, p.y, p.w, p.h, 10); ctx.fillStyle = '#3a281c'; ctx.fill();
  ctx.restore();
  rr(ctx, p.x, p.y, p.w, p.h, 10);
  ctx.fillStyle = grad(ctx, p.x, p.y, p.x + p.w, p.y + p.h, [[0, '#6e4a2e'], [0.5, '#4c3220'], [1, '#6e4a2e']]);
  ctx.fill();
  rr(ctx, p.x + 7, p.y + 7, p.w - 14, p.h - 14, 7);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3.4; ctx.stroke();
  rr(ctx, p.x + 12, p.y + 12, p.w - 24, p.h - 24, 5);
  ctx.strokeStyle = 'rgba(255,226,160,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  // Corner rosettes
  for (const [cx, cy] of [[p.x + 16, p.y + 16], [p.x + p.w - 16, p.y + 16], [p.x + 16, p.y + p.h - 16], [p.x + p.w - 16, p.y + p.h - 16]]) {
    circ(ctx, cx, cy, 6.4, '#c9973f');
    circ(ctx, cx, cy, 3, '#8a6a2f');
  }
  // The painting itself
  const r = panelSceneRect(side);
  ctx.save();
  rr(ctx, r.x, r.y, r.w, r.h, 4); ctx.clip();
  ctx.drawImage(sceneCanvas[side], r.x, r.y);
  // Glass sheen
  const sheen = grad(ctx, r.x, r.y, r.x + r.w * 0.75, r.y + r.h, [[0, 'rgba(255,255,255,0.10)'], [0.35, 'rgba(255,255,255,0.015)'], [0.6, 'rgba(255,255,255,0)']]);
  ctx.fillStyle = sheen; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.restore();
  drawMarkers(side, t);
  ctx.restore();
  // Brass nameplate
  const plateW = 470, plateX = p.x + (p.w - plateW) / 2, plateY = p.y + p.h + 10;
  rr(ctx, plateX, plateY, plateW, 36, 8);
  ctx.fillStyle = grad(ctx, plateX, plateY, plateX, plateY + 36, [[0, '#e3bc72'], [0.5, '#c9973f'], [1, '#a67c2e']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(80,55,15,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  circ(ctx, plateX + 16, plateY + 18, 3.6, '#7c5c1f');
  circ(ctx, plateX + plateW - 16, plateY + 18, 3.6, '#7c5c1f');
  const label = side === 0
    ? `I · The Original — ${level().title}`
    : `II · The Twin — ${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding`;
  text(label, p.x + p.w / 2, plateY + 19, { font: `italic 600 19px ${SERIF}`, color: '#3d2c10', align: 'center' });
}

function drawMarkers(side, t) {
  const r = panelSceneRect(side);
  // Hint pulse
  if (state.hintMark && animT < state.hintMark.until) {
    const d = state.hintMark.diff;
    const phase = (animT * 1.6) % 1;
    for (const [rad, alpha] of [[d.r + 14 + phase * 34, 0.75 * (1 - phase)], [d.r + 12, 0.9]]) {
      ctx.beginPath(); ctx.arc(r.x + d.x, r.y + d.y, rad, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,209,102,${alpha})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // Found rings on both panels
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const age = animT - (state.foundAt.get(d.id) ?? animT);
    const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.38 : 1;
    const pulse = 1 + Math.sin(t * 2.6 + d.x) * 0.035;
    const rad = Math.max(30, d.r * 0.82) * pop * pulse;
    const x = r.x + d.x, y = r.y + d.y;
    ctx.save();
    ctx.shadowColor = 'rgba(255,190,60,0.9)'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6; ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(x, y, rad + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2.6; ctx.stroke();
    // Check badge at the ring's shoulder
    const bx = x + rad * 0.72, by = y - rad * 0.72;
    circ(ctx, bx, by, 14, '#2a9d8f');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 6.4, by + 0.5); ctx.lineTo(bx - 1.8, by + 5.4); ctx.lineTo(bx + 6.8, by - 5.6);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  // Wrong-click X marks
  for (const m of state.wrongMarks) {
    if (m.side !== side || animT > m.until) continue;
    const a = Math.min(1, (m.until - animT) / 0.35);
    const x = r.x + m.x, y = r.y + m.y, s = 17;
    ctx.save(); ctx.globalAlpha = a;
    circ(ctx, x, y, 24, 'rgba(180,40,50,0.30)');
    line(ctx, x - s, y - s, x + s, y + s, '#ff5d6c', 6);
    line(ctx, x + s, y - s, x - s, y + s, '#ff5d6c', 6);
    ctx.restore();
  }
  // Keyboard reticle
  if (state.reticle.visible && state.reticle.side === side && state.screen === 'playing') {
    const x = r.x + state.reticle.x, y = r.y + state.reticle.y;
    ctx.save();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x - 38, y, x - 14, y, '#ffd166', 3);
    line(ctx, x + 14, y, x + 38, y, '#ffd166', 3);
    line(ctx, x, y - 38, x, y - 14, '#ffd166', 3);
    line(ctx, x, y + 14, x, y + 38, '#ffd166', 3);
    circ(ctx, x, y, 3, '#ffd166');
    ctx.restore();
  }
}

function button(x, y, w, h, label, action, { fill = '#2c4258', color = '#f5ecd7', font = `700 19px ${SANS}`, radius = 12 } = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  rr(ctx, x, y, w, h, radius);
  ctx.fillStyle = hover ? '#3a5a76' : fill; ctx.fill();
  ctx.strokeStyle = 'rgba(227,188,114,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, { font, color, align: 'center' });
  buttons.push({ x, y, w, h, action });
  return hover;
}

function drawHUD(t) {
  // Title block (left)
  text('Twin Conservatories', 30, 34, { font: `700 37px ${SERIF}`, color: '#f7ead0' });
  text(level().subtitle, 32, 68, { font: `italic 19px ${SERIF}`, color: '#c9b48a' });
  // Remaining counter — the big central pill
  const rem = remaining();
  const pillW = 392, pillX = (W - pillW) / 2, pillY = 14;
  rr(ctx, pillX, pillY, pillW, 66, 33);
  ctx.fillStyle = grad(ctx, pillX, pillY, pillX, pillY + 66, [[0, '#8e3b5e'], [1, '#6d2c48']]);
  ctx.fill();
  ctx.strokeStyle = '#e3bc72'; ctx.lineWidth = 2.6; ctx.stroke();
  const bob = 1 + Math.sin(t * 3) * 0.04;
  ctx.save(); ctx.translate(pillX + 66, pillY + 33); ctx.scale(bob, bob);
  circ(ctx, 0, 0, 27, '#f7ead0');
  text(String(rem), 0, 2, { font: `800 36px ${SANS}`, color: '#6d2c48', align: 'center' });
  ctx.restore();
  text(rem === 1 ? 'DIFFERENCE' : 'DIFFERENCES', pillX + 112, pillY + 24, { font: `800 21px ${SANS}`, color: '#ffe9c4', spacing: 2 });
  text('REMAINING', pillX + 112, pillY + 48, { font: `800 21px ${SANS}`, color: '#f2c14e', spacing: 4 });
  // Found pips inside the pill
  level().diffs.forEach((d, i) => {
    const x = pillX + 302 + i * 12, y = pillY + 33;
    circ(ctx, x, y, 6.4, state.found.has(d.id) ? '#ffd166' : 'rgba(255,255,255,0.28)');
    if (state.found.has(d.id)) circ(ctx, x, y, 2.6, '#8e3b5e');
  });
  // Top-right buttons
  button(1186, 18, 122, 52, `Hint · ${state.hintsLeft}`, () => useHint(), { fill: '#5d4a1f' });
  button(1320, 18, 110, 52, state.screen === 'paused' ? 'Resume' : 'Pause', () => togglePause());
  button(1442, 18, 128, 52, sound.muted ? 'Sound off' : 'Sound on', () => { sound.setMuted(!sound.muted); });
}

function drawFooter(t) {
  const y = 824, h = 158;
  rr(ctx, 24, y, W - 48, h, 18);
  ctx.fillStyle = 'rgba(15,26,38,0.82)'; ctx.fill();
  ctx.strokeStyle = 'rgba(227,188,114,0.4)'; ctx.lineWidth = 1.8; ctx.stroke();
  // Stats (left)
  const stats = [
    ['SCORE', String(state.totalScore + (state.screen === 'playing' || state.screen === 'paused' ? state.levelScore : 0))],
    ['TIME', fmtTime(state.elapsed)],
    ['MISTAKES', String(state.mistakes)],
  ];
  stats.forEach(([label, value], i) => {
    const x = 62 + i * 150;
    text(label, x, y + 38, { font: `800 15px ${SANS}`, color: '#9db4c8', spacing: 2 });
    text(value, x, y + 76, { font: `800 40px ${SANS}`, color: '#f7ead0' });
  });
  if (state.combo > 1 && state.screen === 'playing') {
    text(`combo ×${state.combo}`, 62, y + 118, { font: `italic 700 21px ${SERIF}`, color: '#ffd166' });
  } else if (state.best > 0) {
    text(`best gallery score ${state.best}`, 62, y + 118, { font: `italic 19px ${SERIF}`, color: '#9db4c8' });
  }
  // Message + progress (centre)
  const msg = animT < state.messageUntil ? state.message : 'Click a difference in either painting — or move the reticle with the arrow keys.';
  text(msg, W / 2, y + 44, { font: `italic 600 22px ${SERIF}`, color: '#ffe9c4', align: 'center' });
  level().diffs.forEach((d, i) => {
    const x = W / 2 - (level().diffs.length - 1) * 21 + i * 42, cy = y + 92;
    circ(ctx, x, cy, 15, state.found.has(d.id) ? '#2a9d8f' : 'rgba(255,255,255,0.12)');
    ctx.strokeStyle = state.found.has(d.id) ? '#8fe3d4' : 'rgba(245,220,170,0.5)';
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, cy, 15, 0, Math.PI * 2); ctx.stroke();
    if (state.found.has(d.id)) {
      ctx.beginPath();
      ctx.moveTo(x - 6, cy + 0.5); ctx.lineTo(x - 1.6, cy + 5); ctx.lineTo(x + 6.4, cy - 5.4);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.stroke();
    } else {
      text('?', x, cy + 1, { font: `800 17px ${SANS}`, color: 'rgba(245,220,170,0.75)', align: 'center' });
    }
  });
  text('click either painting · lens follows your mouse · H hint · P pause · M mute · 1–5 chapters',
    W / 2, y + 132, { font: `17px ${SANS}`, color: '#8fa6ba', align: 'center' });
  // Chapter select + restart (right)
  text('CHAPTERS', 1246, y + 34, { font: `800 15px ${SANS}`, color: '#9db4c8', spacing: 2 });
  LEVELS.forEach((lv, i) => {
    const x = 1246 + i * 62;
    const active = i === state.level;
    const done = state.completed.has(i);
    button(x, y + 52, 52, 52, String(i + 1), () => { sound.click(); startLevel(i); },
      { fill: active ? '#8e3b5e' : done ? '#24584f' : '#2c4258', radius: 14 });
    if (done) circ(ctx, x + 44, y + 60, 6, '#ffd166');
  });
  button(1246, y + 114, 140, 34, 'Restart', () => { sound.click(); startLevel(state.level); }, { font: `700 17px ${SANS}` });
  button(1398, y + 114, 158, 34, 'Title screen', () => { sound.click(); state.screen = 'title'; }, { font: `700 17px ${SANS}` });
  void t;
}

function drawMagnifier() {
  if (state.screen !== 'playing') return;
  let side = -1, mx = state.mouse.x, my = state.mouse.y;
  if (state.shotMagnifier) { side = state.shotMagnifier.side; mx = state.shotMagnifier.x; my = state.shotMagnifier.y; }
  else for (let s = 0; s < 2; s++) if (inScene(s, mx, my)) side = s;
  if (side < 0) return;
  const sc = toScene(side, mx, my);
  const R = 84, zoom = 1.85;
  // Lens floats up-left of the cursor so it never hides the spot itself,
  // flipping sides near the frame edges.
  let lx = mx - R - 34, ly = my - R - 20;
  const r = panelSceneRect(side);
  if (lx - R < r.x - 8) lx = mx + R + 34;
  if (ly - R < r.y - 8) ly = my + R + 26;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  circ(ctx, lx, ly, R + 9, '#3a281c');
  ctx.shadowBlur = 0;
  circ(ctx, lx, ly, R + 9, grad(ctx, lx - R, ly - R, lx + R, ly + R, [[0, '#8a623f'], [1, '#4c3220']]));
  ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(sceneCanvas[side],
    sc.x - R / zoom, sc.y - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
    lx - R, ly - R, 2 * R, 2 * R);
  // Rings inside the lens, so found spots stay marked under magnification
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const x = lx + (d.x - sc.x) * zoom, y = ly + (d.y - sc.y) * zoom;
    ctx.beginPath(); ctx.arc(x, y, Math.max(30, d.r * 0.82) * zoom, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6; ctx.stroke();
  }
  const sheen = radial(ctx, lx - R * 0.35, ly - R * 0.4, R * 1.15, [[0, 'rgba(255,255,255,0.22)'], [0.5, 'rgba(255,255,255,0)']]);
  ctx.fillStyle = sheen; ctx.fillRect(lx - R, ly - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.beginPath(); ctx.arc(lx, ly, R + 4, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.stroke();
  // Handle toward the cursor + crosshair at the exact click point
  const ang = Math.atan2(my - ly, mx - lx);
  line(ctx, lx + Math.cos(ang) * (R + 6), ly + Math.sin(ang) * (R + 6),
    lx + Math.cos(ang) * (R + 44), ly + Math.sin(ang) * (R + 44), '#4c3220', 17);
  line(ctx, lx + Math.cos(ang) * (R + 6), ly + Math.sin(ang) * (R + 6),
    lx + Math.cos(ang) * (R + 44), ly + Math.sin(ang) * (R + 44), '#8a623f', 9);
  circ(ctx, mx, my, 4.4, '#ffd166');
  ctx.strokeStyle = 'rgba(61,44,16,0.85)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(mx, my, 9, 0, Math.PI * 2); ctx.stroke();
}

function drawParticles(dt) {
  state.particles = state.particles.filter((p) => animT - p.born < p.life);
  for (const p of state.particles) {
    const age = animT - p.born;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.vx *= 0.985;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    // four-point sparkle
    const s = p.size * (1.6 - age / p.life);
    ctx.translate(p.x, p.y); ctx.rotate(age * 4);
    poly(ctx, [[0, -s * 2], [s * 0.55, -s * 0.55], [s * 2, 0], [s * 0.55, s * 0.55], [0, s * 2], [-s * 0.55, s * 0.55], [-s * 2, 0], [-s * 0.55, -s * 0.55]], p.color);
    ctx.restore();
  }
}

function starShape(x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.46 : r;
    i === 0 ? ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad)
      : ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(10,16,26,0.62)';
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 16;
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#2b3e55'], [1, '#1c2a3d']]);
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 24);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 18);
  ctx.strokeStyle = 'rgba(227,188,114,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  return { x, y };
}

function drawTitle(t) {
  const { x, y } = overlayCard(880, 640);
  const cx = W / 2;
  text('✦  A SPOT-THE-DIFFERENCE MENAGERIE  ✦', cx, y + 62, { font: `800 17px ${SANS}`, color: '#e3bc72', align: 'center', spacing: 3 });
  text('Twin Conservatories', cx, y + 128, { font: `700 72px ${SERIF}`, color: '#f7ead0', align: 'center' });
  text('Five pairs of paintings hang in the gallery. Each twin hides seven', cx, y + 188, { font: `italic 23px ${SERIF}`, color: '#d8c9a8', align: 'center' });
  text('small betrayals — a missing lantern, a recoloured bow, a vanished star.', cx, y + 220, { font: `italic 23px ${SERIF}`, color: '#d8c9a8', align: 'center' });
  const rules = [
    ['Click either painting', 'to ring a difference on both twins'],
    ['Magnifying lens', 'follows your mouse for close looking'],
    ['Wrong clicks', 'cost 30 points and 5 seconds'],
    ['Hints (H)', 'pulse a hiding place, three per chapter'],
    ['Keyboard', 'arrows + Enter mark · P pause · M mute · 1–5 chapters'],
  ];
  rules.forEach(([a, b], i) => {
    const ry = y + 272 + i * 40;
    starShape(x + 118, ry, 9, '#e3bc72');
    text(a, x + 142, ry, { font: `700 21px ${SANS}`, color: '#ffe9c4' });
    ctx.font = `700 21px ${SANS}`;
    text(`— ${b}`, x + 142 + ctx.measureText(a).width + 14, ry, { font: `21px ${SANS}`, color: '#b9c9d8' });
  });
  // Chapter previews as labelled chips
  LEVELS.forEach((lv, i) => {
    const bx = x + 92 + i * 140;
    button(bx, y + 482, 128, 58, `${i + 1} · ${lv.id === 'conservatory' ? 'Glasshouse' : lv.id === 'harbour' ? 'Harbour' : lv.id === 'alpine' ? 'Alpine' : lv.id === 'oasis' ? 'Oasis' : 'Observatory'}`,
      () => { sound.unlock(); sound.click(); startLevel(i, false); },
      { fill: '#2c4258', font: `700 15px ${SANS}`, radius: 14 });
    circ(ctx, bx + 64, y + 482, 7, lv.accent);
  });
  const pulse = 1 + Math.sin(t * 2.6) * 0.015;
  ctx.save(); ctx.translate(cx, y + 588); ctx.scale(pulse, pulse); ctx.translate(-cx, -(y + 588));
  button(cx - 170, y + 556, 340, 64, 'Enter the gallery →', () => { sound.unlock(); sound.click(); startLevel(0, false); },
    { fill: '#8e3b5e', font: `800 25px ${SANS}`, radius: 32 });
  ctx.restore();
  if (state.best > 0) text(`best gallery score ${state.best}`, cx, y + 636 - 8, { font: `italic 18px ${SERIF}`, color: '#9db4c8', align: 'center' });
}

function drawWin(final) {
  const { x, y } = overlayCard(760, final ? 560 : 548);
  const cx = W / 2;
  text(final ? '✦  THE WHOLE GALLERY, SOLVED  ✦' : '✦  CHAPTER COMPLETE  ✦', cx, y + 58,
    { font: `800 17px ${SANS}`, color: '#e3bc72', align: 'center', spacing: 3 });
  text(final ? 'Every Twin Confessed' : level().title, cx, y + 118, { font: `700 54px ${SERIF}`, color: '#f7ead0', align: 'center' });
  for (let i = 0; i < 3; i++) {
    const sx = cx - 86 + i * 86, sy = y + 196;
    if (i < state.stars) { glow(ctx, sx, sy, 52, 'rgba(255,209,102,0.55)'); starShape(sx, sy, 36, '#ffd166'); }
    else starShape(sx, sy, 36, 'rgba(255,255,255,0.16)');
  }
  const rows = final
    ? [['Gallery score', String(state.totalScore)], ['Total time', fmtTime(state.totalElapsed)],
       ['Best score', String(Math.max(state.best, state.totalScore))],
       ['Chapters solved', `${state.completed.size} of ${LEVELS.length}`]]
    : [['Chapter score', String(state.levelScore)], ['Time', fmtTime(state.elapsed)],
       ['Mistakes', String(state.mistakes)], ['Hints used', String(state.hintsUsed)],
       ['Gallery score so far', String(state.totalScore)]];
  rows.forEach(([a, b], i) => {
    const ry = y + 252 + i * 38;
    text(a, x + 170, ry, { font: `21px ${SANS}`, color: '#b9c9d8' });
    text(b, x + 590, ry, { font: `800 25px ${SANS}`, color: '#ffe9c4', align: 'right' });
    if (i < rows.length - 1) line(ctx, x + 170, ry + 19, x + 590, ry + 19, 'rgba(227,188,114,0.25)', 1.4);
  });
  const by = y + (final ? 462 : 458);
  if (final) {
    button(cx - 300, by, 288, 60, 'Play the gallery again', () => { sound.click(); startLevel(0, false); },
      { fill: '#8e3b5e', font: `800 22px ${SANS}`, radius: 30 });
    button(cx + 12, by, 288, 60, 'Title screen', () => { sound.click(); state.screen = 'title'; },
      { font: `800 22px ${SANS}`, radius: 30 });
  } else {
    button(cx - 300, by, 288, 60, 'Next chapter →', () => { sound.click(); startLevel(state.level + 1); },
      { fill: '#8e3b5e', font: `800 23px ${SANS}`, radius: 30 });
    button(cx + 12, by, 288, 60, 'Replay chapter', () => {
      sound.click();
      state.totalScore -= state.levelScore;
      startLevel(state.level);
    }, { font: `800 22px ${SANS}`, radius: 30 });
  }
}

function drawPaused() {
  const { y } = overlayCard(560, 340);
  const cx = W / 2;
  text('Paused', cx, y + 84, { font: `700 56px ${SERIF}`, color: '#f7ead0', align: 'center' });
  text('The paintings wait, patiently identical.', cx, y + 136, { font: `italic 21px ${SERIF}`, color: '#d8c9a8', align: 'center' });
  button(cx - 150, y + 176, 300, 58, 'Resume', () => togglePause(), { fill: '#8e3b5e', font: `800 23px ${SANS}`, radius: 29 });
  button(cx - 150, y + 250, 300, 50, 'Title screen', () => { state.screen = 'title'; }, { font: `700 20px ${SANS}`, radius: 25 });
}

function togglePause() {
  if (state.screen === 'playing') { state.screen = 'paused'; say('Paused.'); }
  else if (state.screen === 'paused') { state.screen = 'playing'; say('Back to the twins.'); }
}

function draw(dt) {
  const t = state.frozenT ?? animT;
  buttons = [];
  // Paint both scenes offscreen first (identical clock => identical twins)
  for (let side = 0; side < 2; side++) {
    const sctx = sceneCanvas[side].getContext('2d');
    sctx.clearRect(0, 0, PANEL_W, PANEL_H);
    level().paint(sctx, side === 1, t);
  }
  drawWall();
  drawFrame(0, t);
  drawFrame(1, t);
  drawHUD(t);
  drawFooter(t);
  drawParticles(dt);
  drawMagnifier();
  if (state.screen === 'title') drawTitle(t);
  else if (state.screen === 'win') drawWin(false);
  else if (state.screen === 'final') drawWin(true);
  else if (state.screen === 'paused') drawPaused();
  canvas.style.cursor = buttons.some((b) => state.mouse.x >= b.x && state.mouse.x <= b.x + b.w && state.mouse.y >= b.y && state.mouse.y <= b.y + b.h)
    ? 'pointer' : 'crosshair';
}

function frame(now) {
  // Screenshot modes freeze the clock: every frame paints the same
  // deterministic picture (the first one synchronously at startup).
  if (state.frozenT !== null) { draw(0.016); requestAnimationFrame(frame); return; }
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  animT += dt; // menus still shimmer; only the chapter clock is gated
  if (state.screen === 'playing') state.elapsed += dt;
  draw(dt);
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------------ */
/* Input                                                               */
/* ------------------------------------------------------------------ */
function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toLogical(ev);
  state.mouse.x = p.x; state.mouse.y = p.y;
});
canvas.addEventListener('pointerdown', (ev) => {
  sound.unlock();
  const p = toLogical(ev);
  state.mouse.x = p.x; state.mouse.y = p.y;
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  if (state.screen !== 'playing') return;
  for (let side = 0; side < 2; side++) {
    if (inScene(side, p.x, p.y)) {
      const s = toScene(side, p.x, p.y);
      state.reticle = { side, x: s.x, y: s.y, visible: false };
      markAt(side, s.x, s.y);
      return;
    }
  }
});
canvas.addEventListener('pointerleave', () => { state.mouse.x = -999; state.mouse.y = -999; });

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  sound.unlock();
  if (key >= '1' && key <= '5') { startLevel(Number(key) - 1, state.screen !== 'title'); return; }
  if (key === 'm') { sound.setMuted(!sound.muted); say(sound.muted ? 'Sound off.' : 'Sound on.'); return; }
  if (key === 'p' || key === 'escape') { togglePause(); return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { startLevel(0, false); ev.preventDefault(); return; }
  if (state.screen === 'win' && key === 'enter') { startLevel(state.level + 1); return; }
  if (state.screen !== 'playing') return;
  if (key === 'h') { useHint(); return; }
  const step = ev.shiftKey ? 42 : 16;
  const r = state.reticle;
  let moved = true;
  if (key === 'arrowleft' || key === 'a') r.x -= step;
  else if (key === 'arrowright' || key === 'd') r.x += step;
  else if (key === 'arrowup' || key === 'w') r.y -= step;
  else if (key === 'arrowdown' || key === 's') r.y += step;
  else if (key === 'tab') { r.side = 1 - r.side; ev.preventDefault(); }
  else moved = false;
  if (moved) {
    r.x = Math.max(8, Math.min(PANEL_W - 8, r.x));
    r.y = Math.max(8, Math.min(PANEL_H - 8, r.y));
    r.visible = true;
    ev.preventDefault();
    return;
  }
  if (key === 'enter' || key === ' ') {
    r.visible = true;
    markAt(r.side, r.x, r.y);
    ev.preventDefault();
  }
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

/* ------------------------------------------------------------------ */
/* Deterministic screenshot modes                                      */
/* ------------------------------------------------------------------ */
const SHOTS = {
  cover:       { level: 0, found: ['lantern', 'cagebird', 'teapot'], t: 2.35, elapsed: 74, score: 325, mistakes: 1,
                 magnifier: { side: 0, sceneX: 478, sceneY: 478 }, message: 'Found it — the teapot is a new colour. +125 (combo ×2) · 4 remaining.' },
  harbour:     { level: 1, found: ['flag', 'window', 'docklamp'], t: 3.1, elapsed: 96, score: 300, mistakes: 0,
                 message: 'Found it — the dock lamp went out. +100 · 4 remaining.' },
  alpine:      { level: 2, found: ['moon', 'snowman', 'sled'], t: 4.2, elapsed: 121, score: 350, mistakes: 2,
                 message: 'Found it — the snowman changed his hat. +125 (combo ×2) · 4 remaining.' },
  observatory: { level: 4, found: ['constellation', 'telescope', 'owlscarf', 'pathlamp'], t: 5.6, elapsed: 143, score: 475, mistakes: 1, combo: 3,
                 message: 'Found it — the owl swapped her scarf. +150 (combo ×3) · 3 remaining.' },
  oasis:       { level: 3, found: ['awning', 'saddle', 'bulb'], t: 3.4, elapsed: 88, score: 325, mistakes: 1,
                 message: 'Found it — the camel got a new saddle. +125 (combo ×2) · 4 remaining.' },
  win:         { level: 0, found: 'all', t: 2.35, elapsed: 168, score: 0, mistakes: 1, screen: 'win' },
  title:       { level: 0, found: [], t: 2.35, elapsed: 0, score: 0, mistakes: 0, screen: 'title' },
};

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName && SHOTS[shotName]) {
  const shot = SHOTS[shotName];
  startLevel(shot.level, false);
  state.frozenT = shot.t;
  animT = shot.t;
  state.elapsed = shot.elapsed;
  state.mistakes = shot.mistakes;
  const ids = shot.found === 'all' ? level().diffs.map((d) => d.id) : shot.found;
  for (const id of ids) { state.found.add(id); state.foundAt.set(id, shot.t - 2); }
  state.levelScore = shot.score;
  state.combo = shot.combo ?? (ids.length > 2 ? 2 : ids.length);
  if (shot.message) say(shot.message, 999);
  if (shot.magnifier) {
    const r = panelSceneRect(shot.magnifier.side);
    state.shotMagnifier = {
      side: shot.magnifier.side,
      x: r.x + shot.magnifier.sceneX,
      y: r.y + shot.magnifier.sceneY,
    };
    state.mouse.x = state.shotMagnifier.x;
    state.mouse.y = state.shotMagnifier.y;
  }
  if (shot.screen === 'win') {
    state.levelScore = 825;
    state.totalScore = 825;
    state.stars = 3;
    state.completed.add(0);
    state.screen = 'win';
  } else if (shot.screen === 'title') {
    state.screen = 'title';
  }
}

announce('Twin Conservatories. Press Enter to play, or click Enter the gallery.');
if (state.frozenT !== null) draw(0.016); // first shot frame, synchronously
requestAnimationFrame(frame);
