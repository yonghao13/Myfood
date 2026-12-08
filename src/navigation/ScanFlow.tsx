import { useCallback, useRef, useState } from 'react';
import LoadingScreen from '../components/LoadingScreen';
import { supabaseAdditiveDatabase } from '../domain/additives/supabaseAdditiveDatabase';
import type { AdditiveDatabase } from '../domain/additives/types';
import type { ParsedIngredient } from '../domain/ingredients/types';
import { analyzeIngredients, type IngredientAnalysis } from '../domain/analyzeIngredients';
import HistoryScreen from '../features/history/HistoryScreen';
import HomeScreen from '../features/home/HomeScreen';
import LabelPhotoScreen from '../features/labelPhoto/LabelPhotoScreen';
import ResultScreen, { type ResultSource } from '../features/result/ResultScreen';
import ScannerScreen from '../features/scanner/ScannerScreen';
import ScoreExplainerScreen from '../features/scoreInfo/ScoreExplainerScreen';
import { supabaseAiFallbackService, type AiFallbackService, type AiSuggestion } from '../services/aiFallback';
import { openFoodFactsLookupService, type ProductLookupResult, type ProductLookupService } from '../services/productLookup';
import { sqliteScanHistoryService, type ScanHistoryService } from '../services/scanHistory';
import { mlKitTextRecognitionService, type TextRecognitionService } from '../services/textRecognition';
import { BARCODE_STAGES, CHECKING_STAGE, OCR_STAGES } from './loadingStages';

type Screen =
  | { name: 'home' }
  | { name: 'scanning' }
  | { name: 'loading'; variant: 'barcode' | 'ocr'; stage: number; barcode: string | null }
  | {
      name: 'result';
      barcode: string | null;
      source: ResultSource;
      result: ProductLookupResult | { error: true };
      analysis: IngredientAnalysis | null;
      aiSuggestions: AiSuggestion[];
      aiCheckUnavailable: boolean;
    }
  | { name: 'photo'; barcode: string | null; productName: string | null }
  | { name: 'history' }
  /** Carries where to go back to, so the explainer is reachable from anywhere. */
  | { name: 'scoreInfo'; back: Screen };

type Props = {
  lookupService?: ProductLookupService;
  additiveDatabase?: AdditiveDatabase;
  textRecognitionService?: TextRecognitionService;
  aiFallbackService?: AiFallbackService;
  historyService?: ScanHistoryService;
};

type AiOutcome = {
  suggestions: AiSuggestion[];
  /** True when at least one ingredient could not be checked at all — the cap was hit, the kill
   *  switch is on, or the call failed. Surfaced so "couldn't check" stops looking like
   *  "checked, nothing found". */
  unavailable: boolean;
};

async function resolveAiSuggestions(
  unmatched: ParsedIngredient[],
  aiFallbackService: AiFallbackService
): Promise<AiOutcome> {
  const results = await Promise.all(unmatched.map((ingredient) => aiFallbackService.resolve(ingredient)));
  return {
    suggestions: results.flatMap((result) => (result.status === 'flagged' ? [result] : [])),
    unavailable: results.some(
      (result) => result.status === 'disabled' || result.status === 'rate_limited' || result.status === 'error'
    ),
  };
}

/**
 * Saves a scored scan to the on-device history. History is a convenience, not part of the
 * result, so a storage failure is swallowed rather than turned into an error screen.
 */
async function recordScan(
  historyService: ScanHistoryService,
  barcode: string,
  productName: string | null,
  analysis: IngredientAnalysis
) {
  try {
    await historyService.save({
      barcode,
      productName,
      score: analysis.score,
      band: analysis.band,
      flaggedCount: analysis.flagged.length,
      scannedAt: Date.now(),
    });
  } catch {
    // Ignored on purpose — see above.
  }
}

