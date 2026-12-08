import { StyleSheet, Text, View } from 'react-native';
import { IconButton } from '../../../ui/components';
import { HistoryIcon } from '../../../ui/icons';
import { palette, spacing, type } from '../../../ui/theme';

type Props = {
  onOpenHistory: () => void;
};

/** The wordmark, and the one route to history — there is no tab bar. */
export default function HomeHeader({ onOpenHistory }: Props) {
  return (
    <View style={styles.header}>
      <Text style={styles.wordmark} accessibilityRole="header">
        MyFood
      </Text>
      <IconButton
        accessibilityLabel="Scan history"
        onPress={onOpenHistory}
        size={48}
        icon={(color) => <HistoryIcon color={color} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.screen,
    paddingRight: spacing.screen - spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  wordmark: {
    ...type.wordmark,
    color: palette.primary,
  },
});
