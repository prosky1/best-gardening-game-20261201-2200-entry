// The garden is the hero. These drawings stay flat and readable so the beds, the crops and the
// gardener on top of them are what the eye lands on first.
import { FIELD, BEDS, TERRACE_ROWS, POND, MARKET, STALL, PALETTE, SEASONS } from './config.js';
import { hash2 } from './random.js';

export function drawBackground(ctx, seasonIndex, now) {
  const season = SEASONS[seasonIndex];
  const grd = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grd.addColorStop(0, season.sky);
  grd.addColorStop(0.55, PALETTE.skyLow);
  grd.addColorStop(1, PALETTE.hillNear);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Distant hills with a soft haze, so the terraces read as the foreground.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = 0; x <= FIELD.width; x += 40) {
    const y = 280 + Math.sin(x * 0.006 + seasonIndex) * 26 + Math.sin(x * 0.013) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();

  // A few tall silhouettes behind the back terrace: a cypress and a lantern post.
  drawSilhouettes(ctx, seasonIndex);

  // Seasonal particles, kept sparse and slow.
  drawSeasonParticles(ctx, season, now, seasonIndex);

  // A faint moon in the upper right, its phase drawn by the HUD separately; this is just mood.
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(FIELD.width - 90, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSilhouettes(ctx, seasonIndex) {
  ctx.fillStyle = 'rgba(10, 30, 26, 0.55)';
  // cypress left
  ctx.beginPath();
  ctx.moveTo(230, 150);
  ctx.lineTo(210, 260);
  ctx.lineTo(250, 260);
  ctx.closePath();
  ctx.fill();
  // cypress right of terraces
  ctx.beginPath();
  ctx.moveTo(1080, 170);
  ctx.lineTo(1062, 270);
  ctx.lineTo(1100, 270);
  ctx.closePath();
  ctx.fill();
  // lantern post
  ctx.fillStyle = 'rgba(20, 40, 36, 0.6)';
  ctx.fillRect(1160, 230, 6, 90);
  ctx.fillStyle = 'rgba(242, 193, 78, 0.35)';
  ctx.beginPath();
  ctx.arc(1163, 226, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawSeasonParticles(ctx, season, now, seasonIndex) {
  const count = 26;
  for (let i = 0; i < count; i += 1) {
    const px = (i * 97 + now * 14) % FIELD.width;
    const base = (i * 53) % FIELD.height;
    const py = (base + now * (season.particle === 'snow' ? 22 : 8)) % FIELD.height;
    if (season.particle === 'petal') {
      ctx.fillStyle = 'rgba(240, 170, 190, 0.55)';
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(now + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3, 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (season.particle === 'heat') {
      ctx.fillStyle = 'rgba(255, 210, 120, 0.25)';
      ctx.beginPath();
      ctx.arc(px, py, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (season.particle === 'leaf') {
      ctx.fillStyle = 'rgba(200, 120, 60, 0.55)';
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(now * 0.6 + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(220, 240, 255, 0.6)';
      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawTerraces(ctx, now, fullMoonTerrace, moonGlow) {
  // Terraces back to front. Each is a terracotta platform with a darker front lip.
  for (let row = 0; row < TERRACE_ROWS.length; row += 1) {
    const tr = TERRACE_ROWS[row];
    const top = tr.bedTop - 26;
    const h = BEDS.height + 42;
    const x = BEDS.terraceLeft;
    const w = BEDS.terraceRight - BEDS.terraceLeft;
    // platform top
    ctx.fillStyle = PALETTE.terraceTop;
    roundRect(ctx, x, top, w, h, 12);
    ctx.fill();
    // front lip shadow
    ctx.fillStyle = PALETTE.terraceLip;
    ctx.fillRect(x + 8, top + h - 12, w - 16, 12);
    // front face
    ctx.fillStyle = PALETTE.terraceFace;
    roundRect(ctx, x + 6, top + h - 6, w - 12, 16, 6);
    ctx.fill();
    // supports
    ctx.fillStyle = PALETTE.terraceShade;
    for (let s = 0; s < 4; s += 1) {
      const sx = x + 40 + s * ((w - 80) / 3);
      ctx.fillRect(sx, top + h, 8, 14);
    }
    // a little grass/vine on the front lip
    ctx.fillStyle = 'rgba(40, 90, 55, 0.35)';
    for (let v = 0; v < 12; v += 1) {
      const vx = x + 14 + v * ((w - 28) / 11);
      ctx.fillRect(vx, top - 4, 2, 6);
    }
    // full-moon highlight on the terrace that will be watered
    if (fullMoonTerrace === row) {
      ctx.save();
      ctx.globalAlpha = 0.18 + 0.08 * Math.sin(now * 2.4);
      ctx.fillStyle = '#9fd0e0';
      ctx.fillRect(x - 6, top - 4, w + 12, h + 8);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#9fd0e0';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(x - 4, top - 2, w + 8, h + 4);
      ctx.setLineDash([]);
      ctx.restore();
    }
  }
}

export function drawBeds(ctx, plots, now, selectedPlot, aimIndex) {
  for (let i = 0; i < plots.length; i += 1) {
    const p = plots[i];
    const bed = p.bed;
    // bed frame
    ctx.fillStyle = PALETTE.bedFrame;
    roundRect(ctx, bed.x - 4, bed.y - 4, bed.w + 8, bed.h + 8, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.bedRim;
    roundRect(ctx, bed.x - 2, bed.y - 2, bed.w + 4, bed.h + 4, 9);
    ctx.fill();
    // soil
    const wet = p.moisture;
    let soil = PALETTE.soilDry;
    if (wet >= 0.72) soil = PALETTE.soilWet;
    else if (wet >= 0.45) soil = PALETTE.soilDamp;
    ctx.fillStyle = soil;
    roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 7);
    ctx.fill();
    // furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1;
    for (let f = 1; f < 4; f += 1) {
      const fy = bed.y + (bed.h / 4) * f;
      ctx.beginPath();
      ctx.moveTo(bed.x + 6, fy);
      ctx.lineTo(bed.x + bed.w - 6, fy);
      ctx.stroke();
    }
    // rim highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bed.x + 1, bed.y + 1, bed.w - 2, bed.h - 2);

    // selected / hovered highlight
    if (i === selectedPlot || i === aimIndex) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(bed.x - 6, bed.y - 6, bed.w + 12, bed.h + 12);
      ctx.setLineDash([]);
    }

    // empty bed hint
    if (!p.crop) {
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('plant', bed.x + bed.w / 2, bed.y + bed.h / 2);
      ctx.globalAlpha = 1;
    } else {
      // droplet icon on dry crops
      if (p.moisture < 0.45 && !p.crop.rotten) {
        drawDropletIcon(ctx, bed.x + bed.w - 16, bed.y + 14, now);
      }
      // rot risk warning: ripe and soaked
      if (p.crop && !p.crop.rotten && p.crop.progress >= p.crop.def.growPoints && p.moisture >= 0.7) {
        ctx.fillStyle = '#e4572e';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('rot risk', bed.x + bed.w / 2, bed.y - 10);
      }
    }
  }
}

function drawDropletIcon(ctx, x, y, now) {
  const bob = Math.sin(now * 4) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#6fb6e8';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.quadraticCurveTo(6, 0, 0, 7);
  ctx.quadraticCurveTo(-6, 0, 0, -8);
  ctx.fill();
  ctx.strokeStyle = '#1f4a6b';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawPond(ctx, now) {
  // moon-pond: teal ellipse with a moon reflection and reeds.
  ctx.save();
  ctx.translate(POND.x, POND.y);
  // bank
  ctx.fillStyle = '#2a5a4a';
  ctx.beginPath();
  ctx.ellipse(0, 0, POND.rx + 12, POND.ry + 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // water
  const grd = ctx.createRadialGradient(-10, -8, 4, 0, 0, POND.rx);
  grd.addColorStop(0, '#5fd0cc');
  grd.addColorStop(0.6, '#2c8f8c');
  grd.addColorStop(1, '#145f66');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.ellipse(0, 0, POND.rx, POND.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  // moon reflection
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#e9f4ec';
  ctx.beginPath();
  ctx.ellipse(-12, -6, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#9fd0e0';
  ctx.beginPath();
  ctx.ellipse(18, 6, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    const r = 0.5 + 0.5 * Math.sin(now * 1.2 + i * 1.3);
    ctx.beginPath();
    ctx.ellipse(0, 0, POND.rx * (0.35 + i * 0.2 + r * 0.06), POND.ry * (0.35 + i * 0.2 + r * 0.06), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // reeds
  ctx.strokeStyle = '#3a7a5a';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i += 1) {
    const rx = -POND.rx + 14 + i * 12;
    ctx.beginPath();
    ctx.moveTo(rx, POND.ry - 4);
    ctx.quadraticCurveTo(rx + 2, POND.ry - 18, rx + 1, POND.ry - 30);
    ctx.stroke();
  }
  ctx.restore();
  // label
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOON-POND', POND.x, POND.y - POND.ry - 18);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('E to refill', POND.x, POND.y - POND.ry - 4);
}

export function drawMarket(ctx, now, basketTotalValue) {
  // crate
  const x = MARKET.x;
  const y = MARKET.y;
  const w = MARKET.w;
  const h = MARKET.h;
  ctx.fillStyle = '#6b4a2a';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#8a6438';
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 8);
  ctx.fill();
  // slats
  ctx.strokeStyle = 'rgba(40,25,10,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    const sx = x + (w / 4) * i;
    ctx.beginPath();
    ctx.moveTo(sx, y + 8);
    ctx.lineTo(sx, y + h - 8);
    ctx.stroke();
  }
  // a few crop silhouettes in the crate
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(x + 26, y + 26, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.ellipse(x + 52, y + 28, 5, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9dbe8';
  ctx.beginPath();
  ctx.moveTo(x + 78, y + 20);
  ctx.lineTo(x + 70, y + 36);
  ctx.lineTo(x + 86, y + 36);
  ctx.closePath();
  ctx.fill();
  // label
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET CRATE', x + w / 2, y - 10);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('E to sell basket', x + w / 2, y - 24 + 14);
  if (basketTotalValue > 0) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`${basketTotalValue} coins waiting`, x + w / 2, y + h + 16);
  }
}

export function drawStall(ctx, now, seeds, coins, selectedSeed, seasonIndex) {
  const x = STALL.x;
  const y = STALL.y;
  const w = STALL.w;
  const h = STALL.h;
  ctx.fillStyle = 'rgba(12, 34, 30, 0.86)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEED STALL', x + w / 2, y + 18);
  // rows
  const CROPS = (window.__crops || []);
  // stall receives crops via caller; here we read from global shim set by renderer. Better: pass crops.
}

export function drawStallRows(ctx, crops, seeds, coins, selectedSeed, seasonIndex, x, y, w) {
  let yy = y + 34;
  for (let i = 0; i < crops.length; i += 1) {
    const crop = crops[i];
    const rowY = yy + i * 58;
    const stock = seeds[crop.id] ?? 0;
    const cost = Math.round(crop.seedCost);
    const canBuy = coins >= cost;
    // row background
    ctx.fillStyle = selectedSeed === i ? 'rgba(242, 193, 78, 0.18)' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, x + 8, rowY, w - 16, 52, 8);
    ctx.fill();
    if (selectedSeed === i) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.6;
      roundRect(ctx, x + 8, rowY, w - 16, 52, 8);
      ctx.stroke();
    }
    // swatch
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 26, rowY + 26, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 1;
    ctx.stroke();
    // name
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, x + 42, rowY + 16);
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`${crop.blurb}`, x + 42, rowY + 30);
    // season mood
    const mood = seasonMoodSafe(crop, seasonIndex);
    ctx.fillStyle = mood === 'in season' ? '#9fe39f' : mood === 'out of season' ? '#e8a0a0' : PALETTE.muted;
    ctx.fillText(mood, x + 42, rowY + 43);
    // price + stock
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`${cost}c`, x + w - 14, rowY + 16);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(`x${stock}`, x + w - 14, rowY + 30);
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillStyle = canBuy ? PALETTE.muted : '#e8a0a0';
    ctx.fillText(canBuy ? 'click to buy' : 'need coins', x + w - 14, rowY + 43);
  }
}

function seasonMoodSafe(crop, seasonIndex) {
  const gap = Math.min((crop.love - seasonIndex + 4) % 4, (seasonIndex - crop.love + 4) % 4);
  return gap === 0 ? 'in season' : gap === 2 ? 'out of season' : 'steady';
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
// expose roundRect globally-ish for other modules importing.
export { roundRect as rr };

