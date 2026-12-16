// art.js — hand-drawn vector painting primitives for Twin Conservatories.
// Every scene is painted procedurally on canvas: layered gradients, soft
// shadows and small charming props. No images, fonts or network assets.
// A seeded RNG keeps both panels pixel-identical except for the deliberate
// differences, which is the whole trick of a fair spot-the-difference game.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const TAU = Math.PI * 2;

export function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function line(ctx, x1, y1, x2, y2, stroke, w = 2, cap = 'round') {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = cap; ctx.stroke();
}
export function curve(ctx, x1, y1, cx, cy, x2, y2, stroke, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
export function shadow(ctx, x, y, rx, ry = rx * 0.22, a = 0.18) {
  ell(ctx, x, y, rx, ry, `rgba(20,16,40,${a})`);
}

/** A soft glowing disc (sun, moon, lamp light). */
export function glow(ctx, x, y, r, color, core) {
  circ(ctx, x, y, r, radial(ctx, x, y, r, [[0, color], [0.45, color.replace(/[\d.]+\)$/, '0.35)')], [1, 'rgba(0,0,0,0)']]));
  if (core) circ(ctx, x, y, r * 0.42, core);
}

export function cloud(ctx, x, y, s, fill, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = fill;
  ell(ctx, x, y, 46 * s, 17 * s, fill);
  ell(ctx, x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ell(ctx, x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill);
  ell(ctx, x + 2 * s, y - 12 * s, 30 * s, 16 * s, fill);
  ctx.restore();
}

export function stars(ctx, seed, n, w, h, t, color = '#fff7d6') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = 0.8 + r() * 1.9;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
    ctx.save(); ctx.globalAlpha = tw;
    circ(ctx, x, y, s, color);
    if (s > 2.1) {
      line(ctx, x - s * 3, y, x + s * 3, y, color, 1);
      line(ctx, x, y - s * 3, x, y + s * 3, color, 1);
    }
    ctx.restore();
  }
}

export function leaf(ctx, x, y, len, ang, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  ctx.fillStyle = fill; ctx.fill();
  line(ctx, 2, 0, len - 3, 0, 'rgba(0,0,0,0.18)', 1.2);
  ctx.restore();
}

/** A leafy plant in a terracotta pot, gently swaying. */
export function pottedPlant(ctx, x, y, s, t, pot = '#b45a38', leafA = '#2e7d4f', leafB = '#46a565') {
  shadow(ctx, x, y + 4, 34 * s);
  const sway = Math.sin(t * 1.3 + x * 0.05) * 0.05;
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (i - 4) * 0.34 + sway;
    leaf(ctx, x, y - 34 * s, (52 + (i % 3) * 14) * s, ang, i % 2 ? leafA : leafB);
  }
  poly(ctx, [[x - 26 * s, y - 36 * s], [x + 26 * s, y - 36 * s], [x + 19 * s, y], [x - 19 * s, y]], pot);
  rr(ctx, x - 29 * s, y - 44 * s, 58 * s, 12 * s, 4 * s);
  ctx.fillStyle = pot; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x - 29 * s, y - 44 * s, 58 * s, 4 * s);
}

export function flower(ctx, x, y, s, petal, centre = '#ffd166') {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    ell(ctx, x + Math.cos(a) * 8 * s, y + Math.sin(a) * 8 * s, 7.5 * s, 5 * s, petal, a);
  }
  circ(ctx, x, y, 4.6 * s, centre);
}

/** Flower bed: soil mound, stems and blossoms (seeded, identical twins). */
export function flowerBed(ctx, x, y, w, seed, palette, t) {
  ell(ctx, x + w / 2, y + 10, w / 2, 20, 'rgba(46,32,24,0.85)');
  const r = rng(seed);
  for (let i = 0; i < 26; i++) {
    const fx = x + 12 + r() * (w - 24);
    const fy = y - 6 - r() * 26;
    const sway = Math.sin(t * 1.6 + fx * 0.08) * 2;
    curve(ctx, fx, y + 8, fx + sway, (fy + y) / 2, fx + sway, fy, '#2f7a4a', 2);
    leaf(ctx, fx, y - 2, 15, -0.6 + r(), '#3c9159');
    flower(ctx, fx + sway, fy, 0.75 + r() * 0.5, palette[i % palette.length]);
  }
}

