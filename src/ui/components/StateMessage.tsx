import { StyleSheet, Text, View } from 'react-native';
import { palette, spacing, type } from '../theme';

type Props = {
  icon: React.ReactNode;
  message: string;
  detail?: string;
  /** e.g. a local "Try again" button. */
  action?: React.ReactNode;
  /** Fill the available height and centre vertically (list screens), or sit at the top (result). */
  fill?: boolean;
};

/**
 * A centred icon and message that stands in for content that isn't there: an empty history, a
 * product not in the database, a failed read.
 */
export default function StateMessage({ icon, message, detail, action, fill = false }: Props) {
  return (
    <View style={[styles.container, fill && styles.fill]} accessibilityLiveRegion="polite">
      {icon}
      <Text style={styles.message}>{message}</Text>
      {detail != null && <Text style={styles.detail}>{detail}</Text>}
      {action != null && <View style={styles.action}>{action}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingTop: spacing.xl + 2,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  fill: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  message: {
    ...type.bodyLarge,
    fontSize: 14.5,
    lineHeight: 21,
    color: palette.textBody,
    textAlign: 'center',
    maxWidth: 280,
  },
  detail: {
    ...type.bodySmall,
    color: palette.textFaint,
    textAlign: 'center',
    maxWidth: 280,
  },
  action: {
    marginTop: spacing.xs,
  },
});
