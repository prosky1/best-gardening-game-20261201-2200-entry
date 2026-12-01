// The gardener is a small sprite on a fixed walkway. The mouse picks which bed he is looking
// at; the can in his hand always points at it, and when he waters, a parabolic arc of droplets
// runs from the spout to the soil. The can holds six charges and refills at the moon-pond.
import { FIELD, WALK, POND, MARKET } from './config.js';
import { createRandom } from './random.js';

export const CAN = {
  max: 6,
  chargePerWater: 1,
  /** Refill rate in charges per second while standing at the pond. */
  refillPerSecond: 2.4,
};

export function createGardener() {
  return {
    x: WALK.minX + 80,
    y: WALK.maxY - 20,
    facing: 1,
    walkCycle: 0,
    moving: false,
    /** 0..1, how far through the current watering animation. */
    waterT: 0,
    waterTarget: null,
    waterFrom: null,
    waterArc: null,
    /** Selected bed index (0..11), or -1. */
    aimIndex: -1,
    aimX: FIELD.width / 2,
    aimY: FIELD.height / 2,
  };
}

export function moveGardener(gardener, dirX, dirY, dt) {
  const speed = 210;
  const dx = dirX * speed * dt;
  const dy = dirY * speed * dt;
  gardener.x = Math.max(WALK.minX, Math.min(WALK.maxX, gardener.x + dx));
  gardener.y = Math.max(WALK.minY, Math.min(WALK.maxY, gardener.y + dy));
  gardener.moving = dx !== 0 || dy !== 0;
  if (dx > 0.1) gardener.facing = 1;
  else if (dx < -0.1) gardener.facing = -1;
  if (gardener.moving) gardener.walkCycle += dt * 8;
  else gardener.walkCycle += dt * 1.5;
}

/** Map a mouse position to a bed index, using the bed layout the world owns. */
export function aimAtBed(gardener, beds, mx, my) {
  gardener.aimX = mx;
  gardener.aimY = my;
  let best = -1;
  let bestDist = 110;
  for (let i = 0; i < beds.length; i += 1) {
    const b = beds[i];
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const d = Math.hypot(mx - cx, my - cy);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  gardener.aimIndex = best;
  return best;
}

export function beginWater(gardener, bed, can) {
  if (can.charges < 1) return false;
  if (!bed) return false;
  gardener.waterT = 0.001;
  gardener.waterTarget = { x: bed.x + bed.w / 2, y: bed.y + bed.h - 10 };
  gardener.waterFrom = { x: gardener.x + gardener.facing * 14, y: gardener.y - 34 };
  // A parabola from spout to soil: high in the middle so the arc reads as a throw.
  const from = gardener.waterFrom;
  const to = gardener.waterTarget;
  const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 60 - Math.abs(to.x - from.x) * 0.12 };
  gardener.waterArc = { from, mid, to };
  return true;
}

export function advanceWater(gardener, dt) {
  if (gardener.waterT <= 0) return false;
  gardener.waterT += dt / 0.55;
  if (gardener.waterT >= 1) {
    gardener.waterT = 0;
    gardener.waterTarget = null;
    gardener.waterArc = null;
    return true;
  }
  return false;
}

/** Sample a point along the watering parabola at parameter t (0..1). */
export function pointOnArc(arc, t) {
  const u = 1 - t;
  return {
    x: u * u * arc.from.x + 2 * u * t * arc.mid.x + t * t * arc.to.x,
    y: u * u * arc.from.y + 2 * u * t * arc.mid.y + t * t * arc.to.y,
  };
}

export function nearPond(gardener) {
  const d = Math.hypot(gardener.x - POND.x, gardener.y - POND.y);
  return d < POND.refillRadius;
}

export function nearMarket(gardener) {
  const m = { x: MARKET.x + MARKET.w / 2, y: MARKET.y + MARKET.h / 2 };
  return Math.hypot(gardener.x - m.x, gardener.y - m.y) < MARKET.reach;
}
