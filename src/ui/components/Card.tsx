import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { palette, radii, shadows, spacing } from '../theme';

export type CardTone = 'surface' | 'raised' | 'soft';

type Props = {
  children: React.ReactNode;
  /** `surface` is the sand card; `raised` is lifted cream (flag cards); `soft` is the lightest. */
  tone?: CardTone;
  /** A full-height coloured bar down the left edge, used to carry severity. */
  accentColor?: string;
  elevated?: boolean;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** An over-rounded, borderless surface — the design system draws edges with fill, not lines. */
export default function Card({ children, tone = 'surface', accentColor, elevated = false, padded = true, style }: Props) {
  return (
    <View style={[styles.card, TONE_STYLES[tone], elevated && shadows.sm, style]}>
      {accentColor != null && <View style={[styles.accent, { backgroundColor: accentColor }]} />}
      <View style={[styles.body, padded && styles.padded, padded && accentColor != null && styles.paddedAfterAccent]}>
        {children}
      </View>
    </View>
  );
}

const TONE_STYLES = StyleSheet.create({
  surface: { backgroundColor: palette.surface, borderRadius: radii.xl },
  raised: { backgroundColor: palette.surfaceRaised, borderRadius: radii.lg - 2 },
  soft: { backgroundColor: palette.surfaceSoft, borderRadius: radii.md },
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
  accent: {
    width: 5,
  },
  body: {
    flex: 1,
    gap: spacing.sm,
  },
  padded: {
    paddingVertical: spacing.lg - 2,
    paddingHorizontal: spacing.lg,
  },
  paddedAfterAccent: {
    paddingLeft: spacing.lg - 1,
  },
});