export function butterfly(ctx, x, y, s, wing, t, phase = 0) {
  const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + phase));
  const bob = Math.sin(t * 2.2 + phase) * 5;
  ctx.save(); ctx.translate(x, y + bob);
  for (const dir of [-1, 1]) {
    ell(ctx, dir * 11 * s * flap, -6 * s, 12 * s * flap, 8 * s, wing, dir * -0.5);
    ell(ctx, dir * 9 * s * flap, 6 * s, 9 * s * flap, 6.5 * s, wing, dir * 0.55);
    circ(ctx, dir * 12 * s * flap, -7 * s, 2.4 * s, 'rgba(255,255,255,0.85)');
  }
  ell(ctx, 0, 0, 3 * s, 11 * s, '#3a2c4a');
  curve(ctx, 0, -10 * s, -7 * s, -19 * s, -11 * s, -20 * s, '#3a2c4a', 1.4);
  curve(ctx, 0, -10 * s, 7 * s, -19 * s, 11 * s, -20 * s, '#3a2c4a', 1.4);
  ctx.restore();
}

export function bird(ctx, x, y, s, body, wing, t, phase = 0, flip = 1) {
  const bob = Math.sin(t * 2.6 + phase) * 2.2;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(flip, 1);
  poly(ctx, [[-14 * s, 2 * s], [-30 * s, -6 * s], [-27 * s, 6 * s]], wing); // tail
  ell(ctx, 0, 0, 19 * s, 14 * s, body);
  ell(ctx, 5 * s, 5 * s, 12 * s, 8 * s, 'rgba(255,255,255,0.75)');
  circ(ctx, 15 * s, -11 * s, 10.5 * s, body);
  poly(ctx, [[24 * s, -12 * s], [35 * s, -8 * s], [24 * s, -5 * s]], '#f2a541'); // beak
  circ(ctx, 18 * s, -13 * s, 2.1 * s, '#241f31');
  circ(ctx, 18.8 * s, -13.8 * s, 0.8 * s, '#fff');
  ell(ctx, -3 * s, -2 * s, 12 * s, 7 * s, wing, -0.35); // wing
  line(ctx, 2 * s, 13 * s, 2 * s, 21 * s, '#8a6a3b', 2);
  line(ctx, 9 * s, 13 * s, 9 * s, 21 * s, '#8a6a3b', 2);
  ctx.restore();
}

/** Distant gull silhouette (two arcs). */
export function gull(ctx, x, y, s, color, t, phase = 0) {
  const f = Math.sin(t * 5 + phase) * 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 18 * s, y + f);
  ctx.quadraticCurveTo(x - 7 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 7 * s, y - 7 * s, x + 18 * s, y + f);
  ctx.strokeStyle = color; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round'; ctx.stroke();
}

