import { StyleSheet, Text, View } from 'react-native';
import OpenFoodFactsAttribution from '../../components/OpenFoodFactsAttribution';
import { sqliteScanHistoryService, type ScanHistoryEntry, type ScanHistoryService } from '../../services/scanHistory';
import { AppButton, Screen, StickyActionBar } from '../../ui/components';
import { BarcodeScanIcon, CameraIcon } from '../../ui/icons';
import { HIT_SIZE, palette, spacing, type } from '../../ui/theme';
import { useScanHistory } from '../history';
import HomeHeader from './components/HomeHeader';
import RecentScans from './components/RecentScans';
import TrustPoints from './components/TrustPoints';

const RECENT_LIMIT = 3;

type Props = {
  onScanBarcode: () => void;
  onPhotographLabel: () => void;
  onOpenHistory: () => void;
  onSelectEntry: (entry: ScanHistoryEntry) => void;
  historyService?: ScanHistoryService;
};

/**
 * The app's entry point, "thumb dock" layout: both scan actions are pinned to the bottom where a
 * one-handed thumb reaches them, and the body above changes with whether there is any history:
 *  - first launch — why the verdict can be trusted;
 *  - returning    — the last few scans.
 */
export default function HomeScreen({
  onScanBarcode,
  onPhotographLabel,
  onOpenHistory,
  onSelectEntry,
  historyService = sqliteScanHistoryService,
}: Props) {
  const { state, reload } = useScanHistory(historyService, RECENT_LIMIT);
  const isFirstLaunch = state.status === 'ready' && state.entries.length === 0;

  return (
    <Screen
      scroll
      header={<HomeHeader onOpenHistory={onOpenHistory} />}
      footer={
        <StickyActionBar>
          <AppButton
            label="Scan a barcode"
            size="large"
            onPress={onScanBarcode}
            accessibilityHint="Opens the camera to read a product barcode"
            leading={(color) => <BarcodeScanIcon size={22} color={color} />}
          />
          <AppButton
            label="Photograph a label"
            variant="sage"
            size="compact"
            onPress={onPhotographLabel}
            accessibilityHint="Use this when a product has no barcode or isn’t in the database"
            leading={(color) => <CameraIcon size={18} color={color} />}
            style={styles.secondaryAction}
          />
          <View style={styles.legal}>
            <Text style={styles.footnote}>For information only. Not medical advice.</Text>
            <OpenFoodFactsAttribution short />
          </View>
        </StickyActionBar>
      }
    >
      {isFirstLaunch ? (
        <TrustPoints />
      ) : (
        <RecentScans state={state} onSelectEntry={onSelectEntry} onRetry={reload} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  secondaryAction: {
    minHeight: HIT_SIZE,
  },
  legal: {
    marginTop: spacing.xxs,
    gap: spacing.xxs,
  },
  footnote: {
    ...type.footnote,
    color: palette.textFaint,
  },
});
