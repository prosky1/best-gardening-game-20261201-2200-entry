// The renderer is a pure function of the world plus a screen tag. It never mutates state; it
// only paints, so a screenshot taken at any frame is a faithful picture of that frame.
import { FIELD, PALETTE, CROPS, STAGE_NAMES } from './config.js';
import { drawBackground, drawTerraces, drawBeds, drawPond, drawMarket, drawStall, drawStallRows } from './scene-art.js';
import { drawCrop } from './crop-art.js';
import { drawHUD } from './hud-calendar.js';
import { pointOnArc } from './gardener-and-can.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_FESTIVAL } from './terrace-world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  let t0 = performance.now();

  function draw(world, screen, best) {
    const now = (performance.now() - t0) / 1000;
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    // background + terraces
    drawBackground(ctx, world.calendar.seasonIndex, now);
    drawTerraces(ctx, now, world.moonWateredTerrace, world.fullMoonThisNight);
    // beds
    const aimIndex = world.gardener.aimIndex;
    drawBeds(ctx, world.plots, now, world.selectedPlot, aimIndex);
    // crops on beds
    for (const p of world.plots) {
      if (p.crop) {
        const cx = p.bed.x + p.bed.w / 2;
        const baseY = p.bed.y + p.bed.h - 6;
        drawCrop(ctx, p.crop, cx, baseY, now, {});
      }
    }
    // particles
    drawParticles(ctx, world.particles, now);
    // pond + market + stall
    drawPond(ctx, now);
    drawMarket(ctx, now, basketValue(world));
    drawStallPanel(ctx, world, now);
    // gardener
    drawGardener(ctx, world, now);
    // watering arc
    drawWaterArc(ctx, world, now);
    // popups
    drawPopups(ctx, world.popups);
    // HUD always on top
    drawHUD(ctx, world, now);

    // overlays
    if (screen === SCREEN_TITLE) drawTitle(ctx, world, now);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx);
    else if (screen === SCREEN_FESTIVAL) drawFestival(ctx, world);

    // dusk / day-end overlay
    if (world.phase !== 'play' && screen === SCREEN_PLAY) drawDayEnd(ctx, world, now);
  }

  return { draw };
}

function basketValue(world) {
  // quick sum using inventory
  const inv = world.inventory;
  const si = world.calendar.seasonIndex;
  let total = 0;
  for (const c of CROPS) {
    const n = inv.basket[c.id] ?? 0;
    if (n > 0) {
      const gap = Math.min((c.love - si + 4) % 4, (si - c.love + 4) % 4);
      const mult = gap === 0 ? 1.5 : gap === 2 ? 0.75 : 1;
      total += Math.round(c.price * mult) * n;
    }
  }
  return total;
}

function drawParticles(ctx, particles, now) {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.max);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPopups(ctx, popups) {
  for (const pu of popups) {
    const alpha = Math.max(0, pu.life / pu.max);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pu.color;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pu.text, pu.x, pu.y);
    ctx.globalAlpha = 1;
  }
}

