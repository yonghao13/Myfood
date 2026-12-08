import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { palette, spacing } from '../../../ui/theme';
import { useSafeAreaPadding } from '../../../ui/useSafeAreaPadding';

type Props = {
  onCapture: () => void;
  busy: boolean;
};

/** The shutter over the label camera: one large, unmissable white target. */
export default function CaptureControls({ onCapture, busy }: Props) {
  const insets = useSafeAreaPadding();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + spacing.xl - 2 }]}>
      <Pressable
        onPress={onCapture}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={busy ? 'Capturing' : 'Capture photo'}
        accessibilityState={{ disabled: busy, busy }}
        style={({ pressed }) => [styles.shutter, pressed && styles.pressed, busy && styles.busy]}
      >
        {busy && <ActivityIndicator color={palette.text} />}
      </Pressable>
    </View>
  );
}

const SHUTTER_SIZE = 70;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  shutter: {
    width: SHUTTER_SIZE,
    height: SHUTTER_SIZE,
    borderRadius: SHUTTER_SIZE / 2,
    borderWidth: 4,
    borderColor: 'rgba(245, 234, 216, 0.5)',
    backgroundColor: palette.onAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.94 }],
    backgroundColor: palette.background,
  },
  busy: {
    opacity: 0.7,
  },
});
