import { Linking, StyleSheet, Text, View } from 'react-native';
import { AppButton, Notice, Screen, ScreenHeader, StickyActionBar } from '../ui/components';
import { CameraIcon } from '../ui/icons';
import { palette, spacing, type } from '../ui/theme';

type Props = {
  /** What the camera is for on this particular screen. */
  purpose: string;
  /** False once Android has stopped allowing the system prompt. */
  canAskAgain: boolean;
  onRequestPermission: () => void;
  onBack: () => void;
};

/**
 * Shown only after the native permission dialog has been declined. The important case is
 * `canAskAgain === false`: Android will not show the system dialog again, so an in-app button
 * would silently do nothing. That used to be an unrecoverable dead end; now it routes to settings.
 */
export default function CameraPermissionPrompt({ purpose, canAskAgain, onRequestPermission, onBack }: Props) {
  return (
    <Screen
      header={<ScreenHeader title="Camera" onBack={onBack} backLabel="Back to home" />}
      footer={
        <StickyActionBar>
          {canAskAgain ? (
            <AppButton
              label="Allow camera access"
              size="large"
              onPress={onRequestPermission}
              leading={(color) => <CameraIcon size={20} color={color} />}
            />
          ) : (
            <AppButton label="Open app settings" size="large" onPress={() => Linking.openSettings()} />
          )}
        </StickyActionBar>
      }
      contentStyle={styles.content}
    >
      <View style={styles.block}>
        <Text style={styles.title}>MyFood needs the camera to scan</Text>
        <Text style={styles.body}>{purpose}</Text>
        <Text style={styles.body}>The camera is used only while you scan. Nothing is uploaded.</Text>
      </View>
      {!canAskAgain && (
        <Notice tone="info">
          Android won’t ask again from inside the app. Open MyFood in your phone’s settings, turn Camera on, then come
          back.
        </Notice>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
  },
  block: {
    gap: spacing.sm + 2,
  },
  title: {
    ...type.heading,
    color: palette.text,
  },
  body: {
    ...type.bodyLarge,
    color: palette.textBody,
  },
});
