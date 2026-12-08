import { StyleSheet, View } from 'react-native';
import { Spinner } from '../ui/components';
import { palette, spacing } from '../ui/theme';

/** An inline spinner for a region of a screen. For a whole-screen wait use `LoadingScreen`,
 *  which explains what is being waited on. */
export default function LoadingIndicator() {
  return (
    <View style={styles.center}>
      <Spinner />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: palette.background,
  },
});
