import { CameraView } from 'expo-camera';
import { forwardRef } from 'react';
import { StyleSheet } from 'react-native';

type Props = {
  torchOn?: boolean;
};

/** Autofocus is on here but not on the barcode scanner: label text is small and close, and a
 *  soft photo is the main cause of a silently wrong OCR read. */
const LabelCameraView = forwardRef<CameraView, Props>(function LabelCameraView({ torchOn = false }, ref) {
  return <CameraView ref={ref} style={StyleSheet.absoluteFill} autofocus="on" enableTorch={torchOn} />;
});

export default LabelCameraView;
