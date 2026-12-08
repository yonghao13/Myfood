import { StyleSheet, Text } from 'react-native';
import type { Severity } from '../../../domain/additives/types';
import type { ScoreConfig } from '../../../domain/scoring/scoreConfig';
import { Card } from '../../../ui/components';
import { fonts, palette, radii, type } from '../../../ui/theme';

type Props = {
  config: ScoreConfig;
};

/** A real product from the seed list, one flag at each scored severity. */
const EXAMPLE = {
  product: 'Sourdough Multigrain Loaf',
  flags: [
    { name: 'Titanium Dioxide', severity: 'high' },
    { name: 'Aspartame', severity: 'moderate' },
    { name: 'Sodium Benzoate', severity: 'low' },
  ] as { name: string; severity: Severity }[],
};

/** The sum written out. Computed from the config, so it stays correct if the weights change. */
export default function WorkedExample({ config }: Props) {
  const steps = EXAMPLE.flags.map((flag) => ({ ...flag, points: config.severityDeductions[flag.severity] }));
  const total = Math.max(0, steps.reduce((score, step) => score - step.points, 100));

  return (
    <Card elevated style={styles.card}>
      <Text style={styles.kicker}>{`Worked example — ${EXAMPLE.product}`}</Text>
      <Text style={styles.sum}>
        {`100 ${steps.map((step) => `− ${step.points} (${step.name})`).join(' ')} = `}
        <Text style={styles.total}>{total}</Text>
      </Text>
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
  sum: {
    fontFamily: fonts.mono,
    fontSize: 13.5,
    lineHeight: 21,
    color: palette.textBody,
  },
  total: {
    fontWeight: '700',
  },
});
