// Card faces and backs, drawn entirely on canvas: suit scenes, big cost gem,
// big power shield, name and one-line ability. Legible at thumbnail size.
import { ABILITIES, PALETTE, SUITS } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSuitGlyph(ctx, suit, cx, cy, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.14);
  ctx.lineCap = 'round';
  if (suit === 'tide') {
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = cx - s + (2 * s * i) / 24;
        const py = cy + row * s * 0.55 + Math.sin((i / 24) * Math.PI * 2 + row) * s * 0.22;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (suit === 'ember') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 1.15);
    ctx.bezierCurveTo(cx + s * 0.85, cy - s * 0.25, cx + s * 0.7, cy + s * 0.55, cx + s * 0.34, cy + s * 0.95);
    ctx.bezierCurveTo(cx + s * 0.12, cy + s * 1.1, cx - s * 0.12, cy + s * 1.1, cx - s * 0.34, cy + s * 0.95);
    ctx.bezierCurveTo(cx - s * 0.7, cy + s * 0.55, cx - s * 0.85, cy - s * 0.25, cx, cy - s * 1.15);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.9)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.55, s * 0.26, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (suit === 'stone') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 1.05);
    ctx.lineTo(cx + s * 0.85, cy - s * 0.25);
    ctx.lineTo(cx + s * 0.6, cy + s * 0.95);
    ctx.lineTo(cx - s * 0.6, cy + s * 0.95);
    ctx.lineTo(cx - s * 0.85, cy - s * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = Math.max(1.5, s * 0.08);
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 1.05); ctx.lineTo(cx - s * 0.2, cy + s * 0.95);
    ctx.moveTo(cx + s * 0.85, cy - s * 0.25); ctx.lineTo(cx - s * 0.2, cy + s * 0.2);
    ctx.stroke();
  } else { // star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s * 1.1 : s * 0.48;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function wrapName(ctx, name, maxWidth) {
  const words = name.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

// opts: { effective, bonus, selected, dimmed, affordable }
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const scale = w / 130;
  ctx.save();
  if (opts.lift) { ctx.shadowColor = 'rgba(95,227,208,0.75)'; ctx.shadowBlur = 22; }
  else { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; }
  // body
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#fdf6e3');
  body.addColorStop(1, '#e8d9b8');
  roundRect(ctx, x, y, w, h, 12 * scale);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.selected ? 4 : 2.5;
  ctx.strokeStyle = opts.selected ? PALETTE.gold : suit.deep;
  ctx.stroke();
  // suit band
  ctx.save();
  roundRect(ctx, x, y, w, h, 12 * scale);
  ctx.clip();
  const band = ctx.createLinearGradient(x, y, x + w, y + h * 0.62);
  band.addColorStop(0, suit.deep);
  band.addColorStop(1, suit.color);
  ctx.fillStyle = band;
  ctx.fillRect(x, y, w, h * 0.60);
  // scene: moon + glyph + horizon waves
  ctx.fillStyle = 'rgba(255,246,214,0.92)';
  ctx.beginPath();
  ctx.arc(x + w * 0.78, y + h * 0.17, 11 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2 * scale;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = 0; px <= 20; px++) {
      const X = x + (w * px) / 20;
      const Y = y + h * (0.50 + i * 0.045) + Math.sin(px * 0.9 + i * 2) * 3 * scale;
      if (px === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.stroke();
  }
  drawSuitGlyph(ctx, card.suit, x + w / 2, y + h * 0.30, 26 * scale, suit.light);
  ctx.restore();

  // cost gem (top-left)
  const gemR = 17 * scale;
  ctx.beginPath();
  ctx.arc(x + gemR + 3, y + gemR + 3, gemR, 0, Math.PI * 2);
  ctx.fillStyle = opts.affordable === false ? '#7a2e26' : '#0e6e8c';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#bdf3ff';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${24 * scale}px Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), x + gemR + 3, y + gemR + 4);

  // suit label (top-right)
  ctx.font = `800 ${13 * scale}px Arial, sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillStyle = suit.light;
  ctx.fillText(suit.name.toUpperCase(), x + w - 8 * scale, y + 15 * scale);

  // name
  ctx.fillStyle = '#22303c';
  ctx.textAlign = 'center';
  ctx.font = `800 ${16.5 * scale}px Georgia, serif`;
  const lines = wrapName(ctx, card.name, w - 14 * scale);
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + h * 0.665 + i * 17 * scale));

  // ability pill
  if (card.ability) {
    const ab = ABILITIES[card.ability];
    const py = y + h * 0.665 + lines.length * 17 * scale + 4 * scale;
    const pillW = w - 62 * scale; // leave room for the power shield
    roundRect(ctx, x + 7 * scale, py, pillW, 20 * scale, 10 * scale);
    ctx.fillStyle = suit.deep;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${11.5 * scale}px Arial, sans-serif`;
    ctx.fillText(ab.icon + ' ' + ab.label, x + 7 * scale + pillW / 2, py + 10.5 * scale);
  }

  // power shield (bottom-right, huge)
  const eff = opts.effective !== undefined ? opts.effective : card.power;
  const pw = 44 * scale, ph = 40 * scale;
  const px = x + w - pw - 5 * scale, py2 = y + h - ph - 5 * scale;
  ctx.beginPath();
  ctx.moveTo(px, py2);
  ctx.lineTo(px + pw, py2);
  ctx.lineTo(px + pw, py2 + ph * 0.62);
  ctx.lineTo(px + pw / 2, py2 + ph);
  ctx.lineTo(px, py2 + ph * 0.62);
  ctx.closePath();
  ctx.fillStyle = eff > card.power ? '#1d7a4a' : eff < card.power ? '#8c2f24' : '#33475c';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${27 * scale}px Arial, sans-serif`;
  ctx.fillText(String(eff), px + pw / 2, py2 + ph * 0.44);

  // triangle bonus badge
  if (opts.bonus > 0) {
    ctx.beginPath();
    ctx.arc(x + w - 19 * scale, y + 42 * scale, 16 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd76a';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#8a6a2f';
    ctx.stroke();
    ctx.fillStyle = '#4a3608';
    ctx.font = `900 ${16 * scale}px Arial, sans-serif`;
    ctx.fillText('+' + opts.bonus, x + w - 19 * scale, y + 43 * scale);
  }
  if (card.debuff > 0) {
    ctx.fillStyle = '#8c2f24';
    ctx.font = `900 ${15 * scale}px Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('−' + card.debuff + ' ϟ', x + 8 * scale, y + h - 44 * scale);
  }
  if (opts.dimmed) {
    roundRect(ctx, x, y, w, h, 12 * scale);
    ctx.fillStyle = 'rgba(4,18,30,0.45)';
    ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h) {
  const scale = w / 130;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#123a56');
  grad.addColorStop(0.55, '#0b2740');
  grad.addColorStop(1, '#173f5e');
  roundRect(ctx, x, y, w, h, 12 * scale);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  roundRect(ctx, x + 7 * scale, y + 7 * scale, w - 14 * scale, h - 14 * scale, 9 * scale);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(216,179,106,0.6)';
  ctx.stroke();
  // crescent moon over waves: the Tidekeeper's mark
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.40, 20 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0e2c47';
  ctx.beginPath();
  ctx.arc(x + w / 2 + 9 * scale, y + h * 0.36, 17 * scale, 0, Math.PI * 2);
  ctx.fill();
  drawSuitGlyph(ctx, 'tide', x + w / 2, y + h * 0.68, 20 * scale, '#5fe3d0');
  ctx.restore();
}
