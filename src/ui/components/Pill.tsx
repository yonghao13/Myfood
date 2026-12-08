import { StyleSheet, Text, View } from 'react-native';
import { fonts, palette, radii, spacing, tint, type } from '../theme';

type Props = {
  label: string;
  color: string;
  /**
   * `solid` fills with `color` (white text); `outline` rings it; `tint` is a pale wash of `color`
   * behind plain text.
   */
  fill?: 'solid' | 'outline' | 'tint';
  /** The large uppercase band label under the score dial. */
  emphasis?: 'normal' | 'loud';
};

/**
 * A short status label. Always carries its meaning in text, never in colour alone — the
 * accessibility rule in the brief (section 14) applies to every band and severity chip.
 */
export default function Pill({ label, color, fill = 'outline', emphasis = 'normal' }: Props) {
  return (
    <View
      style={[
        styles.pill,
        emphasis === 'loud' && styles.pillLoud,
        fill === 'outline' && { borderColor: color, borderWidth: 1.5 },
        fill === 'tint' && [styles.pillTint, { backgroundColor: tint(color, 0.16) }],
        fill === 'solid' && { backgroundColor: color },
      ]}
    >
      <Text
        style={[
          styles.label,
          emphasis === 'loud' && styles.loud,
          { color: fill === 'solid' ? palette.onAccent : fill === 'tint' ? palette.text : color },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  pillTint: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  pillLoud: {
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 6,
  },
  label: {
    ...type.pill,
  },
  loud: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
