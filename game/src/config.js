// Tidebound Duels — shared constants: table geometry, suits, lanes, palette.
export const W = 1280;
export const H = 720;

export const LANES = [
  { id: 'harbor', name: 'HARBOR', key: 'Q', glyph: '⚓', tint: '#1d5f6e', glow: '#5fe3d0' },
  { id: 'reef', name: 'REEF', key: 'W', glyph: '◆', tint: '#5e4a7a', glow: '#c9a7ff' },
  { id: 'storm', name: 'STORM', key: 'E', glyph: 'ϟ', tint: '#6e3a2a', glow: '#ffb37a' },
];

// Suit triangle: tide beats ember, ember beats stone, stone beats tide.
// Star is wild: never gains the +2 triangle bonus, but hits harder per cost.
export const SUITS = {
  tide:  { name: 'Tide',  beats: 'ember', color: '#22b8cf', deep: '#0b4a63', light: '#bdf3ff' },
  ember: { name: 'Ember', beats: 'stone', color: '#f0762e', deep: '#6e2a10', light: '#ffe3c2' },
  stone: { name: 'Stone', beats: 'tide',  color: '#c9a24b', deep: '#5c4718', light: '#fff0c4' },
  star:  { name: 'Star',  beats: null,    color: '#9a6bff', deep: '#3c2470', light: '#e9ddff' },
};

export const ABILITIES = {
  surge:  { icon: '≋', label: 'SURGE',  text: 'Draw 1 card' },
  anchor: { icon: '⚓', label: 'ANCHOR', text: 'Allies here +1, immune to Squall' },
  squall: { icon: 'ϟ', label: 'SQUALL', text: 'Weakest foe here −2' },
  mend:   { icon: '♥', label: 'MEND',   text: 'Win this lane: heal 2' },
};

export const TABLE = {
  laneX: [52, 456, 860],
  laneW: 368,
  laneY: 74,
  laneH: 404,
  handY: 532,
  handCardW: 130,
  handCardH: 182,
  laneCardW: 106,
  laneCardH: 148,
  maxPerLaneSide: 3,
  handLimit: 7,
  drawUpTo: 5,
  damageCapPerLane: 4,
  triangleBonus: 2,
};

export const PALETTE = {
  ink: '#eaf6ff',
  dim: '#9fc3d8',
  brass: '#d8b36a',
  brassDark: '#8a6a2f',
  panel: 'rgba(6, 32, 48, 0.88)',
  panelEdge: 'rgba(216, 179, 106, 0.55)',
  good: '#5fe3a1',
  bad: '#ff7a6b',
  gold: '#ffd76a',
};

export function energyForRound(round) {
  return Math.min(1 + round, 6); // round 1 → 2 energy, growing to 6
}

export const DIFFICULTIES = {
  calm:  { label: 'CALM TIDE',  blurb: 'You 20 ♥ · Tidekeeper 18 ♥ · −1 energy', playerLife: 20, aiLife: 18, aiEnergyBonus: -1, aiSharp: 0.45 },
  storm: { label: 'STORM TIDE', blurb: 'You 19 ♥ · Tidekeeper 21 ♥ · sharp play', playerLife: 19, aiLife: 21, aiEnergyBonus: 0, aiSharp: 0.95 },
};
