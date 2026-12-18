// The moonlit harbour table: backdrop, three brass-framed lanes, lane cards,
// lane power totals and the Tidekeeper's face-down hand.
import { H, LANES, PALETTE, TABLE, W } from './config.js';
import { effectivePower, laneTotal, triangleBonus } from './rules.js';
import { drawCard, drawCardBack, roundRect } from './render-cards.js';

export function laneRect(i) {
  return { x: TABLE.laneX[i], y: TABLE.laneY, w: TABLE.laneW, h: TABLE.laneH };
}

export function handCardRect(index, count) {
  const spacing = count > 5 ? 104 : 142;
  const totalW = spacing * (count - 1) + TABLE.handCardW;
  const startX = (W - totalW) / 2;
  return { x: startX + index * spacing, y: TABLE.handY, w: TABLE.handCardW, h: TABLE.handCardH };
}

function laneCardPos(laneIndex, side, index, count) {
  const lane = laneRect(laneIndex);
  const w = TABLE.laneCardW, h = TABLE.laneCardH;
  const spacing = count > 2 ? 112 : 122;
  const totalW = spacing * (count - 1) + w;
  const x = lane.x + (lane.w - totalW) / 2 + index * spacing;
  const y = side === 'ai' ? lane.y + 46 : lane.y + lane.h - h - 40;
  return { x, y, w, h };
}

