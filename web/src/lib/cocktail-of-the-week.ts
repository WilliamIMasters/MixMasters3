import type { components } from "@/generated";

type CocktailSummary = components["schemas"]["CocktailResponse"];

// ISO-8601 week number (1-53), stable across timezones since it operates
// on UTC calendar fields only -- the same real-world day must never pick a
// different week (and therefore a different cocktail) depending on the
// viewer's local timezone.
function isoWeekNumber(date: Date): number {
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  // ISO weeks start Monday; shift so day 1 is Monday, day 7 is Sunday.
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/**
 * Deterministically picks the same cocktail for everyone, all week: no
 * curation backend exists yet, so this rotates through whatever `scope=all`
 * currently returns, keyed by ISO week number.
 */
export function pickCocktailOfTheWeek(items: CocktailSummary[], date: Date): CocktailSummary | null {
  if (items.length === 0) return null;
  const index = isoWeekNumber(date) % items.length;
  return items[index];
}
