// A crop is a promise the calendar makes you keep. Growth only happens at dawn and only when
// the bed is still damp; the season decides how fast. A ripe crop left sitting in soaked soil
// for two dawns rots, which is what makes the watering can a decision rather than a chore.
import { CROP_BY_ID, STAGE_NAMES, seasonGrowthFactor } from './config.js';
import { soilDrinks } from './soil-and-water.js';

export function createCrop(cropId, plantedDay) {
  return {
    id: cropId,
    def: CROP_BY_ID[cropId],
    progress: 0,
    stage: 0,
    ripeDays: 0,
    soakDays: 0,
    aphids: false,
    aphidDays: 0,
    rotten: false,
    plantedDay,
    /** A fixed phase so each plant sways on its own beat. */
    sway: Math.random() * Math.PI * 2,
  };
}

export function cropStage(crop) {
  const need = crop.def.growPoints;
  if (crop.rotten) return 4;
  if (crop.progress >= need) return 4;
  return Math.min(3, Math.floor((crop.progress / need) * 4));
}

export function stageName(stage) {
  return STAGE_NAMES[stage];
}

export function isRipe(crop) {
  return crop.progress >= crop.def.growPoints && !crop.rotten;
}

export function growthFraction(crop) {
  return Math.min(1, crop.progress / crop.def.growPoints);
}

/** One dawn for one planted bed. Returns 'grew', 'ripe', 'rotted', 'thirsty' or 'waiting'. */
export function growCropAtDawn(crop, plot, seasonIndex) {
  if (crop.rotten) return 'rotted';
  if (isRipe(crop)) {
    // Ripe crops are already watered; more water is the rot risk.
    if (plot.moisture >= 0.7) {
      crop.soakDays += 1;
      if (crop.soakDays >= 2) {
        crop.rotten = true;
        return 'rotted';
      }
    } else {
      crop.soakDays = 0;
    }
    crop.ripeDays += 1;
    return 'waiting';
  }
  if (!soilDrinks(plot.moisture)) return 'thirsty';
  const before = crop.stage;
  crop.progress = Math.min(crop.def.growPoints, crop.progress + seasonGrowthFactor(crop.def, seasonIndex));
  crop.stage = cropStage(crop);
  if (isRipe(crop)) return 'ripe';
  return crop.stage > before ? 'grew' : 'waiting';
}

/** Yield in coins for one harvested crop at this season's price, before the basket bonus. */
export function cropValue(crop, seasonIndex) {
  const def = crop.def;
  const gap = Math.min((def.love - seasonIndex + 4) % 4, (seasonIndex - def.love + 4) % 4);
  const seasonal = gap === 0 ? 1.5 : gap === 2 ? 0.75 : 1;
  return Math.round(def.price * seasonal);
}

/** Whether this crop grows well right now, for the little season tag on a seed packet. */
export function seasonMood(cropDef, seasonIndex) {
  const gap = Math.min((cropDef.love - seasonIndex + 4) % 4, (seasonIndex - cropDef.love + 4) % 4);
  return gap === 0 ? 'in season' : gap === 2 ? 'out of season' : 'steady';
}
