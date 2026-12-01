// The world is the single source of truth for the garden. It owns the twelve plots, the day
// clock, the moon's free watering, the particles and popups, and the dawn growth tick. The
// renderer only reads it; input only asks it to act.
import { FIELD, DAY_SECONDS, DAY, TERRACE_ROWS, BEDS, WALK, POND, MARKET, START_COINS, START_SEEDS, CAN_MAX, SEASONS } from './config.js';
import { CROPS, CROP_BY_ID } from './config.js';
import { createRandom } from './random.js';
import { createGardener, moveGardener, aimAtBed, beginWater, advanceWater, pointOnArc, nearPond, nearMarket, CAN } from './gardener-and-can.js';
import { createInventory, buySeed, sellBasket, harvestIntoBasket, gradeForEarned, bestSeasonLabel, basketTotal } from './inventory-market.js';
import { createCrop, cropStage, isRipe, growthFraction, growCropAtDawn, cropValue } from './crop-growth.js';
import { pestsAtDawn, shooAphids } from './pests.js';
import { waterBed, dryOvernight, moonWaterPlot, soilDrinks } from './soil-and-water.js';
import { calendarState, advanceDay, fullMoonTerraceFor } from './calendar-seasons.js';
import { SFX } from './sound-effects.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_FESTIVAL = 3;

export function createWorld(rng) {
  const world = {
    rng: rng ?? createRandom(1),
    plots: [],
    gardener: createGardener(),
    can: { charges: 4, max: CAN_MAX },
    inventory: createInventory(),
    selectedSeed: 0,
    selectedPlot: -1,
    particles: [],
    popups: [],
    time: 0,
    day: 1,
    calendar: calendarState(1),
    phase: 'play', // play | dusk | card | moon | dawn
    phaseT: 0,
    moonWateredTerrace: -1,
    fullMoonThisNight: false,
    screen: SCREEN_TITLE,
    festival: null,
    bestScore: 0,
    muted: false,
    particlesSeed: 0,
  };

  // inventory seeds
  for (const [id, n] of Object.entries(START_SEEDS)) world.inventory.seeds[id] = n;
  world.inventory.coins = START_COINS;

  // beds
  buildBeds(world);

  world.reset = () => resetWorld(world);
  world.update = (dt, dir, now) => updateWorld(world, dt, dir, now);
  world.actOnPlot = (plotIndex) => actOnPlot(world, plotIndex);
  world.refillCan = () => refillCan(world);
  world.sellBasket = () => sellBasketAction(world);
  world.buySeed = (i) => buySeedAction(world, i);
  world.shoo = (plotIndex) => shooAction(world, plotIndex);
  world.clearRot = (plotIndex) => clearRot(world, plotIndex);
  world.start = () => { world.reset(); world.screen = SCREEN_PLAY; SFX.start(); };
  world.restart = () => { world.reset(); world.screen = SCREEN_PLAY; SFX.start(); };
  world.togglePause = () => {
    if (world.screen === SCREEN_PLAY) { world.screen = SCREEN_PAUSED; }
    else if (world.screen === SCREEN_PAUSED) { world.screen = SCREEN_PLAY; }
  };

  resetWorld(world);
  return world;
}

function buildBeds(world) {
  const beds = [];
  for (let row = 0; row < TERRACE_ROWS.length; row += 1) {
    for (let i = 0; i < 4; i += 1) {
      const tr = TERRACE_ROWS[row];
      const x = BEDS.startX + i * (BEDS.width + BEDS.gap);
      const y = tr.bedTop + 6;
      beds.push({ row, index: i, x, y, w: BEDS.width, h: BEDS.height });
    }
  }
  world.beds = beds;
  world.plots = beds.map((bed, idx) => ({
    id: idx,
    terraceRow: bed.row,
    bedIndex: bed.index,
    bed,
    crop: null,
    moisture: 0.35,
    wateredToday: false,
    moonWatered: false,
  }));
}

