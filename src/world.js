/*
 * What the cat does. Pure logic without a browser. Units are scene pixels, the origin is the top left corner of the home card.
 * Surfaces are edges the cat can walk on: the ground at home and the top edges of the other cards.
 */
import { rnd, pick, clamp } from './util.js';
import { GAITS, stride, leap, pitch } from './gait.js';

const UP = 135, DOWN = 240, GAP = 95; // how far a single jump may reach
const SPEED = { walk: 15, trot: 27, run: 60, stalk: 10 }, GRAV = 520;
const inside = (s, x, m = 0) => x >= s.x1 + m && x <= s.x2 - m;

export class World {
  constructor({ roam = false, toys = true } = {}) {
    this.roam = roam; this.toys = toys; this.T = 0;
    this.home = { key: 'home', home: true, x1: 16, x2: 100, y: 60 };
    this.surfaces = [this.home]; this.bounds = { x1: -1e4, x2: 1e4, y2: 1e4 };
    this.cat = { x: 60, y: 60, dir: 1, act: 'sit', t: 0, blink: 2, peek: 0, swing: 0, gait: 0, angle: 0, vy: 0, look: 0, surf: this.home, air: false, over: false, held: false, wiggle: false };
    this.ball = null; this.mouse = null; this.marks = []; this.hearts = []; this.food = 0; this.bowl = 90; this.playX = 40; this.gen = null; this.pending = null; this.env = { night: false, r: 0 };
  }
  setHome(w, gy, bowl, playX) {
    const c = this.cat, at = c.surf === this.home && !c.air && !c.held;
    Object.assign(this.home, { x1: Math.min(16, w * 0.2), x2: w - Math.min(16, w * 0.2), y: gy, w }); this.bowl = bowl; this.playX = playX;
    if (at) { c.x = clamp(c.x, this.home.x1, this.home.x2); c.y = gy; }
  }
  /** New edges of the other cards. Objects are kept so the cat moves along with its card. */
  setSurfaces(list, bounds) {
    const old = new Map(this.surfaces.map((s) => [s.key, s])), c = this.cat;
    this.surfaces = [this.home, ...list.map((n) => Object.assign(old.get(n.key) || { key: n.key }, n))]; if (bounds) this.bounds = bounds;
    if (c.held || c.air) return;
    if (!this.surfaces.includes(c.surf) || !inside(c.surf, c.x, -6)) { c.surf === this.home ? (c.x = clamp(c.x, this.home.x1, this.home.x2)) : this.start(this.fall()); } else c.y = c.surf.y;
  }
  get atHome() { return this.cat.surf === this.home && !this.cat.over; }

  /* ---------- What people do ---------- */
  love(n = 5) { const c = this.cat; for (let i = 0; i < n; i++) this.hearts.push({ x: c.x + rnd(-9, 9), y: c.y - rnd(16, 24), v: rnd(6, 11), t: -rnd(0, 0.5), k: 'h' }); }
  pet() { const c = this.cat; this.love(); if (c.air || c.held) return; if (c.act === 'sleep') { c.peek = 2.2; return; } this.start(this.seq(this.act(Math.random() < 0.3 ? 'roll' : 'happy', 3.2))); }
  feed() { this.food = 1; this.mouse = null; if (this.cat.held) { this.hungry = true; return; } this.start(this.eat()); }
  grab() { const c = this.cat; this.gen = this.pending = null; this.freeBall(); c.held = true; c.air = false; c.over = this.roam; this.set('held'); }
  dragTo(x, y) {
    const c = this.cat; c.swing = clamp((c.swing || 0) * 0.7 - (x - c.x) * 0.06, -1.4, 1.4);
    if (!this.roam) { x = clamp(x, this.home.x1, this.home.x2); y = clamp(y, 34, this.home.y); } c.x = x; c.y = y;
  }
  drop(overHome) {
    const c = this.cat; c.held = false; if (overHome || !this.roam) { c.surf = this.home; c.x = clamp(c.x, this.home.x1, this.home.x2); this.start(this.fall(this.home)); } else this.start(this.fall());
  }
  kick(dir) { const b = this.ball; if (b) { b.vx = dir * rnd(45, 80); b.vy = -rnd(40, 80); b.surf = null; b.hug = false; b.age = 0; } }
  freeBall() { if (this.ball?.hug) { this.ball.hug = false; this.ball.gone ||= 0.001; } }
  scare() { const c = this.cat; if (this.atHome && !c.air && !c.held && !['sleep', 'eat'].includes(c.act)) this.start(this.seq(this.act('scared', 2))); }

