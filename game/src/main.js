// Tidebound Duels — game loop and turn flow.
// Player plays → Tidekeeper answers card by card → lanes clash one by one.
import { LANES, PALETTE } from './config.js';
import { newMatch, startMatch, startRound } from './state.js';
import { clearLanes, gradeFor, matchOver, playCard, resolveLane } from './rules.js';
import { takeAiStep } from './ai.js';
import { drawTable, laneRect } from './render-table.js';
import { drawHud, drawParticles } from './render-hud.js';
import { drawHelp, drawLoss, drawPause, drawTitle, drawWin } from './render-screens.js';
import { attachInput, buttonAt, handAt, laneAt } from './input.js';
import { setMuted, sfx, unlockAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
const state = newMatch('calm', seed);
let hoverButton = null;

function banner(text, now, ms = 1300) {
  state.banner = text;
  state.bannerUntil = now + ms;
}

function floater(text, x, y, color, big, now) {
  state.floaters.push({ text, x, y, color, big, bornAt: now });
  if (state.floaters.length > 24) state.floaters.shift();
}

function burst(x, y, color, now, count = 22) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    state.particles.push({
      x, y, vx: Math.cos(a) * (40 + (i % 5) * 26), vy: Math.sin(a) * 70 - 40,
      r: 3 + (i % 3) * 2, color, bornAt: now, life: 750,
    });
  }
  if (state.particles.length > 220) state.particles.splice(0, state.particles.length - 220);
}

function announceEvents(events, now) {
  for (const e of events) {
    const lane = laneRect(e.laneIndex ?? 1);
    if (e.type === 'played') {
      sfx.slap();
      burst(lane.x + lane.w / 2, e.side === 'ai' ? lane.y + 120 : lane.y + lane.h - 110,
        e.side === 'ai' ? '#f0762e' : '#5fe3d0', now, 12);
    } else if (e.type === 'surge') {
      sfx.surge();
      floater('≋ DRAW', e.side === 'ai' ? 640 : 640, e.side === 'ai' ? 90 : 470, '#5fe3d0', false, now);
    } else if (e.type === 'squall') {
      sfx.squall();
      floater('ϟ −2 ' + e.target.name, lane.x + lane.w / 2, lane.y + lane.h / 2, '#ffd76a', false, now);
    }
  }
}

function tryPlaySelected(laneIndex, now) {
  if (state.selected < 0) return;
  const result = playCard(state, 'player', state.selected, laneIndex, now);
  if (!result.ok) {
    state.message = result.problem;
    sfx.denied();
    return;
  }
  const card = result.events[0].card;
  state.message = card.name + ' → ' + LANES[laneIndex].name + '. Energy left: ' + state.player.energy + ' ϟ';
  state.selected = -1;
  announceEvents(result.events, now);
}

function endTurn(now) {
  if (state.screen !== 'play' || state.phase !== 'player') return;
  state.selected = -1;
  state.phase = 'ai';
  state.aiTimer = now + 650;
  state.message = 'The Tidekeeper answers… watch where it contests your lanes.';
  banner('TIDEKEEPER', now, 800);
  sfx.turn();
}

function beginResolution(now) {
  state.phase = 'resolve';
  state.screen = 'resolving';
  state.resolveQueue = [0, 1, 2];
  state.resolvingLane = -1;
  state.resolveAt = now + 420;
  state.lastRound = [];
  banner('TIDES CLASH!', now, 900);
  sfx.surge();
}

