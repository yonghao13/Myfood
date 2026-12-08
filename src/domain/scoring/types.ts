export type ScoreBand = 'good' | 'caution' | 'avoid';

export type ScoreResult = {
  score: number;
  band: ScoreBand;
};
