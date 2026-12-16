// House models. draw() paints on 40x40, the ground is row 39. smoke = top of the chimney
import { noise, mix } from './util.js';

const kit = (g, X) => {
  const R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  const glass = X.lit ? '#ffd97a' : X.c('#9fd0ea');
  return {
    R, c: X.c,
    wall: (x, y, w, h, k, seed = 1) => { const a = X.c(k); R(x, y, w, h, a); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const n = noise(i, j, seed); if (n < 0.08) R(i, j, 1, 1, mix(a, '#3a2a20', 0.14)); } R(x + w - 2, y, 2, h, mix(a, '#1d1a2a', 0.16)); },
    win: (x, y, w = 5, h = 5, frame = '#fff6e4') => { R(x - 1, y - 1, w + 2, h + 2, X.c(frame)); R(x, y, w, h, glass); if (!X.lit) R(x, y, 2, 1, X.c('#ffffff')); R(x + (w >> 1), y, 1, h, X.c(frame)); if (X.lit) { g.fillStyle = 'rgba(255,217,122,.16)'; g.fillRect(x - 3, y - 2, w + 6, h + 5); } },
    roof: (y, n, x0, w0, step, k) => { const a = X.c(k), d = mix(a, '#22121a', 0.25); for (let i = 0; i < n; i++) { const x = Math.round(x0 + i * step), w = Math.round(w0 - i * step * 2); R(x, y - i, w, 1, X.snow && i > 1 ? X.c(i % 3 ? '#f4f8fc' : '#dfe9f4') : i % 2 ? a : d); if (!X.snow) for (let q = x + (i % 4); q < x + w; q += 4) R(q, y - i, 1, 1, mix(a, '#ffffff', 0.14)); } },
    door: (x, y, w, h, k) => { R(x, y, w, h, X.c(k)); R(x + w - 2, y + (h >> 1), 1, 1, X.c('#f2d27a')); },
    chimney: (x, y, h, k = '#8d5a4a') => { R(x, y, 4, h, X.c(k)); R(x - 1, y, 6, 1, X.c(X.snow ? '#f4f8fc' : '#5f3a30')); },
  };
};
export const HOUSES = {
  cottage: { smoke: [29, 9], draw(g, X) {
    const k = kit(g, X); k.chimney(27, 11, 9); k.wall(8, 24, 24, 16, '#e3cda8'); k.roof(25, 12, 5, 30, 1.15, '#b5543f');
    k.win(11, 28); k.win(24, 28); k.door(18, 31, 5, 9, '#7a4a30'); k.R(8, 38, 10, 2, k.c('#b7a184')); k.R(23, 38, 9, 2, k.c('#b7a184'));
  } },
  halftimber: { smoke: [29, 6], draw(g, X) { // gable front with oak beams, shutters and flower boxes
    const k = kit(g, X), W = '#f4dfb4', B = k.c('#70442a'), D = k.c('#4e2e1c'), roof = X.snow ? k.c('#f4f8fc') : k.c('#b3513a'), rd = X.snow ? k.c('#d5e0ec') : k.c('#8a3a2b');
    k.chimney(27, 8, 12); for (let i = 0; i < 17; i++) { const h = Math.round(i * 0.78) + 1; k.R(20 - h, 5 + i, h * 2, 1, k.c(W)); }
    k.wall(8, 23, 24, 13, W, 2); k.R(8, 36, 24, 4, k.c('#9a948c')); for (let x = 9; x < 31; x += 4) { k.R(x, 37, 3, 1, k.c('#b5afa6')); k.R(x + 2, 39, 2, 1, k.c('#847e77')); }
    for (const [x, y, w, h] of [[8, 22, 24, 1], [8, 35, 24, 1], [8, 22, 1, 14], [31, 22, 1, 14], [15, 23, 1, 12], [24, 23, 1, 12], [13, 15, 14, 1], [19, 9, 2, 6]]) k.R(x, y, w, h, B);
    for (let i = 0; i < 6; i++) { k.R(14 - i, 16 + i, 1, 1, B); k.R(25 + i, 16 + i, 1, 1, B); }
    for (let i = 0; i < 19; i++) { const h = Math.round(i * 0.78) + 1; k.R(19 - h, 4 + i, 3, 1, i % 3 ? roof : rd); k.R(18 + h, 4 + i, 3, 1, i % 3 ? rd : roof); } k.R(19, 3, 2, 2, roof);
    k.win(18, 17, 4, 4, '#fff6e4'); const sh = k.c('#5f8f5a'); for (const x of [10, 26]) { k.win(x, 26, 4, 5, '#fff6e4'); k.R(x - 2, 25, 1, 7, sh); k.R(x + 5, 25, 1, 7, sh); k.R(x - 1, 32, 6, 1, B); for (let i = 0; i < 6; i += 2) { k.R(x - 1 + i, 31, 1, 1, k.c(X.snow ? '#ffffff' : '#e8506a')); k.R(x + i, 31, 1, 1, k.c(X.snow ? '#e6eef6' : '#ffb84a')); } }
    k.R(17, 27, 6, 13, D); k.R(18, 28, 4, 12, k.c('#8a5532')); k.R(18, 26, 4, 1, D); k.R(19, 30, 2, 2, X.lit ? '#ffd97a' : k.c('#9fd0ea')); k.R(21, 34, 1, 1, k.c('#f2d27a')); k.R(16, 39, 8, 1, k.c('#c9c2b6'));
  } },
  beachhouse: { smoke: null, draw(g, X) { // painted boards on stilts, thatched roof, awning and surfboard
    const k = kit(g, X), P = k.c('#7cc9c6'), PD = k.c('#62b1b0'), Wt = k.c('#fffaf0'), wood = k.c('#b98a5c'), wd = k.c('#8f6540');
    for (const x of [6, 15, 24, 32]) { k.R(x, 33, 2, 7, wd); k.R(x, 33, 1, 7, wood); } k.R(16, 36, 9, 1, wd);
    for (let x = 10; x < 33; x++) k.R(x, 18, 1, 14, (x - 10) % 4 === 3 ? PD : P); k.R(10, 18, 1, 14, Wt); k.R(32, 18, 1, 14, Wt); k.R(3, 31, 33, 1, k.c('#dcb27e')); k.R(3, 32, 33, 1, wood);
    for (let i = 0; i < 12; i++) { const x = 5 + Math.round(i * 0.95), w = 33 - Math.round(i * 1.9); for (let q = x; q < x + w; q++) { const n = noise(q, i, 5); k.R(q, 18 - i, 1, 1, X.snow && i > 1 ? k.c(n > 0.8 ? '#dfe9f4' : '#f7fafd') : k.c(n < 0.25 ? '#b98d48' : n > 0.75 ? '#ecca85' : '#d9b168')); } } for (let x = 5; x < 38; x += 2) k.R(x, 19, 1, 1, k.c(X.snow ? '#f7fafd' : '#b98d48')); k.R(16, 5, 12, 2, k.c(X.snow ? '#ffffff' : '#a87c3c'));
    k.win(13, 24, 6, 5, '#fffaf0'); for (let x = 11; x < 21; x++) { const a = k.c(Math.floor((x - 11) / 2) % 2 ? '#ffffff' : '#f0705a'); k.R(x, 21, 1, 2, a); if (x % 2) k.R(x, 23, 1, 1, a); }
    k.R(24, 22, 6, 9, Wt); k.R(25, 23, 4, 8, k.c('#f2a65a')); k.R(26, 24, 2, 3, X.lit ? '#ffd97a' : k.c('#9fd0ea')); k.R(28, 28, 1, 1, Wt);
    for (let x = 3; x < 10; x += 2) k.R(x, 27, 1, 4, Wt); k.R(3, 26, 7, 1, Wt); for (let i = 0; i < 4; i++) k.R(25 + i, 33 + i * 2, 6, 1, k.c('#dcb27e'));
    for (let i = 0; i < 17; i++) { const w = i < 2 || i > 14 ? 1 : i < 5 || i > 12 ? 2 : 3; k.R(36 - (w >> 1), 23 + i, w, 1, k.c(i % 6 === 3 ? '#ffffff' : '#ff8a5c')); } k.R(21, 25, 2, 1, k.c('#f0705a')); k.R(21, 27, 2, 1, k.c('#f0705a')); k.R(21, 26, 1, 1, Wt); k.R(22, 26, 1, 1, Wt);
  } },
  modern: { smoke: null, draw(g, X) { // white ground floor, timber-clad upper floor with roof terrace
    const k = kit(g, X), T = k.c('#bd8452'), TD = k.c('#a06c40'), slab = k.c('#39404d'), snow = (x, y, w) => { if (X.snow) k.R(x, y, w, 1, k.c('#f7fafd')); };
    k.wall(4, 26, 32, 14, '#f3efe8'); k.R(2, 24, 36, 2, slab); snow(2, 23, 36); for (let x = 14; x < 36; x++) k.R(x, 11, 1, 13, (x - 14) % 3 === 2 ? TD : T); k.R(12, 9, 26, 2, slab); snow(12, 8, 26);
    k.win(17, 14, 8, 8, '#39404d'); k.win(28, 14, 5, 8, '#39404d'); for (let x = 3; x < 13; x += 3) k.R(x, 19, 1, 5, slab); k.R(3, 18, 10, 1, slab); g.fillStyle = 'rgba(190,225,240,.35)'; g.fillRect(3, 19, 10, 5);
    k.R(5, 21, 3, 3, k.c('#c96f4a')); for (const [x, y] of [[4, 19], [6, 18], [8, 19], [5, 17]]) k.R(x, y, 2, 2, k.c('#5aa35a')); k.win(8, 29, 13, 8, '#39404d'); k.R(14, 29, 1, 8, slab); k.R(25, 28, 6, 12, k.c('#b4552f')); k.R(26, 29, 1, 10, k.c('#8f4022')); k.R(29, 34, 1, 2, k.c('#f2d27a')); k.R(24, 39, 8, 1, k.c('#cfc9bf'));
    k.R(32, 34, 4, 6, k.c('#4f8f4c')); k.R(33, 32, 2, 2, k.c('#63a95c')); k.R(32, 35, 1, 2, k.c('#7cc06f')); for (let i = 0; i < 3; i++) { k.R(17 + i * 6, 7, 5, 2, k.c('#2e4a7a')); k.R(17 + i * 6, 7, 5, 1, k.c('#6f96d2')); }
  } },
  cabin: { smoke: [11, 8], draw(g, X) {
    const k = kit(g, X); k.chimney(9, 10, 9, '#8b8f99'); for (let y = 24; y < 40; y += 2) { k.R(7, y, 26, 1, k.c('#a8713f')); k.R(7, y + 1, 26, 1, k.c('#8a5a30')); for (const x of [6, 32]) k.R(x, y, 2, 1, k.c('#c08a55')); }
    k.roof(25, 14, 3, 34, 1.1, '#54705a'); k.win(11, 28, 5, 5, '#5b3a20'); k.door(19, 29, 6, 11, '#5f3b1f'); k.R(27, 34, 6, 6, k.c('#8a5a30')); for (const [x, y] of [[27, 37], [30, 37], [28, 34]]) { k.R(x, y, 3, 3, k.c('#c89a66')); k.R(x + 1, y + 1, 1, 1, k.c('#7a4d28')); }
  } },
  townhouse: { smoke: [26, 1], draw(g, X) {
    const k = kit(g, X); k.chimney(24, 3, 6); k.wall(9, 9, 22, 31, '#c9705a'); for (let y = 10; y < 40; y += 3) for (let x = 9 + (y % 2) * 2; x < 29; x += 5) k.R(x, y, 2, 1, k.c('#b45f4b'));
    k.R(7, 7, 26, 3, k.c(X.snow ? '#f4f8fc' : '#e9dcc6')); k.R(8, 10, 24, 1, k.c('#8f4a3c')); for (const y of [13, 22]) for (const x of [11, 18, 25]) k.win(x, y, 4, 5, '#f4ead6');
    k.win(12, 31, 5, 5, '#f4ead6'); k.door(21, 30, 6, 10, '#2f5d6b'); k.R(20, 29, 8, 1, k.c('#f4ead6')); k.R(19, 39, 10, 1, k.c('#b9b3a8'));
  } },
};
