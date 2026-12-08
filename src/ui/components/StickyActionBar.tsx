import { StyleSheet, View } from 'react-native';
import { spacing } from '../theme';

type Props = {
  children: React.ReactNode;
};

/**
 * A bar pinned to the bottom of a screen, outside the scroll. The next action in a supermarket
 * is almost always "scan the next thing", so that button must not live at the end of an
 * arbitrarily long page.
 */
export default function StickyActionBar({ children }: Props) {
  return <View style={styles.bar}>{children}</View>;
}

const styles = StyleSheet.create({
  bar: {
    gap: spacing.sm + 2,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.md + 2,
  },
});
