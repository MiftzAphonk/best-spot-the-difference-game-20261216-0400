// scenes.js — the five illustrated "twin paintings" and their differences.
//
// Each level paints BOTH panels from one function. The `alt` flag is false
// for the left painting and true for the right; inside a painter, `d('id')`
// is true only on the right panel, exactly where a listed difference lives.
// That guarantees the twins are identical everywhere else — seeded details,
// animation phase and all — so every difference is fair and findable.
//
// Panel space is 720 x 630. Difference coordinates are in that space.

import {
  rng, TAU, grad, radial, rr, circ, ell, poly, line, curve, shadow, glow,
  cloud, stars, leaf, pottedPlant, flower, flowerBed, butterfly, bird, gull,
  cat, owl, fox, lantern, bookStack, teapot, pine, palm, mushroom, moon,
  festoon, paintFinish,
} from './art.js';

export const PANEL_W = 720;
export const PANEL_H = 630;

/* ------------------------------------------------------------------ */
/* Level 1 — The Glasshouse at Dawn                                    */
/* ------------------------------------------------------------------ */
function paintConservatory(ctx, alt, t) {
  const d = (id) => alt && id;
  // Dawn sky through glass
  ctx.fillStyle = grad(ctx, 0, 0, 0, PANEL_H, [[0, '#ffe3b3'], [0.45, '#ffd9c2'], [0.75, '#bfe3d0'], [1, '#8fc7a8']]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  glow(ctx, 592, 104, 120, 'rgba(255,190,90,0.75)', '#fff0bd');
  cloud(ctx, 150 + Math.sin(t * 0.12) * 8, 84, 0.9, 'rgba(255,255,255,0.75)');
  cloud(ctx, 420, 58, 0.65, 'rgba(255,255,255,0.6)');
  // Distant garden silhouettes
  ctx.fillStyle = 'rgba(74,140,110,0.5)';
  for (const [x, r] of [[60, 70], [190, 52], [330, 78], [480, 56], [640, 74]]) {
    circ(ctx, x, 392 - r * 0.4, r, 'rgba(74,140,110,0.45)');
  }
  ctx.fillRect(0, 380, PANEL_W, 60);
  // Foliage speckle so the garden silhouettes read as leafy trees
  const fol = rng(19);
  for (let i = 0; i < 130; i++) {
    const x = fol() * PANEL_W, y = 300 + fol() * 128;
    circ(ctx, x, y, 3 + fol() * 7, i % 3 ? 'rgba(58,125,92,0.5)' : 'rgba(110,180,130,0.55)');
  }
  for (const tx of [60, 330, 640]) {
    curve(ctx, tx, 438, tx + 6, 392, tx - 4, 352, 'rgba(90,64,42,0.75)', 9);
  }
  // Bunting strung across the dome
  for (const [x1, x2, sag] of [[36, 330, 66], [390, 690, 60]]) {
    const mx = (x1 + x2) / 2, my = 118 + sag;
    ctx.beginPath(); ctx.moveTo(x1, 118); ctx.quadraticCurveTo(mx, my, x2, 118);
    ctx.strokeStyle = 'rgba(120,90,60,0.65)'; ctx.lineWidth = 2.2; ctx.stroke();
    const cols = ['#e56b8c', '#f2c14e', '#2a9d8f', '#4f86c6', '#f28c38'];
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9;
      const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
      const py = (1 - u) * (1 - u) * 118 + 2 * (1 - u) * u * my + u * u * 118;
      const sway = Math.sin(t * 2 + i * 1.3 + x1) * 2.4;
      poly(ctx, [[px - 11, py], [px + 11, py], [px + sway, py + 24]], cols[i % 5]);
    }
  }
  gull(ctx, 150, 150, 0.62, 'rgba(90,110,105,0.8)', t, 0.5);
  gull(ctx, 566, 196, 0.52, 'rgba(90,110,105,0.7)', t, 2.8);
  // Glass dome ribs
  ctx.strokeStyle = 'rgba(70,110,105,0.55)'; ctx.lineWidth = 5;
  for (let i = 0; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 120, 430);
    ctx.quadraticCurveTo(360 + (i - 3) * 60, -60, 360, 26);
    ctx.stroke();
  }
  for (const [y, w] of [[96, 300], [176, 470], [262, 590], [352, 680]]) {
    ctx.beginPath(); ctx.ellipse(360, y + 60, w / 2 + 60, 62, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = 'rgba(70,110,105,0.4)'; ctx.lineWidth = 4; ctx.stroke();
  }
  circ(ctx, 360, 30, 13, '#8a6a3b'); circ(ctx, 360, 30, 8, '#f2c14e');
  // Hanging planters
  for (const [x, len] of [[196, 92], [330, 64], [452, 104]]) {
    line(ctx, x, 40, x, 40 + len, 'rgba(70,90,80,0.7)', 2.5);
    const sway = Math.sin(t * 1.1 + x) * 4;
    ctx.save(); ctx.translate(sway, 0);
    ell(ctx, x, 52 + len, 34, 15, '#a85638');
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * (0.15 + i * 0.065);
      curve(ctx, x, 48 + len, x + Math.cos(a) * 40, 70 + len, x + Math.cos(a) * 46, 96 + len + (i % 3) * 12, i % 2 ? '#2e7d4f' : '#46a565', 3.4);
      leaf(ctx, x + Math.cos(a) * 40, 84 + len + (i % 3) * 10, 17, a + 0.7, i % 2 ? '#35945e' : '#57b877');
    }
    ctx.restore();
  }
  // Hanging lantern — DIFFERENCE: missing on the right
  line(ctx, 258, 30, 258, 128, 'rgba(70,90,80,0.7)', 2.5);
  if (!d('lantern')) lantern(ctx, 258, 158, 1.05);
  else circ(ctx, 258, 132, 5, '#8a6a3b');
  // Birdcage — DIFFERENCE: the songbird is gone on the right
  line(ctx, 104, 36, 104, 196, 'rgba(70,90,80,0.7)', 2.5);
  ctx.save();
  ctx.beginPath(); ctx.arc(104, 262, 52, Math.PI, 0); ctx.lineTo(156, 330); ctx.lineTo(52, 330); ctx.closePath();
  ctx.fillStyle = 'rgba(255,250,235,0.35)'; ctx.fill(); ctx.clip();
  if (!d('cagebird')) bird(ctx, 104, 292, 0.92, '#4f86c6', '#2f5d94', t, 1.3);
  line(ctx, 62, 316, 146, 316, '#8a6a3b', 4);
  ctx.restore();
  ctx.strokeStyle = '#7c5c33'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(104, 262, 52, Math.PI, 0); ctx.lineTo(156, 330); ctx.lineTo(52, 330); ctx.closePath(); ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(104 + i * 15, 330);
    ctx.quadraticCurveTo(104 + i * 19, 262, 104 + i * 7, 214);
    ctx.strokeStyle = 'rgba(124,92,51,0.75)'; ctx.lineWidth = 2.2; ctx.stroke();
  }
  circ(ctx, 104, 204, 7, '#f2c14e');
  ell(ctx, 104, 336, 58, 9, '#8a6a3b');
  // Tiled floor with perspective
  ctx.fillStyle = grad(ctx, 0, 430, 0, PANEL_H, [[0, '#e8d9bd'], [1, '#c9b18c']]);
  ctx.fillRect(0, 430, PANEL_W, 200);
  ctx.strokeStyle = 'rgba(150,118,80,0.45)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) line(ctx, 360 + (i - 5) * 46, 430, 360 + (i - 5) * 96, PANEL_H, 'rgba(150,118,80,0.4)', 2);
  for (const y of [462, 502, 552, 610]) line(ctx, 0, y, PANEL_W, y, 'rgba(150,118,80,0.4)', 2);
  // Central fountain
  shadow(ctx, 360, 548, 128, 20, 0.2);
  ell(ctx, 360, 522, 126, 34, '#9db8b5');
  ell(ctx, 360, 512, 126, 34, '#cfe4de');
  ell(ctx, 360, 510, 108, 27, grad(ctx, 0, 484, 0, 538, [[0, '#a8dcec'], [1, '#5fa8c9']]));
  for (let i = 0; i < 7; i++) {
    const x = 282 + i * 26, shimmer = Math.sin(t * 3 + i * 1.9) * 3;
    curve(ctx, x, 512 + (i % 3) * 6, x + 12, 506 + (i % 3) * 6 + shimmer, x + 24, 512 + (i % 3) * 6, 'rgba(255,255,255,0.75)', 2.2);
  }
  rr(ctx, 348, 428, 24, 76, 8); ctx.fillStyle = '#a9c4bf'; ctx.fill();
  ell(ctx, 360, 430, 52, 15, '#cfe4de');
  ell(ctx, 360, 426, 42, 11, '#8fc6dc');
  circ(ctx, 360, 402, 13, '#a9c4bf');
  // Arcing water jets
  for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(360, 398);
    ctx.quadraticCurveTo(360 + dir * (44 + i * 22), 392 - i * 4, 360 + dir * (72 + i * 24), 500);
    ctx.strokeStyle = `rgba(190,230,250,${0.75 - i * 0.16})`; ctx.lineWidth = 3.2 - i * 0.7; ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const r = rng(40 + i)();
    circ(ctx, 292 + r * 136, 486 + ((t * 26 + i * 17) % 26), 2.2, 'rgba(230,248,255,0.9)');
  }
  // Lily pads + koi
  ell(ctx, 306, 516, 17, 7, '#3c9159'); flower(ctx, 306, 510, 0.62, '#f6a8c1');
  ell(ctx, 416, 522, 15, 6, '#35945e');
  ell(ctx, 382 + Math.sin(t * 0.9) * 16, 518, 13, 5, '#f08a3c');
  poly(ctx, [[396 + Math.sin(t * 0.9) * 16, 518], [406 + Math.sin(t * 0.9) * 16, 512], [406 + Math.sin(t * 0.9) * 16, 524]], '#f08a3c');
  // Bench with the cat — DIFFERENCE: bow colour
  shadow(ctx, 152, 548, 104, 15, 0.2);
  for (const bx of [72, 222]) { rr(ctx, bx, 492, 12, 54, 4); ctx.fillStyle = '#5d4630'; ctx.fill(); }
  for (let i = 0; i < 3; i++) { rr(ctx, 58, 452 + i * 17, 196, 11, 5); ctx.fillStyle = i % 2 ? '#8a623f' : '#9c7147'; ctx.fill(); }
  rr(ctx, 52, 492, 208, 13, 6); ctx.fillStyle = '#a97a4c'; ctx.fill();
  rr(ctx, 66, 478, 86, 16, 8); ctx.fillStyle = '#c94f6d'; ctx.fill(); // cushion
  cat(ctx, 168, 494, 0.98, '#e8a04c', t, d('catbow') ? '#2a9d8f' : '#e56b8c');
  bookStack(ctx, 86, 492, 0.82, ['#7c4d9e', '#2a9d8f', '#c94f6d']);
  // Tea table — DIFFERENCE: teapot colour
  shadow(ctx, 566, 552, 92, 14, 0.2);
  rr(ctx, 556, 492, 14, 58, 5); ctx.fillStyle = '#5d4630'; ctx.fill();
  ell(ctx, 563, 494, 88, 17, '#f4ead2');
  ell(ctx, 563, 488, 88, 17, '#fff8e7');
  teapot(ctx, 540, 484, 1.02, d('teapot') ? '#e56b6b' : '#4f86c6', true, t);
  // teacups + cake stand
  for (const cx of [604, 632]) {
    ell(ctx, cx, 486, 14, 5, '#d9c9a8');
    poly(ctx, [[cx - 11, 472], [cx + 11, 472], [cx + 7, 486], [cx - 7, 486]], '#fff8e7');
    ell(ctx, cx, 472, 11, 3.6, '#b06a35');
  }
  line(ctx, 492, 488, 492, 462, '#b08a4f', 4);
  ell(ctx, 492, 462, 26, 7, '#f4ead2');
  for (let i = 0; i < 3; i++) { circ(ctx, 480 + i * 12, 452, 8, ['#f6a8c1', '#ffd166', '#a8d8a8'][i]); circ(ctx, 480 + i * 12, 444, 3, '#c94f6d'); }
  // Tall sunflower — DIFFERENCE: petal colour
  curve(ctx, 664, 566, 656, 470, 662, 392, '#2f7a4a', 6);
  leaf(ctx, 660, 500, 44, 2.7, '#35945e'); leaf(ctx, 660, 452, 38, 0.35, '#46a565');
  const petal = d('sunflower') ? '#f28bb4' : '#f7b731';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + Math.sin(t * 1.2) * 0.03;
    ell(ctx, 662 + Math.cos(a) * 30, 366 + Math.sin(a) * 30, 17, 8, petal, a);
  }
  circ(ctx, 662, 366, 23, '#7a4f2a');
  const sr = rng(7);
  for (let i = 0; i < 26; i++) circ(ctx, 662 + (sr() - 0.5) * 36, 366 + (sr() - 0.5) * 36, 2.1, '#5d3c1f');
  // Pots, watering can — DIFFERENCE: can colour
  pottedPlant(ctx, 44, 596, 1.05, t);
  pottedPlant(ctx, 688, 600, 0.92, t + 2, '#7c4d9e', '#2e7d4f', '#57b877');
  pottedPlant(ctx, 252, 606, 0.72, t + 4, '#2a7d8f');
  const can = d('wateringcan') ? '#9b5de5' : '#2a9d8f';
  shadow(ctx, 96, 612, 40, 8, 0.18);
  rr(ctx, 66, 566, 56, 42, 9); ctx.fillStyle = can; ctx.fill();
  poly(ctx, [[118, 578], [152, 552], [158, 562], [122, 592]], can);
  ell(ctx, 156, 556, 9, 6, can, -0.6);
  ctx.beginPath(); ctx.arc(94, 564, 20, Math.PI, 0); ctx.strokeStyle = can; ctx.lineWidth = 6; ctx.stroke();
  flower(ctx, 94, 588, 0.8, 'rgba(255,255,255,0.9)', '#ffd166');
  // Flower beds along the front
  flowerBed(ctx, 150, 604, 210, 11, ['#f28bb4', '#ffd166', '#c39bd3', '#ff8c69'], t);
  flowerBed(ctx, 404, 608, 196, 23, ['#ff8c69', '#f6a8c1', '#fff3b0', '#a8d8ea'], t);
  // Butterflies — DIFFERENCE: wing colour of the big one
  butterfly(ctx, 518, 252, 1.25, d('butterfly') ? '#f28c38' : '#9b5de5', t, 0.6);
  butterfly(ctx, 318, 300, 0.8, '#4fb3c9', t, 2.4);
  butterfly(ctx, 606, 300, 0.7, '#f6a8c1', t, 4.1);
  paintFinish(ctx, PANEL_W, PANEL_H);
}

