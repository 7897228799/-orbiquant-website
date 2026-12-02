// Historical-date helpers for ORBIQUANT demo calendar.
// Exchange is IST (UTC+05:30), year-round. The current day is excluded because
// a full session may not be complete yet. Weekends have no demo replay.
export function isoYesterdayInIndia() {
  return new Date(Date.now() + 330 * 60_000 - 86_400_000).toISOString().slice(0, 10);
}
export function lastWeekdayISO() {
  const date = new Date(isoYesterdayInIndia() + 'T12:00:00Z');
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6) {
    date.setUTCDate(date.getUTCDate() - 1);
  }
  return date.toISOString().slice(0, 10);
}
export function isValidPastISO(value, maximum) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value > maximum) return false;
  const parsed = new Date(value + 'T12:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
