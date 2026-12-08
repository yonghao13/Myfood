import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { sqliteScanHistoryService, type ScanHistoryEntry, type ScanHistoryService } from '../../services/scanHistory';
import {
  AppButton,
  ConfirmDialog,
  Screen,
  ScreenHeader,
  Spinner,
  StateMessage,
  StickyActionBar,
} from '../../ui/components';
import { AlertCircleIcon, ClockIcon } from '../../ui/icons';
import { palette, spacing, type } from '../../ui/theme';
import HistoryRow from './components/HistoryRow';
import { useScanHistory } from './useScanHistory';

type Props = {
  onSelectEntry: (entry: ScanHistoryEntry) => void;
  onClose: () => void;
  historyService?: ScanHistoryService;
};

export default function HistoryScreen({ onSelectEntry, onClose, historyService = sqliteScanHistoryService }: Props) {
  const { state, reload, clear } = useScanHistory(historyService);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const hasEntries = state.status === 'ready' && state.entries.length > 0;

  async function handleConfirmClear() {
    setConfirmingClear(false);
    await clear();
  }

  return (
    <Screen
      padded={false}
      header={<ScreenHeader title="Scan history" onBack={onClose} backLabel="Back to home" />}
      footer={
        <StickyActionBar>
          <Text style={styles.footnote}>History is stored only on this phone. Nothing is uploaded.</Text>
          {hasEntries && (
            <AppButton
              label="Clear history"
              variant="secondary"
              size="compact"
              onPress={() => setConfirmingClear(true)}
            />
          )}
        </StickyActionBar>
      }
    >
      {state.status === 'loading' && (
        <View style={styles.centered}>
          <Spinner />
        </View>
      )}

      {state.status === 'error' && (
        <StateMessage
          fill
          icon={<AlertCircleIcon color={palette.avoid} />}
          message="Couldn’t read your scan history from this device."
          action={<AppButton label="Try again" variant="secondary" size="compact" onPress={reload} />}
        />
      )}

      {state.status === 'ready' && state.entries.length === 0 && (
        <StateMessage
          fill
          icon={<ClockIcon color={palette.unverified} />}
          message="No scans yet. Scanned products are saved here on your phone."
        />
      )}

      {hasEntries && (
        <FlatList
          data={state.entries}
          keyExtractor={(entry) => String(entry.id)}
          renderItem={({ item }) => <HistoryRow entry={item} onPress={onSelectEntry} />}
          style={styles.list}
          contentContainerStyle={styles.listContent}
        />
      )}

      <ConfirmDialog
        visible={confirmingClear}
        title="Clear history?"
        message="This removes all saved scans from this phone. This can’t be undone."
        confirmLabel="Clear"
        destructive
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmingClear(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: 6,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.lg,
  },
  footnote: {
    ...type.captionSmall,
    color: palette.textFaint,
  },
});
