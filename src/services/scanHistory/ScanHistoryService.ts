import type { ScoreBand } from '../../domain/scoring/types';

/** One scan the user has already done, as stored on the device. */
export type ScanHistoryEntry = {
  id: number;
  barcode: string;
  productName: string | null;
  score: number;
  band: ScoreBand;
  flaggedCount: number;
  /** Epoch milliseconds. Stored as a number so sorting never depends on string date formats. */
  scannedAt: number;
};

export type NewScanHistoryEntry = Omit<ScanHistoryEntry, 'id'>;

export interface ScanHistoryService {
  /** Records a scan. Re-scanning the same barcode replaces the previous entry for that product. */
  save(entry: NewScanHistoryEntry): Promise<void>;
  /** Most recent first. */
  list(limit?: number): Promise<ScanHistoryEntry[]>;
  clear(): Promise<void>;
}
