/** Articles go live at midnight in the agency's time zone. */
const PUBLISHING_TIME_ZONE = 'America/Sao_Paulo'

/** Today's date (YYYY-MM-DD) in the publishing time zone. Client-safe, so locale routing can follow the same schedule as the server. */
export function publishingDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: PUBLISHING_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/** The server's clock from the root layout data; throws when it is missing so a page never falls back to the device clock. */
export function serverNow(data: Record<string, unknown>): Date {
  const now = data.serverNow
  if (!(now instanceof Date)) throw new Error('Root layout data is missing serverNow')
  return now
}
