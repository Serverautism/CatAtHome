import test from 'node:test';
import assert from 'node:assert/strict';
import { dayProgress, sunHeight, isSleepTime, moonPhase, light, season } from '../src/sky-math.js';
const t = (s) => Date.parse(s);

test('the sun moves from sunrise (0) to sunset (1)', () => {
  const rise = t('2026-12-17T08:17:00+01:00'), set = t('2026-12-16T16:12:00+01:00');
  const a = dayProgress(t('2026-12-16T08:20:00+01:00'), rise, set), n = dayProgress(t('2026-12-16T12:14:30+01:00'), rise, set), z = dayProgress(t('2026-12-16T16:10:00+01:00'), rise, set);
  assert.ok(a.up && a.p < 0.02); assert.ok(Math.abs(n.p - 0.5) < 0.01); assert.ok(z.up && z.p > 0.98);
});
test('at night the moon travels', () => { const r = dayProgress(t('2026-12-17T00:14:30+01:00'), t('2026-12-17T08:17:00+01:00'), t('2026-12-17T16:12:00+01:00')); assert.equal(r.up, false); assert.ok(Math.abs(r.p - 0.5) < 0.01); });
test('without sun data there is a usable default', () => assert.deepEqual(dayProgress(1, NaN, NaN), { up: true, p: 0.5 }));
test('the winter sun stays lower than the summer sun', () => { assert.ok(sunHeight(15.6) < 0.5 && sunHeight(62) > 0.95 && sunHeight(0) === 0); });
test('sunrise and sunset are told apart', () => { assert.equal(light(1, true, 0.02).morning, true); assert.equal(light(1, true, 0.98).morning, false); assert.equal(light(-2, false, 0.02).morning, false); assert.equal(light(-2, false, 0.98).morning, true); });
test('sleeping time across midnight', () => { for (const [h, v] of [[21.9, false], [22, true], [3, true], [7, false], [12, false]]) assert.equal(isSleepTime(h, 22, 7), v); assert.equal(isSleepTime(3, 5, 5), false); });
test('moon phase: known full moon and new moon', () => { assert.ok(Math.abs(moonPhase(t('2026-01-03T10:03:00Z')) - 0.5) < 0.03); const n = moonPhase(t('2026-01-18T19:52:00Z')); assert.ok(n < 0.03 || n > 0.97); });
test('seasons are flipped in the southern hemisphere', () => { assert.equal(season(t('2026-12-16T12:00:00Z'), 51), 'winter'); assert.equal(season(t('2026-12-16T12:00:00Z'), -33), 'summer'); });
