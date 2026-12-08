import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Android is edge-to-edge from Expo SDK 54 onwards and it cannot be turned off, so every screen
 * that draws its own chrome has to inset itself past the status bar and the navigation bar.
 *
 * This is the one place that decides those numbers. They are the device's real system-bar
 * sizes — a three-button bar, a gesture bar, a notch or a cutout each get exactly the room they
 * take — so no screen has to guess. Requires `SafeAreaProvider` at the root (App.tsx).
 */
export function useSafeAreaPadding() {
  const insets = useSafeAreaInsets();
  return { top: insets.top, bottom: insets.bottom };
}
