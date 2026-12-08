import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { palette, type } from '../../../ui/theme';

type Props = {
  score: number;
  color: string;
  size?: number;
};

const RING_WIDTH = 15;

/**
 * Circular 0–100 dial: a band-coloured ring around a cream centre. Drawn with a single stroked
 * circle whose dash pattern is cut to the score's share of the circumference — cheaper and
 * steadier than an arc path.
 *
 * The dial is decorative: the number and the band label are both read out separately, so it is
 * hidden from the accessibility tree rather than announced as an unlabelled image.
 */
export default function ScoreDial({ score, color, size = 150 }: Props) {
  const radius = (size - RING_WIDTH) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const filled = (clamped / 100) * circumference;
  const centre = size - RING_WIDTH * 2;

  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* -90° rotation puts the start of the arc at 12 o'clock instead of 3 o'clock. */}
      <Svg width={size} height={size} style={styles.svg}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={palette.border} strokeWidth={RING_WIDTH} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={RING_WIDTH}
          strokeDasharray={`${filled} ${circumference}`}
          fill="none"
          originX={size / 2}
          originY={size / 2}
          rotation={-90}
        />
        <Circle cx={size / 2} cy={size / 2} r={centre / 2} fill={palette.surfaceRaised} />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.score, { color }]}>{clamped}</Text>
        <Text style={styles.outOf}>out of 100</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  svg: {
    position: 'absolute',
  },
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    ...type.scoreNumber,
  },
  outOf: {
    ...type.captionSmall,
    color: palette.textFaint,
  },
});
