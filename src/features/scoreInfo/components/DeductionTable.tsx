import { StyleSheet, Text, View } from 'react-native';
import type { Severity } from '../../../domain/additives/types';
import type { ScoreConfig } from '../../../domain/scoring/scoreConfig';
import { Card } from '../../../ui/components';
import { fonts, palette, radii, severityPresentation, spacing, type } from '../../../ui/theme';

type Props = {
  config: ScoreConfig;
};

const ORDER: Severity[] = ['high', 'moderate', 'low', 'unverified'];

/** The unverified row names its source, since "Unverified" alone doesn't say it came from AI. */
const ROW_LABELS: Partial<Record<Severity, string>> = { unverified: 'Unverified (AI)' };

/**
 * Reads the deductions straight off the live scoring config, so the explanation cannot drift
 * away from the arithmetic the app actually performs.
 */
export default function DeductionTable({ config }: Props) {
  return (
    <Card elevated style={styles.card}>
      <Text style={styles.kicker}>Point deductions</Text>
      {ORDER.map((severity) => {
        const { color, label } = severityPresentation[severity];
        const deduction = config.severityDeductions[severity];
        return (
          <View key={severity} style={styles.row}>
            <View style={styles.label}>
              <View style={[styles.swatch, { backgroundColor: color }]} />
              <Text style={styles.labelText}>{ROW_LABELS[severity] ?? label}</Text>
            </View>
            {deduction === 0 ? (
              <Text style={styles.noEffect}>Doesn’t change score</Text>
            ) : (
              <Text style={styles.points}>{`−${deduction} pts`}</Text>
            )}
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xxl,
  },
  kicker: {
    ...type.kicker,
    color: palette.accent,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm + 2,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flexShrink: 1,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  labelText: {
    ...type.body,
    lineHeight: 20,
    color: palette.text,
  },
  points: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: palette.text,
  },
  noEffect: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: palette.textFaint,
    textAlign: 'right',
    flexShrink: 1,
  },
});
