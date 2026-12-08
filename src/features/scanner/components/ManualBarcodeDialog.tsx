import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppButton } from '../../../ui/components';
import { fonts, palette, radii, shadows, spacing, type } from '../../../ui/theme';

type Props = {
  visible: boolean;
  onSubmit: (barcode: string) => void;
  onCancel: () => void;
};

/** From UPC-E (6–8 digits) up to EAN-14. Anything outside that range cannot be a product barcode. */
const BARCODE_PATTERN = /^\d{6,14}$/;

/**
 * The fallback for a barcode the camera won't read — creased, curved, or badly printed. Feeds the
 * same lookup as a camera read, so the result screen can't tell the difference.
 */
export default function ManualBarcodeDialog({ visible, onSubmit, onCancel }: Props) {
  const [value, setValue] = useState('');
  const digits = value.replace(/\s/g, '');
  const valid = BARCODE_PATTERN.test(digits);

  function close() {
    setValue('');
    onCancel();
  }

  function submit() {
    if (!valid) return;
    setValue('');
    onSubmit(digits);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Cancel" />
        <View style={styles.dialog} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            Enter the barcode
          </Text>
          <Text style={styles.message}>Type the numbers printed under the bars.</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            keyboardType="number-pad"
            autoFocus
            maxLength={18}
            placeholder="e.g. 5000112637922"
            placeholderTextColor={palette.textSubtle}
            returnKeyType="search"
            onSubmitEditing={submit}
            accessibilityLabel="Barcode number"
            style={styles.input}
          />
          <View style={styles.actions}>
            <AppButton label="Cancel" variant="ghost" size="compact" onPress={close} />
            <AppButton label="Look up" size="compact" onPress={submit} disabled={!valid} />
          </View>
        </View>
      </KeyboardAvoidingView>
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
    gap: spacing.md,
    ...shadows.md,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: palette.text,
  },
  message: {
    ...type.bodySmall,
    color: palette.textBody,
  },
  input: {
    minHeight: 48,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: palette.border,
    backgroundColor: palette.background,
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.mono,
    fontSize: 16,
    letterSpacing: 1,
    color: palette.text,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
