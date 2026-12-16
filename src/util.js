// Small helpers: random numbers, colours, maths
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/** Repeatable noise 0..1 for textures (same place = same value). */
export const noise = (x, y, seed = 0) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

const cache = new Map();
export const rgb = (hex) => {
  let v = cache.get(hex);
  if (!v) cache.set(hex, (v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))));
  return v;
};
export const mix = (a, b, t) => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const x = rgb(a), y = rgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const canvas = (w, h, read = false) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)];
};
/** Filled pixel circle */
export const disc = (g, x, y, r, color) => {
  g.fillStyle = color;
  for (let j = -r; j <= r; j++) {
    const q = Math.floor(Math.sqrt(Math.max(0, r * r - j * j + r * 0.6)));
    g.fillRect(Math.round(x - q), Math.round(y + j), q * 2 + 1, 1);
  }
};
