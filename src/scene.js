// The landscape: sky, sun, moon, clouds, house, trees, rain and snow
import { canvas, mix, clamp, rnd, disc, noise } from './util.js';
import { ENVIRONMENTS, TREES } from './environments.js';
import { HOUSES } from './houses.js';
import { WEATHER } from './weather.js';
import { dayProgress, sunHeight, light, isSleepTime, moonPhase, season } from './sky-math.js';

const ON = new Set(['on', 'heating', 'open', 'playing', 'home']);

export const readEnv = (hass, c) => {
  const d = c.demo || {}, we = hass?.states?.[c.entity], su = hass?.states?.[c.sun], now = d.now ?? Date.now(), dt = new Date(now);
  const state = d.weather ?? we?.state ?? 'partlycloudy', a = su?.attributes || {};
  const hour = d.hour ?? dt.getHours() + dt.getMinutes() / 60;
  let { up, p } = dayProgress(now, Date.parse(a.next_rising), Date.parse(a.next_setting));
  if (d.up !== undefined) { up = d.up; p = d.progress ?? 0.5; }
  const elevation = d.elevation ?? a.elevation ?? 30, lat = hass?.config?.latitude ?? 50;
  const st = (id) => hass?.states?.[id], isOn = (id) => { const s = st(id); return !!s && (ON.has(s.state) || s.attributes?.hvac_action === 'heating'); };
  const W = WEATHER[state] || WEATHER.cloudy;
  return {
    ...W, ...light(elevation, up, p), state, up, p: lat < 0 ? 1 - p : p, elevation, hour, now,
    night: isSleepTime(hour, c.sleep_from, c.sleep_to), wind: d.wind ?? we?.attributes?.wind_speed ?? 8, temp: d.temp ?? we?.attributes?.temperature ?? 12,
    season: d.season ?? (c.season === 'auto' ? season(now, lat) : c.season),
    lit: c.house_lights.length ? c.house_lights.some(isOn) : null, heat: c.house_heating.length ? c.house_heating.some(isOn) : null,
    moon: d.moon ?? moonPhase(now),
  };
};

export class Scene {
  constructor(conf) { this.c = conf; this.clouds = []; this.drops = []; this.flakes = []; this.flash = 0; this.nextFlash = 4; this.bolt = 0; this.sprites = {};
    this.stars = Array.from({ length: 70 }, (_, i) => [noise(i, 1), noise(i, 2), noise(i, 3) * 6]); }
  resize(L) { Object.assign(this, L); this.clouds = []; this.landKey = this.skyKey = ''; this.houseX = Math.round(this.w < 130 ? 22 : clamp(this.w * 0.24, 40, 90)); }
  get def() { return ENVIRONMENTS[this.c.environment]; }
  get house() { return this.c.house !== 'none' && this.w > 70 && this.gy > 30 ? HOUSES[this.c.house] : null; }
  trees() { return this.def.trees.filter(([x, k, min]) => this.gy > 26 && (min || 110) <= this.w * (min ? 2 : 1) && (!this.house || x * this.w > this.houseX + 30)); }
  get playX() { return Math.round(clamp(this.def.play * this.w, 30, this.w - 34)); }

