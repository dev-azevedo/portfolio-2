/**
 * Dates the site counts years from. Edit here, never the copy: messages use
 * `{years}`, `{leadYears}` and `{age}`, and <Since> renders them. The build
 * writes the current value and app.ts recounts it in the browser, so the
 * numbers stay right even if the site goes a year without a deploy.
 *
 * ISO `YYYY-MM`; the year turns over at the start of that month.
 */
export const profile = {
  careerStart: '2021-01',
  leadershipStart: '2023-08',
  birthDate: '1999-01',
} as const

/** Placeholder name → the date it counts from. */
export const SINCE: Record<string, string> = {
  years: profile.careerStart,
  leadYears: profile.leadershipStart,
  age: profile.birthDate,
}

/** Whole years from `iso` (`YYYY-MM`) to `now`. */
export function yearsSince(iso: string, now: Date = new Date()): number {
  const [year = 0, month = 1] = iso.split('-').map(Number)
  const years = now.getFullYear() - year
  return now.getMonth() + 1 < month ? years - 1 : years
}
