// The Tidekeeper: readable heuristics a player can learn to counter.
// It contests lanes it can flip, piles onto lanes it already leads for damage,
// chases triangle bonuses, and holds its biggest cards back in early rounds.
import { DIFFICULTIES } from './config.js';
import { canPlay, laneTotal, playCard, triangleBonus } from './rules.js';

function laneSwing(state, laneIndex) {
  return laneTotal(state, laneIndex, 'ai') - laneTotal(state, laneIndex, 'player');
}

function scoreMove(state, handIndex, laneIndex) {
  const card = state.ai.hand[handIndex];
  const before = laneSwing(state, laneIndex);
  // Simulate: this card's power plus the triangle bonus it would earn,
  // minus the bonus it would hand to opposing cards of the suit that beats it.
  let gain = card.power;
  const foes = state.lanes[laneIndex];
  const beats = { tide: 'ember', ember: 'stone', stone: 'tide', star: null }[card.suit];
  if (beats && foes.some((f) => f.suit === beats)) gain += 2;
  const beatenBy = { tide: 'stone', ember: 'tide', stone: 'ember', star: null }[card.suit];
  if (beatenBy) gain -= 2 * foes.filter((f) => f.suit === beatenBy).length;
  if (card.ability === 'anchor' && state.aiLanes[laneIndex].length > 0) gain += 1.5;
  if (card.ability === 'squall' && foes.length > 0) gain += 2;
  if (card.ability === 'surge') gain += 1;
  if (card.ability === 'mend') gain += 0.5;

  const after = before + gain;
  let score = gain * 2 - card.cost * 0.6;
  if (before <= 0 && after > 0) score += 9;          // flipping a lane is king
  else if (before > 0) score += Math.min(after, 6);  // press a lead, capped damage
  else score += after * 0.4;                          // losing lane: don't overfeed
  if (state.round <= 2 && card.cost >= 4) score -= 6; // save the heavies early
  if (foes.length === 0 && state.aiLanes[laneIndex].length === 0) score += 1.5; // claim empty water
  return score;
}

// Picks the Tidekeeper's next play, or null when it is done for the round.
export function chooseAiMove(state) {
  const sharp = DIFFICULTIES[state.difficulty].aiSharp;
  let best = null;
  for (let h = 0; h < state.ai.hand.length; h++) {
    for (let lane = 0; lane < 3; lane++) {
      if (canPlay(state, 'ai', h, lane)) continue;
      // A calmer Tidekeeper sometimes settles for a merely decent move.
      const jitter = (1 - sharp) * state.rng() * 7;
      const score = scoreMove(state, h, lane) + jitter;
      if (!best || score > best.score) best = { handIndex: h, laneIndex: lane, score };
    }
  }
  if (!best || best.score < 1.2) return null;
  return best;
}

export function takeAiStep(state, now) {
  const move = chooseAiMove(state);
  if (!move) return null;
  const result = playCard(state, 'ai', move.handIndex, move.laneIndex, now);
  return result.ok ? result.events : null;
}
