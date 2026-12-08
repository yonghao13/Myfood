import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ScoreBand } from '../../../domain/scoring/types';
import { Pill } from '../../../ui/components';
import { bandPresentation, fonts, palette, spacing, type } from '../../../ui/theme';
import ScoreDial from './ScoreDial';

type Props = {
  score: number;
  band: ScoreBand;
  onExplain: () => void;
};

/**
 * The lead element of the result page. The band label always accompanies the colour, and the
 * dial is announced as one sentence so a screen reader does not read "84" on its own. Tapping the
 * dial opens the scoring explainer.
 */
export default function ScoreSummary({ score, band, onExplain }: Props) {
  const { color, label } = bandPresentation[band];

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onExplain}
        accessibilityRole="button"
        accessibilityLabel={`Score ${score} out of 100. ${label}.`}
        accessibilityHint="Explains how the score is calculated"
        style={({ pressed }) => pressed && styles.pressed}
      >
        <ScoreDial score={score} color={color} />
      </Pressable>
      <Pill label={label} color={color} fill="solid" emphasis="loud" />
      <Text style={styles.caption}>Based on listed ingredients only</Text>
      {score === 100 && (
        <Text style={styles.honesty}>100 means nothing on our list matched — not a clean bill of health.</Text>
      )}
      <Pressable onPress={onExplain} accessibilityRole="button" hitSlop={spacing.md} style={({ pressed }) => pressed && styles.pressed}>
        <Text style={styles.link}>How is this scored?</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingTop: spacing.lg + 2,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxs,
  },
  pressed: {
    opacity: 0.7,
  },
  caption: {
    ...type.caption,
    color: palette.textFaint,
    textAlign: 'center',
  },
  honesty: {
    ...type.caption,
    color: palette.textMuted,
    textAlign: 'center',
    maxWidth: 260,
  },
  link: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 17,
    color: palette.primary,
    textDecorationLine: 'underline',
  },
});
