// Demo page. Built into demo/demo.js so that index.html also works by double click, without a web server.
import '../src/index.js';
import { COATS } from '../src/coats.js';
import { ENVIRONMENTS } from '../src/environments.js';
import { HOUSES } from '../src/houses.js';
import { WEATHER } from '../src/weather.js';
import * as P from '../src/props.js';
import { CatSprite, BW, BH, OX, OY, FRONT } from '../src/cat-sprite.js';
import { GAITS, stride, leap, pitch, BOWL } from '../src/gait.js';
import { TEXT } from '../src/editor-text.js';

const $ = (id) => document.getElementById(id), name = (k) => TEXT.en.o[k] || k.replace(/-/g, ' '), q = new URLSearchParams(location.search);
const st = { cat: q.get('cat') || 'orange', environment: q.get('environment') || 'meadow', house: q.get('house') || 'cottage', weather: q.get('weather') || 'partlycloudy', season: q.get('season') || 'summer', time: +(q.get('time') || 11) };
const sun = (h, s) => { // height of the sun at 51° north
  const d = ({ winter: -23.3, spring: 4, summer: 23.4, autumn: -8 }[s] * Math.PI) / 180, l = (51 * Math.PI) / 180, e = Math.asin(Math.sin(l) * Math.sin(d) + Math.cos(l) * Math.cos(d) * Math.cos(((h - 12) * Math.PI) / 12)), n = (Math.acos(-Math.tan(l) * Math.tan(d)) * 12) / Math.PI, up = h >= 12 - n && h <= 12 + n;
  return { elevation: (e * 180) / Math.PI, up, progress: up ? (h - 12 + n) / (2 * n) : ((h > 12 ? h : h + 24) - 12 - n) / (24 - 2 * n), hour: h };
};
const demo = (o = {}) => { const s = { ...st, ...o }; return { ...sun(s.time, s.season), weather: s.weather, season: s.season, temp: { winter: s.weather.includes('snow') ? -3 : 4, spring: 14, summer: 23, autumn: 11 }[s.season], wind: /wind/.test(s.weather) ? 45 : 10, moon: 0.42 }; };
const card = (o, h = 184) => { const c = document.createElement('cat-at-home-card'); c.style.cssText = `display:block;height:${h}px`; c.setConfig({ cat: st.cat, environment: st.environment, house: st.house, ...o, demo: demo(o.demo) }); return c; };

const hero = card({ roam: true }, 230), view = $('view'), wrap = (el, conf, cls) => { const w = document.createElement('hui-card'); w.config = conf; if (cls) w.className = cls; w.append(el); view.append(w); };
wrap(hero, {}, 'hero'); ['Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Garden', 'Garage'].forEach((t) => { const f = document.createElement('div'); f.className = 'fake'; f.textContent = t; wrap(f, { type: 'demo' }); });
const sel = (key, list, label) => { const l = document.createElement('label'), s = document.createElement('select'); l.append(label, s); for (const k of list) s.add(new Option(name(k), k, false, st[key] === k)); s.onchange = () => { st[key] = s.value; apply(); }; $('ctl').append(l); };
const apply = () => hero.setConfig({ cat: st.cat, environment: st.environment, house: st.house, roam: true, demo: demo() });
sel('cat', Object.keys(COATS), 'Cat'); sel('environment', Object.keys(ENVIRONMENTS), 'Environment'); sel('house', [...Object.keys(HOUSES), 'none'], 'House'); sel('weather', Object.keys(WEATHER), 'Weather'); sel('season', ['spring', 'summer', 'autumn', 'winter'], 'Season');
{ const l = document.createElement('label'), r = document.createElement('input'), v = document.createElement('span'), f = () => { v.textContent = `Time of day: ${Math.floor(st.time)}:${String(Math.round((st.time % 1) * 60)).padStart(2, '0')}`; }; Object.assign(r, { type: 'range', min: 0, max: 23.9, step: 0.1, value: st.time }); r.oninput = () => { st.time = +r.value; f(); apply(); }; f(); l.append(v, r); $('ctl').append(l); }

