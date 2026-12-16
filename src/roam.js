// Roaming: finds the other cards of the view and draws the cat and its toys on top of them
import { canvas } from './util.js';
import { BW, BH, OX, OY, FRONT } from './cat-sprite.js';
import * as P from './props.js';

const up = (n) => n?.assignedSlot || n?.parentNode || n?.host || null;
const SKIP = new Set(['separator', 'pop-up', 'sub-buttons', 'empty-column', 'horizontal-buttons-stack']);
const PAD = 26; // room around the cat for hearts

export class Roamer {
  constructor(card) { this.card = card; this.marks = new Map(); }
  attach() {
    if (this.layer?.isConnected) return true;
    let n = this.card, view = null; while (n) { if (n.localName === 'hui-view') { view = n; break; } n = up(n); } if (!view) return false; this.view = view;
    this.layer = document.createElement('div'); this.layer.className = 'cat-at-home-layer';
    Object.assign(this.layer.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', zIndex: '3', pointerEvents: 'none' });
    const mk = (w, h) => { const [c, g] = canvas(w, h); Object.assign(c.style, { position: 'absolute', left: '0', top: '0', imageRendering: 'pixelated', willChange: 'transform', display: 'none' }); this.layer.append(c); return [c, g]; };
    [this.catC, this.catG] = mk(BW + PAD * 2, BH + PAD); [this.toyC, this.toyG] = mk(24, 20); [this.mouC, this.mouG] = mk(P.MOUSE.w, P.MOUSE.h); view.append(this.layer); return true;
  }
  detach() { this.layer?.remove(); this.layer = null; this.marks.clear(); }
  /** Hide the cat while a pop-up is open */
  get blocked() { return !!location.hash && location.hash.length > 1; }

  /** All cards of the view, coordinates relative to the home card */
  scan(S) {
    const out = [], mine = this.card._box.getBoundingClientRect(), self = this.card; let x1 = 1e9, x2 = -1e9, y2 = -1e9;
    const add = (e, r, el) => {
      this.keys ||= new WeakMap(); if (!this.keys.has(e)) this.keys.set(e, 'k' + (this.n = (this.n || 0) + 1));
      // Cards have rounded corners: the cat only stands where all paws are on the flat part
      const W = r.width / S, e1 = (r.left - mine.left) / S, e2 = e1 + W;
      const rad = Math.min(corner(el, r), r.width / 2, r.height / 2) / S, flat = rad > 1.2 ? rad - Math.sqrt(2.4 * rad - 1.44) : 0, pad = Math.min(flat + 11, W / 2 - 2);
      out.push({ key: this.keys.get(e), x1: e1 + pad, x2: e2 - pad, e1, e2, r: rad, y: Math.round((r.top - mine.top) / S), bottom: Math.round((r.bottom - mine.top) / S) });
      x1 = Math.min(x1, r.left); x2 = Math.max(x2, r.right); y2 = Math.max(y2, r.bottom);
    };
    const visit = (root) => {
      for (const e of root.children || []) {
        if (e === this.layer) continue;
        if (e.localName === 'hui-card') {
          const c = e.config || e._config || {}, all = e.getBoundingClientRect();
          if (deepHas(e, self)) { x1 = Math.min(x1, all.left); x2 = Math.max(x2, all.right); continue; }
          if (SKIP.has(c.card_type) || c.type === 'heading' || /pop-up|separator/.test(c.type || '')) continue;
          if (Array.isArray(c.cards) || c.card) { if (nested(e)) { if (e.shadowRoot) visit(e.shadowRoot); visit(e); continue; } }
          const el = surface(e); if (!el) continue; const r = el.getBoundingClientRect(), st = getComputedStyle(el);
          if (r.width < 70 || r.height < 30 || st.visibility === 'hidden' || st.position === 'fixed') continue; add(e, r, el); continue;
        }
        if (e.shadowRoot) visit(e.shadowRoot); visit(e);
      }
    };
    // Visible corner radius: of the nested boxes as large as the card, the outermost painted one counts (Bubble Card paints inside a less rounded ha-card)
    const corner = (e, r) => {
      const q = [e]; let i = 0, most = 0;
      while (q.length && i++ < 24) {
        const n = q.shift(), b = n.getBoundingClientRect(); if (Math.abs(b.width - r.width) > 4 || Math.abs(b.top - r.top) > 2 || b.height < r.height / 2) continue;
        const s = getComputedStyle(n), v = Math.max(...[s.borderTopLeftRadius, s.borderTopRightRadius].map((t) => (t.includes('%') ? (parseFloat(t) / 100) * r.width : parseFloat(t) || 0)));
        const solid = s.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor) || (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none'); if (solid && s.opacity !== '0') return v; most = Math.max(most, v);
        q.push(...(n.shadowRoot?.children || []), ...(n.children || []));
      }
      return most;
    };
    // Some cards (Bubble Card for example) are visibly larger than their host element: look for the real card surface
    const surface = (e) => { const q = [e]; let first = null; while (q.length) { const n = q.shift(); for (const k of [...(n.shadowRoot?.children || []), ...(n.children || [])]) { const r = k.getBoundingClientRect(); if ((k.localName === 'ha-card' || k.classList?.contains('bubble-container')) && r.height >= 30 && r.width >= 70) return k; if (!first && r.height >= 30 && r.width >= 70) first = k; if (q.length < 60) q.push(k); } } return first; };
    const nested = (e) => { const q = [e]; let i = 0; while (q.length && i++ < 80) { const n = q.shift(); for (const k of [...(n.shadowRoot?.children || []), ...(n.children || [])]) { if (k.localName === 'hui-card') return true; q.push(k); } } return false; };
    const deepHas = (a, b) => { let n = b; while (n) { if (n === a) return true; n = up(n); } return false; };
    visit(this.view); return [out, { x1: (x1 - mine.left) / S, x2: (x2 - mine.left) / S, y2: (y2 - mine.top) / S }];
  }
  render(w, sprite, S, opts) {
    const L = this.layer; if (!L) return; const hide = this.blocked; L.style.display = hide ? 'none' : ''; if (hide) return;
    const o = L.getBoundingClientRect(), m = this.card._box.getBoundingClientRect(), bx = m.left - o.left, by = m.top - o.top, dpr = window.devicePixelRatio || 1;
    const place = (c, x, y, W, H, show) => { c.style.display = show ? '' : 'none'; if (!show) return; const q = (v) => Math.round(v * dpr) / dpr; c.style.width = W * S + 'px'; c.style.height = H * S + 'px'; c.style.transform = `translate3d(${q(bx + x * S)}px,${q(by + y * S)}px,0)`; };
    const c = w.cat, g = this.catG, cw = BW + PAD * 2, ch = BH + PAD; place(this.catC, c.x - OX - PAD, c.y - OY - PAD + 2, cw, ch, c.over);
    if (c.over) {
      g.clearRect(0, 0, cw, ch); if (!c.air && !c.held) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(PAD + OX - 12, PAD + OY - 2, 24, 1); } g.save(); g.translate(PAD + OX, PAD - 2); if (c.dir < 0 && !FRONT.has(c.act)) g.scale(-1, 1); g.drawImage(sprite, -OX, 0); g.restore(); P.hearts(g, w.hearts, c.x - OX - PAD, c.y - OY - PAD + 2); if (w.charge) P.charge(g, PAD + OX, PAD + OY - 2, w.charge, opts.T);
    }
    const b = w.ball, bo = b && !(b.surf ? b.surf.home : w.atHome); place(this.toyC, b ? b.x - 12 : 0, b ? b.y - 12 : 0, 24, 20, !!bo); if (bo) { this.toyG.clearRect(0, 0, 24, 20); P.ball(this.toyG, 12, 12, b.r, b.gone ? 1 - b.gone / 0.6 : 1); }
    const u = w.mouse, M = P.MOUSE, uo = u && !u.surf?.home; place(this.mouC, u ? u.x - M.x : 0, u ? u.y - M.y : 0, M.w, M.h, !!uo); if (uo) { this.mouG.clearRect(0, 0, M.w, M.h); P.mouse(this.mouG, { ...u, x: M.x, y: M.y }, opts.T); }
    for (const k of w.marks) {
      const M = P.MARK; let e = this.marks.get(k); if (!e) { const [mc, mg] = canvas(M.w, M.h); mc.g = mg; Object.assign(mc.style, { position: 'absolute', left: '0', top: '0', imageRendering: 'pixelated' }); L.prepend(mc); this.marks.set(k, (e = mc)); }
      const busy = k.t < 1.1 || k.t > 4.4; if (busy || !e.still) { e.g.clearRect(0, 0, M.w, M.h); P.claws(e.g, k); } e.still = !busy; place(e, k.x - M.x, k.y - M.y, M.w, M.h, true);
    }
    for (const [k, e] of this.marks) if (!w.marks.includes(k)) { e.remove(); this.marks.delete(k); }
  }
}
