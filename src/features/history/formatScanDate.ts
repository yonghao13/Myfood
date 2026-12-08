const TIME_FORMAT: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  );
}

function daysBack(now: Date, days: number): Date {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  return date;
}

/**
 * Short, human label for a stored scan: "Today 14:32", "Yesterday 09:05", or "3 Sep 2026".
 * `now` is injectable so the behaviour is testable without freezing the clock.
 */
export function formatScanDate(scannedAt: number, now: Date = new Date()): string {
  const scanned = new Date(scannedAt);
  const time = scanned.toLocaleTimeString([], TIME_FORMAT);

  if (isSameDay(scanned, now)) {
    return `Today ${time}`;
  }
  if (isSameDay(scanned, daysBack(now, 1))) {
    return `Yesterday ${time}`;
  }
  return scanned.toLocaleDateString([], DATE_FORMAT);
}
