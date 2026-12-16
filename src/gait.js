// Leg movement as pure maths. A planted paw moves backwards exactly as fast as the body moves forwards, so feet never slide.
export const GAITS = {
  //        reach  stance  lift   phase offsets: hind near, hind far, front far, front near
  walk: { A: 2.7, beta: 0.64, lift: 2, phase: [0, 0.5, 0.75, 0.25] },
  trot: { A: 3.4, beta: 0.52, lift: 2.4, phase: [0, 0.5, 0, 0.5] },
  run: { A: 5.4, beta: 0.36, lift: 3, phase: [0, 0.1, 0.55, 0.44] },
  stalk: { A: 2.2, beta: 0.72, lift: 1.2, phase: [0, 0.5, 0.75, 0.25] },
};
/** Distance covered during one full cycle */
export const stride = (g) => (2 * g.A) / g.beta;

/** Paw position relative to the hip for a phase 0..1: dx forwards, lift upwards */
export const paw = (g, phase) => {
  const p = ((phase % 1) + 1) % 1;
  if (p < g.beta) return { dx: g.A - (2 * g.A * p) / g.beta, lift: 0, planted: true };
  const q = (p - g.beta) / (1 - g.beta);
  return { dx: -g.A + 2 * g.A * (q * q * (3 - 2 * q)), lift: Math.sin(Math.PI * q) * g.lift, planted: false };
};

/** Ballistic jump from height y0 to y1 (y grows downwards). Returns duration and position/velocity over time. */
export const leap = (y0, y1, hop, gravity = 640) => {
  const top = Math.min(y0, y1) - hop, t1 = Math.sqrt((2 * (y0 - top)) / gravity), t2 = Math.sqrt((2 * (y1 - top)) / gravity);
  const tilt = (h) => Math.min(1.22, 0.2 + h / 42); // small hops tilt the body only a little
  return { T: t1 + t2, up: tilt(y0 - top), down: tilt(y1 - top), y: (t) => top + 0.5 * gravity * (t - t1) ** 2, vy: (t) => gravity * (t - t1) };
};
/** Body angle in flight: nose up while rising, nose down while falling, level for long flat jumps */
export const pitch = (vx, vy, up = 1.22, down = 1.22) => Math.max(-up, Math.min(down, Math.atan2(vy, Math.max(12, Math.abs(vx)))));

/** Distance between the cat and the middle of the bowl while eating */
export const BOWL = 13;
