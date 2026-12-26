import type { Locale } from './locale'

/** Writes a YYYY-MM-DD day out in full: "December 26, 2026" / "26 de dezembro de 2026". */
export function longDate(locale: Locale, day: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`))
}
