import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { palette, spacing } from '../theme';
import { useSafeAreaPadding } from '../useSafeAreaPadding';

type Props = {
  children: React.ReactNode;
  /** Fixed above the scrolling body. Use for a ScreenHeader. */
  header?: React.ReactNode;
  /** Fixed below the scrolling body. Use for a StickyActionBar. */
  footer?: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  background?: string;
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * Page frame: background, safe-area insets, and the header/body/footer split. Screens describe
 * *what* is on the page; this decides where the page edges are, so no screen has to know that
 * Android draws behind the status bar.
 */
export default function Screen({
  children,
  header,
  footer,
  scroll = false,
  padded = true,
  background = palette.background,
  contentStyle,
}: Props) {
  const insets = useSafeAreaPadding();

  const body = scroll ? (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.scrollContent, padded && styles.padded, contentStyle]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.fill, padded && styles.padded, contentStyle]}>{children}</View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: background, paddingTop: insets.top }]}>
      {header}
      {body}
      {footer != null && <View style={{ paddingBottom: insets.bottom }}>{footer}</View>}
      {footer == null && <View style={{ height: insets.bottom }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  fill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
  },
  padded: {
    paddingHorizontal: spacing.screen,
  },
});
