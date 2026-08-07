export const HD_PLANETS = [
  'sun',
  'earth',
  'moon',
  'northNode',
  'southNode',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto'
] as const;

export type HDPlanet = typeof HD_PLANETS[number];

export type HDCenter =
  | 'head'
  | 'ajna'
  | 'throat'
  | 'g'
  | 'heart'
  | 'sacral'
  | 'solar'
  | 'spleen'
  | 'root';

export interface HDChannel {
  gates: readonly [number, number];
  centers: readonly [HDCenter, HDCenter];
}

export const HD_CENTERS: readonly HDCenter[] = [
  'head',
  'ajna',
  'throat',
  'g',
  'heart',
  'sacral',
  'solar',
  'spleen',
  'root'
];

export const GATE_ORDER: readonly number[] = [
  25, 17, 21, 51, 42, 3,
  27, 24, 2, 23, 8, 20,
  16, 35, 45, 12, 15, 52,
  39, 53, 62, 56, 31, 33,
  7, 4, 29, 59, 40, 64,
  47, 6, 46, 18, 48, 57,
  32, 50, 28, 44, 1, 43,
  14, 34, 9, 5, 26, 11,
  10, 58, 38, 54, 61, 60,
  41, 19, 13, 49, 30, 55,
  37, 63, 22, 36
];

export const GATE_WHEEL_OFFSET = 358.25;
export const GATE_WIDTH = 360 / 64;
export const LINE_WIDTH = GATE_WIDTH / 6;

// Rave Mandala gate order only; interpretive descriptions are intentionally
// excluded from this calculator and must be sourced separately.
export const GATE_CENTERS: Readonly<Record<number, HDCenter>> = {
  1: 'g',
  2: 'g',
  3: 'sacral',
  4: 'ajna',
  5: 'sacral',
  6: 'solar',
  7: 'g',
  8: 'throat',
  9: 'sacral',
  10: 'g',
  11: 'ajna',
  12: 'throat',
 13: 'g',
  14: 'sacral',
  15: 'g',
  16: 'throat',
  17: 'ajna',
  18: 'spleen',
  19: 'root',
  20: 'throat',
  21: 'heart',
  22: 'solar',
  23: 'throat',
  24: 'ajna',
  25: 'g',
  26: 'heart',
  27: 'sacral',
  28: 'spleen',
  29: 'sacral',
  30: 'solar',
  31: 'throat',
  32: 'spleen',
  33: 'throat',
  34: 'sacral',
  35: 'throat',
  36: 'solar',
  37: 'solar',
  38: 'root',
  39: 'root',
  40: 'heart',
  41: 'root',
  42: 'sacral',
  43: 'ajna',
  44: 'spleen',
  45: 'throat',
  46: 'g',
  47: 'ajna',
  48: 'spleen',
  49: 'solar',
  50: 'spleen',
  51: 'heart',
  52: 'root',
  53: 'root',
  54: 'root',
  55: 'solar',
  56: 'throat',
  57: 'spleen',
  58: 'root',
  59: 'sacral',
  60: 'root',
  61: 'head',
  62: 'throat',
  63: 'head',
  64: 'head'
};

export const HD_CHANNELS: readonly HDChannel[] = [
  { gates: [1, 8], centers: ['g', 'throat'] },
  { gates: [2, 14], centers: ['g', 'sacral'] },
  { gates: [3, 60], centers: ['sacral', 'root'] },
  { gates: [4, 63], centers: ['ajna', 'head'] },
  { gates: [5, 15], centers: ['sacral', 'g'] },
  { gates: [6, 59], centers: ['solar', 'sacral'] },
  { gates: [7, 31], centers: ['g', 'throat'] },
  { gates: [9, 52], centers: ['sacral', 'root'] },
  { gates: [10, 20], centers: ['g', 'throat'] },
  { gates: [10, 34], centers: ['g', 'sacral'] },
  { gates: [10, 57], centers: ['g', 'spleen'] },
  { gates: [11, 56], centers: ['ajna', 'throat'] },
  { gates: [12, 22], centers: ['throat', 'solar'] },
  { gates: [13, 33], centers: ['g', 'throat'] },
  { gates: [16, 48], centers: ['throat', 'spleen'] },
  { gates: [17, 62], centers: ['ajna', 'throat'] },
  { gates: [18, 58], centers: ['spleen', 'root'] },
  { gates: [19, 49], centers: ['root', 'solar'] },
  { gates: [20, 34], centers: ['throat', 'sacral'] },
  { gates: [20, 57], centers: ['throat', 'spleen'] },
  { gates: [21, 45], centers: ['heart', 'throat'] },
  { gates: [23, 43], centers: ['throat', 'ajna'] },
  { gates: [24, 61], centers: ['ajna', 'head'] },
  { gates: [25, 51], centers: ['g', 'heart'] },
  { gates: [26, 44], centers: ['heart', 'spleen'] },
  { gates: [27, 50], centers: ['sacral', 'spleen'] },
  { gates: [28, 38], centers: ['spleen', 'root'] },
  { gates: [29, 46], centers: ['sacral', 'g'] },
  { gates: [30, 41], centers: ['solar', 'root'] },
  { gates: [32, 54], centers: ['spleen', 'root'] },
  { gates: [34, 57], centers: ['sacral', 'spleen'] },
  { gates: [35, 36], centers: ['throat', 'solar'] },
  { gates: [37, 40], centers: ['solar', 'heart'] },
  { gates: [39, 55], centers: ['root', 'solar'] },
  { gates: [42, 53], centers: ['sacral', 'root'] },
  { gates: [47, 64], centers: ['ajna', 'head'] }
];
