import { toScanHistoryEntry } from './scanHistoryRow';

const row = {
  id: 3,
  barcode: '5000112637922',
  product_name: 'Test cola',
  score: 70,
  band: 'caution',
  flagged_count: 2,
  scanned_at: 1_758_000_000_000,
};

describe('toScanHistoryEntry', () => {
  it('maps snake_case SQLite columns to the camelCase entry shape', () => {
    expect(toScanHistoryEntry(row)).toEqual({
      id: 3,
      barcode: '5000112637922',
      productName: 'Test cola',
      score: 70,
      band: 'caution',
      flaggedCount: 2,
      scannedAt: 1_758_000_000_000,
    });
  });

  it('keeps a missing product name as null', () => {
    expect(toScanHistoryEntry({ ...row, product_name: null }).productName).toBeNull();
  });

  it('falls back to "caution" for a band value this build does not know', () => {
    expect(toScanHistoryEntry({ ...row, band: 'excellent' }).band).toBe('caution');
  });
});
