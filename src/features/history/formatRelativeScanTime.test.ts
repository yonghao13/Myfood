import { formatRelativeScanTime } from './formatRelativeScanTime';

const now = new Date(2026, 8, 21, 15, 0); // 21 Sep 2026, 15:00 local time

describe('formatRelativeScanTime', () => {
  it('calls anything under a minute old "Just now"', () => {
    expect(formatRelativeScanTime(new Date(2026, 8, 21, 14, 59, 30).getTime(), now)).toBe('Just now');
  });

  it('counts minutes within the hour', () => {
    expect(formatRelativeScanTime(new Date(2026, 8, 21, 14, 35).getTime(), now)).toBe('25m ago');
  });

  it('counts hours earlier the same day', () => {
    expect(formatRelativeScanTime(new Date(2026, 8, 21, 13, 0).getTime(), now)).toBe('2h ago');
  });

  it('uses "Yesterday" for the previous calendar day, even under 24 hours ago', () => {
    expect(formatRelativeScanTime(new Date(2026, 8, 20, 23, 55).getTime(), now)).toBe('Yesterday');
  });

  it('counts calendar days within the week', () => {
    expect(formatRelativeScanTime(new Date(2026, 8, 19, 18, 0).getTime(), now)).toBe('2 days ago');
  });

  it('falls back to a plain date for anything a week or older', () => {
    const label = formatRelativeScanTime(new Date(2026, 8, 3, 12, 0).getTime(), now);
    expect(label).not.toMatch(/ago|Yesterday/);
    expect(label).toContain('2026');
  });
});
