import test from 'node:test';
import assert from 'node:assert/strict';
import { GAITS, stride, paw, leap, pitch } from '../src/gait.js';
import { World } from '../src/world.js';

test('planted paws never slide: they move back exactly as fast as the body moves forwards', () => {
  for (const [name, g] of Object.entries(GAITS)) { const d = 0.001; for (let p = 0; p < g.beta - 0.01; p += 0.01) { const a = paw(g, p), b = paw(g, p + d); assert.ok(a.planted && b.planted); assert.ok(Math.abs(b.dx - a.dx + stride(g) * d) < 1e-9, name); } }
});
test('lifted paws swing forwards', () => { for (const g of Object.values(GAITS)) { const a = paw(g, g.beta + 0.02), b = paw(g, 0.98); assert.ok(b.dx > a.dx && paw(g, (1 + g.beta) / 2).lift > 1); } });
test('in the world a planted paw stays on one spot in both directions', () => {
  for (const goal of [150, 20]) {
    const w = new World({}); w.setHome(186, 66, 162, 60); w.cat.x = 90; w.cat.dir = goal > 90 ? 1 : -1; w.start(w.walk(goal)); let last = null, n = 0;
    for (let i = 0; i < 90; i++) { w.step(1 / 60, { night: false, r: 0 }); const c = w.cat; if (c.act !== 'walk') break; const p = paw(GAITS.walk, c.gait), spot = c.x + c.dir * p.dx; if (last !== null && p.planted && last.planted) { assert.ok(Math.abs(spot - last.spot) < 1e-6); n++; } last = { spot, planted: p.planted }; }
    assert.ok(n > 20);
  }
});
test('jump: starts and lands exactly, nose up when rising and down when falling', () => {
  for (const [a, b] of [[200, 100], [100, 200], [100, 100], [100, 340]]) { const L = leap(a, b, 8); assert.ok(Math.abs(L.y(0) - a) < 1e-6 && Math.abs(L.y(L.T) - b) < 1e-6); assert.ok(L.T > 0.2 && L.T < 1.2, String(L.T)); assert.ok(pitch(0, L.vy(0)) < 0 && pitch(0, L.vy(L.T)) > 0); }
  assert.ok(pitch(150, -60) > -0.5 && pitch(0, 200) > 1.1);
});
