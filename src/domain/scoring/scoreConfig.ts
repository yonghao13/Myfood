import type { Severity } from '../additives/types';

export type ScoreConfig = {
  version: number;
  severityDeductions: Record<Severity, number>;
  bandThresholds: { good: number; caution: number };
};

/** v1 scoring config, per the project brief section 6. Tune via a new version, don't hardcode elsewhere. */
export const defaultScoreConfig: ScoreConfig = {
  version: 1,
  severityDeductions: { high: 30, moderate: 15, low: 5, unverified: 0 },
  bandThresholds: { good: 80, caution: 50 },
};