  _tint(e) { // daytime colour -> colour in the current light
    const night = (1 - e.day) * 0.74, low = e.low * (1 - e.g * 0.8) * 0.2, warm = e.morning ? '#ffb8a0' : '#ff8a4a', m = new Map();
    return (k) => { let v = m.get(k); if (!v) m.set(k, (v = mix(mix(mix(k, '#7f8c9c', e.g * 0.22), warm, low), '#131a3a', night))); return v; };
  }
  _sky(e, X) {
    const { w, gy } = this, [cv, g] = canvas(w, gy + 2);
    const grey = (a, b) => mix(a, mix('#1b2233', b, e.day), e.g);
    let top = grey(mix('#0b1130', '#2f76c9', e.day), '#56677f'), bot = grey(mix('#262b60', '#8fc8ef', e.day), '#93a4b6');
    const k = e.low * (1 - e.g * 0.75), T = e.morning ? ['#5a6fb4', '#ffc6b0'] : ['#4b3a86', '#ff9550'];
    top = mix(top, T[0], k * 0.6); bot = mix(bot, T[1], k * 0.9);
    const bands = Math.max(10, Math.round(gy / 5));
    for (let i = 0; i < bands; i++) {
      const y0 = Math.floor((i * gy) / bands), y1 = Math.ceil(((i + 1) * gy) / bands), a = mix(top, bot, i / (bands - 1)), b = mix(top, bot, Math.min(1, (i + 1) / (bands - 1)));
      g.fillStyle = a; g.fillRect(0, y0, w, y1 - y0 + 2); g.fillStyle = b; for (let x = y1 % 2; x < w; x += 2) g.fillRect(x, y1 - 1, 1, 1); // dithered transition
    }
    const [sx, sy] = this.sunXY(e);
    if (k > 0.05) for (const [r, al] of [[60, 0.1], [44, 0.13], [30, 0.17], [18, 0.2]]) { g.globalAlpha = al * k; disc(g, sx, Math.min(sy, gy - 8), r, e.morning ? '#ffd9a8' : '#ff6a3c'); } g.globalAlpha = 1;
    return cv;
  }
  // the glow stays on the right after sunset and on the left before sunrise
  sunXY(e) { const pad = Math.min(17, this.w * 0.08), p = e.up ? e.p : e.p < 0.5 ? 1 : 0; return [Math.round(pad + p * (this.w - 2 * pad)), Math.round(this.gy - 11 - (e.up ? sunHeight(e.elevation) : Math.max(-0.4, e.elevation / 16)) * Math.max(4, this.gy - 24))]; }
  _moon(g, e) {
    const pad = Math.min(26, this.w * 0.1), x = Math.round(pad + e.p * (this.w - 2 * pad)), y = Math.round(this.gy - 12 - Math.sin(Math.PI * clamp(e.p, 0.06, 0.94)) * Math.max(4, this.gy - 26) * 0.8), r = 6;
    g.globalAlpha = 1 - e.day * 0.9; disc(g, x, y, 10, 'rgba(220,228,255,.13)'); const a = e.moon;
    for (let j = -r; j <= r; j++) { const q = Math.floor(Math.sqrt(r * r - j * j + r * 0.6)), t = Math.cos(2 * Math.PI * a) * q; for (let i = -q; i <= q; i++) { const on = a < 0.5 ? i >= t : i <= -t; g.fillStyle = on ? (noise(i, j, 2) < 0.14 ? '#d9d3b6' : '#f5f1da') : 'rgba(150,165,215,.16)'; g.fillRect(x + i, y + j, 1, 1); } }
    g.globalAlpha = 1;
  }

