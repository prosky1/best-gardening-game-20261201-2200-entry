// Soil and the watering can. Moisture lives on the bed and carries from one day to the next:
// a dawn only advances a crop when the soil is still damp, and a dry dawn is a lost day.
// Watering a crop that is already ripe invites rot, so the can is a real decision too.

export const MOISTURE = {
  dryBelow: 0.4,
  watered: 1,
  /** Lost overnight whether or not the crop drank. */
  nightDry: 0.52,
  /** A bed this wet is drawn dark and rich; one that is pale is asking for water. */
  damp: 0.45,
};

export function soilLooks(moisture) {
  if (moisture >= 0.72) return 'wet';
  if (moisture >= MOISTURE.damp) return 'damp';
  return 'dry';
}

export function soilDrinks(moisture) {
  return moisture >= MOISTURE.dryBelow;
}

/** Pour one charge. Returns the amount actually added (0 when the bed is already soaked). */
export function waterBed(plot) {
  const before = plot.moisture;
  plot.moisture = Math.min(1, plot.moisture + 0.9);
  plot.wateredToday = true;
  return plot.moisture - before;
}

/** Night: every bed dries a little; wet beds stay usable into the morning. */
export function dryOvernight(plot) {
  plot.moisture = Math.max(0, plot.moisture - MOISTURE.nightDry);
  plot.wateredToday = false;
}

/** The free moon water: soaks the whole terrace without spending a can charge. */
export function moonWaterPlot(plot) {
  plot.moisture = 1;
  plot.moonWatered = true;
}
