import { clamp } from './util.js';
import { normalize, layout } from './config.js';
import { COATS } from './coats.js';
import { CatSprite, BW, OX, OY, FRONT } from './cat-sprite.js';
import { Scene, readEnv } from './scene.js';
import { World } from './world.js';
import { Roamer } from './roam.js';
import * as P from './props.js';

const CSS = `
:host{display:block;height:100%}
.box{position:relative;height:100%;overflow:hidden;border-radius:var(--ha-card-border-radius,12px);isolation:isolate}
canvas{position:absolute;left:0;top:0;image-rendering:pixelated;z-index:0}
.shade{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(8,14,32,.48) 0,rgba(8,14,32,.26) 34%,rgba(8,14,32,0) 58%)}
.low .shade{background:rgba(8,14,32,.34)}
.slot{position:relative;text-shadow:0 1px 3px rgba(0,0,0,.65);z-index:2;height:100%;--ha-card-background:transparent;--ha-card-box-shadow:none;--ha-card-border-width:0px;--bubble-main-background-color:transparent;--bubble-button-main-background-color:transparent;--bubble-button-box-shadow:none;
 --primary-text-color:#fff;--secondary-text-color:rgba(255,255,255,.86);--mush-card-primary-color:#fff;--mush-card-secondary-color:rgba(255,255,255,.86);color:#fff}`;

export class CatAtHomeCard extends HTMLElement {
  static getConfigElement() { return document.createElement('cat-at-home-card-editor'); }
  static getStubConfig(hass) { return { entity: Object.keys(hass?.states || {}).find((e) => e.startsWith('weather.')) || '', cat: 'orange', environment: 'meadow', house: 'cottage' }; }

