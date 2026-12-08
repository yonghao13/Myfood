import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, palette, radii, shadows, spacing, type } from '../theme';
import AppButton from './AppButton';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Destructive confirmations get the solid red button. */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** A small themed modal for a confirm-before-acting step. Core `Modal`, so no native dependency. */
export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel={cancelLabel}>
        {/* Swallows taps so pressing the card itself doesn't dismiss it. */}
        <Pressable style={styles.dialog} onPress={() => {}} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <AppButton label={cancelLabel} variant="ghost" size="compact" onPress={onCancel} />
            <AppButton
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              size="compact"
              onPress={onConfirm}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: palette.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  dialog: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: palette.surfaceRaised,
    borderRadius: radii.xl,
    paddingVertical: spacing.xl - 2,
    paddingHorizontal: spacing.xl - 4,
    gap: spacing.md + 2,
    ...shadows.md,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: palette.text,
  },
  message: {
    ...type.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: palette.textBody,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
