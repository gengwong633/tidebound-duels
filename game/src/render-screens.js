// Title, help, pause, win and loss screens. The table stays dimmed behind
// the end screens so a screenshot still reads as the same game.
import { DIFFICULTIES, H, PALETTE, SUITS, W } from './config.js';
import { drawBackdrop } from './render-table.js';
import { drawButton } from './render-hud.js';
import { drawCard, roundRect } from './render-cards.js';
import { cardByName } from './cards.js';

export const CALM_RECT = { x: 330, y: 556, w: 290, h: 86 };
export const STORM_RECT = { x: 660, y: 556, w: 290, h: 86 };
export const AGAIN_RECT = { x: 490, y: 556, w: 300, h: 84 };
export const TITLE_RECT = { x: 490, y: 652, w: 300, h: 48 };

let showcase = null;
function showcaseCards() {
  if (!showcase) {
    showcase = ['Drowned King', 'Phoenix Herald', 'Bastion Golem', 'Nova Leviathan']
      .map((n) => cardByName(n));
  }
  return showcase;
}

function suitTriangle(ctx, cx, cy, r) {
  const points = {
    tide: [cx, cy - r],
    ember: [cx + r * 0.92, cy + r * 0.62],
    stone: [cx - r * 0.92, cy + r * 0.62],
  };
  const order = ['tide', 'ember', 'stone'];
  ctx.save();
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const from = points[order[i]];
    const to = points[order[(i + 1) % 3]];
    ctx.strokeStyle = SUITS[order[i]].color;
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(to[0], to[1]);
    ctx.stroke();
    // arrowhead at 78% along the edge
    const ax = from[0] + (to[0] - from[0]) * 0.78;
    const ay = from[1] + (to[1] - from[1]) * 0.78;
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
    ctx.fillStyle = SUITS[order[i]].color;
    ctx.beginPath();
    ctx.moveTo(ax + Math.cos(ang) * 16, ay + Math.sin(ang) * 16);
    ctx.lineTo(ax + Math.cos(ang + 2.5) * 13, ay + Math.sin(ang + 2.5) * 13);
    ctx.lineTo(ax + Math.cos(ang - 2.5) * 13, ay + Math.sin(ang - 2.5) * 13);
    ctx.closePath();
    ctx.fill();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const suit of order) {
    const [x, y] = points[suit];
    ctx.beginPath();
    ctx.arc(x, y, 48, 0, Math.PI * 2);
    ctx.fillStyle = SUITS[suit].deep;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = SUITS[suit].color;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px Arial, sans-serif';
    ctx.fillText(SUITS[suit].name.toUpperCase(), x, y - 8);
    ctx.font = '800 13px Arial, sans-serif';
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText('beats ' + SUITS[SUITS[suit].beats].name, x, y + 16);
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 17px Arial, sans-serif';
  ctx.fillText('winning suit: +2 power', cx, cy + 6);
  ctx.restore();
}

export function drawTitle(ctx, state, now, hoverButton) {
  drawBackdrop(ctx, now, state.frozen);
  ctx.save();
  ctx.fillStyle = 'rgba(3,14,24,0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 92px Georgia, serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(3,16,26,0.95)';
  ctx.strokeText('TIDEBOUND DUELS', W / 2, 92);
  const grad = ctx.createLinearGradient(0, 48, 0, 140);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.55, '#ffd76a');
  grad.addColorStop(1, '#d89a35');
  ctx.fillStyle = grad;
  ctx.fillText('TIDEBOUND DUELS', W / 2, 92);
  ctx.font = '700 30px Georgia, serif';
  ctx.fillStyle = '#5fe3d0';
  ctx.fillText('潮 汐 对 决  ·  outplay the Tidekeeper across three lanes', W / 2, 152);

  // showcase fan of the four suit champions
  const cards = showcaseCards();
  cards.forEach((card, i) => {
    ctx.save();
    ctx.translate(150 + i * 108, 392);
    ctx.rotate((i - 1.5) * 0.09);
    drawCard(ctx, card, -62, -150, 124, 174, { effective: card.power });
    ctx.restore();
  });

  suitTriangle(ctx, 690, 348, 118);

  // how to play, one glance
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 21px Arial, sans-serif';
  const lines = [
    '1  Play into HARBOR · REEF · STORM',
    '2  Higher lane power wins the lane',
    '3  Winner deals the gap as damage',
    '4  Energy ϟ grows 2 → 6 a round',
    '5  First duelist to 0 ♥ loses',
  ];
  ctx.font = '800 19px Arial, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 862, 262 + i * 40));
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('Click a card, then a lane. Keys 1–5 + Q/W/E.', 862, 478);
  ctx.fillText('Star cards are wild: raw power, no bonus.', 862, 504);

  drawButton(ctx, CALM_RECT, '▶  ' + DIFFICULTIES.calm.label, DIFFICULTIES.calm.blurb,
    { primary: true, hovered: hoverButton === 'calm' });
  drawButton(ctx, STORM_RECT, 'ϟ  ' + DIFFICULTIES.storm.label, DIFFICULTIES.storm.blurb,
    { hovered: hoverButton === 'storm' });
  ctx.restore();
}

