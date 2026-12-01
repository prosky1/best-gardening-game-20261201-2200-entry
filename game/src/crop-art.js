// Each crop has its own silhouette and colour, and every one of the five stages reads at a
// glance. Nothing here is an image file: it is all canvas paths, and the glow on a ripe crop
// is what the player chases across the garden.
import { CROP_BY_ID } from './config.js';
import { cropStage, growthFraction, isRipe } from './crop-growth.js';

export function drawCrop(ctx, crop, cx, baseY, now, opts = {}) {
  if (!crop || crop.rotten) {
    if (crop && crop.rotten) drawRot(ctx, cx, baseY, now);
    return;
  }
  const def = crop.def ?? CROP_BY_ID[crop.id];
  const stage = cropStage(crop);
  const sway = Math.sin(now * 1.4 + crop.sway) * (stage >= 2 ? 2.2 : 1.0);
  const frac = growthFraction(crop);
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (isRipe(crop)) drawGlow(ctx, def.color, now);
  switch (def.id) {
    case 'sunpetal': drawSunpetal(ctx, stage, frac, def, now); break;
    case 'ember': drawEmber(ctx, stage, frac, def, now); break;
    case 'gourd': drawGourd(ctx, stage, frac, def, now); break;
    case 'frost': drawFrost(ctx, stage, frac, def, now); break;
  }
  ctx.restore();
  if (crop.aphids) drawAphids(ctx, crop, cx, baseY, now);
}