  /* ---------- Running plans (generators, one step per frame) ---------- */
  start(gen) { this.freeBall(); if (this.cat.air && !this.landing) this.pending = gen; else { this.gen = gen; this.cat.wiggle = false; } }
  set(a) { const c = this.cat; if (c.act !== a) { c.act = a; c.t = 0; } }
  step(dt, env) {
    this.env = env; this.T += dt; const c = this.cat; c.t += dt; c.blink -= dt; if (c.blink < -0.16) c.blink = rnd(1.8, 5); if (c.peek > 0) c.peek -= dt; if (c.held) c.swing *= 1 - Math.min(1, dt * 3);
    const eye = this.mouse || this.ball, want = eye ? Math.sign(eye.x - c.x) : Math.sin(this.T * 0.45) > 0.75 ? 1 : Math.sin(this.T * 0.38) < -0.8 ? -1 : 0; c.look += (want - c.look) * Math.min(1, dt * 6);
    if (!c.held) {
      if (env.night && c.act !== 'sleep' && !this.busy && !c.air) { this.start(this.bedtime()); this.busy = 'night'; }
      if (!env.night && this.busy === 'night') { this.busy = null; this.start(this.seq(this.act('stretch', 1.6))); }
      if (!this.gen) this.gen = this.decide();
      if (this.gen.next(dt).done) { this.gen = null; if (this.busy === 'eat') this.busy = null; if (this.busy === 'night') this.gen = this.bedtime(); }
    }
    this._ball(dt); this._mouse(dt);
    for (const m of this.marks) m.t += dt; this.marks = this.marks.filter((m) => m.t < 6);
    if (c.act === 'sleep' && Math.random() < dt * 0.7) this.hearts.push({ x: c.x + 9 * c.dir, y: c.y - 13, v: 5, t: 0, k: 'z' });
    this.hearts = this.hearts.filter((p) => (p.t += dt) < 2.2);
  }
  *seq(...list) { for (const g of list) yield* g; }
  *act(a, s) { this.set(a); let t = 0; while (t < s) t += yield; }
  *face(d) { const c = this.cat; if (c.dir !== d) { yield* this.act('turn', 0.13); c.dir = d; } }
  *walk(x, run = false, act) {
    const c = this.cat; x = clamp(x, c.surf.x1, c.surf.x2); if (Math.abs(x - c.x) <= 0.6) return; const far = Math.abs(x - c.x), a = act || (run ? 'run' : far > 70 ? 'trot' : 'walk');
    yield* this.face(x < c.x ? -1 : 1);
    while (Math.abs(x - c.x) > 0.6) { this.set(a); const dt = yield, d = x - c.x, m = Math.min(Math.abs(d), SPEED[a] * dt); if (Math.sign(d) !== c.dir) c.dir = Math.sign(d); c.x += c.dir * m; c.gait += m / stride(GAITS[a]); c.y = c.surf.y; }
  }
  *jump(to, x, midair = false) {
    const c = this.cat, x0 = c.x, y0 = c.y, from = c.surf; x = clamp(x, to.x1 + Math.min(10, (to.x2 - to.x1) / 3), to.x2 - Math.min(10, (to.x2 - to.x1) / 3)); const dx = x - x0, dy = to.y - y0; if (Math.abs(dx) > 1) { if (midair) c.dir = Math.sign(dx); else yield* this.face(Math.sign(dx)); }
    let t = 0; if (!midair) { if (dy > 20 && Math.abs(dx) < 60) yield* this.act('peer', 0.42); else { this.set('stalk'); c.wiggle = true; while (t < 0.28) t += yield; c.wiggle = false; } }
    const L = leap(c.y, to.y, dy > 20 ? 3 : dy < -20 ? 7 : 9 + Math.abs(dx) * 0.1), ys = c.y; c.over = midair || !(from.home && to.home); c.air = true; c.angle = 0; this.set('jump'); t = 0;
    while (t < L.T) {
      t = Math.min(L.T, t + (yield)); const shift = to.y - ys - dy, left = L.T - t; c.x = x0 + (dx * t) / L.T; c.y = L.y(t) + (shift * t) / L.T; c.vy = L.vy(t);
      const aim = left < 0.07 ? 0 : pitch(dx / L.T, c.vy, L.up, L.down); c.angle += (aim - c.angle) * 0.45;
    }
    yield* this.touchdown(to);
  }
  *touchdown(s) {
    const c = this.cat; if (!this.surfaces.includes(s)) { yield* this.fall(); return; } this.landing = true; c.surf = s; c.y = s.y; c.air = false; c.over = !s.home; c.angle = c.vy = 0;
    if (this.pending) { const n = this.pending; this.pending = null; this.landing = false; this.set('land'); yield* n; return; } this.landing = false; yield* this.act('land', 0.18);
  }
  *fall(force) {
    const c = this.cat; c.air = true; c.angle = 0; this.set('jump'); let v = 20; const below = () => this.surfaces.filter((s) => !s.home && inside(s, c.x, -3) && s.y >= c.y - 4).sort((a, b) => a.y - b.y)[0];
    const s = force || below(); if (!s) { // nothing underneath: leap to the nearest edge
      yield* this.jump(this.surfaces.map((q) => [Math.hypot(clamp(c.x, q.x1, q.x2) - c.x, q.y - c.y), q]).sort((a, b) => a[0] - b[0])[0][1], c.x, true);
    } else { while (c.y < s.y) { const dt = yield; v += GRAV * dt; c.vy = v; c.y = Math.min(s.y, c.y + v * dt); c.angle += ((s.y - c.y < 12 ? 0 : 0.5) - c.angle) * 0.3; } yield* this.touchdown(s); }
    if (this.hungry) { this.hungry = false; yield* this.eat(); } else yield* this.act('sit', rnd(1.5, 3));
  }
  /* ---------- Finding the way ---------- */
  reach(a, b) { const up = a.y - b.y, gap = Math.max(0, b.x1 - a.x2, a.x1 - b.x2); return a !== b && up <= UP && -up <= DOWN && gap <= GAP; }
  route(a, b) {
    if (a === b) return []; const prev = new Map([[a, null]]), q = [a];
    while (q.length) { const s = q.shift(); for (const n of this.surfaces) if (!prev.has(n) && (n === b || !n.home) && this.reach(s, n)) { prev.set(n, s); if (n === b) { const r = []; for (let k = b; k !== a; k = prev.get(k)) r.unshift(k); return r; } q.push(n); } } return [b];
  }
  *goTo(s, x, run) { const c = this.cat; for (const n of this.route(c.surf, s)) { const gx = n === s ? clamp(x, n.x1, n.x2) : clamp(c.x, n.x1, n.x2); yield* this.walk(clamp(gx, c.surf.x1, c.surf.x2), run); yield* this.jump(n, gx); } yield* this.walk(x, run); }
  *eat() { this.busy = 'eat'; yield* this.goTo(this.home, this.bowl - 21, true); yield* this.face(1); this.set('eat'); let t = 0; while (t < 5.5) { t += yield; this.food = clamp(1 - t / 5.5, 0, 1); } this.love(2); yield* this.act('groom', 3.5); }
  *bedtime() { if (this.cat.surf !== this.home) yield* this.goTo(this.home, this.home.x1 + rnd(0.35, 0.6) * (this.home.x2 - this.home.x1)); yield* this.act('loaf', 1.2); this.set('sleep'); while (true) yield; }