export function drawHelp(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,14,24,0.78)';
  ctx.fillRect(0, 0, W, H);
  roundRect(ctx, 290, 84, 700, 552, 22);
  ctx.fillStyle = 'rgba(6,32,48,0.97)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '900 40px Georgia, serif';
  ctx.fillText('HOW TO DUEL', W / 2, 132);
  suitTriangle(ctx, 470, 300, 92);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 19px Arial, sans-serif';
  const rules = [
    '• Each round: draw up to 5, energy refills',
    '  (2 in round 1, +1 a round, max 6).',
    '• Play cards into the 3 lanes, 3 a side.',
    '• A suit beating a foe suit in its lane',
    '  gives every such card +2 power (gold +2).',
    '• Lane winner deals the power gap as',
    '  damage, capped at 4 per lane.',
    '• ≋ SURGE draw 1 · ⚓ ANCHOR allies +1',
    '  ϟ SQUALL weakest foe −2 · ♥ MEND heal 2',
  ];
  rules.forEach((line, i) => ctx.fillText(line, 640, 196 + i * 30));
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '700 17px Arial, sans-serif';
  ctx.fillText('Mouse: click card → click lane · Keys 1–5, Q/W/E, Space = end turn', W / 2, 540);
  ctx.fillText('M mute · H / ? help · Esc pause · R restart', W / 2, 570);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '800 19px Arial, sans-serif';
  ctx.fillText('Click or press H to return to the duel', W / 2, 606);
  ctx.restore();
}

function endPanel(ctx, state, won) {
  ctx.save();
  ctx.fillStyle = won ? 'rgba(6,34,30,0.72)' : 'rgba(34,10,14,0.74)';
  ctx.fillRect(0, 0, W, H);
  roundRect(ctx, 330, 66, 620, 470, 26);
  ctx.fillStyle = 'rgba(6,32,48,0.96)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = won ? PALETTE.gold : '#c0503f';
  ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 64px Georgia, serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(3,16,26,0.9)';
  const title = won ? 'THE TIDE IS YOURS' : 'THE TIDE TAKES YOU';
  ctx.strokeText(title, W / 2, 140);
  ctx.fillStyle = won ? PALETTE.gold : '#ff9a8a';
  ctx.fillText(title, W / 2, 140);
  ctx.font = '700 24px Georgia, serif';
  ctx.fillStyle = '#5fe3d0';
  ctx.fillText(won ? '潮汐归你 · the Tidekeeper bows' : '潮汐无情 · the harbour keeps its champion', W / 2, 192);
  ctx.restore();
}

export function drawWin(ctx, state, hoverButton) {
  endPanel(ctx, state, true);
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // grade medallion
  ctx.beginPath();
  ctx.arc(470, 330, 78, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(445, 300, 8, 470, 330, 82);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(1, '#c9922e');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#8a6a2f';
  ctx.stroke();
  ctx.fillStyle = '#4a3608';
  ctx.font = '900 92px Georgia, serif';
  ctx.fillText(state.grade || 'A', 470, 326);
  ctx.font = '800 15px Arial, sans-serif';
  ctx.fillStyle = '#6e5210';
  ctx.fillText('GRADE', 470, 382);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 27px Arial, sans-serif';
  const rows = [
    'Life left:      ' + state.player.life + ' ♥',
    'Rounds:         ' + state.round,
    'Damage dealt:   ' + state.stats.damageDealt,
    'Lanes won:      ' + state.stats.lanesWon,
    'Best lane:      ' + state.stats.bestLane + ' damage',
  ];
  rows.forEach((row, i) => ctx.fillText(row, 600, 252 + i * 44));
  ctx.restore();
  drawButton(ctx, AGAIN_RECT, '▶  PLAY AGAIN', 'same tide, new duel', { primary: true, hovered: hoverButton === 'again' });
  drawButton(ctx, TITLE_RECT, 'TITLE', '', { hovered: hoverButton === 'title' });
}

export function drawLoss(ctx, state, hoverButton) {
  endPanel(ctx, state, false);
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 44px Arial, sans-serif';
  ctx.fillText('YOU ' + Math.max(0, state.player.life) + ' ♥   —   ' + Math.max(0, state.ai.life) + ' ♥ TIDEKEEPER', W / 2, 252);
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  const close = state.ai.life <= 4
    ? 'So close — the Tidekeeper stood on ' + Math.max(0, state.ai.life) + ' ♥.'
    : 'The Tidekeeper held the harbour this time.';
  ctx.fillText(close, W / 2, 300);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 25px Arial, sans-serif';
  const rows = [
    'Survived ' + state.round + ' rounds',
    'Damage dealt: ' + state.stats.damageDealt + '   ·   Lanes won: ' + state.stats.lanesWon,
  ];
  if (state.lastRound) {
    const names = ['HARBOR', 'REEF', 'STORM'];
    rows.push('Final lanes: ' + state.lastRound
      .map((r, i) => names[i] + ' ' + r.mine + '–' + r.theirs).join('   ·   '));
  }
  rows.forEach((row, i) => ctx.fillText(row, W / 2, 356 + i * 46));
  ctx.font = '700 19px Arial, sans-serif';
  ctx.fillStyle = '#5fe3d0';
  ctx.fillText('Tip: chase the suit triangle — a +2 on two cards flips a lane.', W / 2, 500);
  ctx.restore();
  drawButton(ctx, AGAIN_RECT, '↻  REMATCH', 'the tide always returns', { primary: true, hovered: hoverButton === 'again' });
  drawButton(ctx, TITLE_RECT, 'TITLE', '', { hovered: hoverButton === 'title' });
}

export function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,14,24,0.66)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '900 64px Georgia, serif';
  ctx.fillText('PAUSED', W / 2, 320);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillText('Esc to resume · R to restart · H for help', W / 2, 386);
  ctx.restore();
}
