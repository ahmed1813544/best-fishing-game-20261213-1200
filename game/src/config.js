// Golden Hour Angler — data tables: species, spots, gear and times of day.
// Every name, colour and number here is original to this game.

export const DAY_LENGTH_SEC = 210; // one fishing day, in real seconds of play

export const TIMES = [
  { id: 'dawn', label: 'Dawn', from: 0.0, skyTop: '#2e4a7a', skyMid: '#e8907c', skyBot: '#f7c873', sun: '#ffd9a0', water: '#3f6d8e' },
  { id: 'morning', label: 'Morning', from: 0.25, skyTop: '#7ec0ee', skyMid: '#bfe3f2', skyBot: '#fdf3c4', sun: '#fff3b0', water: '#4a90b8' },
  { id: 'noon', label: 'Noon', from: 0.5, skyTop: '#4a9fd8', skyMid: '#9fd4ef', skyBot: '#e8f6ff', sun: '#fffbe0', water: '#3f88b0' },
  { id: 'dusk', label: 'Dusk', from: 0.75, skyTop: '#3a2d5e', skyMid: '#c65f6e', skyBot: '#f2a65e', sun: '#ff9e57', water: '#54486e' },
];

export function timeFor(clock) {
  let cur = TIMES[0];
  for (const t of TIMES) if (clock >= t.from) cur = t;
  return cur;
}

export const SPOTS = [
  {
    id: 'reed', name: 'Reed Bank', depth: 'Shallow', blurb: 'Warm shallows, reeds and dragonflies. Easy bites, smaller fish.',
    depthFactor: 0.8, biteSpeed: 0.8, x: 0,
  },
  {
    id: 'deep', name: 'Deep Hole', depth: 'Deep', blurb: 'A cold dark hole off the old pier. Slow bites, heavy fish.',
    depthFactor: 1.35, biteSpeed: 1.35, x: 1,
  },
  {
    id: 'pier', name: 'Old Pier', depth: 'Mixed', blurb: 'Pilings and shade. The picky ones hide here.',
    depthFactor: 1.0, biteSpeed: 1.0, x: 2,
  },
];

export const SPECIES = [
  { id: 'bluegill', name: 'Sunny Bluegill', color: '#e8a13c', belly: '#f7d774', minKg: 0.1, maxKg: 0.5, valuePerKg: 14, fight: 0.25, size: 52, pattern: 'bands', spots: ['reed', 'pier'], times: ['dawn', 'morning', 'noon'], baits: ['worm', 'fly'], rarity: 'Common' },
  { id: 'shiner', name: 'Silver Shiner', color: '#c8d4dc', belly: '#f2f6f8', minKg: 0.05, maxKg: 0.3, valuePerKg: 18, fight: 0.2, size: 44, pattern: 'plain', spots: ['reed', 'pier'], times: ['morning', 'noon'], baits: ['fly', 'worm'], rarity: 'Common' },
  { id: 'perch', name: 'Speckled Perch', color: '#7fae4e', belly: '#d9e8a8', minKg: 0.3, maxKg: 1.1, valuePerKg: 22, fight: 0.45, size: 66, pattern: 'spots', spots: ['reed', 'deep', 'pier'], times: ['morning', 'noon', 'dusk'], baits: ['worm', 'spinner'], rarity: 'Common' },
  { id: 'carp', name: 'Golden Carp', color: '#d99a2b', belly: '#f2cf7e', minKg: 0.8, maxKg: 3.2, valuePerKg: 16, fight: 0.5, size: 92, pattern: 'plain', spots: ['reed', 'deep'], times: ['dawn', 'morning', 'dusk'], baits: ['worm', 'stinkbait'], rarity: 'Common' },
  { id: 'bass', name: 'Emerald Bass', color: '#3f7d4a', belly: '#cfe8b0', minKg: 0.6, maxKg: 2.6, valuePerKg: 30, fight: 0.7, size: 84, pattern: 'bands', spots: ['pier', 'deep'], times: ['dawn', 'dusk'], baits: ['spinner', 'worm'], rarity: 'Uncommon' },
  { id: 'catfish', name: 'Whisker Catfish', color: '#5e6b7a', belly: '#c9d2da', minKg: 1.2, maxKg: 5.5, valuePerKg: 20, fight: 0.65, size: 110, pattern: 'spots', spots: ['deep'], times: ['dusk', 'dawn'], baits: ['stinkbait', 'worm'], rarity: 'Uncommon' },
  { id: 'koi', name: 'Crimson Koi', color: '#d94f30', belly: '#f7b98a', minKg: 0.9, maxKg: 3.0, valuePerKg: 45, fight: 0.55, size: 88, pattern: 'spots', spots: ['reed', 'pier'], times: ['dusk', 'dawn'], baits: ['fly', 'spinner'], rarity: 'Rare' },
  { id: 'eel', name: 'Moonlit Eel', color: '#6a5a8e', belly: '#b9aed6', minKg: 0.7, maxKg: 2.2, valuePerKg: 55, fight: 0.85, size: 120, pattern: 'bands', spots: ['deep'], times: ['dusk'], baits: ['stinkbait'], rarity: 'Rare' },
];

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Rod', price: 0, cast: 0.55, line: 62, reel: 46, blurb: 'Grandad\u2019s old rod. Short casts, forgiving line.' },
  { id: 'carbon', name: 'Carbon Rod', price: 45, cast: 0.8, line: 82, reel: 62, blurb: 'Light, stiff, far casts. Holds bigger fish.' },
  { id: 'titan', name: 'Titan Rod', price: 130, cast: 1.0, line: 100, reel: 80, blurb: 'A tournament rod. Casts to the far bank.' },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', price: 0, blurb: 'The honest classic. Everything nibbles.' },
  { id: 'spinner', name: 'Spinner', price: 8, blurb: 'Flash and wobble. Bass and perch cannot resist.' },
  { id: 'fly', name: 'Dry Fly', price: 12, blurb: 'Floats like a mayfly. Koi and shiners rise for it.' },
  { id: 'stinkbait', name: 'Stinkbait', price: 6, blurb: 'Smells awful. Catfish and eels love it.' },
];

export function rodOf(state) { return RODS.find((r) => r.id === state.rodId); }
export function baitOf(state) { return BAITS.find((b) => b.id === state.baitId); }
export function spotOf(state) { return SPOTS.find((s) => s.id === state.spotId); }
export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
