import { StyleSheet, Text, View } from 'react-native';
import { ChevronLeftIcon } from '../icons';
import { palette, spacing, type } from '../theme';
import IconButton from './IconButton';

type Props = {
  title: string;
  /** When given, a back affordance appears at the top left instead of at the bottom of a scroll. */
  onBack?: () => void;
  backLabel?: string;
  /** Optional trailing element, right-aligned — e.g. the "From photo" tag. */
  trailing?: React.ReactNode;
};

/** Quiet title bar for the non-camera screens: a round back button and a small label. */
export default function ScreenHeader({ title, onBack, backLabel = 'Back', trailing }: Props) {
  return (
    <View style={styles.header}>
      {onBack != null && (
        <IconButton
          accessibilityLabel={backLabel}
          onPress={onBack}
          size={40}
          icon={(color) => <ChevronLeftIcon color={color} />}
        />
      )}
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      {trailing != null && <View style={styles.trailing}>{trailing}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md + 2,
    paddingBottom: spacing.sm,
  },
  title: {
    ...type.label,
    flexShrink: 1,
    color: palette.textMuted,
    letterSpacing: 0.3,
  },
  trailing: {
    marginLeft: 'auto',
  },
});
