// Environments. land() draws everything fixed (cached), live() draws moving things, trees sway in the wind.
import { noise, mix } from './util.js';

/* ----- Building blocks ----- */
const ridge = (g, X, color, base, amp, f, seed, tex) => {
  for (let x = 0; x < X.w; x++) {
    const y = Math.round(X.gy - base - Math.sin(x * f + seed) * amp - Math.sin(x * f * 2.6 + seed * 2) * amp * 0.4);
    g.fillStyle = color; g.fillRect(x, y, 1, X.gy - y + 2);
    if (tex) for (let j = y + 1; j < X.gy; j++) { const n = noise(x, j, seed); if (n < 0.1) { g.fillStyle = tex; g.fillRect(x, j, 1, 1); } }
    g.fillStyle = mix(color, '#ffffff', 0.12); g.fillRect(x, y, 1, 1);
  }
};
const speckle = (g, X, y0, y1, a, b, d = 0.08, seed = 5) => {
  for (let y = y0; y < y1; y++) for (let x = 0; x < X.w; x++) {
    const n = noise(x, y, seed);
    if (n < d) { g.fillStyle = a; g.fillRect(x, y, n < d / 3 ? 2 : 1, 1); } else if (n > 1 - d * 0.7) { g.fillStyle = b; g.fillRect(x, y, 1, 1); }
  }
};
const grass = (g, X, day = '#5fae57') => {
  const k = X.snow ? X.c('#f2f7fb') : X.c(X.season === 'autumn' ? mix(day, '#a8a04c', 0.45) : X.season === 'winter' ? mix(day, '#8a9a6a', 0.4) : day);
  g.fillStyle = k; g.fillRect(0, X.gy - 2, X.w, X.h - X.gy + 2);
  const lo = X.snow ? mix(k, '#5f7799', 0.35) : mix(k, '#0b1a18', 0.2);
  for (let y = X.gy + 4; y < X.h; y++) { const t = Math.min(1, (y - X.gy - 3) / 12); g.fillStyle = mix(k, lo, t); g.fillRect(0, y, X.w, 1); }
  speckle(g, X, X.gy - 1, X.h, mix(k, lo, 0.75), mix(k, '#ffffff', 0.1), 0.05);
  for (let x = 1; x < X.w; x += 3) {
    const n = noise(x, 1, 9); if (n < 0.35) continue;
    const t = X.snow ? 1 : n > 0.75 ? 3 : 2; g.fillStyle = X.snow ? mix(k, '#8fa6c4', 0.3) : mix(k, n > 0.6 ? '#ffffff' : '#12301c', 0.16);
    g.fillRect(x, X.gy - 1 - t, 1, t);
  }
};
const flowers = (g, X, n = 7) => {
  if (X.snow || X.season === 'winter' || X.season === 'autumn') return;
  for (let i = 0; i < n; i++) {
    const x = Math.round((0.06 + 0.9 * noise(i, 3, 2)) * X.w), y = X.gy - 4 + Math.round(noise(i, 8) * 2);
    g.fillStyle = X.c('#3f8a4a'); g.fillRect(x, y + 1, 1, 3);
    g.fillStyle = X.c(['#ff8fb1', '#ffe27a', '#ffffff', '#b79bff'][i % 4]); g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
    g.fillStyle = X.c('#f2a33a'); g.fillRect(x, y, 1, 1);
  }
};
const far = (X, k) => (X.snow ? X.c('#cfdbe8') : X.c(X.season === 'autumn' ? mix(k, '#b08a4a', 0.4) : k));

