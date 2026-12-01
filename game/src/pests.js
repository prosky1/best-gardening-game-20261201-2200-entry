// Aphids are the garden's only enemy and its gentlest lesson: a ripe crop that waits around
// grows a cluster of them. Click the crop to shoo them (the harvest stays, the clock resets a
// little), or harvest promptly. Leave them long enough and the crop is lost.
import { createRandom } from './random.js';

const INFEST_AFTER_RIPE_DAYS = 2;
const LOST_AFTER_APHID_DAYS = 2;

/** One dawn for one ripe crop: aphids arrive, and later the crop is lost. */
export function pestsAtDawn(crop) {
  if (crop.rotten) return null;
  if (crop.aphids) {
    crop.aphidDays += 1;
    if (crop.aphidDays >= LOST_AFTER_APHID_DAYS) {
      crop.rotten = true;
      return 'lost';
    }
    return null;
  }
  if (crop.ripeDays >= INFEST_AFTER_RIPE_DAYS) {
    crop.aphids = true;
    crop.aphidDays = 0;
    return 'infested';
  }
  return null;
}

/** Shoo the cluster. It scurries away and the crop stays harvestable. */
export function shooAphids(crop) {
  if (!crop.aphids) return false;
  crop.aphids = false;
  crop.aphidDays = 0;
  // A shooed crop gets a short grace period before they can return.
  crop.ripeDays = 0;
  return true;
}

/** Aphid speckles, in the crop's local space, deterministic per plant. */
export function aphidPositions(crop, count = 7) {
  const rng = createRandom(Math.floor(crop.sway * 100000) + 17);
  const spots = [];
  for (let i = 0; i < count; i += 1) {
    spots.push({
      x: rng.range(-16, 16),
      y: rng.range(-30, 4),
      r: rng.range(1.6, 2.8),
      phase: rng.range(0, Math.PI * 2),
    });
  }
  return spots;
}
