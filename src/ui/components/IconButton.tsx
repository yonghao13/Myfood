import { Pressable, StyleSheet } from 'react-native';
import { palette, radii } from '../theme';

type Props = {
  accessibilityLabel: string;
  onPress: () => void;
  /** Receives the foreground colour so the icon matches the button's state. */
  icon: (color: string) => React.ReactNode;
  size?: number;
};

/** A round, borderless icon control on the cream ground: back arrows and the history button. */
export default function IconButton({ accessibilityLabel, onPress, icon, size = 44 }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      // Keeps the touch target at least 48dp even when the visual circle is smaller.
      hitSlop={Math.max(0, (48 - size) / 2)}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size },
        pressed && styles.pressed,
      ]}
    >
      {icon(palette.textSecondary)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: palette.pressOverlayStrong,
  },
});
