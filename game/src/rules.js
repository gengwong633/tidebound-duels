// Rules: effective power (triangle, anchor, squall), playing cards, lane resolution.
import { SUITS, TABLE } from './config.js';
import { drawCards } from './state.js';

// A card earns the triangle bonus when its suit beats any opposing suit in the lane.
export function triangleBonus(state, laneIndex, side, card) {
  const beats = SUITS[card.suit].beats;
  if (!beats) return 0;
  const foes = side === 'player' ? state.aiLanes[laneIndex] : state.lanes[laneIndex];
  return foes.some((f) => f.suit === beats) ? TABLE.triangleBonus : 0;
}

export function anchorBonus(state, laneIndex, side, card) {
  const allies = side === 'player' ? state.lanes[laneIndex] : state.aiLanes[laneIndex];
  return allies.some((a) => a !== card && a.ability === 'anchor') ? 1 : 0;
}

export function effectivePower(state, laneIndex, side, card) {
  return Math.max(0,
    card.power - card.debuff
    + triangleBonus(state, laneIndex, side, card)
    + anchorBonus(state, laneIndex, side, card));
}

export function laneTotal(state, laneIndex, side) {
  const cards = side === 'player' ? state.lanes[laneIndex] : state.aiLanes[laneIndex];
  return cards.reduce((sum, c) => sum + effectivePower(state, laneIndex, side, c), 0);
}

export function canPlay(state, side, handIndex, laneIndex) {
  const who = state[side];
  const card = who.hand[handIndex];
  if (!card) return 'No card there.';
  if (card.cost > who.energy) return 'Not enough energy for ' + card.name + '.';
  const lane = side === 'player' ? state.lanes[laneIndex] : state.aiLanes[laneIndex];
  if (lane.length >= TABLE.maxPerLaneSide) return 'That lane is full (3 cards a side).';
  return null;
}

// Plays a card and fires its on-play ability. Returns an event log for effects.
export function playCard(state, side, handIndex, laneIndex, now = 0) {
  const problem = canPlay(state, side, handIndex, laneIndex);
  if (problem) return { ok: false, problem };
  const who = state[side];
  const foe = side === 'player' ? 'ai' : 'player';
  const [card] = who.hand.splice(handIndex, 1);
  who.energy -= card.cost;
  card.bornAt = now;
  card.flip = 0;
  const lane = side === 'player' ? state.lanes[laneIndex] : state.aiLanes[laneIndex];
  lane.push(card);
  if (side === 'player') state.stats.cardsPlayed++;
  const events = [{ type: 'played', side, card, laneIndex }];

  if (card.ability === 'surge') {
    const drawn = drawCards(state, side, 1);
    if (drawn.length) events.push({ type: 'surge', side, card });
  } else if (card.ability === 'squall') {
    const foes = (side === 'player' ? state.aiLanes[laneIndex] : state.lanes[laneIndex])
      .filter((f) => f.ability !== 'anchor');
    if (foes.length) {
      const weakest = foes.reduce((a, b) =>
        effectivePower(state, laneIndex, foe, a) <= effectivePower(state, laneIndex, foe, b) ? a : b);
      weakest.debuff += 2;
      events.push({ type: 'squall', side, card, target: weakest, laneIndex });
    }
  }
  return { ok: true, events };
}

// Settles one lane: winner deals the power difference (capped) to the loser's life.
// Mend cards heal their owner 2 when their lane is won. Returns a recap record.
export function resolveLane(state, laneIndex) {
  const mine = laneTotal(state, laneIndex, 'player');
  const theirs = laneTotal(state, laneIndex, 'ai');
  const diff = Math.min(TABLE.damageCapPerLane, Math.abs(mine - theirs));
  const recap = { laneIndex, mine, theirs, damage: diff, winner: null, healed: 0 };
  if (mine > theirs) {
    recap.winner = 'player';
    state.ai.life -= diff;
    state.stats.damageDealt += diff;
    state.stats.lanesWon++;
    state.stats.bestLane = Math.max(state.stats.bestLane, diff);
    if (state.lanes[laneIndex].some((c) => c.ability === 'mend')) {
      state.player.life += 2;
      recap.healed = 2;
    }
  } else if (theirs > mine) {
    recap.winner = 'ai';
    state.player.life -= diff;
    state.stats.damageTaken += diff;
    state.stats.lanesLost++;
    if (state.aiLanes[laneIndex].some((c) => c.ability === 'mend')) {
      state.ai.life += 2;
      recap.healed = 2;
    }
  }
  return recap;
}

export function clearLanes(state) {
  for (let i = 0; i < 3; i++) {
    for (const c of state.lanes[i]) { c.debuff = 0; state.player.discard.push(c); }
    for (const c of state.aiLanes[i]) { c.debuff = 0; state.ai.discard.push(c); }
    state.lanes[i] = [];
    state.aiLanes[i] = [];
  }
}

export function gradeFor(state) {
  const score = state.player.life * 3 + state.stats.damageDealt - state.round * 2;
  if (state.player.life >= 14 && state.round <= 6) return 'S';
  if (score >= 52) return 'A';
  if (score >= 36) return 'B';
  return 'C';
}

export function matchOver(state) {
  const aiDown = state.ai.life <= 0;
  const playerDown = state.player.life <= 0;
  if (aiDown && playerDown) return state.player.life > state.ai.life ? 'win' : 'loss';
  if (aiDown) return 'win';
  if (playerDown) return 'loss';
  return null;
}
