// Bowl, yarn, mouse, hearts, umbrella, claw marks
import { disc, clamp } from './util.js';

export const bowl = (g, x, y, food, c = (k) => k) => {
  const R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h); };
  R(-6, -4, 12, 4, c('#2e5fa8')); R(-7, -5, 14, 2, c('#4c86d8')); R(-6, -5, 11, 1, c('#86b4f0')); R(-2, -3, 4, 2, c('#e8f1ff'));
  if (food > 0) { const n = Math.ceil(5 * food); R(-n, -6, n * 2, 1, c('#8a4b25')); if (food > 0.4) { R(-3, -7, 6, 1, c('#a65f33')); } }
};
export const ball = (g, x, y, rot, fade = 1) => {
  g.globalAlpha = fade; x = Math.round(x); y = Math.round(y) - 4; disc(g, x, y, 4, '#8f2f5b'); disc(g, x, y, 3, '#e0558c'); g.fillStyle = '#f7a3c4';
  for (let i = -3; i <= 3; i++) { const q = Math.round(Math.sin(rot + i * 0.5) * 2); if (i * i + q * q < 10) g.fillRect(x + i, y + q, 1, 1); } g.fillStyle = '#b93a70'; for (let i = -2; i <= 2; i++) { const q = Math.round(Math.cos(rot * 1.1 + i * 0.6) * 2); g.fillRect(x + q, y + i, 1, 1); } g.globalAlpha = 1;
};
export const mouse = (g, m, T) => {
  const x = Math.round(m.x), y = Math.round(m.y), d = m.dir, R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(d > 0 ? x + a : x - a - w, y + b, w, h); };
  if (m.st === 'hole') { g.fillStyle = 'rgba(20,14,18,.75)'; g.fillRect(x - 3, y - 3, 6, 3); g.fillRect(x - 2, y - 4, 4, 1); return; }
  const b = m.st === 'run' ? Math.round(Math.abs(Math.sin(T * 24))) : m.st === 'nibble' && Math.sin(T * 9) > 0 ? 1 : 0;
  R(-4, -4 - b, 7, 3, '#8d919d'); R(-3, -5 - b, 5, 1, '#a9adb9'); R(3, -3 - b, 2, 2, '#a9adb9'); R(5, -2 - b, 1, 1, '#ef8f8f'); R(1, -6 - b, 2, 2, '#f0b4b4'); R(3, -4 - b, 1, 1, '#1d1a22'); R(-3, -1, 2, 1, '#f0b4b4'); R(1, -1, 2, 1, '#f0b4b4');
  for (let i = 0; i < 5; i++) R(-5 - i, -2 - Math.round(Math.sin(T * 8 - i) * 0.8), 1, 1, '#f0b4b4');
};
export const hearts = (g, list, ox = 0, oy = 0) => {
  for (const p of list) {
    if (p.t < 0) continue; const x = Math.round(p.x - ox + Math.sin(p.t * 4) * 2 + (p.k === 'z' ? p.t * 4 : 0)), y = Math.round(p.y - oy - p.t * p.v); g.globalAlpha = clamp(2.2 - p.t, 0, 1);
    const R = (a, b, w) => g.fillRect(x + a, y + b, w, 1);
    if (p.k === 'z') { g.fillStyle = '#ffffff'; R(0, 0, 4); R(2, 1, 1); R(1, 2, 1); R(0, 3, 4); } else { g.fillStyle = '#ff5c7a'; R(0, 0, 2); R(3, 0, 2); R(0, 1, 5); R(1, 2, 3); R(2, 3, 1); g.fillStyle = '#ffb3c1'; R(0, 0, 1); }
  } g.globalAlpha = 1;
};
export const umbrella = (g, x, y) => {
  const rows = [5, 9, 12, 14, 15, 16]; g.fillStyle = '#5a3a26'; g.fillRect(x - 13, y + 6, 1, 14);
  rows.forEach((r, j) => { for (let i = -r; i <= r; i++) { g.fillStyle = Math.abs(i) === r || j === 0 ? '#7d1f2b' : Math.floor((i / r) * 2.5 + 10.5) % 2 ? '#f4e3d0' : i < -r * 0.2 ? '#e5606a' : '#d8434e'; g.fillRect(x + i, y + j, 1, 1); } });
  for (let i = -16; i <= 16; i++) if (Math.abs(i) % 8 < 5) { g.fillStyle = '#7d1f2b'; g.fillRect(x + i, y + 6, 1, 1); } g.fillStyle = '#5a3a26'; g.fillRect(x, y - 2, 1, 2);
};
export const claws = (g, d) => { for (const [k, o] of [['rgba(0,0,0,.55)', 1], ['rgba(255,255,255,.8)', 0]]) { g.fillStyle = k; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) g.fillRect(2 + j * 4 + o + (d > 0 ? Math.round(i * 0.3) : 3 - Math.round(i * 0.3)), 1 + i + (j === 1 ? 1 : 0), 1, 1); } };
export const butterfly = (g, w, gy, T, c) => { const x = Math.round(w * 0.5 + Math.sin(T * 0.5) * w * 0.25), y = Math.round(gy - 22 + Math.sin(T * 2.3) * 5), f = Math.sin(T * 16) > 0 ? 2 : 1; g.fillStyle = c('#fff3a8'); g.fillRect(x - f, y, f, 2); g.fillRect(x + 1, y, f, 2); g.fillStyle = c('#ffb84a'); g.fillRect(x - f, y + 1, f, 1); g.fillRect(x + 1, y + 1, f, 1); g.fillStyle = '#332a2a'; g.fillRect(x, y - 1, 1, 3); };
