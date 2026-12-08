import { StyleSheet, Text, View } from 'react-native';
import type { AdditiveEntry } from '../../../domain/additives/types';
import type { AiSuggestion } from '../../../services/aiFallback';
import { Notice } from '../../../ui/components';
import { palette, spacing, type } from '../../../ui/theme';
import FlagCard from './FlagCard';
import SourceLinks from './SourceLinks';

type Props = {
  flagged: AdditiveEntry[];
  aiSuggestions: AiSuggestion[];
};

export default function FlaggedIngredientsList({ flagged, aiSuggestions }: Props) {
  if (flagged.length === 0 && aiSuggestions.length === 0) {
    return <Notice tone="success">No flagged ingredients found against our current additive list.</Notice>;
  }

  return (
    <View style={styles.container}>
      {flagged.map((additive) => (
        <FlagCard
          key={additive.id}
          title={`${additive.canonicalName}${additive.eNumber ? ` (${additive.eNumber})` : ''}`}
          severity={additive.severity}
          summary={additive.summary}
          footer={<SourceLinks sources={additive.sources} />}
        />
      ))}
      {aiSuggestions.map((suggestion, index) => (
        <FlagCard
          key={`ai-${index}`}
          title={suggestion.canonicalName}
          severity="unverified"
          summary={suggestion.summary}
          footer={
            <Text style={styles.unverified}>
              Unverified — AI suggestion, pending human review. Does not affect the score.
            </Text>
          }
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm + 2,
  },
  unverified: {
    ...type.caption,
    fontSize: 11.5,
    fontStyle: 'italic',
    color: palette.unverified,
  },
});