/* ------------------------------------------------------------------ */
/* Level 2 — Lighthouse Harbour at Dusk                                */
/* ------------------------------------------------------------------ */
function paintHarbour(ctx, alt, t) {
  const d = (id) => alt && id;
  ctx.fillStyle = grad(ctx, 0, 0, 0, PANEL_H, [[0, '#3b2d5e'], [0.34, '#8e4a72'], [0.58, '#e8836b'], [0.72, '#f7b267'], [1, '#f7b267']]);
  ctx.fillRect(0, 0, PANEL_W, 452);
  glow(ctx, 356, 430, 150, 'rgba(255,170,90,0.8)', '#ffe3a3');
  circ(ctx, 356, 438, 40, '#ffdf9e');
  stars(ctx, 31, 46, PANEL_W, 210, t);
  cloud(ctx, 130 + Math.sin(t * 0.1) * 10, 96, 1.05, 'rgba(90,55,105,0.75)');
  cloud(ctx, 560, 70, 0.8, 'rgba(110,65,115,0.7)');
  cloud(ctx, 330, 150, 0.7, 'rgba(160,90,120,0.55)');
  // Gulls — DIFFERENCE: one gull missing on the right
  gull(ctx, 196, 168, 1.1, '#2e2447', t, 0);
  if (!d('gull')) gull(ctx, 292, 126, 0.95, '#2e2447', t, 2.1);
  gull(ctx, 452, 182, 0.85, '#3a2c55', t, 4.0);
  gull(ctx, 120, 226, 0.7, '#3a2c55', t, 1.2);
  // Headland + lighthouse
  poly(ctx, [[452, 452], [520, 356], [640, 330], [720, 380], [720, 452]], '#4a3560');
  poly(ctx, [[452, 452], [520, 356], [560, 452]], '#5a4270');
  const lx = 588;
  // light beam sweeping
  ctx.save(); ctx.globalAlpha = 0.16 + 0.05 * Math.sin(t * 0.7);
  poly(ctx, [[lx, 128], [lx - 330, 66 + Math.sin(t * 0.7) * 26], [lx - 330, 196 + Math.sin(t * 0.7) * 26]], '#ffe9a8');
  ctx.restore();
  // tower with stripes — DIFFERENCE: stripe colour
  const stripe = d('lighthouse') ? '#2a9d8f' : '#d94f4f';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(lx - 34, 356); ctx.lineTo(lx - 24, 150); ctx.lineTo(lx + 24, 150); ctx.lineTo(lx + 34, 356); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#fdf6e9'; ctx.fillRect(lx - 36, 148, 72, 210);
  ctx.fillStyle = stripe;
  for (const y of [176, 232, 288]) ctx.fillRect(lx - 36, y, 72, 30);
  ctx.fillStyle = 'rgba(60,30,80,0.16)'; ctx.fillRect(lx + 8, 148, 28, 210);
  ctx.restore();
  rr(ctx, lx - 13, 262, 26, 34, 12); ctx.fillStyle = '#4a3560'; ctx.fill(); // door
  circ(ctx, lx, 210, 8, '#ffe9a8'); circ(ctx, lx, 210, 8, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lx, 210, 8, 0, TAU); ctx.stroke();
  rr(ctx, lx - 30, 136, 60, 16, 4); ctx.fillStyle = '#3b2d5e'; ctx.fill(); // gallery
  for (let i = 0; i < 7; i++) line(ctx, lx - 27 + i * 9, 136, lx - 27 + i * 9, 122, '#3b2d5e', 2.6);
  line(ctx, lx - 30, 122, lx + 30, 122, '#3b2d5e', 3);
  rr(ctx, lx - 17, 96, 34, 28, 4); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  ctx.strokeStyle = '#3b2d5e'; ctx.lineWidth = 3; ctx.strokeRect(lx - 17, 96, 34, 28);
  glow(ctx, lx, 110, 52, 'rgba(255,220,140,0.65)');
  poly(ctx, [[lx - 24, 98], [lx + 24, 98], [lx, 66]], '#3b2d5e');
  // Flag — DIFFERENCE: flag colour
  line(ctx, lx, 66, lx, 34, '#2e2447', 3.4);
  const wave = Math.sin(t * 6) * 4;
  poly(ctx, [[lx, 36], [lx + 42, 42 + wave], [lx, 54]], d('flag') ? '#2a9d8f' : '#f2c14e');
  // Keeper's cottage — DIFFERENCE: lit window
  shadow(ctx, 118, 452, 104, 13, 0.22);
  rr(ctx, 44, 356, 148, 94, 6); ctx.fillStyle = '#f2e3c8'; ctx.fill();
  poly(ctx, [[32, 360], [118, 300], [204, 360]], '#8e4a5e');
  poly(ctx, [[32, 360], [118, 300], [118, 360]], '#a35a6e');
  rr(ctx, 152, 312, 22, 40, 3); ctx.fillStyle = '#b08968'; ctx.fill();
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.32 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = 0.55 * (1 - ph);
    circ(ctx, 163 + ph * 26, 306 - ph * 52, 8 + ph * 13, '#e8dff2');
    ctx.restore();
  }
  rr(ctx, 104, 392, 30, 58, 13); ctx.fillStyle = '#5d7a8c'; ctx.fill();
  circ(ctx, 127, 422, 3.4, '#f2c14e');
  for (const wx of [62, 152]) {
    const lit = wx === 62 ? !d('window') : true;
    rr(ctx, wx, 380, 30, 34, 4);
    ctx.fillStyle = lit ? '#ffd98a' : '#3d4a63'; ctx.fill();
    ctx.strokeStyle = '#7c5c33'; ctx.lineWidth = 3; ctx.stroke();
    line(ctx, wx + 15, 380, wx + 15, 414, '#7c5c33', 2.4);
    line(ctx, wx, 397, wx + 30, 397, '#7c5c33', 2.4);
    if (lit) glow(ctx, wx + 15, 397, 30, 'rgba(255,205,110,0.45)');
  }
  flowerBed(ctx, 36, 448, 150, 41, ['#f28bb4', '#ffd166', '#ff8c69'], t);
  // Sea
  ctx.fillStyle = grad(ctx, 0, 452, 0, PANEL_H, [[0, '#e88a6b'], [0.25, '#7a5a8c'], [1, '#2e3a63']]);
  ctx.fillRect(0, 452, PANEL_W, PANEL_H - 452);
  // sun glitter path
  const gr = rng(99);
  for (let i = 0; i < 60; i++) {
    const y = 458 + gr() * 130;
    const spread = 26 + (y - 452) * 0.55;
    const x = 356 + (gr() - 0.5) * 2 * spread + Math.sin(t * 2.4 + i) * 5;
    line(ctx, x - 9 - gr() * 14, y, x + 9 + gr() * 14, y, `rgba(255,214,140,${0.35 + gr() * 0.45})`, 2.6);
  }
  for (let i = 0; i < 26; i++) {
    const r2 = rng(200 + i);
    const x = r2() * PANEL_W, y = 466 + r2() * 140;
    curve(ctx, x, y, x + 16, y - 5 + Math.sin(t * 2 + i) * 2, x + 32, y, 'rgba(220,225,255,0.35)', 2.2);
  }
  // Fishing boat — DIFFERENCE: sail colour
  const bob = Math.sin(t * 1.5) * 4, tilt = Math.sin(t * 1.5 + 0.6) * 0.022;
  ctx.save(); ctx.translate(196, 486 + bob); ctx.rotate(tilt);
  shadow(ctx, 0, 40, 96, 12, 0.25);
  line(ctx, 0, 6, 0, -128, '#5d4630', 6);
  const sail = d('sail') ? '#e56b6b' : '#fdf3d8';
  poly(ctx, [[6, -124], [6, -14], [72, -14]], sail);
  poly(ctx, [[-6, -112], [-6, -14], [-56, -14]], d('sail') ? '#f28c8c' : '#f2dfae');
  ctx.strokeStyle = 'rgba(120,90,60,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(6, -124); ctx.lineTo(72, -14); ctx.stroke();
  circ(ctx, 26, -52, 13, 'rgba(201,79,109,0.85)');
  flower(ctx, 26, -52, 0.9, '#fdf3d8', '#f2c14e');
  poly(ctx, [[-88, -6], [92, -6], [66, 34], [-58, 34]], '#7a4a3a');
  poly(ctx, [[-88, -6], [92, -6], [84, 8], [-78, 8]], '#96604a');
  for (let i = 0; i < 4; i++) circ(ctx, -46 + i * 32, 18, 6.5, '#f2e3c8');
  lantern(ctx, 84, -34, 0.72);
  line(ctx, 0, -128, 84, -52, 'rgba(60,45,35,0.6)', 2);
  ctx.restore();
  // Distant sailboats on the horizon
  for (const [bx, by, bs] of [[86, 446, 0.5], [660, 452, 0.42], [300, 440, 0.34]]) {
    ctx.save(); ctx.translate(bx, by + Math.sin(t * 1.6 + bx) * 2); ctx.scale(bs, bs);
    poly(ctx, [[0, -52], [0, 0], [34, 0]], 'rgba(253,243,216,0.9)');
    poly(ctx, [[-4, -44], [-4, 0], [-26, 0]], 'rgba(242,223,174,0.9)');
    poly(ctx, [[-34, 4], [40, 4], [28, 18], [-24, 18]], '#5d3c46');
    ctx.restore();
  }
  // Small rowboat
  ctx.save(); ctx.translate(492, 548 + Math.sin(t * 1.8 + 2) * 3); ctx.rotate(Math.sin(t * 1.8) * 0.03);
  poly(ctx, [[-52, 0], [52, 0], [36, 22], [-36, 22]], '#4f7a8c');
  rr(ctx, -52, -7, 104, 9, 4); ctx.fillStyle = '#6b98ab'; ctx.fill();
  line(ctx, -8, -4, -52, -30, '#8a623f', 4.4); ell(ctx, -56, -33, 12, 5, '#8a623f', -0.7);
  ctx.restore();
  // Jumping fish — DIFFERENCE: present / absent
  if (!d('fish')) {
    const fx = 420, fy = 540 - Math.abs(Math.sin(t * 1.7)) * 26;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.5 + Math.sin(t * 1.7) * 0.4);
    ell(ctx, 0, 0, 24, 10, '#8fd0e8');
    poly(ctx, [[-20, 0], [-36, -11], [-36, 11]], '#5fa8c9');
    circ(ctx, 14, -3, 3, '#22304a');
    curve(ctx, -8, -8, 0, 0, -8, 8, '#5fa8c9', 2.4);
    ctx.restore();
    for (let i = 0; i < 6; i++) circ(ctx, fx - 22 + i * 9, 552 - ((t * 30 + i * 11) % 18), 2.4, 'rgba(230,248,255,0.9)');
    ell(ctx, fx, 556, 34, 7, 'rgba(230,248,255,0.4)');
  }
  // Dock foreground with barrels, crates, lantern post — DIFFERENCE: lamp lit/unlit
  ctx.fillStyle = '#5d4630'; ctx.fillRect(0, 588, PANEL_W, 42);
  for (let i = 0; i < 12; i++) line(ctx, i * 62, 588, i * 62, 630, 'rgba(0,0,0,0.3)', 3);
  line(ctx, 0, 590, PANEL_W, 590, '#8a623f', 5);
  for (const [bx, c] of [[52, '#8a623f'], [102, '#96604a']]) {
    shadow(ctx, bx + 22, 596, 30, 7, 0.25);
    rr(ctx, bx, 536, 46, 58, 10); ctx.fillStyle = c; ctx.fill();
    for (const yy of [548, 568, 586]) line(ctx, bx, yy, bx + 46, yy, '#4a3560', 4);
    ell(ctx, bx + 23, 538, 23, 7, '#b08968');
  }
  rr(ctx, 616, 544, 52, 48, 4); ctx.fillStyle = '#a97a4c'; ctx.fill();
  ctx.strokeStyle = '#7c5c33'; ctx.lineWidth = 3; ctx.strokeRect(616, 544, 52, 48);
  line(ctx, 616, 544, 668, 592, '#7c5c33', 3); line(ctx, 668, 544, 616, 592, '#7c5c33', 3);
  circ(ctx, 642, 536, 15, '#f08a3c'); circ(ctx, 626, 542, 11, '#f6a84c'); circ(ctx, 658, 542, 11, '#e07f3e'); // pumpkins? oranges crate
  line(ctx, 330, 592, 330, 486, '#3d3350', 6);
  curve(ctx, 330, 486, 330, 462, 356, 458, '#3d3350', 5);
  lantern(ctx, 360, 486, 0.95, '#ffd98a', !d('docklamp'));
  // coiled rope + gull on post
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(248, 584 - i * 6, 30 - i * 5, 9, 0, 0, TAU); ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4.4; ctx.stroke(); }
  line(ctx, 700, 592, 700, 520, '#5d4630', 9);
  bird(ctx, 700, 502, 0.78, '#fdf6e9', '#c9d4e4', t, 0.4, -1);
  paintFinish(ctx, PANEL_W, PANEL_H);
}

