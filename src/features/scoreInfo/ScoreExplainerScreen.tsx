import { StyleSheet, Text, View } from 'react-native';
import { defaultScoreConfig, type ScoreConfig } from '../../domain/scoring/scoreConfig';
import { AppButton, Screen, ScreenHeader, StickyActionBar } from '../../ui/components';
import { MinusCircleIcon } from '../../ui/icons';
import { fonts, palette, spacing, type } from '../../ui/theme';
import DeductionTable from './components/DeductionTable';
import WorkedExample from './components/WorkedExample';

type Props = {
  onBack: () => void;
  /** Injected so the screen explains whatever config the app is actually scoring with. */
  config?: ScoreConfig;
};

const NOT_COVERED = [
  'Amounts — a trace ingredient and a main one cost the same',
  'Nutrition — sugar, salt and fat aren’t part of this score',
  'Anything not yet on our flagged-ingredient list',
];

/**
 * "How scoring works" — the most direct way to deliver on the app's first stated priority, trust
 * in sources. Everything numeric here is read from the scoring config rather than written into
 * the copy.
 */
export default function ScoreExplainerScreen({ onBack, config = defaultScoreConfig }: Props) {
  return (
    <Screen
      scroll
      header={<ScreenHeader title="How scoring works" onBack={onBack} backLabel="Back to result" />}
      footer={
        <StickyActionBar>
          <AppButton label="Got it" onPress={onBack} />
        </StickyActionBar>
      }
      contentStyle={styles.content}
    >
      <Text style={styles.lead}>
        {'Every score starts at '}
        <Text style={styles.strong}>100</Text>
        {'. We subtract points for each ingredient our list flags — more severe flags cost more.'}
      </Text>

      <DeductionTable config={config} />
      <WorkedExample config={config} />

      <View style={styles.block}>
        <Text style={styles.kicker}>What the score doesn’t cover</Text>
        {NOT_COVERED.map((item) => (
          <View key={item} style={styles.row}>
            <View style={styles.icon}>
              <MinusCircleIcon color={palette.unverified} />
            </View>
            <Text style={styles.rowText}>{item}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 6,
  },
  lead: {
    ...type.bodyLarge,
    color: palette.textBody,
  },
  strong: {
    fontFamily: fonts.bold,
  },
  block: {
    gap: spacing.sm + 2,
  },
  kicker: {
    ...type.kicker,
    color: palette.accent,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
  },
  icon: {
    marginTop: 3,
  },
  rowText: {
    ...type.body,
    fontSize: 13.5,
    lineHeight: 20,
    flex: 1,
    color: palette.textBody,
  },
});