function drawGlow(ctx, color, now) {
  const pulse = 0.55 + 0.45 * Math.sin(now * 3.2);
  const grd = ctx.createRadialGradient(0, -18, 2, 0, -18, 46);
  grd.addColorStop(0, color + 'aa');
  grd.addColorStop(1, color + '00');
  ctx.globalAlpha = 0.55 + 0.25 * pulse;
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(0, -18, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function stem(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(x1 + (x2 - x1) * 0.35, y1 - 6, x2, y2);
  ctx.stroke();
}

function leaf(ctx, x, y, rx, ry, angle, color, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = dark ? dark : color;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function mound(ctx, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -2, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, -1, 7, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSunpetal(ctx, stage, frac, def, now) {
  const green = def.leaf;
  const dark = def.leafDark;
  const gold = def.color;
  if (stage === 0) { mound(ctx, '#5a4330'); ctx.fillStyle = '#7fbf6a'; ctx.beginPath(); ctx.arc(0, -6, 2.6, 0, Math.PI * 2); ctx.fill(); return; }
  if (stage === 1) {
    stem(ctx, 0, 0, 0, -14, 2, dark);
    leaf(ctx, -6, -9, 7, 3.5, -0.6, green, dark);
    leaf(ctx, 6, -9, 7, 3.5, 0.6, green, dark);
    return;
  }
  if (stage === 2) {
    stem(ctx, 0, 0, 0, -26, 2.4, dark);
    leaf(ctx, -9, -12, 9, 4.5, -0.7, green, dark);
    leaf(ctx, 9, -12, 9, 4.5, 0.7, green, dark);
    leaf(ctx, -7, -20, 8, 4, -0.5, green, dark);
    leaf(ctx, 7, -20, 8, 4, 0.5, green, dark);
    return;
  }
  if (stage === 3) {
    stem(ctx, 0, 0, 0, -34, 2.6, dark);
    leaf(ctx, -10, -14, 10, 5, -0.7, green, dark);
    leaf(ctx, 10, -14, 10, 5, 0.7, green, dark);
    leaf(ctx, -8, -24, 9, 4.5, -0.5, green, dark);
    leaf(ctx, 8, -24, 9, 4.5, 0.5, green, dark);
    ctx.fillStyle = '#6fbf5a';
    ctx.beginPath();
    ctx.ellipse(0, -38, 7, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(0, -38, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // ripe
  stem(ctx, 0, 0, 0, -40, 3, dark);
  leaf(ctx, -12, -16, 12, 5.5, -0.7, green, dark);
  leaf(ctx, 12, -16, 12, 5.5, 0.7, green, dark);
  leaf(ctx, -10, -28, 10, 5, -0.5, green, dark);
  leaf(ctx, 10, -28, 10, 5, 0.5, green, dark);
  // petals
  const petals = 12;
  for (let i = 0; i < petals; i += 1) {
    const a = (i / petals) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -46);
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.ellipse(0, -3, 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath();
  ctx.arc(0, -46, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath();
  ctx.arc(0, -46, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawEmber(ctx, stage, frac, def, now) {
  const green = def.leaf;
  const dark = def.leafDark;
  const red = def.color;
  if (stage === 0) { mound(ctx, '#5a4330'); ctx.fillStyle = '#7fbf6a'; ctx.beginPath(); ctx.arc(0, -6, 2.6, 0, Math.PI * 2); ctx.fill(); return; }
  if (stage === 1) {
    stem(ctx, 0, 0, 0, -12, 1.8, dark);
    leaf(ctx, -5, -7, 6, 3, -0.7, green, dark);
    leaf(ctx, 5, -7, 6, 3, 0.7, green, dark);
    return;
  }
  if (stage === 2) {
    stem(ctx, 0, 0, 0, -22, 2.2, dark);
    leaf(ctx, -8, -10, 8, 4, -0.8, green, dark);
    leaf(ctx, 8, -10, 8, 4, 0.8, green, dark);
    leaf(ctx, -6, -17, 7, 3.5, -0.5, green, dark);
    leaf(ctx, 6, -17, 7, 3.5, 0.5, green, dark);
    return;
  }
  if (stage === 3) {
    stem(ctx, 0, 0, 0, -26, 2.2, dark);
    leaf(ctx, -9, -11, 9, 4.5, -0.7, green, dark);
    leaf(ctx, 9, -11, 9, 4.5, 0.7, green, dark);
    leaf(ctx, -7, -20, 8, 4, -0.5, green, dark);
    leaf(ctx, 7, -20, 8, 4, 0.5, green, dark);
    // white flowers
    for (const p of [{ x: -6, y: -28 }, { x: 5, y: -26 }, { x: 0, y: -30 }]) {
      ctx.fillStyle = '#f4f4f0';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // ripe: red peppers hanging
  stem(ctx, 0, 0, 0, -26, 2.4, dark);
  leaf(ctx, -10, -12, 10, 5, -0.7, green, dark);
  leaf(ctx, 10, -12, 10, 5, 0.7, green, dark);
  leaf(ctx, -7, -20, 8, 4, -0.5, green, dark);
  leaf(ctx, 7, -20, 8, 4, 0.5, green, dark);
  for (const p of [{ x: -8, y: -6 }, { x: 9, y: -8 }, { x: 0, y: -4 }, { x: -2, y: -14 }]) {
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 4, 7.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.ellipse(p.x - 1, p.y - 3, 1.4, 2.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 7);
    ctx.lineTo(p.x, p.y - 10);
    ctx.stroke();
  }
}

function drawGourd(ctx, stage, frac, def, now) {
  const green = def.leaf;
  const dark = def.leafDark;
  const orange = def.color;
  if (stage === 0) { mound(ctx, '#5a4330'); ctx.fillStyle = '#7fbf6a'; ctx.beginPath(); ctx.arc(0, -6, 2.6, 0, Math.PI * 2); ctx.fill(); return; }
  if (stage === 1) {
    stem(ctx, 0, 0, 0, -13, 1.8, dark);
    leaf(ctx, -6, -8, 7, 3.5, -0.7, green, dark);
    leaf(ctx, 6, -8, 7, 3.5, 0.7, green, dark);
    return;
  }
  if (stage === 2) {
    // vine with big leaves
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.quadraticCurveTo(-6, -12, 12, -4);
    ctx.stroke();
    leaf(ctx, -14, -4, 11, 6, -0.4, green, dark);
    leaf(ctx, -2, -10, 10, 5.5, 0.2, green, dark);
    leaf(ctx, 10, -4, 9, 5, 0.6, green, dark);
    return;
  }
  if (stage === 3) {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.quadraticCurveTo(-6, -12, 12, -4);
    ctx.stroke();
    leaf(ctx, -14, -4, 11, 6, -0.4, green, dark);
    leaf(ctx, -2, -10, 10, 5.5, 0.2, green, dark);
    leaf(ctx, 10, -4, 9, 5, 0.6, green, dark);
    // small gourd
    ctx.fillStyle = orange;
    ctx.beginPath();
    ctx.ellipse(4, -10, 6, 7.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.ellipse(3, -12, 2.5, 3, 0.1, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // ripe: large lantern gourd
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(-8, -14, 14, -6);
  ctx.stroke();
  leaf(ctx, -18, -6, 13, 7, -0.4, green, dark);
  leaf(ctx, -4, -12, 12, 6.5, 0.2, green, dark);
  leaf(ctx, 12, -6, 11, 6, 0.6, green, dark);
  // lantern body
  const grd = ctx.createRadialGradient(2, -12, 2, 2, -12, 18);
  grd.addColorStop(0, '#ffe9a8');
  grd.addColorStop(1, orange);
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.ellipse(2, -12, 11, 14, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  ctx.stroke();
  // ribs
  ctx.strokeStyle = 'rgba(90,50,20,0.35)';
  ctx.lineWidth = 0.8;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(2 + i * 4, -12, 2, 13, 0.1, 0, Math.PI * 2);
    ctx.stroke();
  }
  // handle
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(2, -26, 5, Math.PI, 0);
  ctx.stroke();
}

function drawFrost(ctx, stage, frac, def, now) {
  const green = def.leaf;
  const dark = def.leafDark;
  const ice = def.color;
  if (stage === 0) { mound(ctx, '#5a4330'); ctx.fillStyle = '#9fd0e0'; ctx.beginPath(); ctx.arc(0, -6, 2.6, 0, Math.PI * 2); ctx.fill(); return; }
  if (stage === 1) {
    stem(ctx, 0, 0, 0, -11, 1.6, dark);
    leaf(ctx, -5, -6, 6, 3, -0.7, green, dark);
    leaf(ctx, 5, -6, 6, 3, 0.7, green, dark);
    return;
  }
  if (stage === 2) {
    stem(ctx, 0, 0, 0, -18, 2, dark);
    leaf(ctx, -7, -9, 8, 4, -0.8, green, dark);
    leaf(ctx, 7, -9, 8, 4, 0.8, green, dark);
    leaf(ctx, -5, -15, 7, 3.5, -0.5, green, dark);
    leaf(ctx, 5, -15, 7, 3.5, 0.5, green, dark);
    return;
  }
  if (stage === 3) {
    stem(ctx, 0, 0, 0, -22, 2, dark);
    leaf(ctx, -8, -10, 8, 4, -0.7, green, dark);
    leaf(ctx, 8, -10, 8, 4, 0.7, green, dark);
    leaf(ctx, -6, -17, 7, 3.5, -0.5, green, dark);
    leaf(ctx, 6, -17, 7, 3.5, 0.5, green, dark);
    // icy buds
    for (const p of [{ x: -5, y: -24 }, { x: 4, y: -23 }, { x: 0, y: -27 }]) {
      ctx.fillStyle = ice;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x - 1, p.y - 1, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // ripe: crystalline mint spire
  stem(ctx, 0, 0, 0, -24, 2.2, dark);
  leaf(ctx, -9, -11, 9, 4.5, -0.7, green, dark);
  leaf(ctx, 9, -11, 9, 4.5, 0.7, green, dark);
  leaf(ctx, -7, -18, 8, 4, -0.5, green, dark);
  leaf(ctx, 7, -18, 8, 4, 0.5, green, dark);
  // spire
  ctx.fillStyle = ice;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(-9, -44);
  ctx.lineTo(-4, -40);
  ctx.lineTo(0, -52);
  ctx.lineTo(4, -40);
  ctx.lineTo(9, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -48, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawRot(ctx, cx, baseY, now) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.fillStyle = '#5a4328';
  ctx.beginPath();
  ctx.ellipse(0, -4, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    const a = i * 1.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, -4);
    ctx.lineTo(Math.cos(a) * 12, -8 - i);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawAphids(ctx, crop, cx, baseY, now) {
  const spots = aphidPositionsSafe(crop);
  ctx.save();
  ctx.translate(cx, baseY);
  for (const s of spots) {
    const wob = Math.sin(now * 6 + s.phase) * 1.2;
    ctx.fillStyle = '#6fa03a';
    ctx.beginPath();
    ctx.arc(s.x + wob, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f4a1f';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(s.x + wob, s.y - s.r);
    ctx.lineTo(s.x + wob - 1.4, s.y - s.r - 2.2);
    ctx.moveTo(s.x + wob, s.y - s.r);
    ctx.lineTo(s.x + wob + 1.4, s.y - s.r - 2.2);
    ctx.stroke();
  }
  ctx.restore();
}

// Local copy to avoid an import cycle; pests.js exports the same helper.
function aphidPositionsSafe(crop) {
  const out = [];
  let h = Math.floor(crop.sway * 100000) + 17;
  for (let i = 0; i < 7; i += 1) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const r1 = h / 4294967296;
    h = (h * 1664525 + 1013904223) >>> 0;
    const r2 = h / 4294967296;
    h = (h * 1664525 + 1013904223) >>> 0;
    const r3 = h / 4294967296;
    h = (h * 1664525 + 1013904223) >>> 0;
    const r4 = h / 4294967296;
    out.push({ x: -16 + r1 * 32, y: -30 + r2 * 34, r: 1.6 + r3 * 1.2, phase: r4 * Math.PI * 2 });
  }
  return out;
}