function resetWorld(world) {
  for (const p of world.plots) {
    p.crop = null;
    p.moisture = 0.35;
    p.wateredToday = false;
    p.moonWatered = false;
  }
  world.gardener.x = WALK.minX + 60;
  world.gardener.y = WALK.maxY - 24;
  world.gardener.facing = 1;
  world.gardener.walkCycle = 0;
  world.gardener.waterT = 0;
  world.gardener.aimIndex = -1;
  world.can.charges = 4;
  world.inventory = createInventory();
  for (const [id, n] of Object.entries(START_SEEDS)) world.inventory.seeds[id] = n;
  world.inventory.coins = START_COINS;
  world.selectedSeed = 0;
  world.selectedPlot = -1;
  world.particles = [];
  world.popups = [];
  world.time = 0;
  world.day = 1;
  world.calendar = calendarState(1);
  world.phase = 'play';
  world.phaseT = 0;
  world.moonWateredTerrace = -1;
  world.fullMoonThisNight = false;
  world.festival = null;
  world.screen = SCREEN_TITLE;
}

function updateWorld(world, dt, dir, now) {
  if (world.screen !== SCREEN_PLAY && world.screen !== SCREEN_TITLE) {
    // paused or festival: no sim
    if (world.screen === SCREEN_PAUSED) return;
  }
  // movement only in play
  if (world.screen === SCREEN_PLAY && world.phase === 'play') {
    moveGardener(world.gardener, dir.x, dir.y, dt);
    world.gardener.aimIndex = aimAtBed(world.gardener, world.beds, world.gardener.aimX, world.gardener.aimY);
    // keep aim from mouse updated externally; here we keep last
  }
  // watering animation
  if (world.gardener.waterT > 0) {
    const done = advanceWater(world.gardener, dt);
    if (done) {
      // apply water at end of arc? We apply immediately on action; animation is visual.
    }
  }
  // refill at pond
  if (world.screen === SCREEN_PLAY && world.phase === 'play' && nearPond(world.gardener) && world.can.charges < world.can.max) {
    world.can.charges = Math.min(world.can.max, world.can.charges + CAN.refillPerSecond * dt);
  }
  // particles
  updateParticles(world, dt);
  // day clock
  if (world.screen === SCREEN_PLAY) {
    if (world.phase === 'play') {
      world.time += dt;
      if (world.time >= DAY_SECONDS) {
        world.time = DAY_SECONDS;
        world.phase = 'dusk';
        world.phaseT = 0;
        SFX.dayEnd();
      }
    } else {
      world.phaseT += dt;
      handlePhase(world, now);
    }
  }
}

function handlePhase(world, now) {
  if (world.phase === 'dusk') {
    if (world.phaseT >= DAY.dusk) {
      world.phase = 'card';
      world.phaseT = 0;
    }
  } else if (world.phase === 'card') {
    if (world.phaseT >= DAY.card) {
      const adv = advanceDay(world);
      world.moonWateredTerrace = adv.wateredTerrace >= 0 ? (2 - adv.wateredTerrace) : -1;
      world.fullMoonThisNight = adv.fullMoon;
      if (adv.fullMoon) {
        world.phase = 'moon';
        world.phaseT = 0;
        SFX.moon();
        // apply moon water + dawn growth after animation; but growth needs season of new day.
        // We'll apply growth at dawn phase.
      } else {
        world.phase = 'dawn';
        world.phaseT = 0;
        applyDawn(world, adv);
      }
    }
  } else if (world.phase === 'moon') {
    if (world.phaseT >= DAY.moon) {
      applyDawn(world, { wateredTerrace: world.moonWateredTerrace >= 0 ? (2 - world.moonWateredTerrace) : -1, fullMoon: true });
      // fix: applyDawn expects wateredTerrace as row; pass row
      world.phase = 'dawn';
      world.phaseT = 0;
    }
  } else if (world.phase === 'dawn') {
    if (world.phaseT >= DAY.dawn) {
      world.time = 0;
      world.phase = 'play';
      world.phaseT = 0;
      world.moonWateredTerrace = -1;
      // festival check
      if (world.day > 28) {
        world.screen = SCREEN_FESTIVAL;
        world.festival = buildFestival(world);
      }
    }
  }
}

