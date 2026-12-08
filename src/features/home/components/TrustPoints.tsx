import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../ui/components';
import { CheckCircleIcon } from '../../../ui/icons';
import { palette, spacing, type } from '../../../ui/theme';

const POINTS = [
  'Every flag cites a public source — IARC, EFSA',
  'Same ingredients always score the same way',
  'No account. History stays on your phone',
];

/**
 * Why a shopper should believe this app rather than ask a chatbot. Shown before the first scan,
 * where the trust question is actually live; once there is history, the space goes to that.
 */
export default function TrustPoints() {
  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Text style={styles.kicker}>Why trust MyFood</Text>
        {POINTS.map((point) => (
          <View key={point} style={styles.row}>
            <View style={styles.icon}>
              <CheckCircleIcon color={palette.sageStrong} />
            </View>
            <Text style={styles.text}>{point}</Text>
          </View>
        ))}
      </Card>
      <Text style={styles.tagline}>Scan a product. See what’s in it.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  card: {
    paddingTop: spacing.xxs,
  },
  kicker: {
    ...type.kicker,
    fontSize: 11,
    color: palette.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
  },
  icon: {
    marginTop: 1,
  },
  text: {
    ...type.bodySmall,
    fontSize: 13.5,
    flex: 1,
    color: palette.textBody,
  },
  tagline: {
    ...type.bodyLarge,
    color: palette.textSecondary,
  },
});
