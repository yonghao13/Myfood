import { useCallback, useEffect, useState } from 'react';
import type { ScanHistoryEntry, ScanHistoryService } from '../../services/scanHistory';

export type ScanHistoryState =
  | { status: 'loading' }
  | { status: 'ready'; entries: ScanHistoryEntry[] }
  | { status: 'error' };

/**
 * Reads the on-device history. Lives here rather than inside HistoryScreen so the home screen
 * can show a recent-scans preview from the same source without duplicating the load, the
 * cancellation or the error handling.
 */
export function useScanHistory(service: ScanHistoryService, limit?: number) {
  const [state, setState] = useState<ScanHistoryState>({ status: 'loading' });
  const [reloadToken, setReloadToken] = useState(0);

  // SQLite is the external system this effect synchronises with. State is only ever set from
  // the promise callbacks, and `cancelled` stops a slow read writing after the screen is gone.
  useEffect(() => {
    let cancelled = false;
    service.list(limit).then(
      (entries) => {
        if (!cancelled) setState({ status: 'ready', entries });
      },
      () => {
        if (!cancelled) setState({ status: 'error' });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [service, limit, reloadToken]);

  // The loading state is set here rather than in the effect: an effect body that calls
  // setState synchronously triggers a cascading render (and the lint rule that says so).
  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadToken((token) => token + 1);
  }, []);

  const clear = useCallback(async () => {
    await service.clear();
    setState({ status: 'ready', entries: [] });
  }, [service]);

  return { state, reload, clear };
}
