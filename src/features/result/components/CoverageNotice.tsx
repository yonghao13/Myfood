import { Fragment } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Notice } from '../../../ui/components';
import { fonts } from '../../../ui/theme';

type Props = {
  /** Parsed ingredients the curated database did not recognise. */
  unmatchedCount: number;
  /** True when at least one AI fallback call was disabled, rate limited or failed. */
  aiCheckUnavailable: boolean;
};

/**
 * The honesty block. A high score means "nothing we know about", not "safe", and the app is
 * only trustworthy if it says which of those it means. Two separate admissions:
 *
 *  - ingredients the curated database has never heard of, and
 *  - ingredients we intended to check but could not (cap hit, kill switch, network).
 *
 * The second one previously rendered as nothing at all, which made "we could not check" look
 * exactly like "we checked and found nothing" (brief section 9).
 */
export default function CoverageNotice({ unmatchedCount, aiCheckUnavailable }: Props) {
  if (unmatchedCount === 0 && !aiCheckUnavailable) {
    return null;
  }

  return (
    <Fragment>
      {unmatchedCount > 0 && (
        <Notice tone="info">
          <Text style={styles.strong}>
            {`${unmatchedCount} ${unmatchedCount === 1 ? 'ingredient' : 'ingredients'}`}
          </Text>
          {' not yet in our database — the score may not reflect everything on the label.'}
        </Notice>
      )}
      {aiCheckUnavailable && (
        <Notice tone="warning">
          <Text style={styles.strong}>Some ingredients weren’t checked.</Text>
          {' The extra check was unavailable (daily limit reached or no connection). Treat this result as incomplete.'}
        </Notice>
      )}
    </Fragment>
  );
}

const styles = StyleSheet.create({
  strong: {
    fontFamily: fonts.bold,
  },
});