/* ------------------------------------------------------------------ */
/* Level 3 — Alpine Cabin in the Snow                                  */
/* ------------------------------------------------------------------ */
function paintAlpine(ctx, alt, t) {
  const d = (id) => alt && id;
  ctx.fillStyle = grad(ctx, 0, 0, 0, PANEL_H, [[0, '#16224d'], [0.45, '#2c4478'], [0.75, '#5a7bab'], [1, '#a8c4e0']]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  stars(ctx, 77, 90, PANEL_W, 300, t);
  // Aurora ribbons
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let x = 0; x <= PANEL_W; x += 24) {
      const y = 66 + i * 34 + Math.sin(x * 0.012 + t * 0.5 + i * 1.6) * 22;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(${90 + i * 30},230,190,${0.20 - i * 0.045})`;
    ctx.lineWidth = 26 - i * 6; ctx.lineCap = 'round'; ctx.stroke();
  }
  // Moon — DIFFERENCE: full vs crescent
  moon(ctx, 616, 96, 38, d('moon') ? 0.62 : 0, '#22335f');
  // Mountain ranges
  const range = (base, peaks, fill, snowA) => {
    poly(ctx, [[-10, base], ...peaks, [730, base]], fill);
    for (const [x, y] of peaks) if (y < base - 90)
      poly(ctx, [[x - 30, y + 46], [x + 30, y + 46], [x, y]], snowA);
  };
  range(430, [[70, 250], [190, 330], [310, 210], [430, 320], [545, 238], [665, 330]], '#42598c', 'rgba(235,244,255,0.95)');
  range(478, [[-10, 380], [130, 292], [262, 398], [420, 300], [560, 402], [690, 322]], '#2e4470', 'rgba(225,238,252,0.9)');
  // Snowfield
  ctx.fillStyle = grad(ctx, 0, 440, 0, PANEL_H, [[0, '#eaf3fd'], [1, '#c3d9f2']]);
  ctx.beginPath();
  ctx.moveTo(0, 478);
  ctx.quadraticCurveTo(180, 440, 380, 472);
  ctx.quadraticCurveTo(560, 500, 720, 466);
  ctx.lineTo(720, 630); ctx.lineTo(0, 630); ctx.closePath(); ctx.fill();
  // sparkles + drifts
  const spr = rng(55);
  for (let i = 0; i < 70; i++) {
    const x = spr() * PANEL_W, y = 470 + spr() * 150;
    ctx.save(); ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 2 + i * 2.3));
    circ(ctx, x, y, 1.7, '#ffffff'); ctx.restore();
  }
  ell(ctx, 120, 606, 150, 26, 'rgba(255,255,255,0.55)');
  ell(ctx, 600, 618, 170, 24, 'rgba(255,255,255,0.5)');
  // Background pines
  for (const [x, y, s] of [[36, 486, 0.85], [664, 478, 0.95], [706, 500, 0.7], [486, 470, 0.62]]) pine(ctx, x, y, s, true, '#1f4d3a');
  // Decorated pine — DIFFERENCE: star on top
  pine(ctx, 92, 566, 1.28, true, '#1f5c40');
  const orn = ['#e56b6b', '#f2c14e', '#4fb3c9', '#f28bb4'];
  const or = rng(12);
  for (let i = 0; i < 16; i++) {
    const yy = 566 - 36 - or() * 118;
    const spread = 12 + (566 - yy) * 0.34;
    const xx = 92 + (or() - 0.5) * spread;
    glow(ctx, xx, yy, 11, 'rgba(255,220,140,0.5)');
    circ(ctx, xx, yy, 4.6, orn[i % 4]);
  }
  if (!d('treestar')) {
    ctx.save(); ctx.translate(92, 566 - 178); ctx.rotate(Math.sin(t * 1.6) * 0.08);
    glow(ctx, 0, 0, 30, 'rgba(255,220,120,0.65)');
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 7 : 17;
      i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.restore();
  }
  // Cabin
  const cx = 318, cy = 540;
  shadow(ctx, cx, cy + 6, 168, 18, 0.22);
  // warm light pool
  glow(ctx, cx, cy - 60, 210, 'rgba(255,190,100,0.30)');
  rr(ctx, cx - 128, cy - 128, 256, 128, 8);
  ctx.fillStyle = grad(ctx, cx, cy - 128, cx, cy, [[0, '#8a5f3d'], [1, '#6e4a2e']]); ctx.fill();
  for (let i = 0; i < 6; i++) line(ctx, cx - 128, cy - 108 + i * 20, cx + 128, cy - 108 + i * 20, 'rgba(50,32,18,0.4)', 3);
  for (const px of [-128, -64, 0, 64, 120]) line(ctx, cx + px, cy - 128, cx + px, cy, 'rgba(50,32,18,0.28)', 3);
  // roof + snow cap + icicles
  poly(ctx, [[cx - 152, cy - 122], [cx, cy - 216], [cx + 152, cy - 122]], '#5d3c26');
  poly(ctx, [[cx - 152, cy - 122], [cx, cy - 216], [cx + 152, cy - 122], [cx + 128, cy - 122], [cx, cy - 196], [cx - 128, cy - 122]], '#f4f9ff');
  for (let i = 0; i < 9; i++) {
    const ix = cx - 128 + i * 32, il = 14 + (i % 3) * 9;
    poly(ctx, [[ix - 5, cy - 120], [ix + 5, cy - 120], [ix, cy - 120 + il]], 'rgba(210,235,252,0.95)');
  }
  // chimney + smoke — DIFFERENCE: three puffs vs one
  rr(ctx, cx + 74, cy - 216, 34, 62, 4); ctx.fillStyle = '#8d6e63'; ctx.fill();
  rr(ctx, cx + 70, cy - 224, 42, 13, 5); ctx.fillStyle = '#f4f9ff'; ctx.fill();
  const puffs = d('smoke') ? 1 : 4;
  for (let i = 0; i < puffs; i++) {
    const ph = (t * 0.22 + i / 4) % 1;
    ctx.save(); ctx.globalAlpha = 0.65 * (1 - ph);
    circ(ctx, cx + 91 + ph * 44 + Math.sin(ph * 7) * 6, cy - 238 - ph * 74, 10 + ph * 17, '#eef3fb');
    ctx.restore();
  }
  // door with wreath
  rr(ctx, cx - 28, cy - 96, 56, 96, 24); ctx.fillStyle = '#7a3b4f'; ctx.fill();
  ctx.strokeStyle = '#54303f'; ctx.lineWidth = 3.4; ctx.stroke();
  circ(ctx, cx, cy - 66, 17, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.arc(cx, cy - 66, 16, 0, TAU); ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 8; ctx.stroke();
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; circ(ctx, cx + Math.cos(a) * 16, cy - 66 + Math.sin(a) * 16, 3.4, '#e56b6b'); }
  circ(ctx, cx + 17, cy - 44, 4, '#f2c14e');
  // windows — DIFFERENCE: left window curtain colour
  for (const wx of [cx - 102, cx + 62]) {
    rr(ctx, wx, cy - 104, 46, 52, 6);
    ctx.fillStyle = '#ffd98a'; ctx.fill();
    glow(ctx, wx + 23, cy - 78, 42, 'rgba(255,205,110,0.5)');
    const curtain = wx < cx ? (d('curtain') ? '#2a9d8f' : '#c94f6d') : '#c94f6d';
    poly(ctx, [[wx, cy - 104], [wx + 17, cy - 104], [wx + 7, cy - 62], [wx, cy - 62]], curtain);
    poly(ctx, [[wx + 46, cy - 104], [wx + 29, cy - 104], [wx + 39, cy - 62], [wx + 46, cy - 62]], curtain);
    ctx.strokeStyle = '#54303f'; ctx.lineWidth = 3.6; ctx.strokeRect(wx, cy - 104, 46, 52);
    line(ctx, wx + 23, cy - 104, wx + 23, cy - 52, '#54303f', 2.6);
    rr(ctx, wx - 4, cy - 54, 54, 9, 4); ctx.fillStyle = '#f4f9ff'; ctx.fill();
  }
  lantern(ctx, cx - 46, cy - 92, 0.82);
  // Woodpile
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
    const wx = cx + 152 + i * 27 + row * 8, wy = cy - 14 - row * 24;
    circ(ctx, wx, wy, 13, '#a97a4c');
    circ(ctx, wx, wy, 9, '#c9a06a'); circ(ctx, wx, wy, 4.6, '#a97a4c');
    ctx.strokeStyle = '#6e4a2e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(wx, wy, 13, 0, TAU); ctx.stroke();
  }
  // Snowman — DIFFERENCE: hat + scarf colour
  const sx = 566, sy = 586;
  shadow(ctx, sx, sy + 4, 56, 11, 0.2);
  circ(ctx, sx, sy - 34, 42, '#f7fbff');
  circ(ctx, sx, sy - 96, 30, '#ffffff');
  circ(ctx, sx, sy - 142, 22, '#ffffff');
  ell(ctx, sx - 16, sy - 52, 20, 12, 'rgba(170,200,235,0.4)', 0.5);
  const hatC = d('snowman') ? '#2a9d8f' : '#c94f6d';
  rr(ctx, sx - 24, sy - 166, 48, 9, 4); ctx.fillStyle = hatC; ctx.fill();
  rr(ctx, sx - 16, sy - 196, 32, 32, 5); ctx.fillStyle = hatC; ctx.fill();
  rr(ctx, sx - 16, sy - 172, 32, 8, 3); ctx.fillStyle = '#f2c14e'; ctx.fill();
  circ(ctx, sx - 8, sy - 146, 3.2, '#22304a'); circ(ctx, sx + 8, sy - 146, 3.2, '#22304a');
  poly(ctx, [[sx, sy - 140], [sx + 30, sy - 134], [sx, sy - 132]], '#f08a3c'); // carrot
  for (let i = 0; i < 4; i++) circ(ctx, sx - 9 + i * 6, sy - 126 + Math.sin(i * 1.1) * 3, 1.8, '#8aa6c4');
  rr(ctx, sx - 23, sy - 122, 46, 12, 6); ctx.fillStyle = hatC; ctx.fill(); // scarf
  rr(ctx, sx + 8, sy - 112, 13, 34, 5); ctx.fillStyle = hatC; ctx.fill();
  for (const by of [-92, -72, -52]) circ(ctx, sx, sy + by, 4, '#33415e');
  curve(ctx, sx - 26, sy - 104, sx - 62, sy - 128, sx - 78, sy - 152, '#6e4a2e', 5); // twig arms
  curve(ctx, sx + 26, sy - 104, sx + 58, sy - 122, sx + 74, sy - 110, '#6e4a2e', 5);
  line(ctx, sx - 78, sy - 152, sx - 88, sy - 166, '#6e4a2e', 3.4);
  line(ctx, sx - 78, sy - 152, sx - 66, sy - 168, '#6e4a2e', 3.4);
  // Fox in the snow — DIFFERENCE: tail tip
  fox(ctx, 196, 612, 0.92, t, 1, d('foxtail') ? '#d96f32' : '#fff4e0');
  // Sled — DIFFERENCE: colour
  const sled = d('sled') ? '#2a7dc9' : '#d94f4f';
  ctx.save(); ctx.translate(648, 594); ctx.rotate(-0.04);
  shadow(ctx, 0, 8, 58, 9, 0.2);
  curve(ctx, -56, 4, 30, 8, 58, -12, '#8a623f', 5);
  curve(ctx, -56, -4, 30, 0, 56, -20, '#a97a4c', 4);
  for (let i = 0; i < 4; i++) { rr(ctx, -48 + i * 27, -26, 23, 9, 4); ctx.fillStyle = sled; ctx.fill(); }
  for (const lx of [-38, 22]) line(ctx, lx, -17, lx, -2, '#6e4a2e', 5);
  curve(ctx, 52, -22, 78, -34, 88, -18, '#c9a86a', 3.4);
  ctx.restore();
  // Falling snow
  const sn = rng(3);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 90; i++) {
    const x = (sn() * PANEL_W + Math.sin(t * 0.9 + i) * 12 + PANEL_W) % PANEL_W;
    const y = (sn() * PANEL_H + t * (26 + (i % 5) * 7)) % PANEL_H;
    circ(ctx, x, y, 1.4 + (i % 3), 'rgba(255,255,255,0.85)');
  }
  // footprints
  for (let i = 0; i < 6; i++) ell(ctx, 356 + i * 30, 574 + (i % 2) * 12 + i * 4, 9, 4.6, 'rgba(150,180,220,0.55)', 0.4);
  paintFinish(ctx, PANEL_W, PANEL_H);
}

/* ------------------------------------------------------------------ */
/* Level 4 — Oasis Market at Golden Hour                               */
/* ------------------------------------------------------------------ */
function paintOasis(ctx, alt, t) {
  const d = (id) => alt && id;
  ctx.fillStyle = grad(ctx, 0, 0, 0, PANEL_H, [[0, '#7ec8e3'], [0.4, '#bfe6ef'], [0.62, '#ffe3b3'], [1, '#f7c873']]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  glow(ctx, 612, 92, 110, 'rgba(255,200,100,0.8)', '#fff3c4');
  cloud(ctx, 170 + Math.sin(t * 0.09) * 12, 78, 0.95, 'rgba(255,255,255,0.9)');
  cloud(ctx, 430, 118, 0.65, 'rgba(255,255,255,0.75)');
  gull(ctx, 300, 150, 0.9, '#4a6a8c', t, 0.8);
  gull(ctx, 380, 116, 0.7, '#4a6a8c', t, 3.0);
  gull(ctx, 470, 176, 0.6, '#4a6a8c', t, 5.1);
  cloud(ctx, 540, 210, 0.55, 'rgba(255,255,255,0.65)');
  // A striped hot-air balloon drifting over the dunes
  const bx = 356 + Math.sin(t * 0.22) * 14, by = 150 + Math.sin(t * 0.5) * 7;
  ctx.save(); ctx.translate(bx, by);
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 17, 0, 19, 44, 0, 0, TAU);
    ctx.fillStyle = ['#c94f6d', '#f2c14e', '#2a9d8f', '#f2c14e', '#c94f6d'][i + 2];
    ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 44, 0, 0, TAU);
  ctx.strokeStyle = 'rgba(120,70,40,0.45)'; ctx.lineWidth = 2.4; ctx.stroke();
  poly(ctx, [[-20, 36], [20, 36], [13, 58], [-13, 58]], '#8e3b5e');
  line(ctx, -16, 54, -11, 74, '#7c5233', 2.4);
  line(ctx, 16, 54, 11, 74, '#7c5233', 2.4);
  rr(ctx, -14, 74, 28, 20, 4); ctx.fillStyle = '#a97a4c'; ctx.fill();
  line(ctx, -14, 81, 14, 81, '#7c5233', 2.2);
  circ(ctx, 0, 70, 5, '#f6a8c1'); // passenger's hat
  ctx.restore();
  // Distant mesa + watchtower silhouette
  poly(ctx, [[452, 352], [486, 286], [612, 286], [648, 352]], 'rgba(196,124,74,0.55)');
  poly(ctx, [[486, 286], [612, 286], [600, 306], [498, 306]], 'rgba(230,170,105,0.6)');
  rr(ctx, 96, 268, 30, 84, 5); ctx.fillStyle = 'rgba(196,124,74,0.6)'; ctx.fill();
  poly(ctx, [[88, 272], [134, 272], [111, 240]], 'rgba(160,92,60,0.65)');
  rr(ctx, 105, 292, 12, 18, 6); ctx.fillStyle = 'rgba(90,58,40,0.7)'; ctx.fill();
  // Dunes
  const dune = (y, amp, fill, ph) => {
    ctx.beginPath(); ctx.moveTo(0, PANEL_H); ctx.lineTo(0, y);
    for (let x = 0; x <= PANEL_W; x += 36) ctx.lineTo(x, y + Math.sin(x * 0.008 + ph) * amp);
    ctx.lineTo(PANEL_W, PANEL_H); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  };
  dune(330, 34, '#eebd7f', 1.2);
  dune(408, 30, '#e5a95e', 4.0);
  // dune crest highlights
  ctx.beginPath();
  for (let x = 0; x <= PANEL_W; x += 36) { const y = 408 + Math.sin(x * 0.008 + 4.0) * 30; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 3.4; ctx.stroke();
  // Oasis pond
  ell(ctx, 150, 566, 148, 46, '#d99a4e');
  ell(ctx, 150, 560, 138, 40, grad(ctx, 0, 522, 0, 600, [[0, '#8fd8e8'], [1, '#3d9dbd']]));
  for (let i = 0; i < 8; i++) {
    const x = 58 + i * 26, y = 546 + (i % 3) * 13;
    curve(ctx, x, y, x + 11, y - 4 + Math.sin(t * 2.6 + i * 1.7) * 2, x + 22, y, 'rgba(255,255,255,0.8)', 2.2);
  }
  ell(ctx, 96, 556, 18, 7, '#3c9159'); flower(ctx, 96, 550, 0.66, '#f6a8c1');
  ell(ctx, 206, 574, 15, 6, '#35945e');
  // reeds
  for (const rx of [26, 42, 262, 280]) {
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(t * 1.7 + rx + i) * 4;
      curve(ctx, rx + i * 5, 566, rx + i * 5 + sway, 516, rx + i * 6 + sway * 1.6, 478 - (i % 3) * 14, i % 2 ? '#2e8b57' : '#46a565', 3.4);
    }
    ell(ctx, rx + 12, 472, 5, 13, '#8a5a33');
  }
  // Palm — DIFFERENCE: coconut count
  palm(ctx, 66, 520, 1.18, t, d('coconuts') ? 2 : 4);
  palm(ctx, 664, 452, 0.72, t + 3, 3);
  // Market stalls
  const stall = (x, y, w, awnA, awnB, goods) => {
    shadow(ctx, x + w / 2, y + 6, w * 0.58, 13, 0.2);
    for (const px of [x + 8, x + w - 14]) { rr(ctx, px, y - 128, 9, 130, 4); ctx.fillStyle = '#7c5233'; ctx.fill(); }
    rr(ctx, x, y - 58, w, 58, 6); ctx.fillStyle = '#a97a4c'; ctx.fill();
    for (let i = 0; i < 5; i++) line(ctx, x + 8 + i * (w / 5), y - 58, x + 8 + i * (w / 5), y, 'rgba(90,58,32,0.4)', 3);
    rr(ctx, x - 6, y - 68, w + 12, 14, 6); ctx.fillStyle = '#8a623f'; ctx.fill();
    goods(x, y);
    // striped awning with scalloped edge
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 122); ctx.lineTo(x + w / 2, y - 168); ctx.lineTo(x + w + 18, y - 122);
    for (let i = 8; i >= 0; i--) ctx.arc(x - 18 + ((w + 36) / 8) * (i - 0.5), y - 122, (w + 36) / 16, 0, Math.PI, false);
    ctx.closePath(); ctx.clip();
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? awnA : awnB;
      ctx.fillRect(x - 18 + i * ((w + 36) / 9), y - 172, (w + 36) / 9 + 1, 62);
    }
    ctx.fillStyle = 'rgba(120,60,20,0.14)'; ctx.fillRect(x - 18, y - 134, w + 36, 26);
    ctx.restore();
    circ(ctx, x + w / 2, y - 172, 7, '#f2c14e');
  };
  // Stall 1: fruit — DIFFERENCE: awning colour
  stall(292, 520, 176, d('awning') ? '#7c4d9e' : '#2a9d8f', '#fdf3d8', (x, y) => {
    const fruits = ['#f08a3c', '#e56b6b', '#ffd166', '#a8d86a'];
    for (let b = 0; b < 3; b++) {
      const bx = x + 18 + b * 54;
      poly(ctx, [[bx, y - 86], [bx + 46, y - 86], [bx + 40, y - 64], [bx + 6, y - 64]], '#8a623f');
      for (let i = 0; i < 6; i++) circ(ctx, bx + 9 + (i % 3) * 14, y - 90 - Math.floor(i / 3) * 12, 8.4, fruits[(b + i) % 4]);
    }
    // hanging scale
    line(ctx, x + 150, y - 122, x + 150, y - 96, '#5d4630', 2.4);
    ell(ctx, x + 150, y - 92, 17, 6, '#c9a86a');
    circ(ctx, x + 144, y - 100, 7, '#e56b6b'); circ(ctx, x + 156, y - 100, 7, '#f08a3c');
  });
  // Stall 2: pottery & rugs
  stall(516, 500, 168, '#c94f6d', '#fdf3d8', (x, y) => {
    const pots = ['#4f86c6', '#2a9d8f', '#e5a13c', '#9b5de5'];
    pots.forEach((c, i) => {
      const px = x + 26 + i * 38;
      ell(ctx, px, y - 84, 14, 17, c);
      rr(ctx, px - 6, y - 108, 12, 12, 4); ctx.fillStyle = c; ctx.fill();
      curve(ctx, px - 12, y - 84, px, y - 76, px + 12, y - 84, 'rgba(255,255,255,0.75)', 2.4);
    });
    // rolled rugs leaning
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(x + 140 + i * 13, y - 4); ctx.rotate(0.32);
      rr(ctx, -6, -76, 12, 76, 6); ctx.fillStyle = ['#c94f6d', '#2a7d8f', '#e5a13c'][i]; ctx.fill();
      ell(ctx, 0, -76, 6, 3.4, '#fdf3d8');
      ctx.restore();
    }
  });
  // Festoon lights between stalls — DIFFERENCE: one bulb colour
  festoon(ctx, 306, 392, 530, 376, 54, 9, t, ['#ffd166', '#ff8c69', '#f6a8c1', '#8fd8e8'], d('bulb') ? 4 : -1, '#7CFC9A');
  // Camel — DIFFERENCE: saddle blanket colour
  const camX = 470, camY = 596, breathe = Math.sin(t * 1.4) * 1.6;
  shadow(ctx, camX, camY + 4, 92, 13, 0.22);
  ctx.save(); ctx.translate(camX, camY);
  for (const [lx, bend] of [[-52, 6], [-34, -4], [44, -5], [62, 7]]) {
    curve(ctx, lx, -64, lx + bend, -34, lx + bend * 0.4, -4, '#c98d54', 11);
    ell(ctx, lx + bend * 0.4, -3, 10, 5, '#a8743f');
  }
  ell(ctx, 0, -82 + breathe * 0.4, 76, 36, '#d9a05e');
  ell(ctx, -6, -66, 58, 24, '#e8bc82');
  ell(ctx, -22, -112 + breathe, 30, 26, '#d9a05e');   // humps
  ell(ctx, 30, -110 + breathe, 28, 24, '#d9a05e');
  const saddle = d('saddle') ? '#2a9d8f' : '#c94f6d';
  rr(ctx, -34, -124 + breathe, 74, 34, 9); ctx.fillStyle = saddle; ctx.fill();
  for (let i = 0; i < 5; i++) poly(ctx, [[-26 + i * 15, -92 + breathe], [-18 + i * 15, -92 + breathe], [-22 + i * 15, -80 + breathe]], '#f2c14e');
  flower(ctx, 3, -108 + breathe, 0.9, '#fdf3d8', '#f2c14e');
  // neck + head
  curve(ctx, 66, -96, 96, -128, 104, -168, '#d9a05e', 24);
  ell(ctx, 112, -176, 24, 14, '#d9a05e', 0.35);
  ell(ctx, 128, -168, 13, 9, '#e8bc82', 0.35);
  circ(ctx, 138, -172, 3, '#7c5233');
  const blink = (t % 4.1) > 3.95;
  if (blink) line(ctx, 102, -184, 114, -184, '#4a3226', 2.6);
  else { circ(ctx, 108, -184, 3.8, '#33241c'); circ(ctx, 109.4, -185.4, 1.3, '#fff'); }
  poly(ctx, [[92, -190], [88, -206], [102, -194]], '#c98d54');
  // halter + tassels
  curve(ctx, 96, -192, 118, -182, 132, -164, '#c94f6d', 3.4);
  circ(ctx, 112, -158, 5, '#f2c14e');
  curve(ctx, -74, -96, -92, -70, -88, -44, '#c98d54', 7); // tail
  ell(ctx, -88, -40, 7, 12, '#8a5a33');
  ctx.restore();
  // Clay pots by the pond — DIFFERENCE: one pot missing
  const potAt = (x, y, s, c) => {
    shadow(ctx, x, y + 3, 24 * s, 6 * s, 0.18);
    ell(ctx, x, y - 20 * s, 21 * s, 22 * s, c);
    rr(ctx, x - 9 * s, y - 48 * s, 18 * s, 13 * s, 5 * s); ctx.fillStyle = c; ctx.fill();
    curve(ctx, x - 18 * s, y - 22 * s, x, y - 12 * s, x + 18 * s, y - 22 * s, 'rgba(255,255,255,0.7)', 2.6 * s);
  };
  potAt(322, 612, 1, '#b45a38');
  if (!d('pot')) potAt(368, 618, 0.8, '#4f86c6');
  potAt(404, 610, 0.66, '#2a9d8f');
  // Patterned rug in the foreground — DIFFERENCE: centre diamond colour
  ctx.save(); ctx.translate(150, 616);
  poly(ctx, [[-118, 12], [118, 12], [88, -26], [-88, -26]], '#8e3b5e');
  poly(ctx, [[-104, 8], [104, 8], [80, -20], [-80, -20]], '#c94f6d');
  for (let i = -2; i <= 2; i++) {
    const dx = i * 38;
    poly(ctx, [[dx, -18], [dx + 15, -6], [dx, 6], [dx - 15, -6]], i === 0 ? (d('rug') ? '#2a9d8f' : '#f2c14e') : '#fdf3d8');
    circ(ctx, dx, -6, 3.4, '#8e3b5e');
  }
  ctx.restore();
  // Cactus with a flower — DIFFERENCE: flower present / absent
  shadow(ctx, 690, 606, 34, 8, 0.18);
  rr(ctx, 676, 500, 28, 104, 14); ctx.fillStyle = '#2e8b57'; ctx.fill();
  curve(ctx, 678, 548, 648, 544, 650, 508, '#2e8b57', 17);
  curve(ctx, 702, 562, 728, 556, 726, 524, '#35945e', 15);
  for (let i = 0; i < 4; i++) line(ctx, 684 + i * 6, 510, 684 + i * 6, 596, 'rgba(20,90,50,0.45)', 2.2);
  if (!d('cactusflower')) flower(ctx, 690, 494, 1.15, '#f28bb4', '#ffd166');
  flower(ctx, 650, 502, 0.7, '#ffd166', '#e56b6b');
  // scattered stones + grass tufts
  const st = rng(21);
  for (let i = 0; i < 22; i++) {
    const x = st() * PANEL_W, y = 470 + st() * 150;
    if (y > 520 && x < 300) continue;
    ell(ctx, x, y, 5 + st() * 8, 3.4, 'rgba(160,105,55,0.55)');
  }
  paintFinish(ctx, PANEL_W, PANEL_H);
}

/* ------------------------------------------------------------------ */
/* Level 5 — The Observatory Garden                                    */
/* ------------------------------------------------------------------ */
function paintObservatory(ctx, alt, t) {
  const d = (id) => alt && id;
  ctx.fillStyle = grad(ctx, 0, 0, 0, PANEL_H, [[0, '#131a3d'], [0.5, '#26336b'], [0.8, '#3d4a80'], [1, '#2c3a66']]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  stars(ctx, 123, 130, PANEL_W, 380, t);
  // Constellation "the Kite" — DIFFERENCE: one star missing
  const kite = [[430, 84], [486, 58], [540, 92], [502, 140], [452, 132]];
  ctx.strokeStyle = 'rgba(190,215,255,0.55)'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  kite.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath(); ctx.stroke();
  kite.forEach(([x, y], i) => {
    if (d('constellation') && i === 2) return;
    glow(ctx, x, y, 20, 'rgba(200,225,255,0.65)');
    circ(ctx, x, y, 4.4, '#ffffff');
    line(ctx, x - 11, y, x + 11, y, 'rgba(255,255,255,0.85)', 1.6);
    line(ctx, x, y - 11, x, y + 11, 'rgba(255,255,255,0.85)', 1.6);
  });
  // Shooting star (same phase in both panels)
  const shoot = (t % 7) / 7;
  if (shoot < 0.14) {
    const u = shoot / 0.14, sx = 120 + u * 240, sy = 60 + u * 90;
    const g = grad(ctx, sx - 90, sy - 34, sx, sy, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0.95)']]);
    line(ctx, sx - 90, sy - 34, sx, sy, g, 3);
    circ(ctx, sx, sy, 3.4, '#fff');
  }
  // Moon — DIFFERENCE: a crater becomes a heart-shaped shadow patch
  moon(ctx, 96, 92, 40, 0, '#1b2450');
  if (d('moonheart')) {
    ctx.save(); ctx.translate(108, 104); ctx.scale(1.15, 1.15);
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-14, -4, -7, -15, 0, -7);
    ctx.bezierCurveTo(7, -15, 14, -4, 0, 8);
    ctx.fillStyle = '#d9c48f'; ctx.fill();
    ctx.restore();
  }
  cloud(ctx, 250 + Math.sin(t * 0.08) * 14, 120, 0.85, 'rgba(70,85,150,0.55)');
  cloud(ctx, 640, 170, 0.7, 'rgba(70,85,150,0.5)');
  // Distant hills + pine silhouettes
  poly(ctx, [[0, 452], [140, 392], [300, 438], [470, 386], [620, 434], [720, 404], [720, 500], [0, 500]], '#232f5c');
  for (const [x, y, s] of [[36, 472, 0.8], [676, 466, 0.9], [712, 486, 0.66], [420, 458, 0.55]]) pine(ctx, x, y, s, false, '#18264a');
  // Garden ground
  ctx.fillStyle = grad(ctx, 0, 452, 0, PANEL_H, [[0, '#2c4a52'], [1, '#1d3542']]);
  ctx.beginPath();
  ctx.moveTo(0, 486); ctx.quadraticCurveTo(240, 452, 470, 480); ctx.quadraticCurveTo(620, 498, 720, 478);
  ctx.lineTo(720, 630); ctx.lineTo(0, 630); ctx.closePath(); ctx.fill();
  // Winding stone path
  const pathR = rng(8);
  for (let i = 0; i < 9; i++) {
    const y = 622 - i * 17, x = 352 + Math.sin(i * 0.9) * 34;
    ell(ctx, x, y, 34 - i * 2.2, 10 - i * 0.5, i % 2 ? '#5a6a8c' : '#6b7ca3');
    ell(ctx, x - 6, y - 2, 18 - i, 5, 'rgba(220,232,255,0.35)');
    void pathR;
  }
  // Observatory dome
  const ox = 196, oy = 500;
  shadow(ctx, ox, oy + 8, 140, 17, 0.3);
  glow(ctx, ox + 30, oy - 150, 190, 'rgba(150,190,255,0.20)');
  rr(ctx, ox - 104, oy - 150, 208, 150, 10);
  ctx.fillStyle = grad(ctx, ox - 104, oy - 150, ox + 104, oy, [[0, '#8d9cc4'], [0.55, '#6b7ca3'], [1, '#4c5a84']]); ctx.fill();
  for (let i = 0; i < 5; i++) line(ctx, ox - 104, oy - 118 + i * 28, ox + 104, oy - 118 + i * 28, 'rgba(30,40,80,0.35)', 3);
  // dome with open slit
  ctx.beginPath(); ctx.arc(ox, oy - 150, 112, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = grad(ctx, ox - 112, oy - 262, ox + 112, oy - 150, [[0, '#c3cfe8'], [0.6, '#8d9cc4'], [1, '#5f6f9c']]); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(ox, oy - 150, 112, Math.PI, 0); ctx.closePath(); ctx.clip();
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.ellipse(ox, oy - 150, Math.abs(i) * 32 + 6, 112, 0, Math.PI, TAU);
    ctx.strokeStyle = 'rgba(50,64,110,0.4)'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
  // slit + telescope — DIFFERENCE: telescope colour
  poly(ctx, [[ox + 6, oy - 258], [ox + 52, oy - 246], [ox + 40, oy - 150], [ox + 2, oy - 150]], '#141c3d');
  const scope = d('telescope') ? '#2a9d8f' : '#c9973f';
  ctx.save(); ctx.translate(ox + 26, oy - 196); ctx.rotate(-0.62);
  rr(ctx, -16, -128, 32, 128, 12); ctx.fillStyle = scope; ctx.fill();
  rr(ctx, -19, -136, 38, 20, 8); ctx.fillStyle = '#3d3350'; ctx.fill();
  ell(ctx, 0, -136, 15, 6, '#bfe6ff');
  for (const yy of [-104, -64, -26]) { rr(ctx, -17, yy, 34, 9, 4); ctx.fillStyle = 'rgba(40,32,60,0.55)'; ctx.fill(); }
  rr(ctx, -7, 0, 14, 30, 5); ctx.fillStyle = '#3d3350'; ctx.fill();
  circ(ctx, 0, -70, 5, '#fdf3d8');
  ctx.restore();
  circ(ctx, ox, oy - 266, 8, '#f2c14e');
  // door + round window
  rr(ctx, ox - 26, oy - 92, 52, 92, 24); ctx.fillStyle = '#4a3560'; ctx.fill();
  ctx.strokeStyle = '#33254a'; ctx.lineWidth = 3.4; ctx.stroke();
  circ(ctx, ox, oy - 62, 11, '#ffd98a'); glow(ctx, ox, oy - 62, 26, 'rgba(255,205,110,0.5)');
  ctx.strokeStyle = '#33254a'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(ox, oy - 62, 11, 0, TAU); ctx.stroke();
  circ(ctx, ox + 16, oy - 38, 3.6, '#f2c14e');
  for (const wx of [ox - 82, ox + 58]) {
    rr(ctx, wx, oy - 104, 34, 44, 16); ctx.fillStyle = '#ffd98a'; ctx.fill();
    glow(ctx, wx + 17, oy - 82, 34, 'rgba(255,205,110,0.45)');
    ctx.strokeStyle = '#33254a'; ctx.lineWidth = 3; ctx.stroke();
    line(ctx, wx + 17, oy - 104, wx + 17, oy - 60, '#33254a', 2.4);
  }
  // Rose arch — DIFFERENCE: rose colour
  const ax = 548, ay = 528;
  shadow(ctx, ax, ay + 6, 110, 14, 0.28);
  for (const dir of [-1, 1]) {
    curve(ctx, ax + dir * 84, ay, ax + dir * 88, ay - 120, ax + dir * 40, ay - 196, '#3a2c22', 9);
  }
  ctx.beginPath(); ctx.arc(ax, ay - 150, 86, Math.PI * 1.02, Math.PI * 1.98);
  ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 9; ctx.stroke();
  const rose = d('roses') ? '#b388eb' : '#e56b8c';
  const rrng = rng(64);
  for (let i = 0; i < 44; i++) {
    const a = Math.PI + rrng() * Math.PI;
    const rad = 78 + rrng() * 22;
    const x = ax + Math.cos(a) * rad, y = ay - 150 + Math.sin(a) * rad * 0.94;
    leaf(ctx, x, y, 20, rrng() * TAU, i % 2 ? '#2e6b4f' : '#3c8a63');
    if (i % 3 === 0) flower(ctx, x, y, 0.78, rose, '#ffd166');
  }
  for (const dir of [-1, 1]) for (let i = 0; i < 7; i++) {
    const y = ay - 22 - i * 24, x = ax + dir * (86 - i * 3);
    leaf(ctx, x, y, 19, dir > 0 ? 0.4 : 2.7, i % 2 ? '#2e6b4f' : '#3c8a63');
    if (i % 2 === 0) flower(ctx, x + dir * 6, y - 6, 0.7, rose, '#ffd166');
  }
  // bench under arch with books + cat
  rr(ctx, ax - 62, ay - 42, 124, 11, 5); ctx.fillStyle = '#5d4630'; ctx.fill();
  for (const bx of [ax - 54, ax + 42]) { rr(ctx, bx, ay - 32, 11, 34, 4); ctx.fillStyle = '#4a3826'; ctx.fill(); }
  bookStack(ctx, ax - 36, ay - 42, 0.78, ['#4f86c6', '#c94f6d', '#2a9d8f']);
  cat(ctx, ax + 30, ay - 40, 0.72, '#8d93a8', t, '#f2c14e');
  // Owl on a branch — DIFFERENCE: scarf colour
  curve(ctx, 640, 356, 596, 330, 540, 338, '#3a2c22', 10);
  curve(ctx, 606, 336, 590, 312, 566, 306, '#3a2c22', 6);
  for (let i = 0; i < 8; i++) leaf(ctx, 556 + i * 13, 330 - (i % 3) * 9, 22, -0.7 + i * 0.24, i % 2 ? '#2e6b4f' : '#3c8a63');
  owl(ctx, 612, 338, 0.95, t, d('owlscarf') ? '#2a9d8f' : '#c94f6d');
  // Pond with moon reflection
  ell(ctx, 140, 584, 128, 38, '#16264a');
  ell(ctx, 140, 580, 118, 33, grad(ctx, 0, 548, 0, 612, [[0, '#33507e'], [1, '#1d3260']]));
  for (let i = 0; i < 9; i++) {
    const y = 556 + i * 6, w = 12 + i * 4 + Math.sin(t * 2.4 + i * 1.8) * 5;
    line(ctx, 104 - w / 2, y, 104 + w / 2, y, `rgba(253,243,207,${0.75 - i * 0.06})`, 3);
  }
  ell(ctx, 196, 578, 17, 7, '#2e6b4f'); flower(ctx, 196, 572, 0.6, '#f6a8c1');
  ell(ctx, 76, 592, 14, 6, '#35945e');
  // Glowing mushrooms — DIFFERENCE: one extra / missing
  mushroom(ctx, 300, 606, 1.05, '#7c6bd9', true);
  mushroom(ctx, 332, 614, 0.78, '#4fb3c9', true);
  if (!d('mushroom')) mushroom(ctx, 268, 616, 0.66, '#e56b8c', true);
  mushroom(ctx, 652, 600, 0.9, '#7c6bd9', true);
  mushroom(ctx, 682, 610, 0.64, '#4fb3c9', true);
  // Lanterns along the path — DIFFERENCE: one unlit
  line(ctx, 448, 596, 448, 528, '#2c2440', 5);
  lantern(ctx, 448, 512, 0.92, '#ffd98a', !d('pathlamp'));
  line(ctx, 268, 560, 268, 506, '#2c2440', 5);
  lantern(ctx, 268, 492, 0.8);
  // Fireflies
  const fr = rng(17);
  for (let i = 0; i < 26; i++) {
    const bx = fr() * PANEL_W, by = 380 + fr() * 220;
    const x = bx + Math.sin(t * 0.9 + i * 2.4) * 16;
    const y = by + Math.cos(t * 1.2 + i * 1.7) * 10;
    ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.8 + i * 2.9));
    glow(ctx, x, y, 12, 'rgba(255,240,150,0.7)');
    circ(ctx, x, y, 2.2, '#fff7bf');
    ctx.restore();
  }
  flowerBed(ctx, 470, 612, 190, 91, ['#b388eb', '#f6a8c1', '#8fd8e8', '#fff3b0'], t);
  paintFinish(ctx, PANEL_W, PANEL_H);
}

/* ------------------------------------------------------------------ */
/* Level catalogue: metadata + difference hotspots                     */
/* ------------------------------------------------------------------ */
export const LEVELS = [
  {
    id: 'conservatory',
    title: 'The Glasshouse at Dawn',
    subtitle: 'Chapter I · a cat, a songbird and morning tea',
    accent: '#2a9d8f',
    paint: paintConservatory,
    diffs: [
      { id: 'lantern', x: 258, y: 158, r: 42, label: 'the hanging lantern vanished' },
      { id: 'cagebird', x: 104, y: 292, r: 48, label: 'the songbird left its cage' },
      { id: 'butterfly', x: 518, y: 252, r: 42, label: 'the butterfly changed colour' },
      { id: 'catbow', x: 182, y: 408, r: 40, label: 'the cat swapped her bow' },
      { id: 'teapot', x: 540, y: 452, r: 48, label: 'the teapot is a new colour' },
      { id: 'sunflower', x: 662, y: 366, r: 46, label: 'the sunflower blushed pink' },
      { id: 'wateringcan', x: 100, y: 582, r: 46, label: 'the watering can changed colour' },
    ],
  },
  {
    id: 'harbour',
    title: 'Lighthouse Harbour at Dusk',
    subtitle: 'Chapter II · sails, gulls and a jumping fish',
    accent: '#e8836b',
    paint: paintHarbour,
    diffs: [
      { id: 'flag', x: 608, y: 44, r: 42, label: 'the lighthouse flag changed colour' },
      { id: 'lighthouse', x: 588, y: 247, r: 46, label: 'the lighthouse stripes changed' },
      { id: 'gull', x: 292, y: 126, r: 42, label: 'a gull flew away' },
      { id: 'window', x: 77, y: 397, r: 42, label: 'the cottage window went dark' },
      { id: 'sail', x: 222, y: 418, r: 52, label: 'the sail turned coral' },
      { id: 'fish', x: 420, y: 528, r: 46, label: 'the fish stopped jumping' },
      { id: 'docklamp', x: 360, y: 486, r: 44, label: 'the dock lamp went out' },
    ],
  },
  {
    id: 'alpine',
    title: 'Alpine Cabin in the Snow',
    subtitle: 'Chapter III · aurora, a fox and a snowman',
    accent: '#5a8fd6',
    paint: paintAlpine,
    diffs: [
      { id: 'moon', x: 616, y: 96, r: 50, label: 'the moon became a crescent' },
      { id: 'treestar', x: 92, y: 388, r: 42, label: 'the tree lost its star' },
      { id: 'smoke', x: 438, y: 268, r: 52, label: 'the chimney smoke thinned' },
      { id: 'curtain', x: 239, y: 458, r: 46, label: 'the curtains changed colour' },
      { id: 'snowman', x: 566, y: 432, r: 50, label: 'the snowman changed his hat' },
      { id: 'foxtail', x: 128, y: 592, r: 46, label: 'the fox lost his white tail-tip' },
      { id: 'sled', x: 648, y: 572, r: 50, label: 'the sled was repainted' },
    ],
  },
  {
    id: 'oasis',
    title: 'Oasis Market at Golden Hour',
    subtitle: 'Chapter IV · a camel, pottery and festoon lights',
    accent: '#e5a13c',
    paint: paintOasis,
    diffs: [
      { id: 'coconuts', x: 122, y: 350, r: 48, label: 'two coconuts fell from the palm' },
      { id: 'awning', x: 380, y: 382, r: 52, label: 'the fruit-stall awning changed' },
      { id: 'bulb', x: 418, y: 416, r: 40, label: 'one festoon bulb turned green' },
      { id: 'saddle', x: 473, y: 488, r: 50, label: 'the camel got a new saddle' },
      { id: 'pot', x: 368, y: 592, r: 42, label: 'a clay pot went missing' },
      { id: 'rug', x: 150, y: 610, r: 46, label: 'the rug diamond changed colour' },
      { id: 'cactusflower', x: 690, y: 494, r: 42, label: 'the cactus flower vanished' },
    ],
  },
  {
    id: 'observatory',
    title: 'The Observatory Garden',
    subtitle: 'Chapter V · constellations, roses and fireflies',
    accent: '#9b8cf2',
    paint: paintObservatory,
    diffs: [
      { id: 'moonheart', x: 104, y: 100, r: 50, label: 'a heart appeared on the moon' },
      { id: 'constellation', x: 540, y: 92, r: 44, label: 'a star left the Kite constellation' },
      { id: 'telescope', x: 230, y: 244, r: 56, label: 'the telescope changed colour' },
      { id: 'owlscarf', x: 612, y: 306, r: 46, label: 'the owl swapped her scarf' },
      { id: 'roses', x: 548, y: 330, r: 62, label: 'the roses turned violet' },
      { id: 'pathlamp', x: 448, y: 512, r: 44, label: 'the path lantern went out' },
      { id: 'mushroom', x: 268, y: 600, r: 42, label: 'a glowing mushroom vanished' },
    ],
  },
];
