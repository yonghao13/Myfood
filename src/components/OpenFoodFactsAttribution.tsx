import { StyleSheet, Text } from 'react-native';
import { palette, type } from '../ui/theme';

type Props = {
  /** The one-line form used in the home screen's footer. */
  short?: boolean;
};

/**
 * Required wherever Open Food Facts data is shown (brief section 2) — which includes the home
 * screen, since the recent-scans preview shows product names that came from a lookup.
 */
export default function OpenFoodFactsAttribution({ short = false }: Props) {
  return (
    <Text style={styles.attribution}>
      {short
        ? 'Product data from Open Food Facts (ODbL).'
        : 'Product data from Open Food Facts, available under the Open Database License (ODbL).'}
    </Text>
  );
}

const styles = StyleSheet.create({
  attribution: {
    ...type.footnote,
    color: palette.textFaint,
  },
});
