import test from 'node:test';
import assert from 'node:assert/strict';
import { World, sink } from '../src/world.js';
const DT = 1 / 30, env = (o = {}) => ({ night: false, r: 0, ...o });
const card = (key, x1, x2, y, h = 28) => ({ key, x1, x2, y, bottom: y + h });
const CARDS = [card('a', 6, 80, 130), card('b', 96, 180, 130), card('c', 6, 180, 162), card('d', 6, 180, 260), card('e', 200, 380, 10)];
const make = (roam) => { const w = new World({ roam, toys: true }); w.setHome(186, 66, 162, 80); if (roam) w.setSurfaces(CARDS, { x1: 0, x2: 386, y2: 330 }); return w; };
const run = (w, s, e, each) => { for (let i = 0; i < s * 30; i++) { w.step(DT, e); each?.(w, i); } };
const sane = (w) => { const c = w.cat; assert.ok(Number.isFinite(c.x) && Number.isFinite(c.y) && Number.isFinite(c.angle), 'no position'); if (!c.air && !c.held) { assert.ok(c.x >= c.surf.x1 - 7 && c.x <= c.surf.x2 + 7, `stands in mid-air: ${c.x} ${c.surf.key} ${c.act}`); assert.equal(c.y, c.surf.y); assert.equal(c.over, !c.surf.home); } };

test('without roaming it stays home for 2 hours', () => { const w = make(false), acts = new Set(); run(w, 7200, env(), (q) => { sane(q); assert.equal(q.cat.over, false); acts.add(q.cat.act); }); for (const a of ['post', 'roll', 'scritch', 'bat', 'stalk']) assert.ok(acts.has(a), 'never seen: ' + a); });
test('with roaming it visits every card and never stands in mid-air', () => { const w = make(true), seen = new Set(), acts = new Set(); run(w, 14400, env(), (q) => { sane(q); seen.add(q.cat.surf.key); acts.add(q.cat.act); }); assert.deepEqual([...seen].sort(), ['a', 'b', 'c', 'd', 'e', 'home']); for (const a of ['walk', 'trot', 'run', 'jump', 'peer', 'turn', 'claw', 'post', 'perch', 'roll', 'scritch', 'stalk', 'bat', 'sit', 'groom', 'loaf', 'land']) assert.ok(acts.has(a), 'never seen: ' + a); });
test('jumping down points the nose down, jumping up points it up', () => {
  const w = make(true), go = (from, to) => { const s = w.surfaces.find((q) => q.key === from), t = w.surfaces.find((q) => q.key === to), c = w.cat; Object.assign(c, { surf: s, x: 60, y: s.y, over: true, air: false, angle: 0 }); let lo = 0, hi = 0, done = false; w.gen = (function* () { yield* w.jump(t, 60); done = true; })(); for (let i = 0; i < 200 && !done; i++) { w.step(1 / 60, env()); lo = Math.min(lo, c.angle); hi = Math.max(hi, c.angle); } assert.equal(c.surf.key, to); return [lo, hi]; };
  const [, down] = go('c', 'd'), [up] = go('d', 'c'); assert.ok(down > 0.9, 'down ' + down); assert.ok(up < -0.9, 'up ' + up);
});
test('the bowl calls it back from anywhere and it eats up', () => { for (let i = 0; i < 60; i++) { const w = make(true); run(w, 40 + i * 7, env()); w.feed(); let ate = false; run(w, 30, env(), (q) => { sane(q); ate ||= q.cat.act === 'eat' && q.cat.surf.home; }); assert.ok(ate, 'run ' + i); assert.equal(w.food, 0); } });
test('picked up and dropped anywhere it always lands on a card', () => { const w = make(true); for (let i = 0; i < 300; i++) { run(w, 1 + (i % 4), env()); w.grab(); w.dragTo(Math.random() * 400 - 10, Math.random() * 360 - 20); run(w, 0.3, env()); w.drop(false); run(w, 4, env(), sane); } });
test('released above the home card it is home again', () => { const w = make(true); run(w, 50, env()); w.grab(); w.dragTo(90, 30); w.drop(true); run(w, 1, env()); assert.equal(w.cat.surf.home, true); assert.equal(w.cat.over, false); });
test('at night it goes home and sleeps, in the morning it wakes up', () => { for (let i = 0; i < 40; i++) { const w = make(true); run(w, 30 + i * 5, env()); run(w, 40, env({ night: true }), sane); assert.equal(w.cat.act, 'sleep'); assert.equal(w.cat.surf.home, true); w.pet(); assert.equal(w.cat.act, 'sleep'); assert.ok(w.cat.peek > 0); run(w, 4, env()); assert.notEqual(w.cat.act, 'sleep'); } });
test('if its card disappears it falls onto the next one', () => { for (let i = 0; i < 40; i++) { const w = make(true); run(w, 60 + i * 9, env()); if (w.cat.surf.home) continue; w.setSurfaces(CARDS.filter((c) => c.key !== w.cat.surf.key), w.bounds); run(w, 6, env(), sane); assert.ok(w.surfaces.includes(w.cat.surf)); } });
test('petting gives hearts and never interrupts a jump', () => { const w = make(true); for (let i = 0; i < 4000; i++) { w.step(DT, env()); if (i % 37 === 0) { w.pet(); assert.ok(w.hearts.length); } sane(w); } });

