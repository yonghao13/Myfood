import { Pressable, StyleSheet, View } from 'react-native';
import { CloseIcon, TorchIcon } from '../../ui/icons';
import { palette, radii, spacing } from '../../ui/theme';
import { useSafeAreaPadding } from '../../ui/useSafeAreaPadding';

type Props = {
  onClose: () => void;
  closeLabel?: string;
  torchOn: boolean;
  onToggleTorch: () => void;
};

/** Controls floating over a camera preview: close on the left, the torch on the right. */
export default function CameraTopBar({ onClose, closeLabel = 'Close camera', torchOn, onToggleTorch }: Props) {
  const insets = useSafeAreaPadding();

  return (
    <View style={[styles.bar, { top: insets.top + spacing.lg }]}>
      <CameraControl accessibilityLabel={closeLabel} onPress={onClose}>
        <CloseIcon size={18} color={palette.onCamera} />
      </CameraControl>
      <CameraControl
        accessibilityLabel={torchOn ? 'Turn flashlight off' : 'Turn flashlight on'}
        onPress={onToggleTorch}
        active={torchOn}
      >
        <TorchIcon size={18} color={torchOn ? palette.onAccent : palette.onCamera} fill={torchOn ? palette.torchGlow : 'none'} />
      </CameraControl>
    </View>
  );
}

function CameraControl({
  accessibilityLabel,
  onPress,
  active = false,
  children,
}: {
  accessibilityLabel: string;
  onPress: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: active }}
      hitSlop={2}
      style={({ pressed }) => [styles.control, active && styles.active, pressed && !active && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const CONTROL_SIZE = 44;

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  control: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.cameraControl,
  },
  active: {
    backgroundColor: palette.accent,
  },
  pressed: {
    backgroundColor: palette.cameraControlPressed,
  },
});
