// MOONBLOOM TERRACES — every tuning number, colour and crop definition in one place.
// The game is a fixed 1280x720 logical canvas; the renderer letterboxes it into the window,
// so no rule below depends on the player's screen size.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const DAY_SECONDS = 25;

// Screen bands: the calendar sits on top, the seed shelf and basket along the bottom.
export const HUD = { height: 116, wheelX: 76, wheelY: 58, wheelR: 46 };
export const BOTTOM = { y: 618, height: 102 };

// Three terraces of four beds. Rows are listed back (C) to front (A), which is also the
// painter's order: the far terrace is drawn first.
export const TERRACE_ROWS = [
  { id: 'C', name: 'Terrace C', bedTop: 148 },
  { id: 'B', name: 'Terrace B', bedTop: 262 },
  { id: 'A', name: 'Terrace A', bedTop: 376 },
];

export const BEDS = {
  width: 152,
  height: 94,
  gap: 18,
  startX: 308,
  terraceLeft: 278,
  terraceRight: 1000,
  soilInset: 9,
};

/** The walkway the gardener paces: in front of the lowest terrace, from the pond to the stall. */
export const WALK = { minX: 214, maxX: 1006, minY: 506, maxY: 604 };

export const POND = { x: 136, y: 546, rx: 102, ry: 58, refillRadius: 190 };
export const MARKET = { x: 1040, y: 500, w: 190, h: 104, reach: 200 };
export const STALL = { x: 1024, y: 186, w: 218, h: 300 };

export const START_COINS = 40;
export const START_SEEDS = { sunpetal: 4, ember: 2, gourd: 1, frost: 1 };
export const CAN_MAX = 6;

/** Days of a season, seasons of a year, moon phases and the phase index that is full. */
export const CALENDAR = { daysPerSeason: 7, seasonsPerYear: 4, moonPhases: 8, fullPhase: 4 };

export const DAY = {
  dusk: 1.1,
  card: 2.1,
  moon: 2.2,
  dawn: 1.0,
};

export const PALETTE = {
  skyTop: '#0d2430',
  skyMid: '#14383c',
  skyLow: '#23524a',
  hillFar: '#173d3a',
  hillNear: '#122f2c',
  vine: '#1e4b36',
  terraceTop: '#c9785a',
  terraceFace: '#a95438',
  terraceLip: '#8c412b',
  terraceShade: '#7a3826',
  bedFrame: '#14352a',
  bedRim: '#2f6a4a',
  soilDry: '#8a7050',
  soilWet: '#3b2a20',
  soilDamp: '#5a4330',
  cream: '#f3e6c6',
  creamDim: '#cbbd9d',
  ink: '#1c2a24',
  gold: '#f2c14e',
  goldSoft: '#f7dc93',
  teal: '#2c8f8c',
  tealDeep: '#145f66',
  moon: '#e9f4ec',
  panel: 'rgba(10, 32, 28, 0.86)',
  panelLine: 'rgba(243, 230, 198, 0.22)',
  spring: '#e7a0b5',
  summer: '#f0b54a',
  autumn: '#d8763c',
  winter: '#9fd0e0',
  text: '#f6efdd',
  muted: '#a9b8a8',
};

export const SEASONS = [
  {
    id: 'spring',
    name: 'Spring',
    title: 'SPRING',
    color: '#e7a0b5',
    accent: '#f6c9d6',
    sky: '#1c4a42',
    ground: '#2d6350',
    tint: 'rgba(231, 160, 181, 0.10)',
    particle: 'petal',
  },
  {
    id: 'summer',
    name: 'Summer',
    title: 'SUMMER',
    color: '#f0b54a',
    accent: '#ffe1a0',
    sky: '#14424a',
    ground: '#2a6450',
    tint: 'rgba(240, 181, 74, 0.10)',
    particle: 'heat',
  },
  {
    id: 'autumn',
    name: 'Autumn',
    title: 'AUTUMN',
    color: '#d8763c',
    accent: '#f0a469',
    sky: '#1b4340',
    ground: '#33583f',
    tint: 'rgba(216, 118, 60, 0.12)',
    particle: 'leaf',
  },
  {
    id: 'winter',
    name: 'Winter',
    title: 'WINTER',
    color: '#9fd0e0',
    accent: '#d8eef5',
    sky: '#13363f',
    ground: '#2a5352',
    tint: 'rgba(159, 208, 224, 0.12)',
    particle: 'snow',
  },
];

export const MOON_PHASES = [
  'New moon',
  'Waxing crescent',
  'First quarter',
  'Waxing gibbous',
  'Full moon',
  'Waning gibbous',
  'Last quarter',
  'Waning crescent',
];

/**
 * Four crops, one per season. `growPoints` is how much growth the crop needs: growth is added
 * at dawn only when the soil is wet, at 2 points a day in its own season, 1 in a neighbouring
 * season and a quarter in its opposite season. So Sunpetal is ready in 2 watered days in
 * Spring and takes 8 in Autumn.
 */
export const CROPS = [
  {
    id: 'sunpetal',
    name: 'Sunpetal',
    short: 'SUN',
    key: '1',
    love: 0,
    growPoints: 4,
    seedCost: 6,
    price: 13,
    color: '#f2c14e',
    accent: '#fff1b8',
    leaf: '#3f7a4f',
    leafDark: '#2d5c3c',
    blurb: 'Spring · 2 watered days',
  },
  {
    id: 'ember',
    name: 'Ember Pepper',
    short: 'EMB',
    key: '2',
    love: 1,
    growPoints: 6,
    seedCost: 11,
    price: 26,
    color: '#e4572e',
    accent: '#ffb26b',
    leaf: '#3b6f45',
    leafDark: '#274f31',
    blurb: 'Summer · 3 watered days',
  },
  {
    id: 'gourd',
    name: 'Gourd Lantern',
    short: 'GOU',
    key: '3',
    love: 2,
    growPoints: 8,
    seedCost: 18,
    price: 44,
    color: '#e8902f',
    accent: '#ffd27a',
    leaf: '#3d7444',
    leafDark: '#2b5432',
    blurb: 'Autumn · 4 watered days',
  },
  {
    id: 'frost',
    name: 'Frost Mint',
    short: 'FRO',
    key: '4',
    love: 3,
    growPoints: 6,
    seedCost: 15,
    price: 32,
    color: '#a9dbe8',
    accent: '#e6fbff',
    leaf: '#5f9a86',
    leafDark: '#3f7266',
    blurb: 'Winter · 3 watered days',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));

/** Growth points a crop gets for a dawn in `seasonIndex`: 2 at home, 1 beside, a quarter opposite. */
export function seasonGrowthFactor(crop, seasonIndex) {
  const gap = Math.min(
    (crop.love - seasonIndex + 4) % 4,
    (seasonIndex - crop.love + 4) % 4,
  );
  if (gap === 0) return 2;
  if (gap === 2) return 0.25;
  return 1;
}

/** What a crop fetches at market this season: 1.5x at home, 1x beside, 0.75x opposite. */
export function seasonPriceFactor(crop, seasonIndex) {
  const gap = Math.min(
    (crop.love - seasonIndex + 4) % 4,
    (seasonIndex - crop.love + 4) % 4,
  );
  if (gap === 0) return 1.5;
  if (gap === 2) return 0.75;
  return 1;
}

export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Budding', 'Ripe'];