/** Sitting cat with blinking eyes and a curling tail. Bow colour is a diff hook. */
export function cat(ctx, x, y, s, fur, t, bow = null) {
  shadow(ctx, x, y + 3, 34 * s);
  const blink = (t % 3.7) > 3.55;
  const tail = Math.sin(t * 1.8) * 7 * s;
  ctx.beginPath();
  ctx.moveTo(x + 22 * s, y - 8 * s);
  ctx.quadraticCurveTo(x + 52 * s, y - 14 * s, x + 48 * s, y - 44 * s + tail);
  ctx.strokeStyle = fur; ctx.lineWidth = 10 * s; ctx.lineCap = 'round'; ctx.stroke();
  ell(ctx, x, y - 26 * s, 27 * s, 30 * s, fur);                    // body
  ell(ctx, x, y - 16 * s, 16 * s, 20 * s, 'rgba(255,255,255,0.55)'); // chest
  ell(ctx, x - 16 * s, y - 4 * s, 13 * s, 7 * s, fur);             // paws
  ell(ctx, x + 16 * s, y - 4 * s, 13 * s, 7 * s, fur);
  circ(ctx, x, y - 66 * s, 23 * s, fur);                           // head
  poly(ctx, [[x - 20 * s, y - 78 * s], [x - 16 * s, y - 102 * s], [x - 2 * s, y - 84 * s]], fur);
  poly(ctx, [[x + 20 * s, y - 78 * s], [x + 16 * s, y - 102 * s], [x + 2 * s, y - 84 * s]], fur);
  poly(ctx, [[x - 16 * s, y - 82 * s], [x - 14 * s, y - 95 * s], [x - 6 * s, y - 84 * s]], '#f4a9b8');
  poly(ctx, [[x + 16 * s, y - 82 * s], [x + 14 * s, y - 95 * s], [x + 6 * s, y - 84 * s]], '#f4a9b8');
  // tabby stripes
  for (let i = -1; i <= 1; i++) line(ctx, x + i * 8 * s, y - 88 * s, x + i * 8 * s, y - 80 * s, 'rgba(0,0,0,0.22)', 2.4 * s);
  if (blink) {
    line(ctx, x - 13 * s, y - 66 * s, x - 5 * s, y - 66 * s, '#2b2135', 2.2 * s);
    line(ctx, x + 5 * s, y - 66 * s, x + 13 * s, y - 66 * s, '#2b2135', 2.2 * s);
  } else {
    ell(ctx, x - 9 * s, y - 66 * s, 3.4 * s, 5 * s, '#2e7d5b');
    ell(ctx, x + 9 * s, y - 66 * s, 3.4 * s, 5 * s, '#2e7d5b');
    ell(ctx, x - 9 * s, y - 66 * s, 1.4 * s, 4 * s, '#1c1626');
    ell(ctx, x + 9 * s, y - 66 * s, 1.4 * s, 4 * s, '#1c1626');
  }
  poly(ctx, [[x - 3 * s, y - 57 * s], [x + 3 * s, y - 57 * s], [x, y - 53 * s]], '#e56b8c');
  curve(ctx, x, y - 53 * s, x - 5 * s, y - 49 * s, x - 9 * s, y - 51 * s, '#2b2135', 1.6 * s);
  curve(ctx, x, y - 53 * s, x + 5 * s, y - 49 * s, x + 9 * s, y - 51 * s, '#2b2135', 1.6 * s);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++)
    line(ctx, x + d * 12 * s, y - (58 - i * 4) * s, x + d * 30 * s, y - (60 - i * 5) * s, 'rgba(255,255,255,0.8)', 1.2 * s);
  if (bow) {
    poly(ctx, [[x + 14 * s, y - 88 * s], [x + 30 * s, y - 98 * s], [x + 30 * s, y - 78 * s]], bow);
    poly(ctx, [[x + 14 * s, y - 88 * s], [x - 2 * s, y - 98 * s], [x - 2 * s, y - 78 * s]], bow);
    circ(ctx, x + 14 * s, y - 88 * s, 4.5 * s, bow);
  }
}

export function owl(ctx, x, y, s, t, scarf = '#c94f6d') {
  shadow(ctx, x, y + 3, 26 * s, 6 * s, 0.14);
  const blink = (t % 4.3) > 4.12;
  ell(ctx, x, y - 30 * s, 24 * s, 32 * s, '#7a5a3e');
  ell(ctx, x, y - 20 * s, 15 * s, 21 * s, '#e8d3ae');
  for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++)
    curve(ctx, x + j * 8 * s - 4 * s, y - (30 - i * 10) * s, x + j * 8 * s, y - (24 - i * 10) * s, x + j * 8 * s + 4 * s, y - (30 - i * 10) * s, '#b89a6d', 1.6 * s);
  ell(ctx, x - 23 * s, y - 30 * s, 8 * s, 20 * s, '#65492f', 0.25);
  ell(ctx, x + 23 * s, y - 30 * s, 8 * s, 20 * s, '#65492f', -0.25);
  poly(ctx, [[x - 20 * s, y - 54 * s], [x - 15 * s, y - 72 * s], [x - 4 * s, y - 58 * s]], '#65492f');
  poly(ctx, [[x + 20 * s, y - 54 * s], [x + 15 * s, y - 72 * s], [x + 4 * s, y - 58 * s]], '#65492f');
  circ(ctx, x - 10 * s, y - 48 * s, 11 * s, '#f4e7c8');
  circ(ctx, x + 10 * s, y - 48 * s, 11 * s, '#f4e7c8');
  if (blink) {
    line(ctx, x - 16 * s, y - 48 * s, x - 4 * s, y - 48 * s, '#3a2a1c', 2.4 * s);
    line(ctx, x + 4 * s, y - 48 * s, x + 16 * s, y - 48 * s, '#3a2a1c', 2.4 * s);
  } else {
    circ(ctx, x - 10 * s, y - 48 * s, 5.4 * s, '#2b1d12');
    circ(ctx, x + 10 * s, y - 48 * s, 5.4 * s, '#2b1d12');
    circ(ctx, x - 8.4 * s, y - 50 * s, 1.8 * s, '#fff');
    circ(ctx, x + 11.6 * s, y - 50 * s, 1.8 * s, '#fff');
  }
  poly(ctx, [[x - 4 * s, y - 40 * s], [x + 4 * s, y - 40 * s], [x, y - 33 * s]], '#f2a541');
  // scarf
  rr(ctx, x - 19 * s, y - 34 * s, 38 * s, 9 * s, 4 * s);
  ctx.fillStyle = scarf; ctx.fill();
  rr(ctx, x + 8 * s, y - 27 * s, 10 * s, 24 * s, 3 * s);
  ctx.fillStyle = scarf; ctx.fill();
  line(ctx, x - 7 * s, y, x - 7 * s, y - 4 * s, '#f2a541', 3 * s);
  line(ctx, x + 7 * s, y, x + 7 * s, y - 4 * s, '#f2a541', 3 * s);
}

