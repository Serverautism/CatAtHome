// Draws the cat from parts (no image files), then adds fur texture, light and an outline
import { canvas, noise, rgb, clamp } from './util.js';
import { GAITS, paw, BOWL } from './gait.js';

export const BW = 84, BH = 76, OX = 42, OY = 60; // buffer size and origin (middle of the paws)
export const FRONT = new Set(['sit', 'happy', 'groom', 'scared', 'held', 'scritch', 'turn']); // poses that are never mirrored

const HEAD = ['..a.......a..', '.aia.....aia.', '.aiabsbsbaia.', '.bbbbsbsbbbb.', 'bbbbbbbbbbbbb', 'bbbbbbbbbbbbb',
  'bbbbbwpwbbbbb', 'sbbbwwwwwbbbs', '.bbbwwwwwbbb.', '..bbbbbbbbb..'];
const WIDE = new Set(['scared', 'held', 'stalk', 'jump', 'bat', 'peer', 'land']);

export class CatSprite {
  constructor(coat) { [this.canvas, this.main] = canvas(BW, BH, true); [this.part, this.pg] = canvas(64, 56); this.coat = coat; }

  /**
   * @param {object} c cat state: act, t, blink, peek, swing, gait, angle, vy, look, wiggle
   * @param {object} o T = time, wind, scarf, day, rim
   */
  draw(c, o) {
    const K = this.coat, T = o.T, main = this.main;
    let g = main, gx = OX, gy = OY;
    main.clearRect(0, 0, BW, BH);
    const px = (x, y, w, h, k) => { g.fillStyle = K[k] || k; g.fillRect(Math.round(gx + x), Math.round(gy + y), w, h); };
    // Draw something around its own centre and place it turned by an angle
    const turned = (x, y, angle, fn) => {
      this.pg.clearRect(0, 0, 64, 56); g = this.pg; gx = 32; gy = 28; fn(); g = main; gx = OX; gy = OY;
      main.save(); main.imageSmoothingEnabled = false; main.translate(OX + Math.round(x), OY + Math.round(y)); main.rotate(angle); main.drawImage(this.part, -32, -28); main.restore();
    };
    const at = (x, y, angle, lx, ly) => [x + lx * Math.cos(angle) - ly * Math.sin(angle), y + lx * Math.sin(angle) + ly * Math.cos(angle)];

    const head = (x, y, eyes) => {
      x = Math.round(x); y = Math.round(y);
      HEAD.forEach((r, j) => [...r].forEach((k, i) => k !== '.' && px(x + i, y + j, 1, 1, k)));
      if (K.pattern === 'patches') { px(x + 8, y + 2, 4, 4, 's2'); px(x + 1, y + 3, 3, 2, 's'); }
      for (const ex of [2, 9]) {
        if (eyes === 'closed') px(x + ex, y + 6, 2, 1, 'e');
        else if (eyes === 'happy') { px(x + ex - 1, y + 6, 1, 1, 'e'); px(x + ex, y + 5, 2, 1, 'e'); px(x + ex + 2, y + 6, 1, 1, 'e'); }
        else {
          const eh = eyes === 'wide' ? 4 : 3;
          px(x + ex, y + 4, 2, eh, K.iris || 'e');
          if (K.iris) px(x + ex + (ex < 5 ? 1 : 0), y + 4, 1, eh, '#15151c');
          px(x + ex, y + 4, 1, 1, 'h');
        }
      }
      if (o.scarf) { px(x + 1, y + 9, 11, 2, '#d8434e'); px(x + 2, y + 11, 3, 3, '#b92f3b'); }
    };
    const ring = (t, n) => (t > n - 3 ? 'T' : K.pattern === 'stripes' && t % 4 === 2 ? 's' : 't');
    const tail = (x, y, n, up, amp, sp) => { for (let t = 0; t < n; t++) { const k = (Math.sin(T * sp - t * 0.55) * amp * t) / n; px(x - (up ? t * 0.45 + k : t), up ? y - t : y + k, 2, 2, ring(t, n)); } };
    const pattern = (x, y, h) => {
      if (K.pattern === 'stripes') for (const sx of [3, 7, 11]) px(x + sx, y, 2, h, 's');
      if (K.pattern === 'patches') { px(x + 2, y, 5, 4, 's'); px(x + 10, y, 5, 3, 's2'); px(x + 12, y + 3, 3, 2, 's2'); }
    };
    const trunk = (y, x = -12) => { px(x + 3, y, 14, 1, 'b'); px(x + 1, y + 1, 18, 1, 'b'); px(x, y + 2, 20, 5, 'b'); px(x + 1, y + 7, 18, 1, 'y'); pattern(x + 1, y, 4); };
    const farLeg = K.g === K.b ? 's' : 'g';
    // Leg with hip at (x, y) and paw at (x + dx, -lift); the knee follows half way
    const leg = (x, dx, lift, far, y = -6) => {
      const k = far ? farLeg : 'g', fy = -Math.round(lift), n = fy - y - 1; dx = Math.round(dx);
      for (let i = 0; i < n; i++) px(x + Math.round((dx * (i + 1)) / (n + 1)), y + i, 3, 1, k);
      px(x + dx, fy - 1, 3, 1, 'f');
    };
    const eyes = c.act === 'happy' ? 'happy' : c.blink < 0 ? 'closed' : WIDE.has(c.act) ? 'wide' : 'open';
    const wag = clamp((o.wind || 8) / 14, 0.7, 3), look = Math.round(c.look || 0);
    const legs = (G, ph, y) => [[-10, 0], [-5, 1], [1, 2], [5, 3]].sort((a, b) => (a[1] === 1 || a[1] === 2 ? 0 : 1) - (b[1] === 1 || b[1] === 2 ? 0 : 1))
      .forEach(([x, i]) => { const p = paw(G, ph + G.phase[i]); leg(x, p.dx, p.lift, i === 1 || i === 2, y); });

    switch (c.act) {
      case 'walk': case 'trot': {
        const G = GAITS[c.act], ph = c.gait || 0, bob = Math.sin(ph * Math.PI * 4) > 0.2 ? 1 : 0;
        tail(-12, -11 - bob, 10, true, 3, 2.4 * wag); legs(G, ph, -6 - bob); trunk(-12 - bob); head(3, -19 - (Math.sin(ph * Math.PI * 4 + 0.9) > 0.2 ? 1 : 0), eyes); break;
      }
      case 'run': { // gallop: the body gathers and stretches
        const G = GAITS.run, ph = c.gait || 0, s = Math.sin(ph * 2 * Math.PI + 0.6), up = Math.max(0, Math.round(Math.sin(ph * 2 * Math.PI - 1.9) * 2.4)), a = -s * 0.13;
        legs(G, ph, -6 - up);
        turned(-2, -9 - up, a, () => { px(-12 - (s > 0 ? 1 : 0), -2, 21, 5, 'b'); px(-10, -4, 16, 2, 'b'); px(-11, 3, 18, 1, 'y'); pattern(-10, -4, 4); for (let t = 0; t < 12; t++) px(-12 - t, -3 - Math.round(Math.sin(t * 0.3 + s) * 1.6), 2, 2, ring(t, 12)); });
        const [hx, hy] = at(-2, -9 - up, a, 11, -5); head(hx - 5, hy - 5, 'wide'); break;
      }
      case 'stalk': case 'land': {
        const still = c.act === 'land' || c.wiggle, w = c.wiggle ? Math.round(Math.sin(T * 22)) : 0;
        tail(-12 + w, -6, 11, false, 2.5, 9);
        if (still) { leg(-10 + w, 0, 0, 0, -4); leg(-6 + w, 0, 0, 1, -4); leg(3, 1, 0, 1, -4); leg(7, 1, 0, 0, -4); } else legs(GAITS.stalk, c.gait || 0, -4);
        px(-9 + w, -10, 14, 1, 'b'); px(-11 + w, -9, 18, 2, 'b'); px(-12 + w, -7, 20, 4, 'b'); px(-11 + w, -3, 18, 1, 'y'); pattern(-11 + w, -10, 4); head(4, -13, eyes); break;
      }
      case 'jump': { // turned into the direction of flight: up, down or far
        const a = c.angle || 0, up = clamp(-(c.vy || 0) / 190, -1, 1), steep = Math.abs(a) / 1.22, X = -1, Y = -10 - steep * 3;
        turned(X, Y, a, () => {
          for (let t = 0; t < 12; t++) px(-12 - t, -2 + Math.round(Math.sin(T * 9 - t * 0.5) * t * 0.12 - up * t * 0.12), 2, 2, ring(t, 12));
          if (up > 0.15) { px(-16, 1, 8, 3, 'g'); px(-18, 2, 3, 3, 'f'); px(-11, 3, 4, 3, farLeg); } // pushing off: hind legs stretched
          else { px(-9, 3, 4, 4, 'g'); px(-6, 6, 3, 2, 'f'); px(-5, 3, 4, 3, farLeg); } // gathered
          if (up < -0.15) { px(7, 2, 8, 3, 'g'); px(14, 2, 3, 3, 'f'); px(5, 3, 7, 3, farLeg); px(11, 4, 3, 2, 'f'); } // reaching for the landing
          else if (up > 0.15) { px(6, 1, 6, 3, 'g'); px(11, 0, 3, 3, 'f'); px(5, 3, 5, 2, farLeg); } else { px(5, 3, 3, 4, 'g'); px(6, 6, 3, 2, 'f'); px(2, 3, 3, 3, farLeg); }
          px(-9, -4, 14, 1, 'b'); px(-11, -3, 19, 1, 'b'); px(-12, -2, 21, 4, 'b'); px(-11, 2, 19, 1, 'y'); pattern(-10, -4, 4);
        });
        const [hx, hy] = at(X, Y, a, 11, -3); head(hx - 6, hy - 6 + Math.round(steep * (a > 0 ? 1 : -1)), eyes); break;
      }
      case 'peer': { // looking over the edge before hopping down
        const d = Math.min(1, c.t / 0.18); tail(-12, -12, 10, true, 3, 5); leg(-10, 0, 0, 0, -7); leg(-6, 0, 0, 1, -7); leg(3, 1, 0, 1, -4); leg(7, 1, 0, 0, -4);
        turned(-2, -9 + d, 0.16 * d, () => { px(-7, -4, 14, 1, 'b'); px(-9, -3, 18, 1, 'b'); px(-10, -2, 20, 5, 'b'); px(-9, 3, 18, 1, 'y'); pattern(-9, -4, 4); }); head(7, -14 + Math.round(d * 5), 'wide'); break;
      }
      case 'eat': { // leans over the bowl (its middle is at x = BOWL), the snout is inside; the emptier the bowl, the deeper. Now and then it looks up and chews
        const q = c.t % 2.6, up = c.t > 0.5 && q < 0.6 ? 1 : 0, bite = up ? 0 : Math.sin(T * 11) > 0 ? 1 : 0, y = -14 - Math.round((c.meal ?? 0.5) * 3) + bite - up * 4, hx = BOWL - 6;
        tail(-13, -12, 10, true, 3, 3); leg(-11, 0, 0, 0, -7); leg(-7, 0, 0, 1, -7); leg(-2, 0, 0, 1, -5); leg(2, 0, 0, 0, -5);
        turned(-3, -9, 0.12, () => { px(-7, -4, 14, 1, 'b'); px(-9, -3, 18, 1, 'b'); px(-10, -2, 20, 5, 'b'); px(-9, 3, 18, 1, 'y'); pattern(-9, -4, 4); });
        for (let i = 0; i < 4; i++) { const t = Math.min(-11, y + 7 - i), e = -5 - i; px(3 + i, Math.max(y + 2, Math.min(t, -11)), 2, Math.max(2, e - Math.max(y + 2, Math.min(t, -11))), 'b'); } // short neck, the head sits right at the shoulders
        head(hx, y, up ? 'open' : 'closed'); if (up) px(hx + 5 + (Math.sin(T * 14) > 0 ? 1 : 0), y + 9, 2, 1, 'w'); break;
      }
      case 'bat': case 'stretch': {
        const str = c.act === 'stretch', hit = Math.sin(c.t * 13) > 0;
        tail(-12, -11, 10, true, 3, 4); leg(-10, 0, 0, 0); leg(-6, 0, 0, 1); leg(1, str ? 5 : 0, 0, 1); if (str) leg(5, 6, 0, 0);
        if (str) turned(-2, -8, 0.2, () => { px(-7, -4, 14, 1, 'b'); px(-9, -3, 18, 1, 'b'); px(-10, -2, 20, 5, 'b'); px(-9, 3, 18, 1, 'y'); pattern(-9, -4, 4); }); else trunk(-12);
        if (str) head(8, -12, 'closed'); else { px(7, hit ? -9 : -6, 8, 3, 'g'); px(14, hit ? -10 : -6, 3, 4, 'f'); head(3, -19, eyes); } break;
      }
      case 'claw': { // scratching the surface it stands on: rump up, front paws raking in turn
        const r = c.t * 9, p1 = Math.round(Math.sin(r) * 3), p2 = Math.round(Math.sin(r + Math.PI) * 3), l1 = Math.cos(r) > 0 ? 1 : 0, l2 = Math.cos(r + Math.PI) > 0 ? 1 : 0;
        tail(-12, -15, 11, true, 3.4, 5); leg(-10, 0, 0, 0, -9); leg(-6, 0, 0, 1, -9); px(5, -5, 8 + p2, 3, farLeg); px(12 + p2, -4 - l2, 3, 4, 'f');
        turned(-2, -10, 0.36, () => { px(-7, -4, 14, 1, 'b'); px(-9, -3, 18, 1, 'b'); px(-10, -2, 20, 5, 'b'); px(-9, 3, 18, 1, 'y'); pattern(-9, -4, 4); });
        px(5, -4, 9 + p1, 3, 'g'); px(13 + p1, -3 - l1, 3, 3, 'f'); head(5, -15 + (Math.sin(r * 2) > 0 ? 1 : 0), Math.sin(T * 0.9) > 0.2 ? 'closed' : 'happy'); break;
      }
      case 'post': { // upright against a trunk or the side of a card
        const r = c.t * 10, p1 = Math.round(Math.sin(r) * 3), p2 = Math.round(Math.sin(r + Math.PI) * 3);
        for (let t = 0; t < 12; t++) px(-9 - Math.round(t * 0.8), -5 - Math.round(t > 4 ? (t - 4) * (0.9 + Math.sin(T * 3) * 0.5) : 0), 2, 2, ring(t, 12));
        px(4, -24 + p2, 7, 3, farLeg); px(10, -25 + p2, 3, 3, 'f'); leg(-3, 1, 0, 1, -7); leg(-8, 0, 0, 0, -8); px(-9, -9, 7, 5, 'b');
        turned(-1, -14, -1.02, () => { px(-8, -5, 13, 1, 'b'); px(-10, -4, 18, 2, 'b'); px(-10, -2, 19, 5, 'b'); px(-9, 3, 17, 1, 'y'); pattern(-9, -5, 4); });
        px(5, -20 + p1, 7, 3, 'g'); px(11, -21 + p1, 3, 3, 'f'); head(-2, -32 + (Math.sin(r * 2) > 0 ? 1 : 0), Math.sin(T * 0.9) > 0.2 ? 'closed' : 'open'); break;
      }
      case 'roll': { // on its back, paws in the air
        const w = (f) => Math.round(Math.sin(T * 5 + f) * 1.6), s = Math.round(Math.sin(T * 2.2));
        for (let t = 0; t < 11; t++) px(-12 - t + s, -3 - Math.round(Math.sin(T * 4 - t * 0.5) * t * 0.22), 2, 2, ring(t, 11));
        [[-9, 0, 0], [-5, 1, 2], [1, 2, 3.4], [4, 0, 5]].forEach(([x, far, f]) => { px(x + s, -12 - w(f), 3, 6 + w(f), far === 1 ? farLeg : 'g'); px(x + s + (w(f + 1) > 0 ? 1 : 0), -14 - w(f), 3, 3, 'f'); });
        px(-10 + s, -8, 16, 1, 'y'); px(-12 + s, -7, 20, 2, 'c'); px(-12 + s, -5, 20, 3, 'b'); px(-10 + s, -2, 17, 2, 'b'); if (K.pattern !== 'none') { px(-7 + s, -3, 2, 3, 's'); px(-2 + s, -3, 2, 3, K.s2 ? 's2' : 's'); } head(5 + s, -10, Math.sin(T * 0.8) > -0.3 ? 'happy' : 'open'); break;
      }
      case 'sleep': case 'loaf': case 'perch': {
        const s = c.act === 'sleep', br = Math.sin(T * 1.7) > 0 ? 1 : 0;
        if (c.act === 'perch') { const k = Math.sin(T * 1.8); for (let t = 0; t < 12; t++) px(-12 + Math.round(Math.sin(t * 0.22) * k * 2.4 - (t < 3 ? 1 - t * 0.3 : 0)), -4 + t, 2, 2, ring(t, 12)); px(5, -2, 3, 6, 'g'); px(5, 3 + (Math.sin(T * 1.1) > 0.6 ? 1 : 0), 3, 2, 'f'); }
        px(-9, -9 - br, 16, 1 + br, 'b'); px(-11, -8, 20, 2, 'b'); px(-12, -6, 22, 5, 'b'); px(-11, -1, 20, 1, 'y'); pattern(-11, -9 - br, 4 + br);
        if (s) { for (let i = 0; i < 15; i++) px(-12 + i, -3 + (i > 11 ? -1 : 0), 2, 2, i > 11 ? 'T' : K.pattern === 'stripes' && i % 4 === 2 ? 's' : 't'); head(1, -11 + (c.peek > 0 ? -1 : 0), c.peek > 0 ? 'open' : 'closed'); }
        else if (c.act === 'loaf') { tail(-11, -2, 5, false, 1, 2); head(1 + look, -16, eyes); } else head(1 + look, -14, c.t % 9 > 6 ? 'closed' : eyes); break;
      }
      case 'held': {
        const sw = Math.round((c.swing || 0) * 4), k = Math.round(Math.sin(T * 7));
        for (let i = 0; i < 11; i++) px(4 + sw + Math.round(Math.sin(T * 5 + i * 0.5) * i * 0.18), -8 + i * 0.7, 2, 2, i > 8 ? 'T' : 't');
        px(-5 + sw, -6 + k, 3, 5, 'g'); px(-5 + sw, -1 + k, 3, 2, 'f'); px(2 + sw, -6 - k, 3, 5, 'g'); px(2 + sw, -1 - k, 3, 2, 'f');
        [[-4, -24, 9, 6], [-5, -19, 11, 8], [-5, -12, 11, 7]].forEach(([x, y, w, h], i) => px(x + Math.round((sw * i) / 2), y, w, h, 'b'));
        px(-2 + Math.round(sw / 2), -20, 5, 13, 'c'); px(-8, -23, 4, 3, 'g'); px(-9, -21, 3, 4, 'f'); px(5, -23, 4, 3, 'g'); px(7, -21, 3, 4, 'f'); head(-6, -33, eyes); break;
      }
      case 'turn': { // facing us for a moment while changing direction
        px(-1, -18, 2, 6, 't'); px(-1, -20, 2, 3, 'T'); for (const x of [-5, 2]) { px(x, -6, 3, 5, 'g'); px(x, -1, 3, 1, 'f'); } px(-5, -12, 10, 8, 'b'); px(-2, -10, 4, 6, 'c'); head(-6, -20, eyes); break;
      }
      default: { // sit, happy, groom, scritch, scared
        const sc = c.act === 'scared', it = c.act === 'scritch', w = Math.round(Math.sin(T * (c.act === 'happy' ? 6 : 2 * wag)) * 2), sh = sc ? Math.round(Math.sin(T * 40)) : 0;
        for (let i = 0; i < 9; i++) px(5 + i, -3 - Math.round(i > 4 ? (i - 4) * (1 + w * 0.35) : 0), 2, sc ? 4 : 2, i > 6 ? 'T' : K.pattern === 'stripes' && i % 4 === 2 ? 's' : 't');
        [[-4, -12, 9], [-5, -11, 11], [-6, -9, 13], [-7, -6, 15], [-7, -3, 15]].forEach(([x, y, ww]) => px(x + sh, y, ww, 3, 'b'));
        if (K.pattern === 'patches') { px(-7 + sh, -6, 4, 5, 's'); px(5 + sh, -9, 3, 4, 's2'); }
        px(-2 + sh, -11, 5, 8, 'c'); px(-5 + sh, -2, 4, 2, 'f'); if (!it) px(2 + sh, -2, 4, 2, 'f'); if (K.pattern === 'stripes') { px(-7 + sh, -7, 2, 2, 's'); if (!it) px(6 + sh, -7, 2, 2, 's'); }
        const lick = c.act === 'groom' && Math.sin(T * 7) > 0, j = it && Math.sin(T * 26) > 0 ? 1 : 0; head(-6 + sh + (it ? -2 : look), -21 + (sc ? 3 : 0) + (lick ? 1 : 0) + (it ? 1 + j : 0), c.act === 'groom' || it ? 'closed' : eyes);
        if (c.act === 'groom') { px(3, -12 - (lick ? 2 : 0), 3, 7, 'g'); px(3, -13 - (lick ? 2 : 0), 3, 2, 'f'); if (lick) px(1, -12, 2, 1, 'p'); }
        if (it) { px(4, -7, 5, 5, 'g'); px(7, -11 - j, 3, 6, 'g'); px(6 - j, -15 - j * 2, 3, 4, 'g'); px(5 - j, -17 - j * 2, 3, 3, 'f'); }
      }
    }
    this._finish(o.day ?? 1, o.rim); return this.canvas;
  }