/* Cards with rounded corners: r = 14 scene pixels, the cat may stand 18 pixels away from each end */
const round = (key, e1, e2, y, h = 28) => ({ key, e1, e2, r: 14, x1: e1 + 18, x2: e2 - 18, y, bottom: y + h });
const ROUND = [round('a', 0, 86, 130), round('b', 90, 186, 130), round('c', 0, 186, 162), round('d', 0, 186, 260), round('e', 194, 386, 10), round('f', 194, 386, 42)];
const makeRound = () => { const w = new World({ roam: true, toys: true }); w.setHome(186, 66, 162, 80); w.setSurfaces(ROUND, { x1: 0, x2: 386, y2: 330 }); return w; };
test('on rounded cards all paws stay on the flat part, also right before a jump', () => {
  const w = makeRound(), seen = new Set(); run(w, 7200, env(), (q) => { const c = q.cat; seen.add(c.surf.key); if (c.air || c.held || c.surf.home) return; assert.ok(sink(c.surf, c.x - 10) < 1.6 && sink(c.surf, c.x + 10) < 1.6, `paw in mid-air: ${c.surf.key} ${c.x} ${c.act}`); }); assert.equal(seen.size, 7);
});
test('the mouse climbs out, runs and is gone again: digs in or falls off the card', () => {
  const w = makeRound(), seen = new Set(), ends = new Set(); let last = null; run(w, 14400, env(), (q) => { const m = q.mouse; if (m) { seen.add(m.st); assert.ok(Number.isFinite(m.x) && Number.isFinite(m.y)); if (!last) assert.equal(m.st, 'emerge'); last = m.st; } else { if (last) ends.add(last); last = null; } });
  for (const s of ['emerge', 'nibble', 'run', 'held', 'fall', 'dive']) assert.ok(seen.has(s), 'never seen: ' + s); assert.deepEqual([...ends].sort(), ['dive', 'fall']);
});
test('yarn rolls off the rounded corner and never hangs there', () => { const w = makeRound(), s = w.surfaces.find((q) => q.key === 'd'); for (const x of [2, 5, 8]) { w.ball = { x, y: s.y - 12, vx: 0, vy: 0, r: 0, surf: null, age: 0 }; w.cat.surf = s; w.cat.over = true; let n = 0; while (w.ball && n++ < 400) w._ball(DT); assert.equal(w.ball, null, 'hangs at ' + x); } });
test('pressing throws the yarn at home, on a card and at night, then it goes back to sleep', () => {
  for (let i = 0; i < 60; i++) { const w = makeRound(); run(w, 20 + i * 5, env()); w.attend(); run(w, 1.2, env()); w.toss(); let ball = false, bat = false; run(w, 14, env(), (q) => { sane(q); ball ||= !!q.ball; bat ||= ['bat', 'roll'].includes(q.cat.act); }); assert.ok(ball, 'no yarn'); }
  const w = make(false); run(w, 30, env({ night: true })); assert.equal(w.cat.act, 'sleep'); w.toss(); let bat = false; run(w, 25, env({ night: true }), (q) => { bat ||= q.cat.act === 'bat'; }); assert.ok(bat); run(w, 30, env({ night: true })); assert.equal(w.cat.act, 'sleep');
});
test('if the meal is interrupted it finishes the rest later', () => { for (let i = 0; i < 30; i++) { const w = make(false); w.feed(); let n = 0; while (w.cat.act !== 'eat' && n++ < 900) w.step(DT, env()); run(w, 1.5, env()); const left = w.food; assert.ok(left > 0.3 && left < 1); w.pet(); run(w, 0.5, env()); assert.equal(w.food, left); run(w, 25, env()); assert.equal(w.food, 0); } });
test('mice also show up on other cards and the cat runs there', () => {
  let far = 0, near = 0, caught = 0, follow = 0; for (let i = 0; i < 400; i++) { const w = makeRound(); run(w, 12 + (i % 40), env()); if (w.cat.air) continue; w.mouse = null; const from = w.cat.surf; w.start(w.hunt(true)); w.step(DT, env()); const m = w.mouse; if (!m) continue; const s = m.surf; if (s === from) { near++; continue; } far++;
    let there = false; const seen = new Set(); run(w, 16, env(), (q) => { sane(q); if (q.mouse === m) seen.add(m.st); if (q.cat.surf === s && !q.cat.air && q.mouse === m) there = true; if (there && m.surf && m.surf !== s && q.cat.surf === m.surf) follow++; }); if (there) caught++; }
  assert.ok(far > 300 && near < 20, `${far} far, ${near} near`); assert.ok(caught / far > 0.97, `arrived ${caught} of ${far}`); assert.ok(follow > 0, 'never follows');
});