function stepResolution(now) {
  if (state.resolvingLane >= 0 && now < state.resolveAt) return;
  if (state.resolveQueue.length === 0) { finishRound(now); return; }
  const laneIndex = state.resolveQueue.shift();
  state.resolvingLane = laneIndex;
  state.resolveAt = now + 980;
  const recap = resolveLane(state, laneIndex);
  state.lastRound.push(recap);
  const lane = laneRect(laneIndex);
  const cx = lane.x + lane.w / 2;
  if (recap.winner === 'player') {
    floater('−' + recap.damage + ' ♥', cx, lane.y + 66, PALETTE.good, true, now);
    burst(cx, lane.y + 90, '#5fe3a1', now, 26);
    sfx.damage(recap.damage >= 5);
    state.shake = Math.min(9, 3 + recap.damage);
    state.message = LANES[laneIndex].name + ' is yours: ' + recap.mine + '–' + recap.theirs
      + ', Tidekeeper takes ' + recap.damage + '.';
  } else if (recap.winner === 'ai') {
    floater('−' + recap.damage + ' ♥', cx, lane.y + lane.h - 60, PALETTE.bad, true, now);
    burst(cx, lane.y + lane.h - 90, '#ff7a6b', now, 26);
    sfx.damage(recap.damage >= 5);
    state.shake = Math.min(9, 3 + recap.damage);
    state.message = LANES[laneIndex].name + ' falls: ' + recap.mine + '–' + recap.theirs
      + ', you take ' + recap.damage + '.';
  } else {
    floater('TIED ' + recap.mine + '–' + recap.theirs, cx, lane.y + lane.h / 2, PALETTE.ink, false, now);
    state.message = LANES[laneIndex].name + ' is tied ' + recap.mine + '–' + recap.theirs + ' — no damage.';
    sfx.click();
  }
  if (recap.healed) {
    floater('♥ +2 MEND', cx, recap.winner === 'player' ? lane.y + lane.h - 130 : lane.y + 140, '#5fe3a1', false, now);
    sfx.heal();
  }
}

function finishRound(now) {
  state.resolvingLane = -1;
  clearLanes(state);
  const over = matchOver(state);
  if (over === 'win') {
    state.screen = 'win';
    state.grade = gradeFor(state);
    banner('', now, 0);
    burst(640, 300, '#ffd76a', now, 60);
    sfx.win();
    return;
  }
  if (over === 'loss') {
    state.screen = 'loss';
    banner('', now, 0);
    sfx.loss();
    return;
  }
  state.screen = 'play';
  state.round++;
  startRound(state);
  banner('ROUND ' + state.round, now, 1100);
  sfx.draw();
}

function update(now) {
  if (state.frozen || state.paused || state.help) return;
  if (state.screen === 'play' && state.phase === 'ai' && now >= state.aiTimer) {
    const events = takeAiStep(state, now);
    if (events) {
      announceEvents(events, now);
      const card = events[0].card;
      state.message = 'Tidekeeper plays ' + card.name + ' → ' + LANES[events[0].laneIndex].name + '.';
      state.aiTimer = now + 780;
    } else {
      beginResolution(now);
    }
  }
  if (state.screen === 'resolving') stepResolution(now);
  state.floaters = state.floaters.filter((f) => now - f.bornAt < 1500);
  state.particles = state.particles.filter((p) => now - p.bornAt < p.life);
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.35);
}

function render(now) {
  ctx.save();
  if (state.shake > 0 && !state.frozen) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  if (state.screen === 'title') {
    drawTitle(ctx, state, now, hoverButton);
  } else {
    drawTable(ctx, state, now);
    drawHud(ctx, state, now, hoverButton);
    drawParticles(ctx, state, now);
    if (state.screen === 'win') drawWin(ctx, state, hoverButton);
    if (state.screen === 'loss') drawLoss(ctx, state, hoverButton);
  }
  if (state.help) drawHelp(ctx, state);
  else if (state.paused && state.screen !== 'title') drawPause(ctx);
  ctx.restore();
}

function frame(now) {
  update(now);
  render(now);
  requestAnimationFrame(frame);
}

