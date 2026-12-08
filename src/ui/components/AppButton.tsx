import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts, palette, radii, shadows, spacing } from '../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'sage' | 'ghost' | 'danger';
export type ButtonSize = 'compact' | 'medium' | 'large';

type Props = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  busy?: boolean;
  /** Rendered before the label. Receives the label colour so an icon can match it. */
  leading?: (color: string) => React.ReactNode;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * The only button in the app: a pill, per the design system. Primary is a solid accent-700 fill
 * with a soft shadow; secondary and sage are outlined; danger is a solid red for the one
 * destructive confirmation.
 */
export default function AppButton({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  busy = false,
  leading,
  accessibilityHint,
  style,
}: Props) {
  const inert = disabled || busy;
  const tone = TONES[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={inert}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inert, busy }}
      style={({ pressed }) => [
        styles.base,
        SIZES[size],
        { backgroundColor: tone.background, borderColor: tone.border },
        tone.raised && shadows.md,
        pressed && !inert && { backgroundColor: tone.pressedBackground },
        inert && styles.inert,
        style,
      ]}
    >
      {busy && <ActivityIndicator size="small" color={tone.label} />}
      {!busy && leading != null && <View style={styles.leading}>{leading(tone.label)}</View>}
      <Text style={[styles.label, LABEL_SIZES[size], { color: tone.label }]} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

type Tone = { background: string; pressedBackground: string; border: string; label: string; raised?: boolean };

const TONES: Record<ButtonVariant, Tone> = {
  primary: {
    background: palette.primary,
    pressedBackground: palette.primaryPressed,
    border: palette.primary,
    label: palette.onAccent,
    raised: true,
  },
  secondary: {
    background: 'transparent',
    pressedBackground: palette.pressOverlay,
    border: palette.border,
    label: palette.textSecondary,
  },
  sage: {
    background: 'transparent',
    pressedBackground: palette.sageSoft,
    border: palette.sageBorder,
    label: palette.sageDeep,
  },
  ghost: {
    background: 'transparent',
    pressedBackground: palette.pressOverlay,
    border: 'transparent',
    label: palette.textSecondary,
  },
  danger: {
    background: palette.avoid,
    pressedBackground: palette.avoidPressed,
    border: palette.avoid,
    label: palette.onAccent,
  },
};

const SIZES = StyleSheet.create({
  compact: { minHeight: 44, paddingHorizontal: spacing.xl - 2 },
  medium: { minHeight: 52 },
  large: { minHeight: 56 },
});

const LABEL_SIZES = StyleSheet.create({
  compact: { fontSize: 14, lineHeight: 18 },
  medium: { fontSize: 15, lineHeight: 20 },
  large: { fontSize: 16, lineHeight: 21 },
});

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  inert: {
    opacity: 0.45,
  },
  leading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.bold,
    textAlign: 'center',
  },
});
