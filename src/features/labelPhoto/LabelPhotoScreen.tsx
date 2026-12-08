import type { CameraView } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import CameraPermissionPrompt from '../../components/CameraPermissionPrompt';
import CameraGuide from '../../components/camera/CameraGuide';
import CameraTopBar from '../../components/camera/CameraTopBar';
import { useCameraAccess } from '../../components/camera/useCameraAccess';
import { palette } from '../../ui/theme';
import CaptureControls from './components/CaptureControls';
import LabelCameraView from './components/LabelCameraView';

type Props = {
  onPhotoTaken: (imageUri: string) => void;
  onCancel: () => void;
};

export default function LabelPhotoScreen({ onPhotoTaken, onCancel }: Props) {
  const { permission, requestPermission, awaitingPrompt } = useCameraAccess();
  const cameraRef = useRef<CameraView>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  if (awaitingPrompt || permission == null) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <CameraPermissionPrompt
        purpose="MyFood reads the ingredient list off a photo of the label. The photo is processed on your phone."
        canAskAgain={permission.canAskAgain}
        onRequestPermission={requestPermission}
        onBack={onCancel}
      />
    );
  }

  async function handleCapture() {
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current?.takePictureAsync();
      if (photo) {
        onPhotoTaken(photo.uri);
      }
    } finally {
      setIsCapturing(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LabelCameraView ref={cameraRef} torchOn={torchOn} />
      {/* A tall frame, because an ingredient panel is a block of small text, not a barcode. */}
      <CameraGuide
        width={240}
        height={320}
        headline="Fit the full ingredients list in frame"
        subtext="Tap the shutter to capture"
      />
      <CameraTopBar
        onClose={onCancel}
        closeLabel="Close camera"
        torchOn={torchOn}
        onToggleTorch={() => setTorchOn((on) => !on)}
      />
      <CaptureControls onCapture={handleCapture} busy={isCapturing} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.cameraBackground,
  },
});
