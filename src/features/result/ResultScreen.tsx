import { StyleSheet, Text, View } from 'react-native';
import Disclaimer from '../../components/Disclaimer';
import OpenFoodFactsAttribution from '../../components/OpenFoodFactsAttribution';
import type { IngredientAnalysis } from '../../domain/analyzeIngredients';
import type { AiSuggestion } from '../../services/aiFallback';
import type { ProductLookupResult } from '../../services/productLookup';
import { AppButton, Screen, ScreenHeader, SectionHeader, StateMessage, StickyActionBar } from '../../ui/components';
import { AlertCircleIcon, BarcodeScanIcon, CameraIcon, DocumentIcon, SearchIcon } from '../../ui/icons';
import { fonts, palette, radii, spacing, tint } from '../../ui/theme';
import CoverageNotice from './components/CoverageNotice';
import FlaggedIngredientsList from './components/FlaggedIngredientsList';
import IngredientsPanel from './components/IngredientsPanel';
import ProductTitle from './components/ProductTitle';
import ScoreSummary from './components/ScoreSummary';

/** Whether the ingredient text came from the Open Food Facts record or from a label photo. */
export type ResultSource = 'barcode' | 'label';

type Props = {
  /** Null when the scan started from a label photo rather than a barcode. */
  barcode: string | null;
  source: ResultSource;
  result: ProductLookupResult | { error: true };
  analysis: IngredientAnalysis | null;
  aiSuggestions: AiSuggestion[];
  /** At least one AI fallback call was disabled, rate limited or errored. */
  aiCheckUnavailable: boolean;
  onScanAgain: () => void;
  onTakePhoto: () => void;
  onRetry: () => void;
  onOpenScoreInfo: () => void;
  onBack: () => void;
};

/**
 * The result page, ordered by what the user came for: score, then the product, the ingredient
 * list folded away, the caveats, then the flags. When there is nothing to score, a centred
 * message takes the dial's place and the footer offers the action that fixes it.
 */
export default function ResultScreen({
  barcode,
  source,
  result,
  analysis,
  aiSuggestions,
  aiCheckUnavailable,
  onScanAgain,
  onTakePhoto,
  onRetry,
  onOpenScoreInfo,
  onBack,
}: Props) {
  const lookupFailed = 'error' in result;
  const notFound = 'found' in result && !result.found;
  const product = 'found' in result && result.found ? result : null;
  const noIngredients = product != null && analysis == null;

  return (
    <Screen
      scroll
      header={
        <ScreenHeader
          title="Result"
          onBack={onBack}
          backLabel="Back to home"
          trailing={source === 'label' ? <Text style={styles.sourceTag}>From photo</Text> : undefined}
        />
      }
      footer={
        <StickyActionBar>
          {lookupFailed && (
            <>
              <AppButton label="Try again" onPress={onRetry} />
              <AppButton label="Scan a new product" variant="secondary" size="compact" onPress={onScanAgain} />
            </>
          )}
          {(notFound || noIngredients) && (
            <>
              <AppButton
                label="Photograph the label"
                onPress={onTakePhoto}
                leading={(color) => <CameraIcon size={19} color={color} />}
              />
              <AppButton label="Scan again" variant="secondary" size="compact" onPress={onScanAgain} />
            </>
          )}
          {analysis != null && (
            <AppButton
              label="Scan again"
              onPress={onScanAgain}
              leading={(color) => <BarcodeScanIcon size={20} color={color} />}
            />
          )}
        </StickyActionBar>
      }
    >
      {lookupFailed && (
        <StateMessage
          icon={<AlertCircleIcon color={palette.avoid} />}
          message="Something went wrong looking up this product."
          detail="Check your connection and try again."
        />
      )}

      {notFound && (
        <StateMessage
          icon={<SearchIcon color={palette.unverified} />}
          message="This product isn’t in the Open Food Facts database yet."
          detail="You can still get a score by photographing the ingredient label."
        />
      )}

      {noIngredients && (
        <StateMessage
          icon={<DocumentIcon color={palette.lowConcern} />}
          message="No ingredient text available for this product."
          detail="No ingredient text to score for this product yet."
        />
      )}

      {analysis != null && <ScoreSummary score={analysis.score} band={analysis.band} onExplain={onOpenScoreInfo} />}

      {product != null && <ProductTitle productName={product.productName} barcode={barcode} />}

      {product != null && analysis != null && (
        <>
          <IngredientsPanel ingredientsText={product.ingredientsText} />
          <CoverageNotice unmatchedCount={analysis.unmatched.length} aiCheckUnavailable={aiCheckUnavailable} />
          <View style={styles.flags}>
            <SectionHeader title="Flagged ingredients" />
            <FlaggedIngredientsList flagged={analysis.flagged} aiSuggestions={aiSuggestions} />
          </View>
        </>
      )}

      {!lookupFailed && (
        <View style={styles.legal}>
          <Disclaimer />
          <OpenFoodFactsAttribution />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sourceTag: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    overflow: 'hidden',
    backgroundColor: tint(palette.sage, 0.16),
    color: palette.sageDeep,
  },
  flags: {
    gap: spacing.sm + 2,
  },
  legal: {
    gap: spacing.sm + 2,
  },
});