/* ----- Trees: drawn once, rows are shifted by the wind ----- */
// size(z) = canvas size, z = 1 (low card) to 1.35 (high card)
const odd = (v) => Math.round(v) | 1;
export const TREES = {
  fir: { size: (z) => [odd(23 * z), Math.round(27 * z)], draw(g, X) {
    const z = X.z || 1, [w, h] = TREES.fir.size(z), m = w >> 1, n = h - Math.round(6 * z), tw = z > 1.2 ? 4 : 3;
    g.fillStyle = X.c('#6b4630'); g.fillRect(m - 1, n - 1, tw, h - n + 1); g.fillStyle = X.c('#523422'); g.fillRect(m - 2 + tw, n - 1, 1, h - n + 1);
    for (let i = 0; i < n; i++) {
      const r = Math.min(m, Math.round(((i % 7) + 2 + i * 0.22) * 0.85)), k = X.snow && i % 7 < 2 ? X.c('#eef5fb') : X.c('#3f8a58');
      for (let x = -r; x <= r; x++) {
        const q = noise(x, i, 4);
        g.fillStyle = X.snow && i % 7 < 2 ? k : x > r * 0.35 || i % 7 === 6 ? mix(k, '#0b2a24', 0.28) : q > 0.85 ? mix(k, '#ffffff', 0.18) : k; g.fillRect(m + x, i, 1, 1);
      }
    }
  } },
  round: { size: (z) => [odd(23 * z), Math.round(28 * z)], draw(g, X) {
    const z = X.z || 1, [w, h] = TREES.round.size(z), m = w >> 1, rx = Math.round(10 * z), ry = Math.round(9 * z), tw = z > 1.2 ? 4 : 3, q = (v) => Math.round(v * z);
    g.fillStyle = X.c('#7a5136'); g.fillRect(m - 1, q(14), tw, h - q(14)); g.fillStyle = X.c('#5d3b26'); g.fillRect(m - 2 + tw, q(14), 1, h - q(14));
    if (X.season === 'winter') {
      g.fillStyle = X.c('#7a5136'); for (const [x, y, a, b] of [[6, 9, 1, 6], [7, 14, 3, 1], [16, 7, 1, 7], [13, 13, 3, 1], [11, 3, 1, 12], [4, 7, 2, 2], [17, 5, 2, 2], [9, 5, 2, 1], [8, 3, 1, 3], [13, 4, 2, 1], [14, 2, 1, 3]]) g.fillRect(q(x), q(y), Math.max(1, q(x + a) - q(x)), Math.max(1, q(y + b) - q(y)));
      if (X.snow) { g.fillStyle = X.c('#f2f7fb'); for (const [x, y, a] of [[7, 14, 3], [13, 13, 3], [4, 7, 2], [17, 5, 2], [9, 5, 2], [13, 4, 2]]) g.fillRect(q(x), q(y) - 1, q(a), 1); }
      return;
    }
    const k = X.c({ spring: '#f0a9c2', summer: '#57a552', autumn: '#e08a3a' }[X.season]);
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry * 0.92) + (noise(x, y, 6) - 0.5) * 0.22; if (d > 1) continue;
      const n = noise(x, y, 7); g.fillStyle = X.snow && y < -ry * 0.55 ? X.c('#f2f7fb') : x + y > 6 * z ? mix(k, '#1b2a22', 0.28) : n > 0.82 ? mix(k, '#ffffff', 0.22) : n < 0.12 ? mix(k, '#1b2a22', 0.2) : k;
      g.fillRect(m + x, ry + y, 1, 1);
    }
  } },
  apple: { size: (z) => TREES.round.size(z), draw(g, X) {
    const z = X.z || 1; TREES.round.draw(g, X.season === 'spring' ? X : { ...X, season: X.season === 'winter' ? 'winter' : 'summer' });
    if (X.season === 'summer' || X.season === 'autumn') { g.fillStyle = X.c('#d8343f'); for (const [x, y] of [[5, 8], [9, 4], [14, 7], [10, 12], [17, 10], [6, 13]]) { g.fillRect(Math.round(x * z), Math.round(y * z), 2, 2); } }
  } },
  palm: { size: (z) => [odd(33 * z), Math.round(37 * z)], draw(g, X) {
    const z = X.z || 1, [w, h] = TREES.palm.size(z), m = w >> 1, top = Math.round(12 * z), n = h - top, bend = (i) => Math.round(m + Math.sin((1 - i / n) * 1.9) * 3 * z - 2);
    for (let i = 0; i < n; i++) { const tw = i > n - 4 ? 4 : 3; g.fillStyle = X.c(i % 3 ? '#a9794a' : '#835a33'); g.fillRect(bend(i), top + i, tw, 1); g.fillStyle = X.c('#7a5230'); g.fillRect(bend(i) + tw - 1, top + i, 1, 1); }
    const k = X.c('#4ba35a'), d = mix(k, '#0b2a24', 0.3), hi = mix(k, '#ffffff', 0.18), cx = bend(0) + 1, cy = top;
    for (const [dx, dy, l] of [[-1, 0.2, 13], [1, 0.2, 13], [-0.95, -0.42, 12], [0.95, -0.42, 12], [-0.6, 0.75, 9], [0.6, 0.75, 9], [-0.4, -0.85, 8], [0.45, -0.8, 8]]) for (let t = 0; t < l * z; t++) {
      const x = Math.round(cx + dx * t), y = Math.round(cy + dy * t + (t * t * 0.045) / z); g.fillStyle = t % 3 ? k : d; g.fillRect(x, y, 2, 2); if (t % 2) { g.fillStyle = dy < 0 ? hi : d; g.fillRect(x, y + 2, 1, t > 2 ? 2 : 1); }
    }
    g.fillStyle = X.c('#7a4a28'); g.fillRect(cx - 2, cy + 2, 3, 3); g.fillRect(cx + 2, cy + 2, 3, 3); g.fillStyle = X.c('#9c6a40'); g.fillRect(cx - 2, cy + 2, 1, 1); g.fillRect(cx + 2, cy + 2, 1, 1);
  } },
  lamp: { size: () => [9, 34], stiff: true, draw(g, X) {
    g.fillStyle = X.c('#3d4453'); g.fillRect(4, 6, 1, 28); g.fillRect(2, 33, 5, 1); g.fillRect(2, 1, 5, 1); g.fillRect(3, 0, 3, 1); g.fillRect(2, 6, 5, 1);
    g.fillStyle = X.lit ? '#ffe08a' : X.c('#cfe0ea'); g.fillRect(3, 2, 3, 4);
    if (X.lit) { g.fillStyle = 'rgba(255,224,138,.22)'; g.fillRect(1, 1, 7, 7); g.fillRect(0, 3, 9, 4); }
  } },
};