export function fox(ctx, x, y, s, t, flip = 1, tailTip = '#fff4e0') {
  shadow(ctx, x, y + 3, 46 * s);
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  const wag = Math.sin(t * 2.4) * 4 * s;
  // big tail
  ctx.beginPath();
  ctx.moveTo(-34 * s, -26 * s);
  ctx.quadraticCurveTo(-78 * s, -34 * s + wag, -82 * s, -6 * s + wag);
  ctx.quadraticCurveTo(-60 * s, 2 * s, -34 * s, -8 * s);
  ctx.closePath(); ctx.fillStyle = '#d96f32'; ctx.fill();
  ell(ctx, -74 * s, -10 * s + wag, 13 * s, 9 * s, tailTip, -0.5);
  ell(ctx, 0, -28 * s, 42 * s, 24 * s, '#e07f3e');              // body
  ell(ctx, 8 * s, -18 * s, 30 * s, 15 * s, '#f6e3c8');          // belly
  for (const lx of [-26, -12, 20, 33]) {
    rr(ctx, lx * s - 5 * s, -22 * s, 10 * s, 22 * s, 4 * s);
    ctx.fillStyle = '#c95f28'; ctx.fill();
    ell(ctx, lx * s, -2 * s, 7 * s, 4 * s, '#4a3226');
  }
  circ(ctx, 44 * s, -52 * s, 22 * s, '#e07f3e');                // head
  poly(ctx, [[30 * s, -66 * s], [34 * s, -92 * s], [46 * s, -70 * s]], '#c95f28');
  poly(ctx, [[52 * s, -68 * s], [62 * s, -90 * s], [64 * s, -64 * s]], '#c95f28');
  poly(ctx, [[35 * s, -70 * s], [37 * s, -84 * s], [43 * s, -70 * s]], '#f4a9b8');
  ell(ctx, 58 * s, -44 * s, 16 * s, 11 * s, '#f6e3c8', 0.25);   // muzzle
  circ(ctx, 72 * s, -48 * s, 4.4 * s, '#33241c');               // nose
  const blink = (t % 4.9) > 4.74;
  if (blink) line(ctx, 42 * s, -56 * s, 52 * s, -56 * s, '#33241c', 2.4 * s);
  else { circ(ctx, 47 * s, -56 * s, 3.6 * s, '#33241c'); circ(ctx, 48.2 * s, -57.4 * s, 1.2 * s, '#fff'); }
  ell(ctx, 40 * s, -42 * s, 6 * s, 4 * s, 'rgba(244,140,140,0.55)'); // cheek
  ctx.restore();
}