  /* ---------- What next? ---------- */
  *decide() {
    const c = this.cat, s = c.surf, r = Math.random(), away = !s.home; c.y = s.y; if (!c.air) c.over = away; const span = s.x2 - s.x1;
    if (this.roam && !this.env.night) {
      const near = this.surfaces.filter((n) => n !== s && !n.home && this.reach(s, n));
      if (!away && near.length && r < 0.4) { const n = pick(near); yield* this.goTo(n, rnd(n.x1, n.x2)); return; }
      if (away && r < 0.1) { yield* this.goTo(this.home, rnd(this.home.x1, this.home.x2 - 30)); return; }
      if (away && near.length && r < 0.4) { const n = pick(near); yield* this.goTo(n, rnd(n.x1, n.x2)); return; }
      if (away && r < 0.56) { yield* this.scratch(); return; }
      if (away && r < 0.66) { yield* this.walk(rnd(s.x1 + 8, s.x2 - 8)); yield* this.act('perch', rnd(6, 14)); return; }
    }
    const q = Math.random(), toys = this.toys && span > 55 && !(this.env.r && !away);
    if (toys && q < (away ? 0.3 : 0.13)) yield* this.playBall(); else if (toys && q < (away ? 0.56 : 0.22)) yield* this.hunt();
    else if (!away && q < 0.28) yield* this.scratch();
    else if (q < 0.66) { yield* this.walk(rnd(s.x1, s.x2 - (away ? 0 : 24)), Math.random() < 0.12); yield* this.act(pick(['sit', 'sit', 'groom', 'loaf', 'scritch']), rnd(3, 6)); }
    else yield* this.act(pick(['groom', 'loaf', 'stretch', 'sit', 'scritch', 'roll']), rnd(1.6, 5));
  }
  /** Upright sides of other cards that the cat can reach from where it stands */
  walls(s) {
    const out = []; for (const k of this.surfaces) if (!k.home && k !== s && k.bottom <= s.y + 3 && k.bottom >= s.y - 14 && k.y <= s.y - 24) for (const [x, d] of [[k.x1 - 6, 1], [k.x2 + 6, -1]]) { const at = x - d * 13; if (inside(s, at, 2)) out.push({ at, d, x }); } return out;
  }
  *scratch() {
    const c = this.cat, s = c.surf;
    if (s.home) { yield* this.walk(this.playX - 13); yield* this.face(1); yield* this.act('post', rnd(2.2, 3.8)); yield* this.act('stretch', 1); return; }
    const wall = Math.random() < 0.6 && pick(this.walls(s)); let t = 0, n = 0;
    if (wall) { yield* this.walk(wall.at); yield* this.face(wall.d); this.set('post'); } else { yield* this.walk(clamp(c.x + rnd(-30, 30), s.x1 + 14, s.x2 - 14)); if (c.x + c.dir * 16 > s.x2 + 4 || c.x + c.dir * 16 < s.x1 - 4) yield* this.face(-c.dir); this.set('claw'); }
    const D = rnd(2, 3.4); while (t < D) { t += yield; if (t > n * 0.36 + 0.2) { this.marks.push(wall ? { x: wall.x + wall.d * 2, y: c.y - 25 + rnd(0, 6), t: 0, d: wall.d } : { x: c.x + c.dir * (14 + (n % 2) * 4), y: c.y + 1, t: 0, d: c.dir }); n++; } } yield* this.act(Math.random() < 0.4 ? 'groom' : 'sit', 1.8);
  }
  *playBall() {
    const c = this.cat, s = c.surf, side = c.x - s.x1 > s.x2 - c.x ? -1 : 1; this.ball = { x: clamp(c.x + side * 26, s.x1 + 4, s.x2 - 4), y: s.y - 30, vx: 0, vy: 0, r: 0, surf: null, age: 0 }; yield* this.face(side); yield* this.act('sit', 0.9);
    for (let i = 0, n = 3 + Math.floor(rnd(0, 3)); i < n && this.ball; i++) {
      const b = this.ball; let w = 0; while (this.ball && (!b.surf || Math.abs(b.vx) > 14) && w < 4) { w += yield; this.set('sit'); } if (!this.ball || !b.surf) break;
      if (b.surf !== c.surf) { if (b.surf.home !== c.surf.home && !this.roam) break; const d = b.x < c.x ? -1 : 1; yield* this.goTo(b.surf, b.x - d * 14, true); }
      const d = b.x < c.x ? -1 : 1; yield* this.walk(b.x - d * 13, true); yield* this.face(b.x < c.x ? -1 : 1);
      if (i === n - 1 && this.ball && b.surf === c.surf && Math.abs(b.x - c.x) < 24) { c.x = clamp(b.x, c.surf.x1, c.surf.x2); b.hug = true; yield* this.act('roll', 3); break; } // wrestles it on its back
      this.set('bat'); let t = 0; while (t < 0.5) t += yield; if (this.ball) this.kick(c.dir);
    }
    this.freeBall(); if (this.ball) this.ball.gone ||= 0.001; yield* this.act('happy', 1.4);
  }
  *hunt() {
    const c = this.cat, s = c.surf, side = c.x - s.x1 > s.x2 - c.x ? -1 : 1; const mx = clamp(c.x + side * rnd(45, 75), s.x1 + 3, s.x2 - 3); if (Math.abs(mx - c.x) < 26) return; const m = (this.mouse = { x: mx, y: s.y, surf: s, dir: side, st: 'nibble', t: 0 }); yield* this.face(side); yield* this.act('sit', 1);
    yield* this.walk(m.x - side * 25, false, 'stalk'); c.wiggle = true; yield* this.act('stalk', 0.9); c.wiggle = false; if (this.mouse !== m) return;
    const win = Math.random() < 0.4; if (!win) { m.st = 'run'; m.t = 0; } yield* this.jump(s, m.x - side * 4); if (win && this.mouse === m) { m.st = 'held'; yield* this.act('happy', 1.5); m.st = 'run'; m.t = 0; yield* this.act('sit', 2); } else { yield* this.act('sit', 0.6); yield* this.walk(c.x + side * 25, true); yield* this.act('sit', 1.6); }
  }
  _mouse(dt) { const m = this.mouse; if (!m) return; m.t += dt; m.y = m.surf.y; if (m.st === 'run') { m.x += m.dir * 62 * dt; if (m.x < m.surf.x1 || m.x > m.surf.x2) { m.st = 'hole'; m.t = 0; m.x = clamp(m.x, m.surf.x1, m.surf.x2); } } if ((m.st === 'hole' && m.t > 0.5) || m.t > 14) this.mouse = null; }
  _ball(dt) {
    const b = this.ball; if (!b) return; b.age += dt; if (b.age > 25 && !b.gone) b.gone = 0.001; if (b.gone) { b.gone += dt; if (b.gone > 0.6) { this.ball = null; return; } }
    if (b.hug) { const c = this.cat; b.x = c.x - 1 * c.dir + Math.sin(this.T * 5) * 1.5; b.y = c.y - 11; b.surf = c.surf; b.r += dt * 3; return; }
    if (b.surf) { b.y = b.surf.y; b.x += b.vx * dt; b.vx *= Math.exp(-1.5 * dt); if (Math.abs(b.vx) < 3) b.vx = 0; const s = b.surf, lo = s.x1 - (s.home ? 8 : 0), hi = s.x2 + (s.home ? 8 : 0); if (b.x < lo || b.x > hi) { if (s.home) { b.x = clamp(b.x, lo, hi); b.vx *= -0.7; } else { b.surf = null; b.vy = 0; } } }
    else {
      const py = b.y; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const home = this.cat.surf.home && !this.cat.over, list = home ? [this.home] : this.surfaces.filter((s) => !s.home); const s = b.vy > 0 && list.find((q) => inside(q, b.x, -(q.home ? 9 : 1)) && py <= q.y + 1 && b.y >= q.y);
      if (s) { b.y = s.y; if (b.vy > 55) b.vy *= -0.45; else { b.vy = 0; b.surf = s; } } if (home) { const lo = this.home.x1 - 8, hi = this.home.x2 + 8; if (b.x < lo || b.x > hi) { b.x = clamp(b.x, lo, hi); b.vx *= -0.7; } } else if (b.x < this.bounds.x1 || b.x > this.bounds.x2) { b.x = clamp(b.x, this.bounds.x1, this.bounds.x2); b.vx *= -0.7; } if (b.y > this.bounds.y2 + 40) this.ball = null;
    } b.r += b.vx * dt * 0.3;
  }
}