/** A mountain with a lit and a shaded side, gullies and a snow cap */
const peak = (g, X, px, H, wd, color, seed, cap = 0.34) => {
  const c = X.c(color), dk = mix(c, '#1d2a44', 0.2), s1 = X.c('#f6f9fd'), s2 = X.c('#cfdcec'), line = H * (X.snow ? 0.78 : cap);
  for (let i = 0; i < H; i++) {
    const half = (i / H) * wd * 0.5, L = Math.round(half + noise(i, seed) * 2), R = Math.round(half + noise(i, seed, 2) * 2), y = Math.round(X.gy - H + i), mid = px + Math.sin(i * 0.35 + seed) * 1.6 + (noise(i, seed, 9) - 0.4) * 2;
    for (let x = Math.round(px - L); x < px + R; x++) { const shade = x >= mid, gully = noise(Math.floor((x + (shade ? -i : i) * 0.55) / 2), seed, 5) > 0.8, on = i < line + noise(x, seed) * 5 + (gully ? 4 : 0); g.fillStyle = on ? (shade ? s2 : s1) : shade !== gully ? dk : c; g.fillRect(x, y, 1, 1); }
  }
};
const range = (g, X, { H, step, wd, colors, seed, cap }) => {
  const n = Math.ceil(X.w / step) + 1, list = Array.from({ length: n }, (_, i) => [(i + 0.1 + noise(i, seed) * 0.6) * step, H * (0.68 + noise(i, seed, 3) * 0.32), i]);
  for (const [x, h, i] of list.sort((a, b) => b[1] - a[1])) peak(g, X, x, h, h * wd, colors[i % colors.length], seed + i * 3, cap);
};

