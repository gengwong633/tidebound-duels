// HUD: huge life totals, round, energy pips, deck counts, the player's hand,
// message line, End Turn button and floating combat numbers.
import { PALETTE, W } from './config.js';
import { effectivePower } from './rules.js';
import { drawCard, roundRect } from './render-cards.js';
import { handCardRect } from './render-table.js';

export const END_TURN_RECT = { x: 1072, y: 548, w: 178, h: 74 };
export const MUTE_RECT = { x: 1196, y: 8, w: 72, h: 38 };
export const HELP_RECT = { x: 1112, y: 8, w: 72, h: 38 };

function lifePanel(ctx, x, label, life, color, alignRight) {
  ctx.save();
  roundRect(ctx, x, 4, 252, 60, 14);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '800 13px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 14, 15);
  ctx.textAlign = alignRight ? 'right' : 'left';
  ctx.fillStyle = life <= 5 ? PALETTE.bad : '#ffffff';
  ctx.font = '900 36px Arial, sans-serif';
  ctx.fillText(life + ' ♥', alignRight ? x + 238 : x + 14, 42);
  ctx.restore();
}

function drawEnergy(ctx, state) {
  const x = 34, y = 556;
  ctx.save();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '800 15px Arial, sans-serif';
  ctx.fillText('ENERGY', x, y - 18);
  for (let i = 0; i < state.player.maxEnergy; i++) {
    const cx = x + 20 + i * 40, cy = y + 12;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    const lit = i < state.player.energy;
    ctx.fillStyle = lit ? '#22b8cf' : 'rgba(20,50,70,0.9)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = lit ? '#bdf3ff' : 'rgba(159,195,216,0.4)';
    ctx.stroke();
    if (lit) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 17px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ϟ', cx, cy + 1);
      ctx.textAlign = 'left';
    }
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 17px Arial, sans-serif';
  ctx.fillText('Deck ' + state.player.deck.length + '   ·   Discard ' + state.player.discard.length, x, y + 52);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '700 14px Arial, sans-serif';
  ctx.fillText('Damage dealt: ' + state.stats.damageDealt, x, y + 80);
  ctx.restore();
}

function drawHand(ctx, state, now) {
  const hand = state.player.hand;
  hand.forEach((card, i) => {
    const r = handCardRect(i, hand.length);
    const hovered = state.hoverHand === i && state.phase === 'player';
    const selected = state.selected === i;
    const lift = selected ? -26 : hovered ? -14 : 0;
    const affordable = card.cost <= state.player.energy && state.phase === 'player';
    drawCard(ctx, card, r.x, r.y + lift, r.w, r.h, {
      effective: card.power,
      selected,
      lift: selected || hovered,
      affordable,
      dimmed: state.phase === 'player' && !affordable,
    });
    // keyboard hint
    ctx.save();
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + lift - 12, 12, 0, Math.PI * 2);
    ctx.fillStyle = selected ? PALETTE.gold : 'rgba(6,32,48,0.92)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
    ctx.fillStyle = selected ? '#4a3608' : PALETTE.ink;
    ctx.font = '900 14px Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), r.x + r.w / 2, r.y + lift - 11);
    ctx.restore();
  });
}

export function drawButton(ctx, rect, label, sub, { primary = false, disabled = false, hovered = false } = {}) {
  ctx.save();
  if (primary && !disabled) { ctx.shadowColor = 'rgba(255,215,106,0.55)'; ctx.shadowBlur = hovered ? 24 : 14; }
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  if (disabled) { grad.addColorStop(0, '#2a3d4c'); grad.addColorStop(1, '#1c2c3a'); }
  else if (primary) { grad.addColorStop(0, '#e8b64c'); grad.addColorStop(1, '#b97f22'); }
  else { grad.addColorStop(0, '#17455e'); grad.addColorStop(1, '#0d2f45'); }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = disabled ? 'rgba(159,195,216,0.35)' : PALETTE.brass;
  ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = disabled ? PALETTE.dim : primary ? '#3a2703' : PALETTE.ink;
  ctx.font = `900 ${rect.h > 56 ? 26 : 19}px Arial, sans-serif`;
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 11 : 0));
  if (sub) {
    ctx.font = '700 14px Arial, sans-serif';
    ctx.fillStyle = disabled ? PALETTE.dim : primary ? '#5c4008' : PALETTE.dim;
    ctx.fillText(sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 17);
  }
  ctx.restore();
}