function drawGardener(ctx, world, now) {
  const g = world.gardener;
  const bob = Math.sin(g.walkCycle) * (g.moving ? 3 : 1);
  ctx.save();
  ctx.translate(g.x, g.y + bob);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // boots
  ctx.fillStyle = '#2a221a';
  ctx.fillRect(-10, -2, 7, 8);
  ctx.fillRect(3, -2, 7, 8);
  // legs
  ctx.fillStyle = '#3a4a3a';
  ctx.fillRect(-9, -16, 6, 14);
  ctx.fillRect(3, -16, 6, 14);
  // tunic
  ctx.fillStyle = '#2c8f8c';
  ctx.beginPath();
  ctx.moveTo(-13, -18);
  ctx.lineTo(13, -18);
  ctx.lineTo(10, -40);
  ctx.lineTo(-10, -40);
  ctx.closePath();
  ctx.fill();
  // apron
  ctx.fillStyle = '#c9785a';
  ctx.fillRect(-7, -36, 14, 18);
  // arms
  ctx.fillStyle = '#2c8f8c';
  ctx.fillRect(-16, -34, 5, 14);
  ctx.fillRect(11, -34, 5, 14);
  // hands
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(-13, -20, 4, 0, Math.PI * 2);
  ctx.arc(13, -20, 4, 0, Math.PI * 2);
  ctx.fill();
  // watering can in hand (right side, facing)
  const facing = g.facing;
  ctx.save();
  ctx.scale(facing, 1);
  const canX = facing > 0 ? 14 : -22;
  // tilt during watering
  const tilt = g.waterT > 0 ? -0.9 : -0.2;
  ctx.translate(canX, -26);
  ctx.rotate(tilt);
  ctx.fillStyle = '#8aa0a0';
  ctx.fillRect(-8, -4, 18, 10);
  ctx.fillStyle = '#5a7070';
  ctx.fillRect(-8, 2, 18, 4);
  // spout
  ctx.fillStyle = '#8aa0a0';
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(20, -8);
  ctx.lineTo(20, -4);
  ctx.lineTo(10, 2);
  ctx.closePath();
  ctx.fill();
  // handle
  ctx.strokeStyle = '#5a7070';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -6, 7, Math.PI * 0.3, Math.PI * 1.1);
  ctx.stroke();
  ctx.restore();
  // head
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(0, -46, 9, 0, Math.PI * 2);
  ctx.fill();
  // hat (straw)
  ctx.fillStyle = '#e8d8a0';
  ctx.beginPath();
  ctx.ellipse(0, -52, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9b070';
  ctx.fillRect(-9, -56, 18, 6);
  ctx.fillStyle = PALETTE.tealDeep;
  ctx.fillRect(-9, -51, 18, 2);
  ctx.restore();
}