export const ENVIRONMENTS = {
  meadow: {
    trees: [[0.44, 'fir'], [0.8, 'round'], [0.62, 'fir', 420]], play: 0.44,
    land(g, X) { ridge(g, X, far(X, '#a9cdb6'), 19 * X.z, 4, 0.014, 2, null); ridge(g, X, far(X, '#8fbfa0'), 14 * X.z, 4.5, 0.021, 4, null); ridge(g, X, far(X, '#5f9e78'), 8 * X.z, 4.5, 0.03, 1, far(X, '#4f8c68')); grass(g, X); flowers(g, X); },
  },
  forest: {
    trees: [[0.43, 'fir'], [0.54, 'round'], [0.78, 'fir'], [0.05, 'fir', 260], [0.67, 'round', 380]], play: 0.54,
    land(g, X) {
      const row = (k, base, step, hh, seed) => { g.fillStyle = k; for (let x = -4; x < X.w + 8; x += step) { const H = hh * (0.7 + noise(x, seed) * 0.5), cx = x + noise(x, seed, 2) * 4; for (let i = 0; i < H; i++) { const r = Math.round((i % 6) * 0.45 + (i / H) * 5); g.fillRect(Math.round(cx - r), Math.round(X.gy - base - H + i), r * 2 + 1, 1); } g.fillRect(x, X.gy - base, step + 2, base + 2); } };
      row(far(X, '#a3c2b6'), 11, 8, 19 * X.z, 4); row(far(X, '#7ba592'), 7, 10, 19 * X.z, 1); row(far(X, '#4d8268'), 3, 12, 17 * X.z, 7); grass(g, X, '#4f8f4c');
      if (!X.snow) for (let i = 0; i < 4; i++) { const x = Math.round((0.1 + 0.85 * noise(i, 5, 3)) * X.w); g.fillStyle = X.c('#f3e6d2'); g.fillRect(x, X.gy - 3, 2, 3); g.fillStyle = X.c('#d8434e'); g.fillRect(x - 1, X.gy - 5, 4, 2); g.fillStyle = X.c('#ffffff'); g.fillRect(x, X.gy - 5, 1, 1); }
    },
  },
  garden: {
    trees: [[0.46, 'apple'], [0.8, 'round'], [0.63, 'apple', 420]], play: 0.46,
    land(g, X) {
      ridge(g, X, far(X, '#a9cdb6'), 20 * X.z, 4, 0.017, 5, null); ridge(g, X, far(X, '#8fbfa0'), 14 * X.z, 4, 0.024, 2, null);
      const hk = far(X, '#4b8b4f'); g.fillStyle = hk; g.fillRect(0, X.gy - 13, X.w, 13); for (let x = 0; x < X.w; x++) { if (noise(x >> 1, 2) > 0.5) g.fillRect(x, X.gy - 14, 1, 1); for (let y = X.gy - 13; y < X.gy; y++) { const n = noise(x, y, 8); if (n < 0.13) { g.fillStyle = mix(hk, '#0b2a1a', 0.25); g.fillRect(x, y, 1, 1); g.fillStyle = hk; } } }
      const f = X.c('#f4efe4'), fs = X.c('#cfc6b4'); for (let x = 1; x < X.w; x += 6) { g.fillStyle = f; g.fillRect(x, X.gy - 9, 3, 9); g.fillRect(x + 1, X.gy - 10, 1, 1); g.fillStyle = fs; g.fillRect(x + 2, X.gy - 9, 1, 9); } g.fillStyle = f; g.fillRect(0, X.gy - 7, X.w, 1); g.fillRect(0, X.gy - 3, X.w, 1);
      if (X.snow) { g.fillStyle = X.c('#ffffff'); for (let x = 1; x < X.w; x += 6) g.fillRect(x, X.gy - 10, 3, 1); }
      grass(g, X, '#66b85c'); flowers(g, X, 14);
    },
  },
  mountains: {
    trees: [[0.43, 'fir'], [0.8, 'fir'], [0.62, 'fir', 430], [0.93, 'fir', 520]], play: 0.43,
    land(g, X) {
      const A = Math.min(52, X.gy * 0.66); // a whole range: hazy peaks far away, the main chain, dark foothills
      ridge(g, X, X.c('#b9c9d8'), 17, 3, 0.04, 5, null);
      range(g, X, { H: A, step: 27, wd: 1.5, colors: ['#b0c1d3', '#a4b7cb'], seed: 11, cap: 0.3 });
      range(g, X, { H: A * 0.76, step: 36, wd: 1.7, colors: ['#8b9eb8', '#7f93ae'], seed: 4, cap: 0.27 });
      range(g, X, { H: A * 0.47, step: 38, wd: 2, colors: ['#6f86a0', '#67809a'], seed: 23, cap: 0 });
      ridge(g, X, far(X, '#7fae92'), 10, 2.5, 0.05, 3, null); ridge(g, X, far(X, '#6aa27a'), 7, 2.5, 0.035, 2, far(X, '#588d69')); grass(g, X, '#6bb25a'); flowers(g, X, 5);
    },
  },
  beach: {
    trees: [[0.45, 'palm'], [0.81, 'palm'], [0.63, 'palm', 430]], play: 0.45,
    land(g, X) {
      const hz = X.gy - 15, sea = X.c('#3f8fc4'); for (let y = hz; y < X.gy; y++) { g.fillStyle = mix(sea, X.c('#7fcbe0'), (y - hz) / 15); g.fillRect(0, y, X.w, 1); }
      // a headland with a lighthouse and an island on the horizon
      for (const [a, b, top, k] of [[0.36, 0.52, 7, '#9cc3b4'], [0.6, 1.12, 13, '#7fb09a']]) { const c = far(X, k), x0 = a * X.w, x1 = b * X.w; for (let x = Math.round(x0); x < Math.min(X.w, x1); x++) { const H = Math.round(Math.sin(((x - x0) / (x1 - x0)) * Math.PI) ** 0.6 * top * X.z * (0.8 + 0.2 * Math.sin(x * 0.17)) + noise(x, 6)); if (H < 1) continue; g.fillStyle = c; g.fillRect(x, hz - H, 1, H); g.fillStyle = mix(c, '#ffffff', 0.14); g.fillRect(x, hz - H, 1, 1); g.fillStyle = X.c('#d9c79a'); g.fillRect(x, hz - 1, 1, 1); } }
      const lx = Math.round(X.w * 0.69), ly = hz - Math.round(8 * X.z); g.fillStyle = X.c('#f4f1ea'); g.fillRect(lx, ly - 11, 3, 12); g.fillStyle = X.c('#d8434e'); g.fillRect(lx, ly - 8, 3, 2); g.fillRect(lx, ly - 3, 3, 2); g.fillRect(lx, ly - 14, 3, 1); g.fillStyle = X.lit ? '#ffe9a8' : X.c('#5a6a80'); g.fillRect(lx, ly - 13, 3, 2);
      const s = X.snow ? X.c('#f2f7fb') : X.c('#ecd5a0'), lo = mix(s, X.snow ? '#5f7799' : '#8a6234', 0.35);
      for (let x = 0; x < X.w; x++) { const y = Math.round(X.gy - 4 + Math.sin(x * 0.05) * 1.6); g.fillStyle = X.c('#ffffff'); g.fillRect(x, y - 1, 1, 1); g.fillStyle = s; g.fillRect(x, y, 1, X.h - y); }
      for (let y = X.gy + 5; y < X.h; y++) { g.fillStyle = mix(s, lo, Math.min(1, (y - X.gy - 4) / 14)); g.fillRect(0, y, X.w, 1); }
      speckle(g, X, X.gy - 1, X.h, mix(s, lo, 0.6), mix(s, '#ffffff', 0.22), 0.045);
      if (!X.snow) for (const [p, k] of [[0.55, '#ff9aa8'], [0.71, '#fff6e6'], [0.28, '#ffd27a']]) { const x = Math.round(p * X.w); g.fillStyle = X.c(k); g.fillRect(x, X.gy - 1, 4, 2); g.fillRect(x + 1, X.gy - 2, 2, 1); }
    },
    live(g, X, T) {
      const hz = X.gy - 15; g.fillStyle = X.c('#d7f0fa');
      for (let i = 0; i < X.w / 13; i++) { const y = hz + 2 + (i * 5) % 9, x = (noise(i, 4) * X.w + T * (2 + (i % 3))) % (X.w + 8) - 8; if (Math.sin(T * 1.4 + i * 2) > -0.2) g.fillRect(Math.round(x), y, 3 + (i % 3), 1); }
      const bx = (X.w * 0.5 + T * 1.1) % (X.w + 30) - 15, by = hz + 1 + Math.round(Math.sin(T * 1.2) * 0.6); g.fillStyle = X.c('#a8553c'); g.fillRect(Math.round(bx), by, 9, 2); g.fillRect(Math.round(bx) + 1, by + 2, 7, 1); g.fillStyle = X.c('#ffffff'); for (let i = 0; i < 8; i++) g.fillRect(Math.round(bx) + 5, by - 1 - i, Math.max(1, 5 - Math.round(i * 0.6)), 1); g.fillStyle = X.c('#6b4630'); g.fillRect(Math.round(bx) + 4, by - 9, 1, 9);
    },
  },
  city: {
    trees: [[0.43, 'round'], [0.54, 'lamp'], [0.8, 'round'], [0.67, 'lamp', 400]], play: 0.43,
    land(g, X) {
      { // a few towers behind the skyline
        const c = X.c('#b3c1d3'), n = Math.max(2, Math.round(X.w / 62)), top = Math.min(58, X.gy * 0.74); for (let i = 0; i < n; i++) {
          const w = 9 + 2 * Math.round(noise(i, 31) * 2), H = Math.round(top * (0.74 + noise(i, 33) * 0.26)), x = Math.round((i + 0.25 + noise(i, 35) * 0.45) * (X.w / n)), m = x + (w >> 1), kind = i % 3, y0 = X.gy - H; g.fillStyle = c; g.fillRect(x, y0, w, H);
          if (kind === 0) { g.fillRect(x + 2, y0 - 3, w - 4, 3); g.fillRect(m, y0 - 10, 1, 7); } else if (kind === 1) for (let j = 1; j < 6; j++) g.fillRect(x + j, y0 - j, w - 2 * j, 1); else g.fillRect(x, y0 - 3, w >> 1, 3);
          g.fillStyle = mix(c, '#101a30', 0.14); g.fillRect(x + w - 2, y0, 2, H); if (X.snow) { g.fillStyle = X.c('#f2f7fb'); g.fillRect(x, y0, w, 1); }
          for (let y = y0 + 3; y < X.gy - 12; y += 3) for (let a = x + 1; a < x + w - 2; a += 2) { const q = noise(a, y, 37); g.fillStyle = X.lit && q > 0.55 ? (q > 0.85 ? '#ffe9a8' : '#e8bd62') : mix(c, X.lit ? '#0c1428' : '#e6f2fb', 0.3); g.fillRect(a, y, 1, 2); }
        }
      }
      for (const [k, lo, hi, st, seed] of [['#a3b3c8', 16, 18, 15, 1], ['#7388a4', 9, 16, 17, 6]]) {
        const c = X.c(k); for (let x = -3, i = 0; x < X.w; i++) {
          const w = Math.round(st * (0.7 + noise(i, seed) * 0.7)), H = Math.round(lo + noise(i, seed, 3) * hi); g.fillStyle = c; g.fillRect(x, X.gy - H, w, H); g.fillStyle = mix(c, '#101a30', 0.18); g.fillRect(x + w - 2, X.gy - H, 2, H);
          if (X.snow) { g.fillStyle = X.c('#f2f7fb'); g.fillRect(x, X.gy - H, w, 1); } if (noise(i, seed, 5) > 0.7) { g.fillStyle = c; g.fillRect(x + (w >> 1), X.gy - H - 4, 1, 4); }
          for (let y = X.gy - H + 3; y < X.gy - 3; y += 4) for (let a = x + 2; a < x + w - 3; a += 4) { const n = noise(a, y, seed); g.fillStyle = X.lit && n > 0.45 ? (n > 0.8 ? '#ffe9a8' : '#ffd06a') : mix(c, X.lit ? '#0c1428' : '#dfeefa', 0.35); g.fillRect(a, y, 2, 2); } x += w + (seed > 3 ? 1 : 0);
        }
      }
      const p = X.snow ? X.c('#eef3f8') : X.c('#a9adb8'); g.fillStyle = p; g.fillRect(0, X.gy - 3, X.w, X.h - X.gy + 3); g.fillStyle = mix(p, '#ffffff', 0.25); g.fillRect(0, X.gy - 3, X.w, 1);
      g.fillStyle = mix(p, '#20283a', 0.2); for (let x = 4; x < X.w; x += 13) g.fillRect(x, X.gy - 2, 1, 5); g.fillRect(0, X.gy + 3, X.w, 1);
      const r = X.snow ? X.c('#c8d2de') : X.c('#565c6b'); g.fillStyle = r; g.fillRect(0, X.gy + 4, X.w, X.h); speckle(g, X, X.gy + 4, X.h, mix(r, '#000000', 0.15), mix(r, '#ffffff', 0.1), 0.06); g.fillStyle = X.c('#e6dfc8'); const my = X.gy + 4 + Math.round((X.h - X.gy - 4) / 2); for (let x = 3; x < X.w; x += 18) g.fillRect(x, my, 9, 1);
    },
  },
};
