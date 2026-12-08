import { Linking, StyleSheet, Text, View } from 'react-native';
import type { AdditiveSource } from '../../../domain/additives/types';
import { fonts, palette, spacing, type } from '../../../ui/theme';

type Props = {
  sources: AdditiveSource[];
};

/**
 * The citation line under a flag: source name, the quoted classification, and a link. The brief
 * (section 9) requires a source for every flag, so a flag with no sources says so out loud
 * rather than rendering nothing.
 */
export default function SourceLinks({ sources }: Props) {
  if (sources.length === 0) {
    return <Text style={styles.missing}>No source recorded yet for this entry.</Text>;
  }

  return (
    <View style={styles.container}>
      {sources.map((source) => (
        <Text key={source.sourceUrl} style={styles.citation}>
          <Text style={styles.name}>{source.sourceName}</Text>
          {` — ${source.classificationText} `}
          <Text
            style={styles.link}
            onPress={() => Linking.openURL(source.sourceUrl)}
            accessibilityRole="link"
            accessibilityLabel={`View the ${source.sourceName} source`}
          >
            View source
          </Text>
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  citation: {
    ...type.caption,
    lineHeight: 18,
    color: palette.textMuted,
  },
  name: {
    fontFamily: fonts.semibold,
    color: palette.textBody,
  },
  link: {
    fontFamily: fonts.semibold,
    color: palette.primary,
    textDecorationLine: 'underline',
  },
  missing: {
    ...type.caption,
    fontStyle: 'italic',
    color: palette.textMuted,
  },
});
