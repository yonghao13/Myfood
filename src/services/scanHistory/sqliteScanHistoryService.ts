import * as SQLite from 'expo-sqlite';
import type { NewScanHistoryEntry, ScanHistoryEntry, ScanHistoryService } from './ScanHistoryService';
import { toScanHistoryEntry, type ScanHistoryRow } from './scanHistoryRow';

const DATABASE_NAME = 'foodsafe.db';
const DEFAULT_LIMIT = 50;

// The database is opened once and reused. `openDatabaseAsync` is async, so we keep the promise
// (not the resolved handle) to avoid opening it twice when two calls race at startup.
let database: Promise<SQLite.SQLiteDatabase> | null = null;

async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS scan_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      barcode TEXT NOT NULL,
      product_name TEXT,
      score INTEGER NOT NULL,
      band TEXT NOT NULL,
      flagged_count INTEGER NOT NULL,
      scanned_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS scan_history_scanned_at_idx ON scan_history (scanned_at DESC);
  `);
  return db;
}

function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  database ??= openDatabase();
  return database;
}

export const sqliteScanHistoryService: ScanHistoryService = {
  async save(entry: NewScanHistoryEntry) {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      // One row per product: scanning the same item again updates its place in the list
      // rather than filling the history with duplicates.
      await db.runAsync('DELETE FROM scan_history WHERE barcode = ?', entry.barcode);
      await db.runAsync(
        'INSERT INTO scan_history (barcode, product_name, score, band, flagged_count, scanned_at) VALUES (?, ?, ?, ?, ?, ?)',
        entry.barcode,
        entry.productName,
        entry.score,
        entry.band,
        entry.flaggedCount,
        entry.scannedAt
      );
    });
  },

  async list(limit = DEFAULT_LIMIT): Promise<ScanHistoryEntry[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ScanHistoryRow>(
      'SELECT id, barcode, product_name, score, band, flagged_count, scanned_at FROM scan_history ORDER BY scanned_at DESC LIMIT ?',
      limit
    );
    return rows.map(toScanHistoryEntry);
  },

  async clear() {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM scan_history');
  },
};
