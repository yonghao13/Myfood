import { useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';

/**
 * Camera permission for the camera screens. When the OS can still ask, the native dialog is
 * raised straight away — the design has the scan button lead directly to the system prompt,
 * with no in-app screen first. Only if the user declines does a screen appear, and that screen
 * matters: once Android stops re-prompting, it is the only route to settings.
 */
export function useCameraAccess() {
  const [permission, requestPermission] = useCameraPermissions();
  const [prompted, setPrompted] = useState(false);
  // Guards against a second automatic prompt if the effect re-runs before the first resolves.
  const requested = useRef(false);

  useEffect(() => {
    if (permission == null || permission.granted || !permission.canAskAgain || requested.current) return;
    requested.current = true;
    requestPermission().finally(() => setPrompted(true));
  }, [permission, requestPermission]);

  return {
    permission,
    requestPermission,
    /** True until the automatic system prompt has been answered. */
    awaitingPrompt: permission == null || (!permission.granted && permission.canAskAgain && !prompted),
  };
}
