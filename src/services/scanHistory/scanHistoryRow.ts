import type { ScoreBand } from '../../domain/scoring/types';
import type { ScanHistoryEntry } from './ScanHistoryService';

/** The shape SQLite hands back: no nulls-as-undefined, no typed enums. */
export type ScanHistoryRow = {
  id: number;
  barcode: string;
  product_name: string | null;
  score: number;
  band: string;
  flagged_count: number;
  scanned_at: number;
};

const BANDS: ScoreBand[] = ['good', 'caution', 'avoid'];

function toBand(value: string): ScoreBand {
  // A row written by an older app version could hold a band this build doesn't know about.
  // Falling back keeps the history list readable instead of crashing it.
  return BANDS.find((band) => band === value) ?? 'caution';
}

export function toScanHistoryEntry(row: ScanHistoryRow): ScanHistoryEntry {
  return {
    id: row.id,
    barcode: row.barcode,
    productName: row.product_name,
    score: row.score,
    band: toBand(row.band),
    flaggedCount: row.flagged_count,
    scannedAt: row.scanned_at,
  };
}
