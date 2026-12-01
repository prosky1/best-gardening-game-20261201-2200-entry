// The HUD never hides: the calendar wheel is the game's clock and the bottom bar is its
// inventory. Both are drawn on top of everything, in a style that leaves the beds as the hero.
import { FIELD, HUD, BOTTOM, PALETTE, SEASONS, CROPS, CALENDAR } from './config.js';
import { roundRect } from './scene-art.js';

export function drawHUD(ctx, world, now) {
  const cal = world.calendar;
  const season = cal.season;
  // top bar backdrop
  ctx.fillStyle = 'rgba(8, 26, 24, 0.78)';
  ctx.fillRect(0, 0, FIELD.width, HUD.height);
  ctx.fillStyle = PALETTE.panelLine;
  ctx.fillRect(0, HUD.height - 1, FIELD.width, 1);

  // calendar wheel
  const wx = HUD.wheelX;
  const wy = HUD.wheelY;
  const wr = HUD.wheelR;
  // outer cream ring
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(wx, wy, wr + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a302a';
  ctx.beginPath();
  ctx.arc(wx, wy, wr, 0, Math.PI * 2);
  ctx.fill();
  // season quadrants
  const seg = (Math.PI * 2) / 4;
  for (let s = 0; s < 4; s += 1) {
    const start = -Math.PI / 2 + s * seg;
    ctx.fillStyle = SEASONS[s].color;
    ctx.globalAlpha = s === cal.seasonIndex ? 1 : 0.35;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.arc(wx, wy, wr - 4, start, start + seg);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // tick marks for 28 days
  const daysPerYear = CALENDAR.daysPerSeason * CALENDAR.seasonsPerYear;
  for (let d = 0; d < daysPerYear; d += 1) {
    const a = -Math.PI / 2 + (d / daysPerYear) * Math.PI * 2;
    const inner = wr - 9;
    const outer = wr - 2;
    ctx.strokeStyle = 'rgba(243, 230, 198, 0.55)';
    ctx.lineWidth = d % 7 === 0 ? 1.6 : 0.8;
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(a) * inner, wy + Math.sin(a) * inner);
    ctx.lineTo(wx + Math.cos(a) * outer, wy + Math.sin(a) * outer);
    ctx.stroke();
  }
  // needle
  const angle = -Math.PI / 2 + ((cal.yearDay - 0.5) / daysPerYear) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(wx, wy);
  ctx.lineTo(wx + Math.cos(angle) * (wr - 12), wy + Math.sin(angle) * (wr - 12));
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(wx, wy, 4, 0, Math.PI * 2);
  ctx.fill();
  // inner label
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(season.title, wx, wy - 6);
  ctx.font = '9px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.creamDim;
  ctx.fillText(`Day ${cal.dayOfSeason} of 7`, wx, wy + 9);

  // text block to the right of the wheel
  let tx = wx + wr + 18;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = season.color;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(season.title, tx, 34);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Day ${cal.dayOfSeason} of 7  ·  Year day ${cal.yearDay} / ${cal.yearLength}`, tx, 52);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Moon: ${cal.moonName}`, tx, 70);
  // next full moon highlight
  const nxt = cal.nextFullMoon;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`Moonwater: Terrace ${String.fromCharCode(65 + (2 - nxt.terraceRow))} ${fullMoonWhenText(nxt)}`, tx, 88);

  // coins pill
  const coinX = 560;
  drawPill(ctx, coinX, 18, 150, 40, 'rgba(242, 193, 78, 0.16)');
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('COINS', coinX + 12, 34);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(String(world.inventory.coins), coinX + 12, 54);

  // can charges
  const canX = 730;
  drawPill(ctx, canX, 18, 170, 40, 'rgba(44, 143, 140, 0.18)');
  ctx.fillStyle = PALETTE.teal;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CAN', canX + 12, 34);
  for (let c = 0; c < 6; c += 1) {
    const cx = canX + 52 + c * 16;
    const cy = 44;
    if (c < world.can.charges) {
      ctx.fillStyle = '#6fb6e8';
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1f4a6b';
      ctx.beginPath();
      ctx.arc(cx - 1.5, cy - 1.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(243,230,198,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillText(`${world.can.charges}/6`, canX + 150, 48);

  // controls hint
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillText('P pause  ·  M mute  ·  R restart  ·  1-4 seeds  ·  E place', FIELD.width - 14, 26);
  ctx.fillText('WASD move  ·  mouse aim  ·  click / Space act', FIELD.width - 14, 42);

  // bottom bar
  ctx.fillStyle = 'rgba(8, 26, 24, 0.88)';
  roundRect(ctx, 12, BOTTOM.y, FIELD.width - 24, BOTTOM.height - 6, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  roundRect(ctx, 12, BOTTOM.y, FIELD.width - 24, BOTTOM.height - 6, 12);
  ctx.stroke();

  // seeds
  const seedStartX = 24;
  const seedW = 168;
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const sx = seedStartX + i * (seedW + 8);
    const sy = BOTTOM.y + 8;
    const sh = BOTTOM.height - 22;
    const selected = world.selectedSeed === i;
    ctx.fillStyle = selected ? 'rgba(242, 193, 78, 0.20)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, sx, sy, seedW, sh, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      roundRect(ctx, sx, sy, seedW, sh, 8);
      ctx.stroke();
    }
    // key badge
    ctx.fillStyle = selected ? PALETTE.gold : 'rgba(243,230,198,0.4)';
    ctx.beginPath();
    ctx.arc(sx + 14, sy + 14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a302a';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(crop.key, sx + 14, sy + 14);
    // swatch
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(sx + 34, sy + 26, 11, 0, Math.PI * 2);
    ctx.fill();
    // name + count
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(crop.name, sx + 52, sy + 18);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`seed x${world.inventory.seeds[crop.id] ?? 0}`, sx + 52, sy + 34);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(`${crop.seedCost}c`, sx + 52, sy + 48);
    // price factor tag
    const mood = seasonMoodSafe(crop, cal.seasonIndex);
    ctx.fillStyle = mood === 'in season' ? '#9fe39f' : mood === 'out of season' ? '#e8a0a0' : PALETTE.muted;
    ctx.font = '9px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(mood, sx + seedW - 6, sy + sh - 6);
  }

  // basket
  const baskX = 720;
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BASKET', baskX, BOTTOM.y + 18);
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const bx = baskX + i * 74;
    const by = BOTTOM.y + 26;
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(bx + 12, by + 12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(world.inventory.basket[crop.id] ?? 0), bx + 12, by + 12);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '9px system-ui, sans-serif';
    ctx.fillText(crop.short, bx + 4, by + 30);
  }
  // total basket value
  const total = basketTotalSafe(world.inventory, cal.seasonIndex);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`sell value ${total}c`, baskX, BOTTOM.y + BOTTOM.height - 12);
}

function drawPill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
}

function seasonMoodSafe(crop, seasonIndex) {
  const gap = Math.min((crop.love - seasonIndex + 4) % 4, (seasonIndex - crop.love + 4) % 4);
  return gap === 0 ? 'in season' : gap === 2 ? 'out of season' : 'steady';
}

function fullMoonWhenText(nxt) {
  if (nxt.nights === 0) return 'tonight';
  if (nxt.nights === 1) return 'tomorrow night';
  return `in ${nxt.nights} nights`;
}

import { nextFullMoon } from './calendar-seasons.js';
import { basketTotal } from './inventory-market.js';

function basketTotalSafe(inv, seasonIndex) {
  return basketTotal(inv, seasonIndex);
}
