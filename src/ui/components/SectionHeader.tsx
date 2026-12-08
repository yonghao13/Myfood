import { StyleSheet, Text } from 'react-native';
import { palette, type } from '../theme';

type Props = {
  title: string;
};

/** Small uppercase label that opens a block of the page: "FLAGGED INGREDIENTS", "RECENT SCANS". */
export default function SectionHeader({ title }: Props) {
  return (
    <Text style={styles.title} accessibilityRole="header">
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    ...type.overline,
    color: palette.textMuted,
  },
});
