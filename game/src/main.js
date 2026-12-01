import { STEP, DAY_SECONDS } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_FESTIVAL } from './terrace-world.js';
import { createRenderer } from './renderer.js';
import { createInput } from './input.js';
import { initSound, setMuted } from './sound-effects.js';
import { aimAtBed } from './gardener-and-can.js';
import { stageShot } from './screenshot-scenes.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = shot ? null : createInput(canvas);

function readBest() { return 0; }

function runShot(name) {
  const scene = stageShot(name, world);
  const screen = scene.screen;
  world.screen = screen;
  let painted = 0;
  function paint() {
    renderer.draw(world, screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  initSound();
  let screen = SCREEN_TITLE;
  world.screen = screen;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(m) { if (status) status.textContent = m; }

  function startGame() {
    world.reset();
    world.screen = SCREEN_PLAY;
    screen = SCREEN_PLAY;
    accumulator = 0;
    announce('Playing.');
  }

  function endGame() { /* festival handled by world */ }

  function handleActions(a) {
    if (a.restart) { world.restart(); screen = SCREEN_PLAY; announce('Restarted.'); return; }
    if (a.mute) { world.muted = !world.muted; setMuted(world.muted); announce(world.muted ? 'Muted.' : 'Unmuted.'); }
    if (a.pause) {
      world.togglePause();
      screen = world.screen;
      announce(world.screen === SCREEN_PAUSED ? 'Paused.' : 'Playing.');
    }
    if (a.seedChoice >= 0 && a.seedChoice < 4) world.selectedSeed = a.seedChoice;
    // click / space context action
    if (a.click || a.space) {
      const idx = world.gardener.aimIndex;
      if (idx >= 0) world.actOnPlot(idx);
    }
    if (a.place) {
      if (world.gardener && (world.gardener.aimIndex >= 0)) {
        // E: refill or sell depending on proximity
        if (nearPondImport(world.gardener)) world.refillCan();
        else if (nearMarketImport(world.gardener)) world.sellBasket();
        else if (world.gardener.aimIndex >= 0) world.buySeed(world.selectedSeed);
      }
    }
    // stall click handled by mouse in a separate listener below
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    const a = input.takeActions();
    handleActions(a);
    // aim
    const m = input.mouse();
    aimAtBed(world.gardener, world.beds, m.x, m.y);
    // stall click: if click landed on stall, buy selected seed
    if (a.click) {
      const mm = m;
      if (mm.x >= 1024 && mm.x <= 1242 && mm.y >= 186 && mm.y <= 486) {
        world.buySeed(world.selectedSeed);
      }
    }
    // movement dir
    const dir = input.direction();
    if (world.screen === SCREEN_PLAY) {
      world.update(dt, dir, now / 1000);
      if (world.screen === SCREEN_FESTIVAL) { screen = SCREEN_FESTIVAL; announce('Bloom Festival!'); }
    } else if (world.screen === SCREEN_TITLE) {
      world.update(0, { x: 0, y: 0 }, now / 1000);
    }
    screen = world.screen;
    renderer.draw(world, screen, best);
  }

  announce('Moonbloom Terraces. Click or Space to start.');
  // title start on click/space
  const startHandler = (e) => {
    if (world.screen === SCREEN_TITLE && (e.type === 'mousedown' || e.code === 'Space')) {
      world.start();
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  };
  window.addEventListener('mousedown', startHandler);
  window.addEventListener('keydown', (e) => { if (e.code === 'Space' && world.screen === SCREEN_TITLE) startHandler(e); });
  requestAnimationFrame(frame);
}

// lazy imports for proximity helpers
function nearPondImport(g) { return Math.hypot(g.x - 136, g.y - 546) < 190; }
function nearMarketImport(g) { const m = { x: 1040 + 95, y: 500 + 52 }; return Math.hypot(g.x - m.x, g.y - m.y) < 200; }

if (shot) runShot(shot);
else runGame();
