/** Public surface of the history feature. Other features import from here, not from inside. */
export { default as HistoryScreen } from './HistoryScreen';
export { formatRelativeScanTime } from './formatRelativeScanTime';
export { useScanHistory } from './useScanHistory';
export type { ScanHistoryState } from './useScanHistory';
