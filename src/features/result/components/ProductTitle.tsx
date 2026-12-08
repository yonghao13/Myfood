import { StyleSheet, Text, View } from 'react-native';
import { palette, spacing, type } from '../../../ui/theme';

type Props = {
  productName: string | null;
  barcode: string | null;
};

/** Product name with the barcode as a small caption. A missing name is shown as such, not blank. */
export default function ProductTitle({ productName, barcode }: Props) {
  return (
    <View style={styles.container}>
      <Text style={[styles.name, productName == null && styles.unnamed]} accessibilityRole="header">
        {productName ?? 'Unnamed product'}
      </Text>
      {barcode != null && <Text style={styles.barcode}>{`Barcode ${barcode}`}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  name: {
    ...type.heading,
    color: palette.text,
  },
  unnamed: {
    fontStyle: 'italic',
    color: palette.textFaint,
  },
  barcode: {
    ...type.captionSmall,
    color: palette.textFaint,
  },
});