export function lantern(ctx, x, y, s, glowColor = '#ffd98a', lit = true, frame = '#3d3350') {
  if (lit) glow(ctx, x, y, 44 * s, 'rgba(255,190,90,0.55)');
  line(ctx, x, y - 34 * s, x, y - 20 * s, frame, 2.4 * s);
  poly(ctx, [[x - 15 * s, y - 16 * s], [x + 15 * s, y - 16 * s], [x + 9 * s, y - 24 * s], [x - 9 * s, y - 24 * s]], frame);
  rr(ctx, x - 13 * s, y - 16 * s, 26 * s, 34 * s, 5 * s);
  ctx.fillStyle = lit ? glowColor : '#8d93a8'; ctx.fill();
  ctx.strokeStyle = frame; ctx.lineWidth = 2.6 * s; ctx.stroke();
  line(ctx, x, y - 16 * s, x, y + 18 * s, frame, 2 * s);
  if (lit) ell(ctx, x, y + 2 * s, 4.5 * s, 8 * s, '#fff3cf');
  rr(ctx, x - 15 * s, y + 18 * s, 30 * s, 6 * s, 3 * s);
  ctx.fillStyle = frame; ctx.fill();
}

export function bookStack(ctx, x, y, s, colors) {
  let cy = y;
  colors.forEach((c, i) => {
    const w = (56 - i * 6) * s, h = 13 * s;
    rr(ctx, x - w / 2 + (i % 2 ? 3 : -2) * s, cy - h, w, h, 3 * s);
    ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = 'rgba(255,248,225,0.9)';
    ctx.fillRect(x - w / 2 + (i % 2 ? 3 : -2) * s + 5 * s, cy - h + 2.5 * s, w - 10 * s, h - 5 * s);
    ctx.fillStyle = c;
    ctx.fillRect(x - w / 2 + (i % 2 ? 3 : -2) * s, cy - h, 9 * s, h);
    line(ctx, x - w / 2 + (i % 2 ? 3 : -2) * s + 13 * s, cy - h / 2, x + w / 2 - 8 * s, cy - h / 2, 'rgba(90,70,50,0.35)', 1.4 * s);
    cy -= h + 1.5 * s;
  });
  return cy;
}

export function teapot(ctx, x, y, s, body = '#4f86c6', steam = true, t = 0) {
  shadow(ctx, x, y + 3, 30 * s, 7 * s, 0.15);
  if (steam) for (let i = 0; i < 2; i++) {
    const ph = (t * 0.55 + i * 0.5) % 1;
    ctx.save(); ctx.globalAlpha = 0.5 * (1 - ph);
    ell(ctx, x + 26 * s + Math.sin(ph * 6 + i) * 4 * s, y - 34 * s - ph * 30 * s, (5 + ph * 6) * s, (8 + ph * 8) * s, '#ffffff');
    ctx.restore();
  }
  ell(ctx, x, y - 20 * s, 30 * s, 23 * s, body);
  ell(ctx, x - 9 * s, y - 30 * s, 13 * s, 9 * s, 'rgba(255,255,255,0.35)', -0.5);
  poly(ctx, [[x + 24 * s, y - 30 * s], [x + 46 * s, y - 42 * s], [x + 47 * s, y - 33 * s], [x + 27 * s, y - 18 * s]], body); // spout
  ctx.beginPath(); ctx.arc(x - 31 * s, y - 22 * s, 13 * s, Math.PI * 0.55, Math.PI * 1.5);
  ctx.strokeStyle = body; ctx.lineWidth = 6 * s; ctx.stroke();  // handle
  ell(ctx, x, y - 42 * s, 15 * s, 6 * s, body);
  circ(ctx, x, y - 48 * s, 5 * s, '#f2c14e');
  flower(ctx, x, y - 20 * s, 0.85 * s, 'rgba(255,255,255,0.9)', '#f2c14e');
}

export function pine(ctx, x, y, s, snow = false, green = '#245c46') {
  shadow(ctx, x, y + 3, 30 * s, 7 * s, 0.16);
  rr(ctx, x - 5 * s, y - 26 * s, 10 * s, 26 * s, 3 * s);
  ctx.fillStyle = '#6b4630'; ctx.fill();
  const tiers = [[52, -18], [42, -58], [30, -94], [18, -124]];
  for (const [w, top] of tiers) {
    poly(ctx, [[x - w * s, y + top * s + 44 * s], [x + w * s, y + top * s + 44 * s], [x, y + top * s]], green);
    if (snow) poly(ctx, [[x - w * 0.55 * s, y + top * s + 26 * s], [x + w * 0.55 * s, y + top * s + 26 * s], [x, y + top * s]], 'rgba(240,248,255,0.92)');
  }
}

