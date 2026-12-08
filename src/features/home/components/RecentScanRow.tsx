import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ScanHistoryEntry } from '../../../services/scanHistory';
import { Pill } from '../../../ui/components';
import { ChevronRightIcon } from '../../../ui/icons';
import { bandPresentation, fonts, palette, radii, spacing, type } from '../../../ui/theme';
import { formatRelativeScanTime } from '../../history';

type Props = {
  entry: ScanHistoryEntry;
  onPress: (entry: ScanHistoryEntry) => void;
};

/**
 * A recent scan on the home screen. Lighter than a history row — a ringed badge rather than a
 * filled one, plus the band as a labelled pill — because here it is a shortcut, not a log.
 */
export default function RecentScanRow({ entry, onPress }: Props) {
  const { color, label } = bandPresentation[entry.band];
  const when = formatRelativeScanTime(entry.scannedAt);

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={() => onPress(entry)}
      accessibilityRole="button"
      accessibilityLabel={`${entry.productName ?? 'Unnamed product'}, score ${entry.score}, ${label}, ${when}`}
      accessibilityHint="Rescans this product"
    >
      <View style={[styles.badge, { borderColor: color }]}>
        <Text style={styles.score}>{entry.score}</Text>
      </View>
      <View style={styles.details}>
        <Text style={[styles.name, entry.productName == null && styles.unnamed]} numberOfLines={1}>
          {entry.productName ?? 'Unnamed product'}
        </Text>
        <View style={styles.meta}>
          <Pill label={label} color={color} fill="tint" />
          <Text style={styles.time}>{when}</Text>
        </View>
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
    backgroundColor: palette.surfaceSoft,
    borderRadius: radii.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md + 2,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
    backgroundColor: palette.divider,
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    borderWidth: 2.5,
    backgroundColor: palette.onAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 19,
    color: palette.text,
  },
  details: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...type.bodyStrong,
    color: palette.text,
  },
  unnamed: {
    fontStyle: 'italic',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  time: {
    ...type.captionSmall,
    fontSize: 11.5,
    color: palette.textMuted,
  },
});
