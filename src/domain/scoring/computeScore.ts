import type { AdditiveEntry } from '../additives/types';
import { defaultScoreConfig, type ScoreConfig } from './scoreConfig';
import type { ScoreResult } from './types';

function bandFor(score: number, config: ScoreConfig): ScoreResult['band'] {
  if (score >= config.bandThresholds.good) return 'good';
  if (score >= config.bandThresholds.caution) return 'caution';
  return 'avoid';
}

/** Deterministic score from a set of flagged additives. Repeated occurrences of the same additive count once. */
export function computeScore(flagged: AdditiveEntry[], config: ScoreConfig = defaultScoreConfig): ScoreResult {
  const uniqueById = new Map(flagged.map((additive) => [additive.id, additive]));

  let score = 100;
  for (const additive of uniqueById.values()) {
    score -= config.severityDeductions[additive.severity];
  }
  score = Math.max(0, score);

  return { score, band: bandFor(score, config) };
}
