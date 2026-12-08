import { StyleSheet, Text, View } from 'react-native';
import { AppButton, Screen, Spinner } from '../ui/components';
import { fonts, palette, spacing, type } from '../ui/theme';

type Props = {
  /** In order. The caller advances `activeStep` as the work moves along. */
  steps: readonly string[];
  activeStep: number;
  /** Shown in monospace under the stage, e.g. "Barcode 5000112637922". */
  detail?: string;
  onCancel?: () => void;
};

/**
 * The "Analyzing" state from the design: the cream page, a spinner, one line saying which stage
 * the work is on, and a way out. The stage line is what keeps the slow AI-fallback step from
 * looking like a hang — it names the step instead of showing a bare spinner.
 */
export default function LoadingScreen({ steps, activeStep, detail, onCancel }: Props) {
  const stage = steps[Math.min(activeStep, steps.length - 1)];

  return (
    <Screen contentStyle={styles.content}>
      <Spinner size={64} />
      <View style={styles.text} accessibilityLiveRegion="polite">
        <Text style={styles.title} accessibilityRole="header">
          {`${stage}…`}
        </Text>
        {detail != null && <Text style={styles.detail}>{detail}</Text>}
        <Text style={styles.step}>{`Step ${Math.min(activeStep, steps.length - 1) + 1} of ${steps.length}`}</Text>
      </View>
      {onCancel != null && <AppButton label="Cancel" variant="secondary" size="compact" onPress={onCancel} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg + 2,
    paddingHorizontal: spacing.xxl,
  },
  text: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    ...type.title,
    color: palette.text,
    textAlign: 'center',
  },
  detail: {
    fontFamily: fonts.mono,
    fontSize: 12.5,
    lineHeight: 18,
    color: palette.textFaint,
    textAlign: 'center',
  },
  step: {
    ...type.caption,
    color: palette.textSubtle,
  },
});
