import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ScanHistoryEntry } from '../../../services/scanHistory';
import { ChevronRightIcon } from '../../../ui/icons';
import { bandPresentation, fonts, palette, spacing, type } from '../../../ui/theme';
import { formatScanDate } from '../formatScanDate';

type Props = {
  entry: ScanHistoryEntry;
  onPress: (entry: ScanHistoryEntry) => void;
};

/** One saved scan: a filled band-colour score badge, the product, when, and how many flags. */
export default function HistoryRow({ entry, onPress }: Props) {
  const { color, label } = bandPresentation[entry.band];
  const flags =
    entry.flaggedCount > 0
      ? `${entry.flaggedCount} flagged ingredient${entry.flaggedCount === 1 ? '' : 's'}`
      : 'no flags';

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={() => onPress(entry)}
      accessibilityRole="button"
      accessibilityLabel={`${entry.productName ?? 'Unnamed product'}, score ${entry.score}, ${label}, ${flags}`}
      // Opening a row re-runs the scan, which the stored row cannot do offline — say so.
      accessibilityHint="Rescans this product"
    >
      <View style={[styles.badge, { backgroundColor: color }]}>
        <Text style={styles.score}>{entry.score}</Text>
      </View>
      <View style={styles.details}>
        <Text style={[styles.name, entry.productName == null && styles.unnamed]} numberOfLines={1}>
          {entry.productName ?? 'Unnamed product'}
        </Text>
        <Text style={styles.meta}>{`${formatScanDate(entry.scannedAt)} · ${flags}`}</Text>
      </View>
      <ChevronRightIcon size={16} color={palette.textSubtle} />
    </Pressable>
  );
}

const BADGE = 44;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: palette.divider,
  },
  pressed: {
    backgroundColor: palette.pressOverlay,
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 20,
    color: palette.onAccent,
  },
  details: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...type.bodyStrong,
    fontSize: 15,
    color: palette.text,
  },
  unnamed: {
    fontStyle: 'italic',
  },
  meta: {
    ...type.caption,
    color: palette.textFaint,
  },
});