function drawWaterArc(ctx, world, now) {
  const g = world.gardener;
  if (g.waterT <= 0 || !g.waterArc) return;
  const arc = g.waterArc;
  const t = g.waterT;
  // faint arc line
  ctx.strokeStyle = 'rgba(111, 182, 232, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i <= 20; i += 1) {
    const pt = pointOnArc(arc, i / 20);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();
  // droplets travelling along the arc
  for (let i = 0; i < 8; i += 1) {
    const param = (t + i * 0.12) % 1;
    const pt = pointOnArc(arc, param);
    const alpha = 0.9 - i * 0.08;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = '#6fb6e8';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStallPanel(ctx, world, now) {
  const x = STALL.x;
  const y = STALL.y;
  const w = STALL.w;
  const h = STALL.h;
  // panel
  ctx.fillStyle = 'rgba(12, 34, 30, 0.86)';
  roundRectImported(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  roundRectImported(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEED STALL', x + w / 2, y + 18);
  drawStallRows(ctx, CROPS, world.inventory.seeds, world.inventory.coins, world.selectedSeed, world.calendar.seasonIndex, x, y, w);
  // click-to-buy handled in main via mouse; here just visual
}

function drawTitle(ctx, world, now) {
  // dim veil
  ctx.fillStyle = 'rgba(6, 18, 16, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // panel
  const pw = 760;
  const ph = 520;
  const px = (FIELD.width - pw) / 2;
  const py = (FIELD.height - ph) / 2;
  ctx.fillStyle = 'rgba(12, 34, 30, 0.92)';
  roundRectImported(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRectImported(ctx, px, py, pw, ph, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('MOONBLOOM TERRACES', FIELD.width / 2, py + 62);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 16px system-ui, sans-serif';
  ctx.fillText('plant by the calendar, water by the moon', FIELD.width / 2, py + 92);
  // one rule card
  ctx.fillStyle = 'rgba(242, 193, 78, 0.12)';
  roundRectImported(ctx, px + 40, py + 118, pw - 80, 74, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('ONE RULE', FIELD.width / 2, py + 142);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('The calendar turns, the moon waters one terrace. Plant what the season rewards,', FIELD.width / 2, py + 166);
  ctx.fillText('water before the dawn, and harvest before the aphids arrive.', FIELD.width / 2, py + 186);
  // controls
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px system-ui, sans-serif';
  const cx0 = px + 60;
  let cy = py + 220;
  const lines = [
    ['WASD / arrows', 'move the gardener'],
    ['Mouse', 'aim at a bed'],
    ['Click / Space', 'plant, water or harvest'],
    ['1 - 4', 'choose a seed'],
    ['E', 'refill at the pond, sell at the crate'],
    ['P', 'pause     M  mute     R  restart'],
  ];
  for (const [k, v] of lines) {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(k, cx0, cy);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(v, cx0 + 170, cy);
    cy += 22;
  }
  // calendar preview strip
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('Four seasons of seven days. Each crop loves one season and pays 1.5x in it.', FIELD.width / 2, py + 372);
  // crop list
  ctx.textAlign = 'left';
  let cyy = py + 396;
  for (const crop of CROPS) {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(px + 60 + 8, cyy + 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`${crop.name}  —  ${crop.blurb}`, px + 80, cyy + 8);
    cyy += 20;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 18px system-ui, sans-serif';
  const pulse = 0.6 + 0.4 * Math.sin(now * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('Click or press Space to start', FIELD.width / 2, py + ph - 40);
  ctx.globalAlpha = 1;
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(6, 18, 16, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('P or Space to resume', FIELD.width / 2, FIELD.height / 2 + 36);
}

function drawFestival(ctx, world) {
  ctx.fillStyle = 'rgba(6, 18, 16, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const f = world.festival;
  const pw = 620;
  const ph = 460;
  const px = (FIELD.width - pw) / 2;
  const py = (FIELD.height - ph) / 2;
  ctx.fillStyle = 'rgba(12, 34, 30, 0.95)';
  roundRectImported(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRectImported(ctx, px, py, pw, ph, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('BLOOM FESTIVAL', FIELD.width / 2, py + 52);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 14px system-ui, sans-serif';
  ctx.fillText('the year is done', FIELD.width / 2, py + 78);
  // grade
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText(f.grade, FIELD.width / 2, py + 150);
  // stats
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '15px system-ui, sans-serif';
  let yy = py + 190;
  ctx.fillText(`Total coins earned: ${f.earned}`, px + 40, yy); yy += 26;
  ctx.fillText(`Best season: ${f.bestSeason}`, px + 40, yy); yy += 26;
  ctx.fillText('Harvested:', px + 40, yy); yy += 20;
  for (const h of f.harvested) {
    ctx.fillStyle = h.crop.color;
    ctx.beginPath();
    ctx.arc(px + 56, yy - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`${h.crop.name}: ${h.count}`, px + 70, yy);
    yy += 20;
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('R to retry  ·  keep gardening (endless)', FIELD.width / 2, py + ph - 30);
}

function drawDayEnd(ctx, world, now) {
  // dusk fade
  let alpha = 0;
  if (world.phase === 'dusk') alpha = world.phaseT / DAY.dusk;
  else if (world.phase === 'card') alpha = 1;
  else if (world.phase === 'moon') alpha = 1;
  else if (world.phase === 'dawn') alpha = 1 - world.phaseT / DAY.dawn;
  ctx.fillStyle = `rgba(6, 18, 16, ${0.55 * alpha})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (world.phase === 'card' || world.phase === 'moon') {
    const cardW = 420;
    const cardH = 150;
    const cx = (FIELD.width - cardW) / 2;
    const cy = (FIELD.height - cardH) / 2 - 40;
    ctx.fillStyle = 'rgba(12, 34, 30, 0.92)';
    roundRectImported(ctx, cx, cy, cardW, cardH, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    roundRectImported(ctx, cx, cy, cardW, cardH, 14);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(`Day ${world.day - 1} complete`, FIELD.width / 2, cy + 46);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`${SEASONS[world.calendar.seasonIndex].title} · Day ${world.calendar.dayOfSeason} of 7`, FIELD.width / 2, cy + 74);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('the garden rests', FIELD.width / 2, cy + 100);
  }
  if (world.phase === 'moon') {
    // moonwater banner
    ctx.fillStyle = 'rgba(159, 208, 224, 0.9)';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FULL MOON — the moon waters a terrace', FIELD.width / 2, FIELD.height / 2 + 120);
  }
}

import { STALL } from './config.js';
import { roundRect } from './scene-art.js';
// roundRect imported from scene-art for stall panel; alias
function roundRectImported(ctx, x, y, w, h, r) { roundRect(ctx, x, y, w, h, r); }
import { basketTotal } from './inventory-market.js';
// unused import guard
void basketTotal;
