import { StyleSheet, Text, View } from 'react-native';
import { fonts, palette, radii, spacing, type } from '../ui/theme';

/**
 * The fixed legal disclaimer required by the project brief (section 9). Shown on every screen
 * that presents a score or a health flag — keep the wording as-is.
 */
export default function Disclaimer() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>For information only. Not medical advice.</Text>
      <Text style={styles.detail}>
        The score reflects listed ingredients only. It does not know amounts and does not cover nutrition (sugar,
        salt, fat).
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: palette.notice,
    borderRadius: radii.md,
    padding: spacing.md + 2,
    gap: 6,
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 17,
    color: palette.textBody,
  },
  detail: {
    ...type.captionSmall,
    fontSize: 11.5,
    lineHeight: 16,
    color: palette.textFaint,
  },
});