  /** Light from above, shade below, a little fur texture, dark outline, night colours */
  _finish(day, rim) {
    const im = this.main.getImageData(0, 0, BW, BH), a = im.data, n = BW * BH, o = (this._o ||= new Uint8Array(n)), L = rgb((rim && this.coat.rim) || this.coat.line);
    for (let i = 0; i < n; i++) { const on = a[i * 4 + 3] > 110; o[i] = on ? 1 : 0; a[i * 4 + 3] = on ? 255 : 0; }
    this.mask = o; const nf = 0.7 + 0.3 * day;
    for (let y = 1; y < BH - 1; y++) for (let x = 1; x < BW - 1; x++) {
      const i = y * BW + x, q = i * 4;
      if (o[i]) {
        let f = 1; if (!o[i - BW]) f = 1.1; else if (!o[i + BW]) f = 0.82; else if (!o[i + 2 * BW]) f = 0.92;
        const v = noise(x, y, 3); if (v < 0.09) f *= 0.93; else if (v > 0.93) f *= 1.06;
        a[q] = Math.min(255, a[q] * f * nf * (nf < 1 ? 0.97 : 1)); a[q + 1] = Math.min(255, a[q + 1] * f * nf); a[q + 2] = Math.min(255, a[q + 2] * f * nf * (nf < 1 ? 1.12 : 1));
      } else if (o[i - 1] || o[i + 1] || o[i - BW] || o[i + BW]) { a[q] = L[0]; a[q + 1] = L[1]; a[q + 2] = L[2]; a[q + 3] = 255; }
    }
    this.main.putImageData(im, 0, 0);
  }
  /** Does a point (relative to the paws) touch the cat? slack = tolerance for fingers */
  hit(dx, dy, flip, slack = 3) {
    if (!this.mask) return false; const x = Math.round(OX + (flip ? -dx : dx)), y = Math.round(OY + dy);
    for (let j = -slack; j <= slack; j++) for (let i = -slack; i <= slack; i++) { const u = x + i, v = y + j; if (u >= 0 && v >= 0 && u < BW && v < BH && this.mask[v * BW + u]) return true; }
    return false;
  }
}