export default function ScanFlow({
  lookupService = openFoodFactsLookupService,
  additiveDatabase = supabaseAdditiveDatabase,
  textRecognitionService = mlKitTextRecognitionService,
  aiFallbackService = supabaseAiFallbackService,
  historyService = sqliteScanHistoryService,
}: Props) {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  // Bumped whenever the user walks away from a wait. An in-flight lookup can't be aborted, so
  // instead its result is discarded if the run it belongs to is no longer the current one.
  const runId = useRef(0);
  const startRun = useCallback(() => {
    runId.current += 1;
    return runId.current;
  }, []);
  const isCurrent = useCallback((id: number) => runId.current === id, []);

  const handleScanned = useCallback(
    async (barcode: string) => {
      const run = startRun();
      setScreen({ name: 'loading', variant: 'barcode', stage: 0, barcode });
      try {
        const result = await lookupService.fetchByBarcode(barcode);
        if (!isCurrent(run)) return;
        setScreen({ name: 'loading', variant: 'barcode', stage: 1, barcode });

        const analysis =
          result.found && result.ingredientsText
            ? await analyzeIngredients(result.ingredientsText, additiveDatabase)
            : null;
        if (!isCurrent(run)) return;

        let ai: AiOutcome = { suggestions: [], unavailable: false };
        if (analysis) {
          setScreen({ name: 'loading', variant: 'barcode', stage: CHECKING_STAGE, barcode });
          ai = await resolveAiSuggestions(analysis.unmatched, aiFallbackService);
          if (!isCurrent(run)) return;
          if (result.found) {
            await recordScan(historyService, barcode, result.productName, analysis);
          }
        }
        if (!isCurrent(run)) return;
        setScreen({
          name: 'result',
          barcode,
          source: 'barcode',
          result,
          analysis,
          aiSuggestions: ai.suggestions,
          aiCheckUnavailable: ai.unavailable,
        });
      } catch {
        if (!isCurrent(run)) return;
        setScreen({
          name: 'result',
          barcode,
          source: 'barcode',
          result: { error: true },
          analysis: null,
          aiSuggestions: [],
          aiCheckUnavailable: false,
        });
      }
    },
    [additiveDatabase, aiFallbackService, historyService, isCurrent, lookupService, startRun]
  );

  const handlePhotoTaken = useCallback(
    async (barcode: string | null, productName: string | null, imageUri: string) => {
      const run = startRun();
      setScreen({ name: 'loading', variant: 'ocr', stage: 0, barcode });
      try {
        const ingredientsText = await textRecognitionService.recognizeText(imageUri);
        if (!isCurrent(run)) return;
        setScreen({ name: 'loading', variant: 'ocr', stage: 1, barcode });

        const analysis = await analyzeIngredients(ingredientsText, additiveDatabase);
        if (!isCurrent(run)) return;
        setScreen({ name: 'loading', variant: 'ocr', stage: CHECKING_STAGE, barcode });

        const ai = await resolveAiSuggestions(analysis.unmatched, aiFallbackService);
        if (!isCurrent(run)) return;

        // History is keyed on barcode, so a label-only scan has nothing to key on and is not
        // saved. Scans that started from a barcode still are.
        if (barcode != null) {
          await recordScan(historyService, barcode, productName, analysis);
        }
        if (!isCurrent(run)) return;
        setScreen({
          name: 'result',
          barcode,
          source: 'label',
          result: { found: true, productName, ingredientsText },
          analysis,
          aiSuggestions: ai.suggestions,
          aiCheckUnavailable: ai.unavailable,
        });
      } catch {
        if (!isCurrent(run)) return;
        setScreen({
          name: 'result',
          barcode,
          source: 'label',
          result: { error: true },
          analysis: null,
          aiSuggestions: [],
          aiCheckUnavailable: false,
        });
      }
    },
    [additiveDatabase, aiFallbackService, historyService, isCurrent, startRun, textRecognitionService]
  );

  const goHome = useCallback(() => {
    startRun();
    setScreen({ name: 'home' });
  }, [startRun]);

  const openScoreInfo = useCallback(() => setScreen((from) => ({ name: 'scoreInfo', back: from })), []);

  if (screen.name === 'home') {
    return (
      <HomeScreen
        historyService={historyService}
        onScanBarcode={() => setScreen({ name: 'scanning' })}
        onPhotographLabel={() => setScreen({ name: 'photo', barcode: null, productName: null })}
        onOpenHistory={() => setScreen({ name: 'history' })}
        onSelectEntry={(entry) => handleScanned(entry.barcode)}
      />
    );
  }

  if (screen.name === 'scanning') {
    return <ScannerScreen onScanned={handleScanned} onBack={goHome} />;
  }

  if (screen.name === 'history') {
    return (
      <HistoryScreen
        historyService={historyService}
        // A stored entry keeps only the score, not the full product data, so tapping it
        // re-runs the normal barcode flow — which also refreshes the saved entry.
        onSelectEntry={(entry) => handleScanned(entry.barcode)}
        onClose={goHome}
      />
    );
  }

  if (screen.name === 'scoreInfo') {
    const { back } = screen;
    return <ScoreExplainerScreen onBack={() => setScreen(back)} />;
  }

  if (screen.name === 'loading') {
    return (
      <LoadingScreen
        steps={screen.variant === 'barcode' ? BARCODE_STAGES : OCR_STAGES}
        activeStep={screen.stage}
        detail={screen.barcode != null ? `Barcode ${screen.barcode}` : undefined}
        onCancel={goHome}
      />
    );
  }

  if (screen.name === 'photo') {
    const { barcode, productName } = screen;
    return (
      <LabelPhotoScreen
        onPhotoTaken={(imageUri) => handlePhotoTaken(barcode, productName, imageUri)}
        onCancel={goHome}
      />
    );
  }

  const { barcode, source } = screen;
  const productName = 'found' in screen.result && screen.result.found ? screen.result.productName : null;

  return (
    <ResultScreen
      barcode={barcode}
      source={source}
      result={screen.result}
      analysis={screen.analysis}
      aiSuggestions={screen.aiSuggestions}
      aiCheckUnavailable={screen.aiCheckUnavailable}
      onScanAgain={() => setScreen({ name: 'scanning' })}
      onTakePhoto={() => setScreen({ name: 'photo', barcode, productName })}
      onRetry={() =>
        barcode != null ? handleScanned(barcode) : setScreen({ name: 'photo', barcode: null, productName })
      }
      onOpenScoreInfo={openScoreInfo}
      onBack={goHome}
    />
  );
}