function applyDawn(world, adv) {
  const cal = world.calendar;
  const seasonIndex = cal.seasonIndex;
  const moonRow = adv.wateredTerrace; // row index
  // wateredTerrace passed as row from above; ensure
  const moonRowResolved = typeof moonRow === 'number' && moonRow >= 0 ? moonRow : world.moonWateredTerrace;
  for (const p of world.plots) {
    if (p.crop && !p.crop.rotten) {
      const pests = pestsAtDawn(p.crop);
      if (pests === 'infested') { addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'aphids!', '#9fe39f'); }
      if (pests === 'lost') { addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'lost', '#e8a0a0'); SFX.rot(); }
    }
    dryOvernight(p);
    if (moonRowResolved >= 0 && p.terraceRow === moonRowResolved) {
      moonWaterPlot(p);
      addMoonParticle(world, p);
    }
    if (p.crop && !p.crop.rotten) {
      const res = growCropAtDawn(p.crop, p, seasonIndex);
      if (res === 'ripe') { addPopup(world, p.bed.x + p.bed.w/2, p.bed.y - 8, 'ripe!', '#f2c14e'); SFX.harvest(); }
      if (res === 'grew') { /* subtle */ }
      if (res === 'thirsty') { /* no popup */ }
      if (res === 'rotted') { addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'rot!', '#e4572e'); SFX.rot(); }
    }
  }
  // track best season by harvested? leave.
  world.fullMoonThisNight = false;
}

function addMoonParticle(world, plot) {
  for (let i = 0; i < 6; i += 1) {
    world.particles.push({
      type: 'drop',
      x: plot.bed.x + plot.bed.w / 2 + (Math.random() - 0.5) * 20,
      y: 60,
      vx: (Math.random() - 0.5) * 20,
      vy: 120 + Math.random() * 80,
      life: 0.9,
      max: 0.9,
      color: '#9fd0e0',
      size: 2.5,
    });
  }
}

export function buildFestival(world) {
  const inv = world.inventory;
  const harvested = CROPS.map((c) => ({ crop: c, count: inv.harvested[c.id] ?? 0 }));
  const grade = gradeForEarned(inv.earned, CROPS.reduce((s, c) => s + (inv.harvested[c.id] ?? 0), 0));
  const bestSeason = bestSeasonLabel(inv);
  return {
    earned: inv.earned,
    harvested,
    grade,
    bestSeason,
    coins: inv.coins,
  };
}

function actOnPlot(world, plotIndex) {
  if (plotIndex < 0 || plotIndex >= world.plots.length) return;
  const p = world.plots[plotIndex];
  world.selectedPlot = plotIndex;
  if (world.phase !== 'play') return;
  if (p.crop === null) {
    // plant
    const cropId = CROPS[world.selectedSeed].id;
    if ((world.inventory.seeds[cropId] ?? 0) <= 0) { addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'no seeds', '#e8a0a0'); return; }
    world.inventory.seeds[cropId] -= 1;
    p.crop = createCrop(cropId, world.day);
    p.moisture = Math.max(p.moisture, 0.55);
    addParticles(world, 'dirt', p.bed.x + p.bed.w/2, p.bed.y + p.bed.h/2);
    addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'planted', '#9fe39f');
    SFX.plant();
  } else if (p.crop.rotten) {
    p.crop = null;
    p.moisture = 0.2;
    addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'cleared', '#cbbd9d');
    SFX.click();
  } else if (isRipe(p.crop)) {
    if (p.crop.aphids) {
      shooAphids(p.crop);
      addParticles(world, 'puff', p.bed.x + p.bed.w/2, p.bed.y + p.bed.h/2);
      addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'shoo!', '#9fe39f');
      SFX.pest();
    } else {
      const value = cropValue(p.crop, world.calendar.seasonIndex);
      harvestIntoBasket(world.inventory, p.crop);
      addParticles(world, 'sparkle', p.bed.x + p.bed.w/2, p.bed.y + p.bed.h/2);
      addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, `+${value}`, '#f2c14e');
      p.crop = null;
      p.moisture = 0.25;
      SFX.harvest();
    }
  } else {
    // water
    if (world.can.charges < 1) { addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'empty can', '#e8a0a0'); return; }
    world.can.charges = Math.max(0, world.can.charges - 1);
    if (p.crop && isRipe(p.crop)) {
      p.crop.rotten = true;
      addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'rot!', '#e4572e');
      SFX.rot();
    } else {
      waterBed(p);
      addParticles(world, 'water', p.bed.x + p.bed.w/2, p.bed.y + p.bed.h/2);
      SFX.water();
    }
    // watering animation on gardener
    beginWater(world.gardener, p.bed, world.can);
  }
}

