// The economy is intentionally small: four seeds, one price per season, one basket of harvested
// crops. Coins are earned at the market crate and spent at the seed stall; nothing else exists,
// so every coin is a planting decision.
import { CROPS, CROP_BY_ID, SEASONS, seasonPriceFactor } from './config.js';
import { cropValue } from './crop-growth.js';

export function createInventory() {
  return {
    coins: 0,
    seeds: {},
    basket: {},
    earned: 0,
    harvested: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    sold: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    bestSeason: { index: -1, coins: 0 },
  };
}

export function seedStock(inv, cropId) {
  return inv.seeds[cropId] ?? 0;
}

export function basketStock(inv, cropId) {
  return inv.basket[cropId] ?? 0;
}

export function basketTotal(inv, seasonIndex) {
  let total = 0;
  for (const crop of CROPS) {
    const n = inv.basket[crop.id] ?? 0;
    if (n > 0) total += Math.round(crop.price * seasonPriceFactor(crop, seasonIndex)) * n;
  }
  return total;
}

export function buySeed(inv, cropId, price, amount = 1) {
  const cost = price * amount;
  if (inv.coins < cost) return false;
  inv.coins -= cost;
  inv.seeds[cropId] = (inv.seeds[cropId] ?? 0) + amount;
  return true;
}

export function sellBasket(inv, seasonIndex) {
  let gained = 0;
  const sold = {};
  for (const crop of CROPS) {
    const n = inv.basket[crop.id] ?? 0;
    if (n > 0) {
      const unit = Math.round(crop.price * seasonPriceFactor(crop, seasonIndex));
      gained += unit * n;
      sold[crop.id] = n;
      inv.basket[crop.id] = 0;
      inv.sold[crop.id] += n;
    }
  }
  if (gained > 0) {
    inv.coins += gained;
    inv.earned += gained;
  }
  return { gained, sold };
}

export function harvestIntoBasket(inv, crop) {
  inv.basket[crop.id] = (inv.basket[crop.id] ?? 0) + 1;
  inv.harvested[crop.id] += 1;
}

export function totalHarvested(inv) {
  return CROPS.reduce((sum, c) => sum + (inv.harvested[c.id] ?? 0), 0);
}

export function gradeForEarned(earned, harvested) {
  if (earned >= 360 && harvested >= 14) return 'S';
  if (earned >= 260 && harvested >= 10) return 'A';
  if (earned >= 160 && harvested >= 7) return 'B';
  return 'C';
}

export function bestSeasonLabel(inv) {
  const entries = Object.entries(inv.harvested).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0 || entries[0][1] === 0) return 'none yet';
  const top = CROP_BY_ID[entries[0][0]];
  if (!top) return 'none yet';
  return SEASONS[top.love].name;
}


