import { StyleSheet, Text, View } from 'react-native';
import { palette, spacing, type } from '../../../ui/theme';
import { formatIngredientItems } from '../formatIngredientItems';
import { isLabeledSection, splitLabelSections } from '../splitLabelSections';

type Props = {
  ingredientsText: string | null;
};

export default function IngredientsText({ ingredientsText }: Props) {
  if (!ingredientsText) {
    return <Text style={styles.paragraph}>No ingredient text available for this product.</Text>;
  }

  const sections = splitLabelSections(ingredientsText);

  return (
    <View style={styles.container}>
      {sections.map((section, index) =>
        isLabeledSection(section) ? (
          <Text key={index} style={styles.paragraph}>
            {section}
          </Text>
        ) : (
          <View key={index} style={styles.itemList}>
            {formatIngredientItems(section).map((item, itemIndex, items) => (
              <Text key={itemIndex} style={styles.paragraph}>
                {item}
                {itemIndex < items.length - 1 ? ',' : ''}
              </Text>
            ))}
          </View>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  itemList: {
    gap: spacing.xxs,
  },
  paragraph: {
    ...type.body,
    color: palette.textBody,
  },
});
