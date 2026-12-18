// Deterministic screenshot staging via URL hash (#shot1..#shot4).
// Each state is built through the game's own cards and rules, then frozen,
// so screenshots are real renders of real positions.
import { cardByName } from './cards.js';
import { startMatch } from './state.js';

function place(state, side, lane, names) {
  const target = side === 'player' ? state.lanes[lane] : state.aiLanes[lane];
  for (const name of names) target.push(cardByName(name));
}

function stageMidMatch(state) {
  startMatch(state);
  state.frozen = true;
  state.round = 4;
  state.player.life = 17;
  state.ai.life = 12;
  state.player.energy = 3;
  state.player.maxEnergy = 5;
  state.ai.energy = 0;
  state.ai.maxEnergy = 5;
  state.lanes = [[], [], []];
  state.aiLanes = [[], [], []];
  // Harbor: your Tide pair beats its Ember (gold +2 badges showing)
  place(state, 'ai', 0, ['Ember Galleon', 'Cinder Imp']);
  place(state, 'player', 0, ['Breakwater', 'Moonlit Skiff']);
  // Reef: its Stone wall against your Ember fox and hound
  place(state, 'ai', 1, ['Bastion Golem', 'Pebble Guard']);
  place(state, 'player', 1, ['Forge Hound', 'Lantern Fox']);
  // Storm: star power both sides
  place(state, 'ai', 2, ['Comet Rider']);
  place(state, 'player', 2, ['Eclipse Sage', 'Starling']);
  state.player.hand = ['Riptide Dancer', 'Drowned King', 'Cliff Archer', 'Harbor Sprite', 'Phoenix Herald']
    .map((n) => cardByName(n));
  state.ai.hand = ['Ashfall Witch', 'Reef Turtle', 'Granite Monk', 'Starling']
    .map((n) => cardByName(n));
  state.selected = 0;
  state.hoverLane = 0;
  state.stats.damageDealt = 11;
  state.message = 'Riptide Dancer selected — click a lane (Q/W/E). Tide beats Ember: +2!';
  state.banner = '';
  return state;
}

export function applyShot(state, hash) {
  if (hash === '#shot1') return stageMidMatch(state);
  if (hash === '#shot2') {
    state.screen = 'title';
    state.frozen = true;
    return state;
  }
  if (hash === '#shot3') {
    stageMidMatch(state);
    state.screen = 'win';
    state.player.life = 14;
    state.ai.life = 0;
    state.round = 6;
    state.grade = 'S';
    state.selected = -1;
    state.message = '';
    state.stats = { damageDealt: 26, damageTaken: 6, lanesWon: 11, lanesLost: 4, bestLane: 4, cardsPlayed: 19 };
    return state;
  }
  if (hash === '#shot4') {
    stageMidMatch(state);
    state.screen = 'loss';
    state.player.life = 0;
    state.ai.life = 3;
    state.round = 7;
    state.selected = -1;
    state.message = '';
    state.stats = { damageDealt: 19, damageTaken: 23, lanesWon: 8, lanesLost: 10, bestLane: 5, cardsPlayed: 22 };
    state.lastRound = [
      { laneIndex: 0, mine: 9, theirs: 11, damage: 2, winner: 'ai', healed: 0 },
      { laneIndex: 1, mine: 12, theirs: 7, damage: 5, winner: 'player', healed: 0 },
      { laneIndex: 2, mine: 4, theirs: 10, damage: 6, winner: 'ai', healed: 0 },
    ];
    return state;
  }
  return null;
}
