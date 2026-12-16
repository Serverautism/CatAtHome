/*
 * Cat models. Keys:
 *  b fur, s pattern, w muzzle, c chest, f paws, t tail, T tail tip, a ears, y belly, g legs, p nose, i inner ear
 *  iris: coloured eyes if set. line: outline. rim: lighter outline on dark cards. pattern: stripes | patches | none
 */
const make = (o) => ({
  s: o.b, w: o.b, p: '#ef8f8f', i: '#f7b9a6', e: '#2a1a12', h: '#ffffff', line: '#4a2a17', pattern: 'none', ...o,
  c: o.c ?? o.w ?? o.b, f: o.f ?? o.w ?? o.b, t: o.t ?? o.b, T: o.T ?? o.w ?? o.b, a: o.a ?? o.b, y: o.y ?? o.w ?? o.b, g: o.g ?? o.b,
});
export const COATS = {
  orange: make({ b: '#f29a45', s: '#cf7224', w: '#fff1dc', pattern: 'stripes' }),
  grey: make({ b: '#9aa3b2', s: '#69728a', w: '#eef1f6', line: '#2f3547', pattern: 'stripes', iris: '#8fd08a' }),
  brown: make({ b: '#a9825c', s: '#6d4c31', w: '#ecdcc4', line: '#3a2618', pattern: 'stripes', iris: '#d9c45a' }),
  black: make({ b: '#3c3f4e', s: '#31333f', w: '#4b4e60', p: '#8d6f78', i: '#75606c', line: '#14151c', rim: '#6d7288', iris: '#f2cf4a' }),
  tuxedo: make({ b: '#3a3d4b', s: '#31333f', w: '#f6f6f4', i: '#8a6f7b', line: '#14151c', rim: '#6d7288', iris: '#9bd66d' }),
  white: make({ b: '#f5f2ec', s: '#e4ddd1', w: '#ffffff', line: '#7b7280', iris: '#6fb6ea' }),
  calico: make({ b: '#fbf3e6', s: '#ee9440', s2: '#3f3d48', w: '#ffffff', line: '#4a3428', pattern: 'patches', a: '#ee9440', t: '#3f3d48', T: '#ee9440', iris: '#8fca6a' }),
  siamese: make({ b: '#eadcc4', s: '#d8c5a6', w: '#5a4339', a: '#5a4339', t: '#5a4339', T: '#4a362e', g: '#6a5044', f: '#4a362e', c: '#f5ecdb', y: '#f3e9d7', p: '#3a2822', i: '#8b6a5d', line: '#33231d', iris: '#62b4ee' }),
};
