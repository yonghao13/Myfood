import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertCircleIcon, CheckCircleIcon, InfoCircleIcon } from '../icons';
import { fonts, palette, radii, spacing, type } from '../theme';

export type NoticeTone = 'info' | 'success' | 'warning' | 'error';

type Props = {
  /** A string, or Text runs when part of the sentence needs weight. */
  children: React.ReactNode;
  tone?: NoticeTone;
  actionLabel?: string;
  onAction?: () => void;
};

/**
 * An inline caveat or confirmation: an icon followed by one short sentence. The honest caveats
 * the brief cares about (low database coverage, "we could not check") use this so they carry
 * visual weight instead of disappearing into the page.
 */
export default function Notice({ children, tone = 'info', actionLabel, onAction }: Props) {
  const { background, border, iconColor } = TONES[tone];
  const Icon = tone === 'success' ? CheckCircleIcon : tone === 'info' ? InfoCircleIcon : AlertCircleIcon;

  return (
    <View
      style={[styles.container, { backgroundColor: background, borderColor: border }]}
      accessibilityRole="summary"
    >
      <View style={styles.icon}>
        <Icon size={16} color={iconColor} />
      </View>
      <View style={styles.content}>
        <Text style={styles.body}>{children}</Text>
        {actionLabel != null && onAction != null && (
          <Pressable
            onPress={onAction}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            hitSlop={spacing.md}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <Text style={styles.actionLabel}>{actionLabel}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const TONES: Record<NoticeTone, { background: string; border: string; iconColor: string }> = {
  info: { background: palette.notice, border: palette.noticeBorder, iconColor: palette.sageStrong },
  success: { background: palette.surfaceSoft, border: palette.surfaceSoft, iconColor: palette.good },
  warning: { background: palette.notice, border: palette.noticeBorder, iconColor: palette.lowConcern },
  error: { background: palette.notice, border: palette.noticeBorder, iconColor: palette.avoid },
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2,
  },
  icon: {
    marginTop: spacing.xxs,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  body: {
    ...type.bodySmall,
    fontSize: 12.5,
    color: palette.textBody,
  },
  action: {
    alignSelf: 'flex-start',
  },
  pressed: {
    opacity: 0.5,
  },
  actionLabel: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 18,
    color: palette.primary,
  },
});
