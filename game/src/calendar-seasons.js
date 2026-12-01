// The calendar is the game's clock and its main rule: a year is 28 days, four seasons of
// seven, and the moon phase advances every night. On a full-moon night the moon waters one
// whole terrace for free; which terrace is announced several days ahead.
import { CALENDAR, MOON_PHASES, SEASONS } from './config.js';

/** Everything the HUD and the simulation ask of the calendar, derived from one day number. */
export function calendarState(day) {
  const index = Math.max(0, day - 1);
  const seasonIndex = Math.floor(index / CALENDAR.daysPerSeason) % CALENDAR.seasonsPerYear;
  const dayOfSeason = (index % CALENDAR.daysPerSeason) + 1;
  const yearDay = (index % (CALENDAR.daysPerSeason * CALENDAR.seasonsPerYear)) + 1;
  const season = SEASONS[seasonIndex];
  const moonPhase = index % CALENDAR.moonPhases;
  const next = nextFullMoon(day);
  return {
    day,
    seasonIndex,
    season,
    dayOfSeason,
    yearDay,
    yearLength: CALENDAR.daysPerSeason * CALENDAR.seasonsPerYear,
    moonPhase,
    moonName: MOON_PHASES[moonPhase],
    isFullMoonNight: moonPhase === CALENDAR.fullPhase,
    nextFullMoon: next,
  };
}

/**
 * The moon waters terrace `(yearDay / 8) % 3` on every full-moon night. The terrace is fixed by
 * the night, not by what is planted, so the player can plan a whole row around it.
 */
export function fullMoonTerraceFor(day) {
  return Math.floor((Math.max(1, day) - 1) / CALENDAR.moonPhases) % 3;
}

/** The next full-moon night at or after `day`, with the terrace it will water. */
export function nextFullMoon(day) {
  for (let ahead = 0; ahead <= CALENDAR.moonPhases; ahead += 1) {
    const candidate = day + ahead;
    const phase = (candidate - 1) % CALENDAR.moonPhases;
    if (phase === CALENDAR.fullPhase) {
      return {
        day: candidate,
        nights: ahead,
        terraceId: fullMoonTerraceFor(candidate),
        terraceRow: 2 - fullMoonTerraceFor(candidate),
      };
    }
  }
  return { day, nights: 0, terraceId: 'A', terraceRow: 2 };
}

/** A short human line for the HUD: "tonight", "tomorrow" or "in 3 nights". */
export function fullMoonWhenText(next) {
  if (next.nights === 0) return 'tonight';
  if (next.nights === 1) return 'tomorrow night';
  return `in ${next.nights} nights`;
}

/**
 * Advance one day. The moon waters its terrace on a full-moon night (before dawn, so that free
 * water counts for the growth tick); the return value says what happened for the day-end show.
 */
export function advanceDay(world) {
  const from = calendarState(world.day);
  const night = from.moonPhase;
  const wateredTerrace = from.isFullMoonNight ? fullMoonTerraceFor(world.day) : -1;
  world.day += 1;
  const to = calendarState(world.day);
  world.calendar = to;
  return {
    from,
    to,
    wateredTerrace,
    moonPhase: night,
    fullMoon: wateredTerrace >= 0,
  };
}

/** The season tint over the garden, opacity kept low so crops stay the hero. */
export function seasonTint(seasonIndex) {
  return SEASONS[seasonIndex].tint;
}
