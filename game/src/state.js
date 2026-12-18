// Match state and the seeded RNG. One plain object the whole game reads.
import { DIFFICULTIES, energyForRound } from './config.js';
import { buildDeck } from './cards.js';

// mulberry32: tiny deterministic RNG so a seed always deals the same duel.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newMatch(difficulty = 'calm', seed = 20261218) {
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.calm;
  const rng = makeRng(seed);
  const state = {
    screen: 'title', // title | play | resolving | win | loss
    difficulty,
    seed,
    rng,
    round: 1,
    phase: 'player', // player | ai | resolve
    player: {
      life: diff.playerLife, energy: 0, maxEnergy: 0,
      hand: [], deck: buildDeck(rng), discard: [],
    },
    ai: {
      life: diff.aiLife, energy: 0, maxEnergy: 0,
      hand: [], deck: buildDeck(rng), discard: [],
    },
    lanes: [[], [], []],       // player cards per lane
    aiLanes: [[], [], []],     // Tidekeeper cards per lane
    selected: -1,              // hand index selected, -1 = none
    hoverHand: -1,
    hoverLane: -1,
    message: '',
    banner: '',
    bannerUntil: 0,
    floaters: [],              // floating damage / heal numbers
    particles: [],
    shake: 0,
    resolvingLane: -1,
    resolveQueue: [],
    resolveAt: 0,
    aiTimer: 0,
    paused: false,
    help: false,
    muted: false,
    frozen: false,             // screenshot staging: hold animation still
    stats: { damageDealt: 0, damageTaken: 0, lanesWon: 0, lanesLost: 0, bestLane: 0, cardsPlayed: 0 },
    lastRound: null,           // per-lane recap for the loss screen
    grade: '',
    startedAt: 0,
  };
  return state;
}

export function drawCards(state, who, count) {
  const side = state[who];
  const drawn = [];
  for (let n = 0; n < count; n++) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = side.discard.splice(0);
      for (let i = side.deck.length - 1; i > 0; i--) {
        const j = Math.floor(state.rng() * (i + 1));
        [side.deck[i], side.deck[j]] = [side.deck[j], side.deck[i]];
      }
    }
    const card = side.deck.pop();
    card.debuff = 0;
    side.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function startRound(state) {
  const diff = DIFFICULTIES[state.difficulty];
  state.phase = 'player';
  state.selected = -1;
  state.resolvingLane = -1;
  state.player.maxEnergy = energyForRound(state.round);
  state.player.energy = state.player.maxEnergy;
  state.ai.maxEnergy = energyForRound(state.round) + diff.aiEnergyBonus;
  state.ai.energy = state.ai.maxEnergy;
  // The Tidekeeper's deck grows teeth from round 4.
  if (state.round === 4) state.ai.deck.push(...buildDeck(state.rng, { heavy: true }).slice(0, 4));
  drawCards(state, 'player', Math.max(0, 5 - state.player.hand.length));
  drawCards(state, 'ai', Math.max(0, 5 - state.ai.hand.length));
  state.banner = 'ROUND ' + state.round;
  state.message = 'Your move — pick a card, then a lane. Energy refills each round.';
}

export function startMatch(state) {
  const fresh = newMatch(state.difficulty, state.seed);
  fresh.screen = 'play';
  fresh.muted = state.muted;
  Object.assign(state, fresh);
  startRound(state);
  state.banner = 'THE TIDE RISES';
  return state;
}