  setConfig(raw) {
    const c = normalize(raw), old = this._c; this._c = c; if (!this._root) this._build();
    this._box.querySelector('.shade').hidden = !c.shade || !c.card; this._minHeight(); this._inner(c.card);
    if (!old || old.cat !== c.cat) this._sprite = new CatSprite(COATS[c.cat]);
    if (!this._scene) this._scene = new Scene(c); else { this._scene.c = c; this._scene.landKey = this._scene.skyKey = ''; }
    if (!this._w) this._w = new World({ roam: c.roam, toys: c.toys }); this._w.toys = c.toys; this._size();
  }
  async _inner(conf) {
    const key = JSON.stringify(conf ?? null); if (key === this._key) return; this._key = key; if (!conf) { this._card = null; this._slot.replaceChildren(); return; }
    const h = await window.loadCardHelpers(); if (key !== this._key) return; const el = h.createCardElement(conf); if (this._hass) el.hass = this._hass; this._card = el; this._slot.replaceChildren(el);
    el.addEventListener('ll-rebuild', (e) => { e.stopPropagation(); this._key = null; this._inner(conf); }, { once: true });
  }
  set hass(h) { this._hass = h; if (this._card) this._card.hass = h; }
  set preview(v) { this._preview = v; } get preview() { return this._preview; }
  set editMode(v) { this._preview = v; }
  set layout(v) { this._layout = v; if (this._box) this._minHeight(); } get layout() { return this._layout; }
  _minHeight() { const c = this._c; this._box.style.minHeight = c?.height ? c.height + 'px' : this._layout === 'grid' ? '' : '150px'; }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 12, rows: 3, min_rows: 1, min_columns: 3 }; }

  _build() {
    this._root = this.attachShadow({ mode: 'open' }); this._root.innerHTML = `<style>${CSS}</style><div class="box"><canvas></canvas><div class="shade"></div><div class="slot"></div></div>`;
    this._box = this._root.querySelector('.box'); this._cv = this._root.querySelector('canvas'); this._g = this._cv.getContext('2d'); this._slot = this._root.querySelector('.slot'); this._roamer = new Roamer(this); this._T = 0; this._scan = 0;
  }
  connectedCallback() {
    this._io = new IntersectionObserver((e) => { this._vis = e[0].isIntersecting; this._run(); }); this._io.observe(this); this._ro = new ResizeObserver(() => this._size()); this._ro.observe(this._box);
    this._onV = () => this._run(); document.addEventListener('visibilitychange', this._onV); this._onP = (e) => this._pointer(e);
    for (const t of EVENTS) window.addEventListener(t, this._onP, { capture: true, passive: false });
  }
  disconnectedCallback() {
    this._io?.disconnect(); this._ro?.disconnect(); document.removeEventListener('visibilitychange', this._onV); for (const t of EVENTS) window.removeEventListener(t, this._onP, { capture: true }); cancelAnimationFrame(this._raf); this._raf = 0; this._roamer?.detach();
    const c = this._w?.cat; if (c) { c.over = c.air = c.held = false; c.surf = this._w.home; this._w.gen = null; this._w.surfaces = [this._w.home]; this._size(); }
  }
  _size() {
    // offset sizes instead of getBoundingClientRect: not affected by dialog animations
    if (!this._box || !this._c) return; const bw = this._box.offsetWidth, bh = this._box.offsetHeight; if (bw < 20 || bh < 20) return; const L = layout(bw, bh, this._c); this._box.classList.toggle('low', bh < 140);
    this._S = L.s; this._cv.width = L.w; this._cv.height = L.h; this._cv.style.width = L.w * L.s + 'px'; this._cv.style.height = L.h * L.s + 'px'; this._scene.resize(L);
    this._w.setHome(L.w, L.gy, Math.round(L.w - clamp(L.w * 0.1, 11, 24)), this._scene.playX); this._frame(0);
  }
  get _roams() { return !!this._c.roam && !this._preview && !this._still; }
  _run() {
    const still = (this._still = matchMedia('(prefers-reduced-motion: reduce)').matches), away = this._w?.cat.over; if (document.hidden || (!this._vis && !away && !this._roams)) { cancelAnimationFrame(this._raf); this._raf = 0; return; } if (this._raf) return; if (still) { this._frame(0); return; }
    let last = performance.now(); const loop = (n) => { this._raf = requestAnimationFrame(loop); const d = (n - last) / 1000; if (d < 1 / this._c.fps - 0.004) return; last = n; this._frame(Math.min(d, 0.12)); }; this._raf = requestAnimationFrame(loop);
  }
  _frame(dt) {
    if (!this._S || !this._scene.w) return; const w = this._w, c = w.cat, g = this._g, S = this._S, T = (this._T += dt), e = (this._e = readEnv(this._hass, this._c)), sc = this._scene;
    const roam = this._roams && this._roamer.attach(); if (w.roam !== roam) { w.roam = roam; if (!roam && (c.over || c.air)) { c.over = c.air = false; c.surf = w.home; w.gen = null; c.x = clamp(c.x, w.home.x1, w.home.x2); c.y = w.home.y; } }
    if (roam && (this._scan -= dt) <= 0) { this._scan = 0.6; w.setSurfaces(...this._roamer.scan(S)); } else if (!roam && w.surfaces.length > 1) w.setSurfaces([]); if (!this._c.roam) this._roamer.detach();
    this._hold(); if (dt) w.step(dt, e); if (sc.thunder) { w.scare(); sc.thunder = false; }
    const img = this._sprite.draw(c, { T, wind: c.over ? 4 : e.wind, day: c.over ? 1 : e.day, rim: c.over, scarf: !c.over && e.n && e.temp < 6 }); const X = Math.round(c.x), Y = Math.round(c.y);
    if (this._vis !== false) {
      sc.draw(g, e, T, dt); const tint = sc._tint(e); P.bowl(g, w.bowl, sc.gy, w.food, tint, w.poured, c.act === 'eat' && !c.over, T); if (e.state === 'sunny' && e.day > 0.6 && !e.night && sc.gy > 40 && e.season !== 'winter') P.butterfly(g, sc.w, sc.gy, T, tint);
      if (w.mouse?.surf?.home) P.mouse(g, w.mouse, T); if (!c.over) {
        if (!c.held && !c.air) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(X - 12, Y, 24, 2); } g.save(); g.translate(X, Y - OY); if (c.dir < 0 && !FRONT.has(c.act)) g.scale(-1, 1); g.drawImage(img, -OX, 0); g.restore(); if (c.act === 'eat') P.bowlFront(g, w.bowl, sc.gy, tint);
        if (this._dry(e)) P.umbrella(g, X + (FRONT.has(c.act) ? 0 : 3 * c.dir), Y - (c.act === 'sleep' ? 21 : c.act === 'eat' ? 26 : 30));
      }
      const b = w.ball; if (b && (b.surf ? b.surf.home : w.atHome)) P.ball(g, b.x, b.y, b.r, b.gone ? 1 - b.gone / 0.6 : 1); if (!c.over) { P.hearts(g, w.hearts); if (w.charge) P.charge(g, X, Y, w.charge, T); }
      const dry = !c.over && this._dry(e); sc.front(g, e, T, dt, dry ? (x, y) => Math.abs(x - c.x - 2 * c.dir) < 15 && y > sc.gy - 29 : null);
    }
    if (roam) this._roamer.render(w, img, S, { T });
  }
  _dry(e) { const c = this._w.cat; return e.r && !c.held && !c.air && !['scared', 'post', 'roll', 'turn'].includes(c.act) && this._scene.gy > 34; }

  /** Pressing the cat: the yarn grows above its head and is thrown when it is complete */
  _hold() {
    const d = this._d, w = this._w; if (!d || d.k !== 'cat' || d.drag || d.done) { w.charge = 0; return; } const t = performance.now() - d.at; w.charge = clamp((t - 300) / (HOLD - 300), 0, 1);
    if (t >= HOLD) { d.done = true; w.toss(); this.dispatchEvent(new CustomEvent('haptic', { detail: 'light', bubbles: true, composed: true })); }
  }

  /* ---------- Tapping, pressing and picking up ---------- */
  _at(e) { const p = e.touches?.[0] || e.changedTouches?.[0] || e, r = this._box.getBoundingClientRect(); const k = (this._S * r.width) / (this._box.offsetWidth || 1) || 1; return { x: (p.clientX - r.left) / k, y: (p.clientY - r.top) / k, cx: p.clientX, cy: p.clientY, in: p.clientX >= r.left && p.clientX <= r.right && p.clientY >= r.top && p.clientY <= r.bottom }; }
  _what(e) {
    const p = this._at(e), path = e.composedPath(), w = this._w, c = w.cat, box = path.includes(this._box); if (!box && (!c.over || this._roamer.blocked || !path.includes(this._roamer.view) || path.some((n) => n.classList?.contains?.('bubble-pop-up')))) { if (!(w.ball && !w.ball.surf?.home && path.includes(this._roamer.view) && !this._roamer.blocked)) return null; }
    const slack = Math.round((e.pointerType === 'touch' || e.touches ? 9 : 4) / this._S), flip = c.dir < 0 && !FRONT.has(c.act); if ((c.over || box) && this._sprite.hit(p.x - c.x, p.y - c.y, flip, slack)) return 'cat';
    const b = w.ball; if (b && Math.hypot(p.x - b.x, p.y - b.y + 4) < 7) return 'ball'; if (box && Math.abs(p.x - w.bowl) < 11 && p.y > this._scene.gy - 13 && p.y < this._scene.gy + 4) return 'bowl'; return null;
  }
  _pointer(e) {
    if (!this._S || this._preview || !this._c || !this.isConnected) return; const t = e.type, w = this._w, stop = () => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
    if (t === 'pointerdown') { const k = e.button ? null : this._what(e); this._d = k ? { k, id: e.pointerId, ...this._at(e), at: performance.now(), slop: e.pointerType === 'touch' ? 12 : 7 } : null; if (k) { if (k === 'cat') w.attend(); stop(); } return; }
    const d = this._d; if (!d) { if (this._eat && performance.now() - this._eat < 400 && (t === 'click' || t === 'contextmenu' || t.startsWith('mouse') || t === 'touchend')) stop(); return; }
    if (t === 'pointermove') {
      if (e.pointerId !== d.id) return; const p = this._at(e); if (d.k === 'cat' && !d.drag && !d.done && Math.hypot(p.cx - d.cx, p.cy - d.cy) > d.slop) { d.drag = true; w.grab(); } if (d.drag) { w.dragTo(p.x, p.y + 27); stop(); } return;
    }
    if (t === 'pointerup' || t === 'pointercancel') {
      if (e.pointerId !== d.id) return; this._d = null; this._eat = performance.now(); stop(); if (d.drag) { w.drop(this._at(e).in); return; } if (t === 'pointercancel' || d.done) return;
      if (d.k === 'cat') w.pet(); else if (d.k === 'bowl') w.feed(); else w.kick(d.x < w.ball?.x ? 1 : -1); return;
    } stop();
  }
}
const EVENTS = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'contextmenu'];
const HOLD = 1200; // milliseconds until the yarn is thrown
