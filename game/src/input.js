// Input is read into an intent each frame and consumed by the world. Keys: WASD/arrows, Space
// for the context action, 1-4 to pick a seed, E for the place action, P to pause, M to mute,
// R to restart. Mouse moves aim and click acts.
export const ACTION_PLANT = 1;
export const ACTION_WATER = 2;
export const ACTION_HARVEST = 4;
export const ACTION_CONTEXT = 8;

export function createInput(canvas) {
  const state = {
    keys: new Set(),
    mouse: { x: 0, y: 0 },
    clicked: false,
    actions: 0,
    seedChoice: -1,
    place: false,
    pause: false,
    mute: false,
    restart: false,
    space: false,
  };

  function keyDown(event) {
    state.keys.add(event.code);
    if (event.code === 'Space') { event.preventDefault(); state.spacePulse = true; }
    if (event.code === 'KeyE') { event.preventDefault(); state.place = true; }
    if (event.code === 'KeyP') state.pause = true;
    if (event.code === 'KeyM') state.mute = true;
    if (event.code === 'KeyR') state.restart = true;
    if (/^Digit[1-4]$/.test(event.code)) state.seedChoice = Number(event.code.slice(5)) - 1;
    if (event.code === 'Escape') state.pause = true;
  }
  function keyUp(event) {
    state.keys.delete(event.code);

  }
  function mouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    const sx = FIELD_SCALE_X(rect) * (event.clientX - rect.left);
    const sy = FIELD_SCALE_Y(rect) * (event.clientY - rect.top);
    state.mouse.x = sx;
    state.mouse.y = sy;
  }
  function mouseDown(event) {
    if (event.button === 0) {
      state.clicked = true;
      const rect = canvas.getBoundingClientRect();
      state.mouse.x = FIELD_SCALE_X(rect) * (event.clientX - rect.left);
      state.mouse.y = FIELD_SCALE_Y(rect) * (event.clientY - rect.top);
    }
  }
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('mousemove', mouseMove);
  canvas.addEventListener('mousedown', mouseDown);

  return {
    state,
    direction() {
      let dx = 0;
      let dy = 0;
      if (state.keys.has('KeyA') || state.keys.has('ArrowLeft')) dx -= 1;
      if (state.keys.has('KeyD') || state.keys.has('ArrowRight')) dx += 1;
      if (state.keys.has('KeyW') || state.keys.has('ArrowUp')) dy -= 1;
      if (state.keys.has('KeyS') || state.keys.has('ArrowDown')) dy += 1;
      const len = Math.hypot(dx, dy) || 1;
      return { x: dx / len, y: dy / len };
    },
    mouse() {
      return state.mouse;
    },
    takeActions() {
      const out = {
        click: state.clicked,
        space: state.spacePulse,
        place: state.place,
        seedChoice: state.seedChoice,
        pause: state.pause,
        mute: state.mute,
        restart: state.restart,
      };
      state.clicked = false;
      state.spacePulse = false;
      state.place = false;
      state.pause = false;
      state.mute = false;
      state.restart = false;
      state.seedChoice = -1;

      return out;
    },
    clearSpace() {
      state._spaceConsumed = false;
    },
  };
}

// Canvas is letterboxed to the fixed field, so mouse coordinates need the same scale.
function FIELD_SCALE_X(rect) {
  return 1280 / Math.max(1, rect.width);
}
function FIELD_SCALE_Y(rect) {
  return 720 / Math.max(1, rect.height);
}
import { FIELD } from './config.js';
// FIELD is unused beyond its dimensions; re-exported for clarity.
export { FIELD };
