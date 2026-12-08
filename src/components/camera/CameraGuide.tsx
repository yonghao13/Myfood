import { StyleSheet, Text, View, useWindowDimensions, type ViewStyle } from 'react-native';
import { fonts, palette, radii, spacing, type } from '../../ui/theme';

type Props = {
  /** Frame size from the design; shrunk to fit on narrow screens. */
  width: number;
  height: number;
  headline: string;
  subtext: string;
  /** Turns the corner brackets green once something has been recognised. */
  captured?: boolean;
};

/**
 * The aiming target over a camera preview: four rounded corner brackets with a headline and a
 * hint below. The surround is lightly dimmed so the white text stays readable over a live feed.
 * Shared by the barcode scanner (wide frame) and the label photo screen (tall frame).
 */
export default function CameraGuide({ width, height, headline, subtext, captured = false }: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const scale = Math.min(1, (screenWidth - spacing.xl * 2) / width);
  const frameWidth = Math.round(width * scale);
  const frameHeight = Math.round(height * scale);
  const bracketColor = captured ? palette.good : palette.accent;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.dim} />
      <View style={[styles.band, { height: frameHeight }]}>
        <View style={styles.dim} />
        <View style={{ width: frameWidth, height: frameHeight }}>
          <Bracket position={styles.topLeft} color={bracketColor} />
          <Bracket position={styles.topRight} color={bracketColor} />
          <Bracket position={styles.bottomLeft} color={bracketColor} />
          <Bracket position={styles.bottomRight} color={bracketColor} />
        </View>
        <View style={styles.dim} />
      </View>
      <View style={[styles.dim, styles.below]}>
        <Text style={styles.headline} accessibilityLiveRegion="polite">
          {headline}
        </Text>
        <Text style={styles.subtext}>{subtext}</Text>
      </View>
    </View>
  );
}

function Bracket({ position, color }: { position: ViewStyle; color: string }) {
  return <View style={[styles.bracket, position, { borderColor: color }]} />;
}

const BRACKET = 26;
const BRACKET_WIDTH = 4;

const styles = StyleSheet.create({
  dim: {
    flex: 1,
    backgroundColor: palette.cameraDim,
  },
  band: {
    flexDirection: 'row',
  },
  below: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xl - 2,
    paddingHorizontal: spacing.xl,
  },
  headline: {
    fontFamily: fonts.semibold,
    fontSize: 14.5,
    lineHeight: 20,
    color: palette.onCamera,
    textAlign: 'center',
  },
  subtext: {
    ...type.caption,
    fontSize: 12.5,
    color: palette.onCameraMuted,
    textAlign: 'center',
  },
  bracket: {
    position: 'absolute',
    width: BRACKET,
    height: BRACKET,
  },
  topLeft: {
    top: -2,
    left: -2,
    borderTopWidth: BRACKET_WIDTH,
    borderLeftWidth: BRACKET_WIDTH,
    borderTopLeftRadius: radii.sm + 2,
  },
  topRight: {
    top: -2,
    right: -2,
    borderTopWidth: BRACKET_WIDTH,
    borderRightWidth: BRACKET_WIDTH,
    borderTopRightRadius: radii.sm + 2,
  },
  bottomLeft: {
    bottom: -2,
    left: -2,
    borderBottomWidth: BRACKET_WIDTH,
    borderLeftWidth: BRACKET_WIDTH,
    borderBottomLeftRadius: radii.sm + 2,
  },
  bottomRight: {
    bottom: -2,
    right: -2,
    borderBottomWidth: BRACKET_WIDTH,
    borderRightWidth: BRACKET_WIDTH,
    borderBottomRightRadius: radii.sm + 2,
  },
});