export function drawHud(ctx, state, now, hoverButton) {
  lifePanel(ctx, 12, 'TIDEKEEPER', state.ai.life, '#f0762e', false);
  // round + phase, top centre-left (backs occupy centre)
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  roundRect(ctx, 278, 8, 150, 46, 12);
  ctx.fillStyle = PALETTE.panel; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = PALETTE.panelEdge; ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 21px Arial, sans-serif';
  ctx.fillText('ROUND ' + state.round, 353, 32);
  ctx.fillStyle = state.phase === 'player' ? PALETTE.good : PALETTE.gold;
  ctx.font = '900 15px Arial, sans-serif';
  const phaseText = state.screen !== 'play' && state.screen !== 'resolving' ? ''
    : state.phase === 'player' ? 'YOUR MOVE' : state.phase === 'ai' ? 'TIDEKEEPER PLAYS…' : 'TIDES CLASH!';
  ctx.fillText(phaseText, 353, 50);
  ctx.restore();
  lifePanel(ctx, 788, 'YOU', state.player.life, PALETTE.good, true);

  drawButton(ctx, HELP_RECT, '? HELP', '', { hovered: hoverButton === 'help' });
  drawButton(ctx, MUTE_RECT, state.muted ? '♪ OFF' : '♪ ON', '', { hovered: hoverButton === 'mute' });
  drawEnergy(ctx, state);
  drawHand(ctx, state, now);
  const canEnd = state.screen === 'play' && state.phase === 'player';
  drawButton(ctx, END_TURN_RECT, 'END TURN', 'Space', {
    primary: canEnd, disabled: !canEnd, hovered: hoverButton === 'end',
  });
  // message line above the hand
  if (state.message) {
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 18px Arial, sans-serif';
    const w = ctx.measureText(state.message).width + 36;
    roundRect(ctx, W / 2 - w / 2, 486, w, 26, 13);
    ctx.fillStyle = 'rgba(4,20,34,0.82)';
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(state.message, W / 2, 500);
    ctx.restore();
  }
  drawFloaters(ctx, state, now);
  drawBanner(ctx, state, now);
}

export function drawFloaters(ctx, state, now) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of state.floaters) {
    const age = state.frozen ? 0.35 : (now - f.bornAt) / 1400;
    if (age < 0 || age > 1) continue;
    ctx.globalAlpha = 1 - age * age;
    ctx.font = `900 ${f.big ? 54 : 36}px Arial, sans-serif`;
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(4,16,26,0.9)';
    const y = f.y - age * 56;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.restore();
}

export function drawBanner(ctx, state, now) {
  if (!state.banner) return;
  const left = state.frozen ? 900 : state.bannerUntil - now;
  if (left <= 0) return;
  const alpha = Math.min(1, left / 350);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 58px Georgia, serif';
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(4,16,26,0.92)';
  ctx.strokeText(state.banner, W / 2, 286);
  const grad = ctx.createLinearGradient(0, 256, 0, 316);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(1, '#e8b64c');
  ctx.fillStyle = grad;
  ctx.fillText(state.banner, W / 2, 286);
  ctx.restore();
}

export function drawParticles(ctx, state, now) {
  ctx.save();
  for (const p of state.particles) {
    const age = state.frozen ? 0.3 : (now - p.bornAt) / p.life;
    if (age < 0 || age > 1) continue;
    ctx.globalAlpha = (1 - age) * 0.9;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 60 * age * age, p.r * (1 - age * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
