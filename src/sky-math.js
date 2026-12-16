// Pure maths for sun, moon and time of day (testable without a browser)
import { clamp } from './util.js';

const DAY = 864e5;
export const SYNODIC = 29.530588853;

/** Moon phase 0..1: 0 = new moon, 0.5 = full moon */
export const moonPhase = (ms) => {
  const days = (ms - Date.UTC(2000, 0, 6, 18, 14)) / DAY;
  return (((days / SYNODIC) % 1) + 1) % 1;
};

/**
 * How far along is the day or the night? Derived from the next sunrise and sunset.
 * @returns {{up:boolean, p:number}} up = sun above the horizon, p = 0 (rise) .. 1 (set)
 */
export const dayProgress = (now, nextRising, nextSetting) => {
  if (!nextRising || !nextSetting) return { up: true, p: 0.5 };
  if (nextSetting < nextRising) { // daytime
    const rise = nextRising - DAY;
    return { up: true, p: clamp((now - rise) / Math.max(1, nextSetting - rise), 0, 1) };
  }
  const set = nextSetting - DAY; // night
  return { up: false, p: clamp((now - set) / Math.max(1, nextRising - set), 0, 1) };
};

/** Height of the sun in the picture, 0 = horizon, 1 = highest point in summer. It stays low in winter. */
export const sunHeight = (elevation) => Math.pow(clamp(elevation, 0, 65) / 65, 0.62);

/** Sleeping time, also across midnight */
export const isSleepTime = (hour, from, to) =>
  from === to ? false : from > to ? hour >= from || hour < to : hour >= from && hour < to;

/** Light: day 0..1, low = twilight 0..1, morning = sunrise instead of sunset */
export const light = (elevation, up, p) => ({
  day: clamp((elevation + 6) / 12, 0, 1),
  low: clamp(1 - Math.abs(elevation - 1) / 8.5, 0, 1),
  morning: up ? p < 0.5 : p > 0.5,
});
export const season = (ms, latitude = 50) => {
  const m = (new Date(ms).getMonth() + (latitude < 0 ? 6 : 0)) % 12;
  return m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
};
