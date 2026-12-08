import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import CameraPermissionPrompt from '../../components/CameraPermissionPrompt';
import CameraGuide from '../../components/camera/CameraGuide';
import CameraTopBar from '../../components/camera/CameraTopBar';
import { useCameraAccess } from '../../components/camera/useCameraAccess';
import { fonts, palette, spacing } from '../../ui/theme';
import { useSafeAreaPadding } from '../../ui/useSafeAreaPadding';
import BarcodeCameraView from './components/BarcodeCameraView';
import ManualBarcodeDialog from './components/ManualBarcodeDialog';

/** How long the green frame stays up before the result flow takes over. Long enough to read
 *  as confirmation, short enough not to feel like a delay. */
const CONFIRMATION_MS = 350;

type Props = {
  onScanned: (barcode: string) => void;
  onBack: () => void;
};

export default function ScannerScreen({ onScanned, onBack }: Props) {
  const { permission, requestPermission, awaitingPrompt } = useCameraAccess();
  const insets = useSafeAreaPadding();
  const [detected, setDetected] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [enteringManually, setEnteringManually] = useState(false);

  // Hold the confirmed frame briefly, then hand off. Previously a successful read produced no
  // feedback at all — the screen just became a spinner.
  useEffect(() => {
    if (detected == null) return;
    const timer = setTimeout(() => onScanned(detected), CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [detected, onScanned]);

  if (awaitingPrompt || permission == null) {
    // The native permission dialog sits over the dark camera surface it is about to unlock.
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <CameraPermissionPrompt
        purpose="MyFood reads a product’s barcode through the camera to look up its ingredients."
        canAskAgain={permission.canAskAgain}
        onRequestPermission={requestPermission}
        onBack={onBack}
      />
    );
  }

  return (
    <View style={styles.container}>
      {/* Light icons: this screen is a dark camera preview, not the cream app background. */}
      <StatusBar style="light" />
      <BarcodeCameraView
        onBarcodeScanned={setDetected}
        active={detected == null && !enteringManually}
        torchOn={torchOn}
      />
      <CameraGuide
        width={260}
        height={150}
        headline={detected == null ? 'Align the barcode within the frame' : 'Barcode found'}
        subtext={detected == null ? 'Hold steady — it scans automatically' : 'Looking it up…'}
        captured={detected != null}
      />
      <CameraTopBar
        onClose={onBack}
        closeLabel="Close camera"
        torchOn={torchOn}
        onToggleTorch={() => setTorchOn((on) => !on)}
      />
      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.xl - 2 }]}>
        <Pressable
          onPress={() => setEnteringManually(true)}
          accessibilityRole="button"
          hitSlop={spacing.md}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.manualLink}>Can’t scan it? Enter the barcode manually</Text>
        </Pressable>
      </View>
      <ManualBarcodeDialog
        visible={enteringManually}
        onCancel={() => setEnteringManually(false)}
        onSubmit={(barcode) => {
          setEnteringManually(false);
          onScanned(barcode);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.cameraBackground,
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
  },
  manualLink: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: palette.cameraLink,
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
