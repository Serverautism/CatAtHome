// Bowl, yarn, mouse, hearts, umbrella, claw marks
import { disc, clamp, noise } from './util.js';

const KIBBLE = ['#8a4b25', '#a65f33', '#6f3a1b', '#b9713f'];
/** The front wall is drawn again over the cat while it eats */
export const bowlFront = (g, x, y, c = (k) => k) => { const R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h); }; R(-6, -4, 12, 4, c('#2e5fa8')); R(-7, -5, 14, 2, c('#4c86d8')); R(-6, -5, 11, 1, c('#86b4f0')); R(-2, -3, 4, 2, c('#e8f1ff')); };
/** food 0..1 = how full, poured = seconds since it was filled */
export const bowl = (g, x, y, food, c = (k) => k, poured = 9, eating = false, T = 0) => {
  const R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h); }, full = Math.min(food, poured / 0.9);
  R(-6, -7, 12, 1, c('#3a6cb8')); R(-7, -6, 14, 1, c('#16305c')); // back rim and the empty inside
  if (full > 0) for (const [j, w] of [[0, 6], [1, 5], [2, 4], [3, 2]]) { const n = Math.round(w * Math.min(1, full * 4.4 - j)); for (let i = -n; i < n; i++) R(i, -6 - j, 1, 1, c(KIBBLE[Math.floor(noise(i, j, 4) * 4)])); }
  bowlFront(g, x, y, c);
  if (poured < 1.4) for (let i = 0; i < 16; i++) { const t = poured - i * 0.055, f = -34 + 150 * t * t; if (t > 0 && f < -7) R(Math.round((noise(i, 1) - 0.5) * 8), Math.round(f), i % 3 ? 1 : 2, 1, c(KIBBLE[i % 4])); }
  if (eating && food > 0) for (let i = 0; i < 3; i++) { const t = (T * 1.5 + i * 0.37) % 1, k = noise(i, Math.floor(T * 1.5 + i * 0.37), 6); if (t < 0.6) R(Math.round(-3 + (k - 0.5) * 22 * t), Math.round(-9 - 22 * t + 52 * t * t), 1, 1, c(KIBBLE[i])); }
};
/** The yarn grows while the cat is being pressed */
export const charge = (g, x, y, p, T) => { const r = Math.round(1 + p * 3); ball(g, x + Math.round(Math.sin(T * 30) * p), y - 37 + (4 - r), T * 9, 1, r); };
export const ball = (g, x, y, rot, fade = 1, r = 4) => {
  g.globalAlpha = fade; x = Math.round(x); y = Math.round(y) - 4; disc(g, x, y, r, '#8f2f5b'); disc(g, x, y, r - 1, '#e0558c'); if (r < 4) { g.globalAlpha = 1; return; } g.fillStyle = '#f7a3c4';
  for (let i = -3; i <= 3; i++) { const q = Math.round(Math.sin(rot + i * 0.5) * 2); if (i * i + q * q < 10) g.fillRect(x + i, y + q, 1, 1); } g.fillStyle = '#b93a70'; for (let i = -2; i <= 2; i++) { const q = Math.round(Math.cos(rot * 1.1 + i * 0.6) * 2); g.fillRect(x + q, y + i, 1, 1); } g.globalAlpha = 1;
};
export const MOUSE = { w: 44, h: 42, x: 22, y: 26 }; // canvas and anchor for drawing outside the scene
export const mouse = (g, m, T) => {
  const x = Math.round(m.x), y = Math.round(m.y), d = m.dir, t = m.t, home = !!m.surf?.home;
  // turn = quarter turns, (ox, oy) = offset of the paws
  const body = (turn, ox, oy, bob = 0, air = false) => {
    g.save(); g.translate(x + Math.round(ox), y + Math.round(oy)); if (d < 0) g.scale(-1, 1); g.rotate((turn * Math.PI) / 2); const R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(a, b, w, h); };
    R(-4, -4 - bob, 7, 3, '#8d919d'); R(-3, -5 - bob, 5, 1, '#a9adb9'); R(3, -3 - bob, 2, 2, '#a9adb9'); R(5, -2 - bob, 1, 1, '#ef8f8f'); R(1, -6 - bob, 2, 2, '#f0b4b4'); R(3, -4 - bob, 1, 1, '#1d1a22'); R(-3, -1, 2, air ? 2 : 1, '#f0b4b4'); R(1, -1, 2, air ? 2 : 1, '#f0b4b4');
    for (let i = 0; i < 5; i++) R(-5 - i, -2 - Math.round(Math.sin(T * (air ? 20 : 8) - i) * 0.8), 1, 1, '#f0b4b4'); g.restore();
  };
  // A hole in the ground or in the edge of the card, p = how far it is open, and crumbs flying out since t0
  const hole = (p) => { const w = Math.round(6 * clamp(p, 0, 1)); if (!w) return; g.fillStyle = home ? '#5b3d28' : 'rgba(150,154,166,.9)'; g.fillRect(x - w - 1, y - 1, 2, 2); g.fillRect(x + w - 1, y - 1, 2, 2); g.fillStyle = home ? '#24170f' : '#07080b'; [w - 1, w - 1, w - 2, w - 4].forEach((q, j) => q > 0 && g.fillRect(x - q, y + j, q * 2, 1)); };
  const crumbs = (u) => { for (let i = 0; i < 9; i++) { const q = u - i * 0.045, v = noise(i, 3) - 0.5, f = -(26 + noise(i, 5) * 22) * q + 95 * q * q; if (q <= 0 || f > 1) continue; g.fillStyle = home ? ['#7a5136', '#5b3d28', '#69a35a'][i % 3] : ['#c9ccd6', '#8d919d', '#5c606c'][i % 3]; g.fillRect(x + Math.round(v * 34 * q + v * 8), y + Math.round(f) - 1, i % 4 ? 1 : 2, 1); } };
  const above = (fn) => { g.save(); g.beginPath(); g.rect(x - 22, y - 26, 44, 27); g.clip(); fn(); g.restore(); };
  if (m.st === 'emerge') { // hole opens, the nose looks out, then it climbs out
    hole(t < 1.1 ? t / 0.22 : 1 - (t - 1.1) / 0.22); crumbs(t - 0.06); const up = t < 0.3 ? 9 : t < 0.5 ? 9 - ((t - 0.3) / 0.2) * 7 : t < 0.85 ? 2 + (Math.sin(t * 22) > 0.4 ? 1 : 0) : 0;
    if (t < 0.85) { if (t > 0.3) above(() => body(-1, 3 * d * (d < 0 ? 1 : 1), up, 0)); } else { const q = clamp((t - 0.85) / 0.25, 0, 1); body(0, d * 2 * q, -Math.sin(q * Math.PI) * 5); } return;
  }
  if (m.st === 'dive') { // a little hop, then head first into the ground
    hole(t < 0.5 ? t / 0.15 : 1 - (t - 0.5) / 0.22); crumbs(t - 0.2); if (t < 0.16) body(0, 0, -Math.sin((t / 0.16) * 1.6) * 5); else if (t < 0.5) above(() => body(1, -3 * d, -6 + ((t - 0.16) / 0.34) * 18)); return;
  }
  if (m.st === 'fall') { body(Math.floor(t * 7) % 4, 0, -3, 0, true); return; }
  body(0, 0, 0, m.st === 'run' ? Math.round(Math.abs(Math.sin(T * 24))) : m.st === 'nibble' && Math.sin(T * 9) > 0 ? 1 : 0);
};
export const hearts = (g, list, ox = 0, oy = 0) => {
  for (const p of list) {
    if (p.t < 0) continue; const x = Math.round(p.x - ox + Math.sin(p.t * 4) * 2 + (p.k === 'z' ? p.t * 4 : 0)), y = Math.round(p.y - oy - p.t * p.v); g.globalAlpha = clamp(2.2 - p.t, 0, 1);
    const R = (a, b, w) => g.fillRect(x + a, y + b, w, 1);
    if (p.k === 'z') { g.fillStyle = '#ffffff'; R(0, 0, 4); R(2, 1, 1); R(1, 2, 1); R(0, 3, 4); } else if (p.k === '!') { g.fillStyle = 'rgba(20,14,18,.7)'; for (let j = -1; j < 8; j++) R(-1, j, 4); g.fillStyle = '#ffd95e'; for (const j of [0, 1, 2, 3, 5, 6]) R(0, j, 2); } else { g.fillStyle = '#ff5c7a'; R(0, 0, 2); R(3, 0, 2); R(0, 1, 5); R(1, 2, 3); R(2, 3, 1); g.fillStyle = '#ffb3c1'; R(0, 0, 1); }
  } g.globalAlpha = 1;
};
export const umbrella = (g, x, y) => {
  const rows = [5, 9, 12, 14, 15, 16]; g.fillStyle = '#5a3a26'; g.fillRect(x - 13, y + 6, 1, 14);
  rows.forEach((r, j) => { for (let i = -r; i <= r; i++) { g.fillStyle = Math.abs(i) === r || j === 0 ? '#7d1f2b' : Math.floor((i / r) * 2.5 + 10.5) % 2 ? '#f4e3d0' : i < -r * 0.2 ? '#e5606a' : '#d8434e'; g.fillRect(x + i, y + j, 1, 1); } });
  for (let i = -16; i <= 16; i++) if (Math.abs(i) % 8 < 5) { g.fillStyle = '#7d1f2b'; g.fillRect(x + i, y + 6, 1, 1); } g.fillStyle = '#5a3a26'; g.fillRect(x, y - 2, 1, 2);
};
export const MARK = { w: 28, h: 26, x: 14, y: 6 };
/** Three fine white scratches, much smaller than the cat. They get a little longer with every rake and fade away */
export const claws = (g, m) => {
  const grow = clamp(m.t / 0.15, 0, 1), fade = clamp((6.5 - m.t) / 2, 0, 1), { d, depth } = m, side = m.wall;
  [0.7, 1, 0.75].forEach((len, j) => {
    const n = Math.round((2 + depth - (1 - grow)) * len + 0.5), x0 = MARK.x + (side ? d * (2 + j * 3) : (j - 1) * 3), y0 = MARK.y + (j === 1 ? 1 : 2);
    for (let i = 0; i < n; i++) { const x = x0 + (side ? d : -d) * Math.floor(i / 3); g.fillStyle = `rgba(0,0,0,${0.14 * fade})`; g.fillRect(x + 1, y0 + i, 1, 1); g.fillStyle = `rgba(255,255,255,${(i === 0 || i === n - 1 ? 0.28 : 0.5) * fade})`; g.fillRect(x, y0 + i, 1, 1); }
  });
  if (m.t < 0.6) for (let i = 0; i < 3; i++) { const q = m.t, v = noise(i, depth, 2) - 0.5; g.fillStyle = `rgba(255,255,255,${0.5 * (1 - q / 0.6)})`; g.fillRect(Math.round(MARK.x + v * 8 + v * 22 * q), Math.round(MARK.y + 3 - 10 * q + 50 * q * q), 1, 1); }
};
export const butterfly = (g, w, gy, T, c) => { const x = Math.round(w * 0.5 + Math.sin(T * 0.5) * w * 0.25), y = Math.round(gy - 22 + Math.sin(T * 2.3) * 5), f = Math.sin(T * 16) > 0 ? 2 : 1; g.fillStyle = c('#fff3a8'); g.fillRect(x - f, y, f, 2); g.fillRect(x + 1, y, f, 2); g.fillStyle = c('#ffb84a'); g.fillRect(x - f, y + 1, f, 1); g.fillRect(x + 1, y + 1, f, 1); g.fillStyle = '#332a2a'; g.fillRect(x, y - 1, 1, 3); };
