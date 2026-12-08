import { Caprasimo_400Regular } from '@expo-google-fonts/caprasimo/400Regular';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { Figtree_800ExtraBold } from '@expo-google-fonts/figtree/800ExtraBold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ScanFlow from './src/navigation/ScanFlow';
import { palette } from './src/ui/theme';

export default function App() {
  // The font files are bundled JS assets, not a native module, so they ship without a new build.
  // A failed load falls through to the system font rather than blocking the app.
  const [fontsLoaded, fontError] = useFonts({
    Caprasimo_400Regular,
    Figtree_400Regular,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
  });

  return (
    // Supplies the real system-bar insets that useSafeAreaPadding reads on every screen.
    <SafeAreaProvider>
      <View style={styles.container}>
        {(fontsLoaded || fontError != null) && <ScanFlow />}
        {/* Light-mode only, and Android is edge-to-edge from SDK 54, so the default bar needs
            dark icons over the cream app background. Camera screens override this. */}
        <StatusBar style="dark" />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
});
