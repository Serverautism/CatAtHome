// Weather states of Home Assistant: c clouds, g greyness, r rain, n snow, f fog, l lightning, w storm
export const WEATHER = {
  sunny: { c: 1, g: 0 }, 'clear-night': { c: 0, g: 0 }, partlycloudy: { c: 4, g: 0.14 }, cloudy: { c: 9, g: 0.6 },
  rainy: { c: 8, g: 0.65, r: 55 }, pouring: { c: 10, g: 0.8, r: 130 }, snowy: { c: 7, g: 0.6, n: 60 },
  'snowy-rainy': { c: 8, g: 0.65, n: 30, r: 30 }, hail: { c: 9, g: 0.7, n: 45, r: 20 }, fog: { c: 3, g: 0.65, f: 1 },
  lightning: { c: 9, g: 0.85, l: 1 }, 'lightning-rainy': { c: 10, g: 0.85, r: 90, l: 1 },
  windy: { c: 4, g: 0.2, w: 1 }, 'windy-variant': { c: 7, g: 0.45, w: 1 }, exceptional: { c: 6, g: 0.5 },
};