const actions = {
  hover(x, y) {
    hoverButton = buttonAt(state, x, y);
    state.hoverHand = state.screen === 'play' ? handAt(state, x, y) : -1;
    state.hoverLane = laneAt(x, y);
    canvas.style.cursor = hoverButton || state.hoverHand >= 0 ? 'pointer' : 'default';
  },
  click(x, y) {
    unlockAudio();
    const now = performance.now();
    if (state.help) { state.help = false; return; }
    if (state.paused) { state.paused = false; return; }
    const button = buttonAt(state, x, y);
    if (button === 'calm' || button === 'storm') {
      state.difficulty = button;
      startMatch(state);
      banner('THE TIDE RISES', now, 1200);
      sfx.surge();
      return;
    }
    if (button === 'again') { startMatch(state); banner('THE TIDE RISES', now, 1200); sfx.surge(); return; }
    if (button === 'title') { state.screen = 'title'; sfx.click(); return; }
    if (button === 'mute') {
      state.muted = !state.muted;
      setMuted(state.muted);
      if (!state.muted) sfx.click();
      return;
    }
    if (button === 'help') { state.help = true; sfx.click(); return; }
    if (button === 'end') { endTurn(now); return; }
    if (state.screen !== 'play' || state.phase !== 'player') return;
    const hand = handAt(state, x, y);
    if (hand >= 0) {
      const card = state.player.hand[hand];
      if (card.cost > state.player.energy) {
        state.message = card.name + ' costs ' + card.cost + ' ϟ — you have ' + state.player.energy + '.';
        sfx.denied();
        return;
      }
      state.selected = state.selected === hand ? -1 : hand;
      if (state.selected >= 0) {
        state.message = card.name + ' selected — click a lane (Q/W/E). '
          + (card.ability ? 'Ability: ' + card.ability.toUpperCase() + '.' : '');
        sfx.select();
      }
      return;
    }
    const lane = laneAt(x, y);
    if (lane >= 0 && state.selected >= 0) tryPlaySelected(lane, now);
    else if (lane >= 0) {
      state.message = 'Pick a card from your hand first, then a lane.';
      sfx.click();
    }
  },
  key(key) {
    unlockAudio();
    const now = performance.now();
    if (key === 'm') {
      state.muted = !state.muted;
      setMuted(state.muted);
      return;
    }
    if (key === 'h' || key === '?') { state.help = !state.help; return; }
    if (state.help) return;
    if (key === 'escape') {
      if (state.selected >= 0) state.selected = -1;
      else if (state.screen === 'play') state.paused = !state.paused;
      return;
    }
    if (state.paused) return;
    if (state.screen === 'title') {
      if (key === 'enter' || key === '1') { state.difficulty = 'calm'; startMatch(state); banner('THE TIDE RISES', now, 1200); }
      if (key === '2') { state.difficulty = 'storm'; startMatch(state); banner('THE TIDE RISES', now, 1200); }
      return;
    }
    if (state.screen === 'win' || state.screen === 'loss') {
      if (key === 'r' || key === 'enter') { startMatch(state); banner('THE TIDE RISES', now, 1200); }
      return;
    }
    if (state.screen !== 'play') return;
    if (key === 'r') { startMatch(state); banner('THE TIDE RISES', now, 1200); return; }
    if (state.phase !== 'player') return;
    if (key === ' ' || key === 'enter') { endTurn(now); return; }
    const num = Number(key);
    if (num >= 1 && num <= state.player.hand.length) {
      const card = state.player.hand[num - 1];
      if (card.cost > state.player.energy) {
        state.message = card.name + ' costs ' + card.cost + ' ϟ — you have ' + state.player.energy + '.';
        sfx.denied();
        return;
      }
      state.selected = num - 1;
      state.message = card.name + ' selected — press Q / W / E for a lane.';
      sfx.select();
      return;
    }
    const laneKeys = { q: 0, w: 1, e: 2 };
    if (key in laneKeys) tryPlaySelected(laneKeys[key], now);
  },
};

attachInput(canvas, state, actions);
if (!applyShot(state, location.hash)) state.screen = 'title';
requestAnimationFrame(frame);
