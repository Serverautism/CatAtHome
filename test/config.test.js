import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize, layout, DEFAULTS } from '../src/config.js';
import { TEXT } from '../src/editor-text.js';
import { COATS } from '../src/coats.js';
import { ENVIRONMENTS } from '../src/environments.js';
import { HOUSES } from '../src/houses.js';

test('roaming is off by default', () => assert.equal(normalize({}).roam, false));
test('an unknown cat gives a helpful message', () => assert.throws(() => normalize({ cat: 'dog' }), /cat "dog" unknown.*orange/));
test('numbers are limited, single entries become lists', () => { const c = normalize({ fps: 500, sleep_from: 'x', house_lights: 'light.a' }); assert.equal(c.fps, 60); assert.equal(c.sleep_from, 22); assert.deepEqual(c.house_lights, ['light.a']); });
test('the layout fits small and large cards', () => { for (const [w, h] of [[160, 56], [374, 184], [500, 120], [900, 400], [1200, 700]]) { const L = layout(w, h, normalize({})); assert.ok(L.gy > 10 && L.gy < L.h && L.s >= 2, JSON.stringify(L)); } });
test('every option and choice is translated in every language', () => { for (const [l, t] of Object.entries(TEXT)) { for (const k of [...Object.keys(COATS), ...Object.keys(ENVIRONMENTS), ...Object.keys(HOUSES), 'none', 'auto', 'spring', 'summer', 'autumn', 'winter']) assert.ok(t.o[k], `${l} ${k}`); for (const k of Object.keys(DEFAULTS)) if (k !== 'fps') assert.ok(t[k], `${l} ${k}`); assert.deepEqual(Object.keys(t.help).sort(), Object.keys(TEXT.en.help).sort()); } });