  draw(g, e, T, dt) {
    const { w, h, gy } = this, c = this._tint(e), snow = !!e.n || (e.temp < 0 && e.season === 'winter' && !e.r), lit = e.day < 0.55, B = Math.round;
    const X = { w, h, gy, c, snow, season: e.season, lit, z: clamp(gy / 48, 1, 1.35) }, key = [B(e.day * 24), B(e.low * 16), e.morning, e.state, snow, e.season, e.lit, w, h].join();
    const sk = key + B(e.p * 160) + B(e.elevation * 2);
    if (sk !== this.skyKey) { this.skyKey = sk; this.sky = this._sky(e, X); }
    g.drawImage(this.sky, 0, 0);
    const starry = (1 - e.day) * (1 - e.g);
    if (starry > 0.15) for (const [x, y, p] of this.stars) { g.fillStyle = `rgba(255,255,255,${(0.3 + 0.55 * Math.abs(Math.sin(T * 0.8 + p))) * starry})`; g.fillRect(B(x * w), B(y * gy * 0.75), 1, 1); }
    if (e.g < 0.58) {
      if (e.up || e.elevation > -5) {
        const [x, y] = this.sunXY(e), p = B(Math.sin(T * 1.2)), k = e.morning ? mix('#ffe27a', '#ffb27a', e.low) : mix('#ffd95e', '#ff6f3c', e.low);
        disc(g, x, y, 13 + p, 'rgba(255,220,140,.13)'); disc(g, x, y, 10, 'rgba(255,220,140,.25)'); disc(g, x, y, 7, k); disc(g, x - 2, y - 2, 3, mix(k, '#ffffff', 0.35));
      }
      if (!e.up) this._moon(g, e);
    }
    this._clouds(g, e, dt);
    if (e.l) this._lightning(g, e, dt);
    if (key !== this.landKey) {
      this.landKey = key; const [lc, lg] = canvas(w, h); this.def.land(lg, X); this.land = lc; this.sprites = {};
      if (this.house) { const [hc, hg] = canvas(40, 40); this.house.draw(hg, { ...X, lit: e.lit ?? lit }); this.houseImg = hc; }
    }
    g.drawImage(this.land, 0, 0);
    if (this.def.live) this.def.live(g, X, T);
    if (this.house) { g.drawImage(this.houseImg, this.houseX - 20, gy - 40); this._smoke(g, e, T); }
    const sway = clamp(e.wind / 20, 0, 2.6);
    for (const [x, k] of this.trees()) {
      const t = TREES[k]; let im = this.sprites[k]; if (!im) { const [tc, tg] = canvas(...t.size(X.z)); t.draw(tg, X); im = this.sprites[k] = tc; }
      const W = im.width, H = im.height, X0 = B(x * w) - (W >> 1), Y0 = gy - H + 1;
      if (t.stiff || sway < 0.3) g.drawImage(im, X0, Y0); else { const s = Math.sin(T * 1.6 + x * 9) * sway; for (let j = 0; j < H; j += 3) g.drawImage(im, 0, j, W, 3, X0 + B(s * (1 - j / H)), Y0 + j, W, 3); }
    }
  }
  _clouds(g, e, dt) {
    const { w, gy } = this, n = Math.round(e.c * clamp(w / 250, 0.6, 3)), B = Math.round;
    if (this.clouds.length !== n) this.clouds = Array.from({ length: n }, (_, i) => ({ x: ((i + Math.random() * 0.7) / n) * (w + 60) - 30, y: rnd(0.02, 0.5) * gy, s: rnd(0.7, 1.25), v: rnd(0.7, 1.3), k: Math.floor(rnd(0, 3)) }));
    let cc = mix(mix('#39415f', '#f8fbfe', e.day), mix('#2c3247', '#aeb9c6', e.day), e.g); cc = mix(cc, e.morning ? '#ffc9b8' : '#ff9a6a', e.low * (1 - e.g) * 0.6);
    const cs = mix(cc, '#26304a', 0.2), hi = mix(cc, '#ffffff', 0.3);
    const S = [[[-18, 5, 36, 5, 1], [-16, 2, 32, 6], [-9, -2, 16, 6], [-4, -5, 10, 5], [6, 0, 9, 5]], [[-15, 5, 30, 4, 1], [-13, 2, 26, 5], [-2, -3, 12, 7], [-9, 0, 9, 4]], [[-21, 5, 42, 4, 1], [-19, 2, 38, 5], [-13, -1, 13, 5], [1, -3, 13, 6]]];
    for (const c of this.clouds) {
      c.x += dt * c.v * (1 + e.wind * 0.22); if (c.x > w + 34) { c.x = -34; c.y = rnd(0.02, 0.5) * gy; }
      for (const [x, y, a, b, sh] of S[c.k]) { const X = B(c.x + x * c.s), Y = B(c.y + y * c.s), Wd = B(a * c.s), H = Math.max(1, B(b * c.s)); g.fillStyle = sh ? cs : cc; g.fillRect(X, Y, Wd, H); if (!sh) { g.fillStyle = hi; g.fillRect(X + 1, Y, Wd - 2, 1); } }
    }
  }
  _lightning(g, e, dt) {
    this.nextFlash -= dt; this.thunder = false; const { w, gy } = this;
    if (this.nextFlash < 0 && dt) { this.flash = 0.5; this.nextFlash = rnd(6, 13); this.bolt = rnd(0.3, 0.8) * w; this.thunder = true; }
    if (this.flash <= 0) return; this.flash -= dt;
    if (this.flash > 0.32 || (this.flash < 0.2 && this.flash > 0.1)) { g.fillStyle = 'rgba(235,235,255,.3)'; g.fillRect(0, 0, w, gy); g.fillStyle = '#fff6c2'; let x = this.bolt; for (let y = gy * 0.2; y < gy - 8; y += 3) { x += Math.sin(y * 7 + this.bolt) * 3; g.fillRect(Math.round(x), Math.round(y), 2, 4); } }
  }
  _smoke(g, e, T) {
    const s = this.house.smoke; if (!s || !(e.heat ?? e.temp < 13)) return;
    for (let i = 0; i < 5; i++) { const p = (T * 0.32 + i / 5) % 1; g.fillStyle = `rgba(238,240,246,${0.42 * (1 - p)})`; g.fillRect(this.houseX - 20 + s[0] + Math.round(p * (3 + e.wind * 0.5) + Math.sin(T + i) * p * 2), this.gy - 40 + s[1] - Math.round(p * 15), 2 + ((p * 3) | 0), 2); }
  }
  /** Everything falling in front of the cat. shelter(x, y) = dry under the umbrella */
  front(g, e, T, dt, shelter) {
    const { w, h, gy } = this, B = Math.round;
    if (e.r) {
      const n = Math.ceil((e.r * w) / 250), sl = clamp(e.wind / 40, 0.08, 0.8); while (this.drops.length < n) this.drops.push([rnd(-20, w), rnd(-h, h)]); this.drops.length = n; g.fillStyle = mix('#8fa8d8', '#dcecfb', e.day);
      for (const p of this.drops) { p[1] += dt * 150; p[0] += dt * 75 * sl; if (p[1] > gy + 3) { if (Math.random() < 0.5) { g.globalAlpha = 0.5; g.fillRect(B(p[0]) - 1, gy + 1, 3, 1); } p[1] = rnd(-30, 0); p[0] = rnd(-30, w); } if (shelter?.(p[0], p[1])) continue; g.globalAlpha = 0.65; g.fillRect(B(p[0]), B(p[1]), 1, 3); } g.globalAlpha = 1;
    } else this.drops.length = 0;
    if (e.n) {
      const n = Math.ceil((e.n * w) / 250); while (this.flakes.length < n) this.flakes.push([rnd(0, w), rnd(-h, h), rnd(0, 6), rnd(0.7, 1.3)]); this.flakes.length = n; g.fillStyle = '#ffffff';
      for (const p of this.flakes) { p[1] += dt * 14 * p[3]; p[0] += dt * (Math.sin(T + p[2]) * 5 + e.wind * 0.25); if (p[1] > gy + 3) { p[1] = -2; p[0] = rnd(-10, w); } const z = p[3] > 1.1 ? 2 : 1; g.fillRect(B(p[0]), B(p[1]), z, z); }
    } else this.flakes.length = 0;
    if (e.f) for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${e.day > 0.5 ? '226,232,238' : '120,130,155'},${0.14 + i * 0.03})`; g.fillRect(0, B(gy - 30 + i * 6 + Math.sin(T * 0.4 + i) * 2), w, 8); }
    if (e.w || (e.season === 'autumn' && !e.n)) { const n = e.w ? 8 : 3, K = ['#d99a3a', '#c4622e', '#b98a3c']; for (let i = 0; i < n; i++) { g.fillStyle = K[i % 3]; const x = (T * ((e.w ? 50 : 9) + i * 5) + i * 71) % (w + 20) - 10; g.fillRect(B(x), B(gy - 6 - i * 5 + Math.sin(T * (e.w ? 4 : 1.5) + i) * 4), 2, 1); } }
  }
}
