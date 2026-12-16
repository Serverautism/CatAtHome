// Card options: defaults, checks, layout
import { COATS } from './coats.js';
import { ENVIRONMENTS } from './environments.js';
import { HOUSES } from './houses.js';

export const DEFAULTS = {
  entity: '', sun: 'sun.sun', cat: 'orange', environment: 'meadow', house: 'cottage',
  house_lights: [], house_heating: [], roam: false, toys: true, sleep_from: 22, sleep_to: 7,
  pixel_size: 0, ground_height: 0, height: 0, fps: 30, shade: true, season: 'auto',
};
const one = (v, list, name) => {
  if (!(v in list)) throw new Error(`Cat at Home: ${name} "${v}" unknown. Possible: ${Object.keys(list).join(', ')}`);
  return v;
};
const num = (v, a, b, d) => (Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Number(v))) : d);
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);

export const normalize = (raw) => {
  if (!raw || typeof raw !== 'object') throw new Error('Cat at Home: configuration missing');
  const c = { ...DEFAULTS, ...raw };
  one(c.cat, COATS, 'cat');
  one(c.environment, ENVIRONMENTS, 'environment');
  one(c.house, { ...HOUSES, none: 1 }, 'house');
  c.house_lights = list(c.house_lights);
  c.house_heating = list(c.house_heating);
  c.pixel_size = num(c.pixel_size, 0, 6, 0);
  c.ground_height = num(c.ground_height, 0, 400, 0);
  c.height = num(c.height, 0, 1200, 0);
  c.fps = num(c.fps, 5, 60, 30);
  c.sleep_from = num(c.sleep_from, 0, 24, 22) % 24;
  c.sleep_to = num(c.sleep_to, 0, 24, 7) % 24;
  return c;
};
/** Size of one scene pixel and height of the ground, matching the card height */
export const layout = (w, h, c) => {
  const s = c.pixel_size || (h < 300 ? 2 : h < 460 ? 3 : 4);
  const ground = c.ground_height || Math.max(10, Math.min(56, h * 0.29));
  return { s, w: Math.ceil(w / s), h: Math.ceil(h / s), gy: Math.ceil(h / s) - Math.max(4, Math.round(ground / s)) };
};
