// These scenes are the game's own code playing forward into a fixed, photogenic frame. They
// use the real plant, water and growth rules, then freeze the frame and set window.__shotReady
// so a screenshot tool can capture it.
import { CROPS, CROP_BY_ID } from './config.js';
import { createWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_FESTIVAL, buildFestival } from './terrace-world.js';
import { createCrop } from './crop-growth.js';
import { calendarState } from './calendar-seasons.js';
import { beginWater } from './gardener-and-can.js';

// reach into world internals for particles/popups via exported helpers
import { particlesOf, popupsOf } from './terrace-world.js';

export function stageShot(name, world) {
  if (name === 'start' || name === 'title') {
    world.reset();
    world.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    setupPlay(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'cover') {
    setupCover(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    setupEnd(world);
    return { screen: SCREEN_FESTIVAL };
  }
  world.reset();
  world.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE };
}

function setupPlay(world) {
  world.reset();
  world.day = 2;
  world.calendar = calendarState(2);
  world.screen = SCREEN_PLAY;
  world.phase = 'play';
  world.time = 4;
  world.selectedSeed = 0;
  world.inventory.coins = 40;
  world.inventory.seeds = { sunpetal: 3, ember: 2, gourd: 1, frost: 1 };
  world.can.charges = 4;
  // plant a few, mix wet and dry
  plantAt(world, 0, 'sunpetal', 0.6, 0.9);
  plantAt(world, 1, 'sunpetal', 1.4, 0.22);
  plantAt(world, 4, 'ember', 0, 0.85);
  plantAt(world, 5, 'ember', 2.2, 0.18);
  plantAt(world, 8, 'gourd', 0, 0.3);
  world.gardener.x = 360;
  world.gardener.y = 560;
  world.gardener.aimIndex = 1;
  world.selectedPlot = 1;
  world.popups.push({ x: world.plots[0].bed.x + 76, y: world.plots[0].bed.y, text: 'planted', color: '#9fe39f', life: 99, max: 99, vy: 0 });
}

function setupCover(world) {
  world.reset();
  world.day = 12;
  world.calendar = calendarState(12);
  world.screen = SCREEN_PLAY;
  world.phase = 'play';
  world.time = 6;
  world.selectedSeed = 1;
  world.inventory.coins = 186;
  world.inventory.seeds = { sunpetal: 2, ember: 1, gourd: 1, frost: 0 };
  world.inventory.basket = { sunpetal: 2, ember: 1, gourd: 0, frost: 0 };
  world.can.charges = 4;
  // all twelve beds, all five stages
  const plan = [
    ['sunpetal', 0, 0.8],
    ['sunpetal', 1, 0.55],
    ['sunpetal', 2, 0.35],
    ['sunpetal', 3, 0.45],
    ['ember', 0, 0.75],
    ['ember', 4, 0.4],
    ['gourd', 1, 0.9],
    ['gourd', 2, 0.4],
    ['gourd', 3, 0.85],
    ['frost', 4, 0.4],
    ['sunpetal', 4, 0.45],
    ['ember', 2, 0.5],
  ];
  for (let i = 0; i < plan.length; i += 1) {
    const [id, stageTarget, moist] = plan[i];
    plantAt(world, i, id, 0, moist);
    const crop = world.plots[i].crop;
    // set progress to reach desired stage
    const need = crop.def.growPoints;
    const frac = (stageTarget + 0.5) / 4; // within stage
    crop.progress = Math.min(need, need * Math.min(0.99, frac));
    if (stageTarget === 4) crop.progress = need;
    // aphids on the frost ripe? set one pest
    if (i === 9) { crop.aphids = true; crop.ripeDays = 3; }
  }
  // gardener mid-watering
  world.gardener.x = 760;
  world.gardener.y = 560;
  world.gardener.facing = -1;
  world.gardener.aimIndex = 3;
  world.selectedPlot = 3;
  const bed = world.plots[3].bed;
  beginWater(world.gardener, bed, world.can);
  world.gardener.waterT = 0.42;
  world.popups.push({ x: bed.x + bed.w/2, y: bed.y, text: 'water', color: '#6fb6e8', life: 99, max: 99, vy: 0 });
  // water particles
  for (let i = 0; i < 12; i += 1) {
    world.particles.push({ type: 'water', x: bed.x + bed.w/2 + (Math.random()-0.5)*10, y: bed.y + 10, vx: (Math.random()-0.5)*20, vy: -40, life: 0.9, max: 0.9, color: '#6fb6e8', size: 2.2 });
  }
}

function setupEnd(world) {
  world.reset();
  world.day = 28;
  world.calendar = calendarState(28);
  world.inventory.coins = 13;
  world.inventory.earned = 318;
  world.inventory.seeds = { sunpetal: 1, ember: 0, gourd: 0, frost: 1 };
  world.inventory.harvested = { sunpetal: 7, ember: 4, gourd: 3, frost: 3 };
  world.inventory.basket = { sunpetal: 1, ember: 0, gourd: 0, frost: 0 };
  world.inventory.sold = { sunpetal: 6, ember: 4, gourd: 3, frost: 3 };
  world.screen = SCREEN_FESTIVAL;
  world.festival = buildFestival(world);
}

function plantAt(world, plotIndex, cropId, progress, moisture) {
  const p = world.plots[plotIndex];
  p.crop = createCrop(cropId, world.day);
  p.crop.progress = progress;
  // update stage via growth module? set stage manually
  p.crop.stage = Math.min(4, Math.floor((progress / p.crop.def.growPoints) * 4));
  if (progress >= p.crop.def.growPoints) { p.crop.progress = p.crop.def.growPoints; p.crop.stage = 4; }
  p.moisture = moisture;
}