export function palm(ctx, x, y, s, t, coconuts = 3) {
  shadow(ctx, x, y + 3, 40 * s, 8 * s, 0.15);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * s, y - 90 * s, x + 44 * s, y - 150 * s);
  ctx.strokeStyle = '#8a623f'; ctx.lineWidth = 15 * s; ctx.lineCap = 'round'; ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const yy = y - (26 + i * 27) * s, xx = x + (4 + i * 8) * s;
    line(ctx, xx - 8 * s, yy, xx + 8 * s, yy - 5 * s, 'rgba(90,58,32,0.5)', 2.4 * s);
  }
  const tx = x + 44 * s, ty = y - 152 * s;
  for (let i = 0; i < 8; i++) {
    const a = -0.25 - i * 0.42 + Math.sin(t * 1.1 + i) * 0.03;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 62 * s, ty + Math.sin(a) * 62 * s - 16 * s,
      tx + Math.cos(a) * 104 * s, ty + Math.sin(a) * 104 * s + 30 * s);
    ctx.strokeStyle = i % 2 ? '#2e8b57' : '#3aa56a'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.stroke();
  }
  for (let i = 0; i < coconuts; i++)
    circ(ctx, tx + (i - 1) * 13 * s, ty + 10 * s + (i % 2) * 7 * s, 8.5 * s, '#7a4f2a');
}

export function mushroom(ctx, x, y, s, cap = '#c94f6d', glowIt = false) {
  if (glowIt) glow(ctx, x, y - 12 * s, 30 * s, 'rgba(140,240,220,0.5)');
  rr(ctx, x - 5 * s, y - 16 * s, 10 * s, 16 * s, 4 * s);
  ctx.fillStyle = '#f2e4c8'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 14 * s, 17 * s, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = cap; ctx.fill();
  circ(ctx, x - 7 * s, y - 22 * s, 3 * s, 'rgba(255,255,255,0.9)');
  circ(ctx, x + 6 * s, y - 26 * s, 2.4 * s, 'rgba(255,255,255,0.9)');
  circ(ctx, x + 1 * s, y - 18 * s, 2 * s, 'rgba(255,255,255,0.9)');
}

/** Moon with craters; `phase` 0=full, 1=crescent-ish shadow offset. */
export function moon(ctx, x, y, r, phase = 0, sky = '#1d2447') {
  glow(ctx, x, y, r * 2.5, 'rgba(255,240,190,0.4)');
  circ(ctx, x, y, r, '#fdf3cf');
  circ(ctx, x - r * 0.32, y - r * 0.2, r * 0.17, '#e9dcb4');
  circ(ctx, x + r * 0.28, y + r * 0.3, r * 0.13, '#e9dcb4');
  circ(ctx, x + r * 0.1, y - r * 0.45, r * 0.1, '#e9dcb4');
  circ(ctx, x - r * 0.45, y + r * 0.38, r * 0.09, '#e9dcb4');
  if (phase > 0) circ(ctx, x + r * phase, y - r * 0.12, r * 0.92, sky);
}

/** String of festoon lights between two points. `odd` recolours one bulb. */
export function festoon(ctx, x1, y1, x2, y2, sag, n, t, palette, oddIndex = -1, oddColor = '#ff5d8f') {
  const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.strokeStyle = 'rgba(40,32,50,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
    const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
    const c = i === oddIndex ? oddColor : palette[i % palette.length];
    const flick = 0.85 + 0.15 * Math.sin(t * 3 + i * 2.1);
    glow(ctx, px, py + 10, 17 * flick, 'rgba(255,205,110,0.5)');
    line(ctx, px, py, px, py + 6, '#3d3350', 2);
    circ(ctx, px, py + 11, 5.2, c);
    circ(ctx, px - 1.6, py + 9.4, 1.6, 'rgba(255,255,255,0.9)');
  }
}

/** Vignette + warm wash that makes a flat panel feel like a painting. */
export function paintFinish(ctx, w, h) {
  const g = radial(ctx, w / 2, h / 2, w * 0.72, [[0.62, 'rgba(0,0,0,0)'], [1, 'rgba(24,14,38,0.28)']]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,214,150,0.05)'; ctx.fillRect(0, 0, w, h);
}