function refillCan(world) {
  if (!nearPond(world.gardener)) return;
  world.can.charges = world.can.max;
  addPopup(world, world.gardener.x, world.gardener.y - 40, 'refilled', '#6fb6e8');
  SFX.water();
}

function sellBasketAction(world) {
  if (!nearMarket(world.gardener)) return;
  const { gained, sold } = sellBasket(world.inventory, world.calendar.seasonIndex);
  if (gained > 0) {
    addPopup(world, world.gardener.x, world.gardener.y - 40, `+${gained} coins`, '#f2c14e');
    SFX.sell();
    addParticles(world, 'coin', world.gardener.x, world.gardener.y - 30);
  } else {
    addPopup(world, world.gardener.x, world.gardener.y - 40, 'basket empty', '#cbbd9d');
  }
}

function buySeedAction(world, i) {
  const crop = CROPS[i];
  const cost = Math.round(crop.seedCost);
  if (buySeed(world.inventory, crop.id, cost)) {
    addPopup(world, STALL.x + STALL.w / 2, STALL.y + 40, `+1 ${crop.name}`, '#9fe39f');
    SFX.buy();
  } else {
    addPopup(world, STALL.x + STALL.w / 2, STALL.y + 40, 'need coins', '#e8a0a0');
  }
}

function shooAction(world, plotIndex) {
  const p = world.plots[plotIndex];
  if (p?.crop?.aphids) {
    shooAphids(p.crop);
    addParticles(world, 'puff', p.bed.x + p.bed.w/2, p.bed.y + p.bed.h/2);
    addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'shoo!', '#9fe39f');
    SFX.pest();
  }
}

function clearRot(world, plotIndex) {
  const p = world.plots[plotIndex];
  if (p?.crop?.rotten) {
    p.crop = null;
    p.moisture = 0.2;
    addPopup(world, p.bed.x + p.bed.w/2, p.bed.y, 'cleared', '#cbbd9d');
  }
}

function addPopup(world, x, y, text, color) {
  world.popups.push({ x, y, text, color, life: 1.2, max: 1.2, vy: -28 });
}

function addParticles(world, type, x, y) {
  if (type === 'dirt') {
    for (let i = 0; i < 8; i += 1) {
      const a = Math.random() * Math.PI * 2;
      world.particles.push({ type, x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 20, life: 0.5, max: 0.5, color: '#7a5a3a', size: 2 });
    }
  } else if (type === 'water') {
    for (let i = 0; i < 10; i += 1) {
      world.particles.push({ type, x: x + (Math.random()-0.5)*16, y, vx: (Math.random()-0.5)*30, vy: -60 - Math.random()*40, life: 0.6, max: 0.6, color: '#6fb6e8', size: 2.2 });
    }
  } else if (type === 'sparkle') {
    for (let i = 0; i < 12; i += 1) {
      const a = (i/12)*Math.PI*2;
      world.particles.push({ type, x, y, vx: Math.cos(a)*60, vy: Math.sin(a)*60 - 30, life: 0.7, max: 0.7, color: '#f2c14e', size: 2.4 });
    }
  } else if (type === 'puff') {
    for (let i = 0; i < 6; i += 1) {
      const a = Math.random()*Math.PI*2;
      world.particles.push({ type, x, y, vx: Math.cos(a)*30, vy: Math.sin(a)*30 - 15, life: 0.5, max: 0.5, color: '#9fe39f', size: 2 });
    }
  } else if (type === 'coin') {
    for (let i = 0; i < 6; i += 1) {
      world.particles.push({ type, x: x + (Math.random()-0.5)*12, y, vx: (Math.random()-0.5)*40, vy: -80 - Math.random()*40, life: 0.8, max: 0.8, color: '#f2c14e', size: 3 });
    }
  }
}

function updateParticles(world, dt) {
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const pu of world.popups) {
    pu.y += pu.vy * dt;
    pu.life -= dt;
  }
  world.popups = world.popups.filter((pu) => pu.life > 0);
}

// expose helpers for renderer
export function particlesOf(world) { return world.particles; }
export function popupsOf(world) { return world.popups; }