const fig = (box, o, t) => { const f = document.createElement('figure'), c = document.createElement('figcaption'); c.textContent = t; f.append(card({ toys: false, ...o }), c); $(box).append(f); };
for (const k of Object.keys(ENVIRONMENTS)) fig('envs', { environment: k, house: { beach: 'beachhouse', city: 'townhouse', mountains: 'cabin', garden: 'halftimber' }[k] || 'cottage', demo: { season: 'summer', weather: 'partlycloudy', time: 11 } }, name(k));
for (const k of Object.keys(HOUSES)) fig('houses', { house: k, demo: { season: 'summer', weather: 'partlycloudy', time: 11 } }, name(k));
for (const k of ['sunny', 'cloudy', 'rainy', 'lightning-rainy', 'snowy', 'fog', 'windy', 'clear-night']) fig('weather', { demo: { weather: k, season: k === 'snowy' ? 'winter' : 'autumn', time: k === 'clear-night' ? 23 : 13 } }, name(k));

// Every movement in a loop
const loopJump = (y1, dx) => (c, t) => { const L = leap(0, y1, y1 > 20 ? 3 : y1 < -20 ? 7 : 9 + dx * 0.1), u = t % (L.T + 0.5); c.act = u > L.T ? 'land' : 'jump'; c.vy = L.vy(u); c.angle = u > L.T ? 0 : pitch(dx / L.T, c.vy, L.up, L.down); };
const gait = (g, v) => (c, t) => { c.act = g; c.gait = (t * v) / stride(GAITS[g]); }, pose = (a) => (c) => { c.act = a; };
const POSES = { Walk: gait('walk', 15), Trot: gait('trot', 27), Gallop: gait('run', 60), 'Jump up': loopJump(-70, 4), 'Jump down': loopJump(90, 4), 'Jump across': loopJump(0, 80), 'Look over the edge': pose('peer'), Stalk: gait('stalk', 10), 'Scratch a card': pose('claw'), 'Scratch a tree': pose('post'), Bat: pose('bat'), 'Roll over': pose('roll'), 'Scratch the ear': pose('scritch'), Groom: pose('groom'), Sit: pose('sit'), 'Purr': pose('happy'), Stretch: pose('stretch'), Eat: pose('eat'), 'Lie on the edge': pose('perch'), Loaf: pose('loaf'), Sleep: pose('sleep'), 'Picked up': pose('held') };
const list = Object.entries(POSES).map(([t, f]) => { const d = document.createElement('div'), c = document.createElement('canvas'); d.className = 'pose'; c.className = 's'; c.width = BW; c.height = BH; c.dataset.pose = t; d.append(c, document.createElement('br'), t); $('poses').append(d); return [c.getContext('2d'), f, { blink: 2, peek: 0, swing: 0, gait: 0, angle: 0, vy: 0, look: 0, t: 0 }]; });
let spr, coat; window.drawPoses = (t) => { if (coat !== st.cat) { coat = st.cat; spr = new CatSprite(COATS[coat]); } for (const [g, f, c] of list) { c.t = t; c.blink = t % 4 > 3.85 ? -1 : 1; f(c, t); g.clearRect(0, 0, BW, BH); g.fillStyle = '#2c3346'; g.fillRect(6, OY, BW - 12, 1); if (c.act === 'post') { g.fillStyle = '#6b4630'; g.fillRect(OX + 13, 14, 5, OY - 14); } const eat = c.act === 'eat', food = eat ? Math.max(0, 1 - (t % 7) / 5.5) : 0; c.meal = food; if (eat) P.bowl(g, OX + BOWL, OY, food, undefined, 9, food > 0, t); g.drawImage(spr.draw(c, { T: t, wind: 8, day: 1, rim: true }), 0, 0); if (eat) P.bowlFront(g, OX + BOWL, OY); } };
if (!q.has('still')) { const loop = (n) => { window.drawPoses(n / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
