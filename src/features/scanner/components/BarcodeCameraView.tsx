import { CameraView, type BarcodeType } from 'expo-camera';
import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';

const SUPPORTED_BARCODE_TYPES: BarcodeType[] = ['ean13', 'ean8', 'upc_a', 'upc_e'];

type Props = {
  onBarcodeScanned: (barcode: string) => void;
  /** While false the preview stays live but detections are ignored. */
  active: boolean;
  torchOn?: boolean;
};

/**
 * The camera preview plus barcode detection. Arming is controlled by the parent rather than
 * latched internally, so returning to the scanner re-arms it — previously a scanner that had
 * fired once stayed deaf until the component was unmounted.
 */
export default function BarcodeCameraView({ onBarcodeScanned, active, torchOn = false }: Props) {
  // Detection fires repeatedly per frame; this drops everything after the first hit until the
  // parent re-arms, so one barcode can't start two lookups.
  const handled = useRef(false);
  useEffect(() => {
    if (active) {
      handled.current = false;
    }
  }, [active]);

  return (
    <CameraView
      style={StyleSheet.absoluteFill}
      enableTorch={torchOn}
      barcodeScannerSettings={{ barcodeTypes: SUPPORTED_BARCODE_TYPES }}
      onBarcodeScanned={({ data }) => {
        if (!active || handled.current) return;
        handled.current = true;
        onBarcodeScanned(data);
      }}
    />
  );
}
