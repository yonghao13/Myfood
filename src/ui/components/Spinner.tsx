import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { palette } from '../theme';

type Props = {
  size?: number;
};

/**
 * The design's spinner: a quarter arc of the accent turning on a neutral ring. Built from core
 * `Animated` and react-native-svg, so it needs no new native module.
 */
export default function Spinner({ size = 40 }: Props) {
  // Lazy state rather than a ref: one stable value, created once, safe to read during render.
  const [rotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rotation, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [rotation]);

  const stroke = size / 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
    >
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin }] }]}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={palette.border} strokeWidth={stroke} fill="none" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={palette.accent}
            strokeWidth={stroke}
            strokeDasharray={`${circumference / 4} ${circumference}`}
            fill="none"
            originX={size / 2}
            originY={size / 2}
            rotation={-90}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}
