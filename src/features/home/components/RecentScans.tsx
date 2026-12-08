import { StyleSheet, View } from 'react-native';
import type { ScanHistoryEntry } from '../../../services/scanHistory';
import { Notice, SectionHeader } from '../../../ui/components';
import { spacing } from '../../../ui/theme';
import type { ScanHistoryState } from '../../history';
import RecentScanRow from './RecentScanRow';

type Props = {
  state: ScanHistoryState;
  onSelectEntry: (entry: ScanHistoryEntry) => void;
  onRetry: () => void;
};

/**
 * A short preview of the last few scans. The home screen never blocks on history: while it
 * loads, or if it fails, the scan actions below are still the primary thing on the page.
 */
export default function RecentScans({ state, onSelectEntry, onRetry }: Props) {
  if (state.status === 'loading') {
    return null;
  }

  if (state.status === 'error') {
    return (
      <Notice tone="error" actionLabel="Try again" onAction={onRetry}>
        Couldn’t read your saved scans from this phone.
      </Notice>
    );
  }

  if (state.entries.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SectionHeader title="Recent scans" />
      </View>
      {state.entries.map((entry) => (
        <RecentScanRow key={entry.id} entry={entry} onPress={onSelectEntry} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm + 2,
  },
  header: {
    marginTop: spacing.xs,
  },
});
