import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Severity } from '../../../domain/additives/types';
import { Card, Pill } from '../../../ui/components';
import { fonts, palette, severityPresentation, spacing, type } from '../../../ui/theme';

type Props = {
  title: string;
  severity: Severity;
  summary: string;
  /** Citations, an "unverified" caption — whatever the caller needs under the summary. */
  footer?: ReactNode;
};

/**
 * One flagged ingredient. The severity stripe and the pill are both driven from the severity
 * token, so adding a level means editing `severityPresentation` and nothing else.
 */
export default function FlagCard({ title, severity, summary, footer }: Props) {
  const { color, label } = severityPresentation[severity];

  return (
    <Card tone="raised" accentColor={color}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Pill label={label} color={color} fill="outline" />
      </View>
      <Text style={styles.summary}>{summary}</Text>
      {footer}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm + 2,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    flex: 1,
    color: palette.text,
  },
  summary: {
    ...type.bodySmall,
    color: palette.textSecondary,
  },
});