export function drawBackdrop(ctx, now, frozen) {
  const t = frozen ? 1200 : now;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#071a30');
  sky.addColorStop(0.45, '#0a2c42');
  sky.addColorStop(1, '#06202e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // moon + halo
  const halo = ctx.createRadialGradient(1130, 92, 10, 1130, 92, 190);
  halo.addColorStop(0, 'rgba(255,240,196,0.5)');
  halo.addColorStop(1, 'rgba(255,240,196,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(920, 0, 360, 300);
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath(); ctx.arc(1130, 92, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,200,150,0.5)';
  ctx.beginPath(); ctx.arc(1114, 80, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1146, 108, 6, 0, Math.PI * 2); ctx.fill();
  // stars (fixed pattern, twinkle by time)
  ctx.fillStyle = '#cfe9ff';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % W;
    const sy = (i * 97) % 300;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // distant harbour silhouette: masts, roofs, lighthouse
  ctx.fillStyle = 'rgba(4,20,34,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  const roofs = [0, 90, 60, 150, 95, 210, 70, 300, 110, 380, 65, 470, 100, 560, 75, 650, 105, 740, 60, 830, 95, 920, 70, 1010, 100, 1100, 65, 1190, 95, 1280];
  for (let i = 0; i < roofs.length; i += 2) {
    ctx.lineTo(roofs[i], 150 - (roofs[i + 1] || 60) * 0.55);
    ctx.lineTo(roofs[i] + 45, 150 - (roofs[i + 1] || 60) * 0.55);
  }
  ctx.lineTo(W, 150); ctx.lineTo(W, 190); ctx.lineTo(0, 190);
  ctx.closePath(); ctx.fill();
  for (const mx of [180, 520, 880, 1180]) {
    ctx.fillRect(mx, 30, 4, 130);
    ctx.beginPath();
    ctx.moveTo(mx + 4, 38); ctx.lineTo(mx + 44, 120); ctx.lineTo(mx + 4, 120);
    ctx.closePath();
    ctx.fillStyle = 'rgba(10,38,58,0.9)'; ctx.fill();
    ctx.fillStyle = 'rgba(4,20,34,0.85)';
  }
  // lanterns along the quay
  for (let i = 0; i < 9; i++) {
    const lx = 70 + i * 145;
    const flicker = 0.75 + 0.25 * Math.sin(t / 300 + i * 2.4);
    const glow = ctx.createRadialGradient(lx, 168, 2, lx, 168, 42);
    glow.addColorStop(0, `rgba(255,183,92,${0.55 * flicker})`);
    glow.addColorStop(1, 'rgba(255,183,92,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 42, 126, 84, 84);
    ctx.fillStyle = '#ffb75c';
    ctx.beginPath(); ctx.arc(lx, 168, 5, 0, Math.PI * 2); ctx.fill();
  }
  // felt table
  const felt = ctx.createRadialGradient(W / 2, 400, 120, W / 2, 400, 780);
  felt.addColorStop(0, '#0e4256');
  felt.addColorStop(0.7, '#0a3145');
  felt.addColorStop(1, '#051c2a');
  roundRect(ctx, 26, 60, W - 52, 452, 26);
  ctx.fillStyle = felt;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.stroke();
  // animated tide lines on the felt
  ctx.strokeStyle = 'rgba(95,227,208,0.13)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let px = 0; px <= 64; px++) {
      const X = 40 + (px / 64) * (W - 80);
      const Y = 150 + row * 96 + Math.sin(px * 0.55 + t / 700 + row * 1.7) * 7;
      if (px === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.stroke();
  }
}

function drawLane(ctx, state, i, now) {
  const lane = LANES[i];
  const r = laneRect(i);
  const legal = state.screen === 'play' && state.phase === 'player' && state.selected >= 0
    && state.lanes[i].length < TABLE.maxPerLaneSide
    && state.player.hand[state.selected]
    && state.player.hand[state.selected].cost <= state.player.energy;
  const resolving = state.resolvingLane === i;
  ctx.save();
  roundRect(ctx, r.x, r.y, r.w, r.h, 18);
  const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  grad.addColorStop(0, 'rgba(10,44,64,0.92)');
  grad.addColorStop(0.5, 'rgba(8,34,52,0.88)');
  grad.addColorStop(1, 'rgba(12,52,66,0.92)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = resolving || (legal && state.hoverLane === i) ? 4 : 2.5;
  ctx.strokeStyle = resolving ? PALETTE.gold : legal ? lane.glow : PALETTE.panelEdge;
  if (legal && !state.frozen) {
    ctx.shadowColor = lane.glow;
    ctx.shadowBlur = 14 + 8 * Math.sin(now / 220);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  // header: lane name + key hint
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = lane.glow;
  ctx.font = '900 25px Georgia, serif';
  ctx.fillText(lane.glyph + '  ' + lane.name + '  ' + lane.glyph, r.x + r.w / 2, r.y + 23);
  ctx.font = '700 13px Arial, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('[' + lane.key + ']', r.x + r.w - 26, r.y + 23);
  // tide divider between the two sides
  const midY = r.y + r.h / 2 + 4;
  ctx.strokeStyle = 'rgba(95,227,208,0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let px = 0; px <= 40; px++) {
    const X = r.x + 14 + (px / 40) * (r.w - 28);
    const Y = midY + Math.sin(px * 0.8 + (state.frozen ? 2 : now / 420)) * 3.5;
    if (px === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
  }
  ctx.stroke();

  // cards, both sides
  for (const side of ['ai', 'player']) {
    const cards = side === 'ai' ? state.aiLanes[i] : state.lanes[i];
    cards.forEach((card, index) => {
      const pos = laneCardPos(i, side, index, cards.length);
      const age = state.frozen ? 1 : Math.min(1, (now - card.bornAt) / 320);
      const drop = (1 - age) * (side === 'ai' ? -46 : 46);
      drawCard(ctx, card, pos.x, pos.y + drop, pos.w, pos.h, {
        effective: effectivePower(state, i, side, card),
        bonus: triangleBonus(state, i, side, card),
        affordable: true,
      });
    });
    if (cards.length === 0) {
      ctx.fillStyle = 'rgba(159,195,216,0.4)';
      ctx.font = '700 15px Arial, sans-serif';
      ctx.fillText(side === 'ai' ? 'Tidekeeper waters' : 'Your waters — play here',
        r.x + r.w / 2, side === 'ai' ? r.y + 118 : r.y + r.h - 112);
    }
  }

  // lane totals: theirs top, yours bottom, winner ringed
  const mine = laneTotal(state, i, 'player');
  const theirs = laneTotal(state, i, 'ai');
  const badge = (value, cx, cy, winning) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 27, 0, Math.PI * 2);
    ctx.fillStyle = winning ? '#1d7a4a' : '#10283c';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = winning ? PALETTE.good : PALETTE.brass;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.fillText(String(value), cx, cy + 1);
  };
  badge(theirs, r.x + 36, r.y + 25, theirs > mine);
  badge(mine, r.x + 36, r.y + r.h - 25, mine > theirs);
  ctx.font = '800 11px Arial, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('FOE', r.x + 36, r.y + 60);
  ctx.fillText('YOU', r.x + 36, r.y + r.h - 60);
  ctx.restore();
}

export function drawTable(ctx, state, now) {
  drawBackdrop(ctx, now, state.frozen);
  for (let i = 0; i < 3; i++) drawLane(ctx, state, i, now);
  // Tidekeeper's hand: face-down backs peeking over the top of the table
  const count = state.ai.hand.length;
  const bw = 66, bh = 94, spacing = 48;
  const startX = W / 2 - (spacing * (count - 1) + bw) / 2;
  for (let i = 0; i < count; i++) {
    drawCardBack(ctx, startX + i * spacing, -28, bw, bh);
  }
}
