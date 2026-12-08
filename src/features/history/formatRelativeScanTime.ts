import { formatScanDate } from './formatScanDate';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/**
 * Compact relative label for the home screen's recent scans: "Just now", "25m ago", "2h ago",
 * "Yesterday", "3 days ago", then a plain date. Days are counted by calendar, not by 24-hour
 * blocks, so last night's scan is "Yesterday" rather than "9h ago".
 */
export function formatRelativeScanTime(scannedAt: number, now: Date = new Date()): string {
  const elapsed = now.getTime() - scannedAt;
  const daysBack = Math.round((startOfDay(now) - startOfDay(new Date(scannedAt))) / (24 * HOUR));

  if (daysBack <= 0) {
    if (elapsed < MINUTE) return 'Just now';
    if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)}m ago`;
    return `${Math.floor(elapsed / HOUR)}h ago`;
  }
  if (daysBack === 1) return 'Yesterday';
  if (daysBack < 7) return `${daysBack} days ago`;
  return formatScanDate(scannedAt, now);
}
