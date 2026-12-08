import { formatScanDate } from './formatScanDate';

const now = new Date(2026, 8, 21, 15, 0); // 21 Sep 2026, 15:00 local time

describe('formatScanDate', () => {
  it('labels a scan from earlier today as "Today"', () => {
    const scanned = new Date(2026, 8, 21, 9, 30).getTime();
    expect(formatScanDate(scanned, now)).toMatch(/^Today /);
  });

  it('labels a scan from the previous calendar day as "Yesterday"', () => {
    const scanned = new Date(2026, 8, 20, 23, 55).getTime();
    expect(formatScanDate(scanned, now)).toMatch(/^Yesterday /);
  });

  it('uses a plain date for anything older', () => {
    const scanned = new Date(2026, 8, 3, 12, 0).getTime();
    const label = formatScanDate(scanned, now);
    expect(label).not.toMatch(/Today|Yesterday/);
    expect(label).toContain('2026');
  });

  it('does not call a scan 24 hours ago "Today" just because it is within a day', () => {
    const scanned = new Date(2026, 8, 20, 15, 0).getTime();
    expect(formatScanDate(scanned, now)).toMatch(/^Yesterday /);
  });
});
