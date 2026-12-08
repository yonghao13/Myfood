export type Severity = 'high' | 'moderate' | 'low' | 'unverified';

/** A cited public source behind an additive's severity (project brief sections 8 and 9). */
export type AdditiveSource = {
  sourceName: string;
  sourceUrl: string;
  classificationText: string;
};

export type AdditiveEntry = {
  id: string;
  canonicalName: string;
  eNumber: string | null;
  severity: Severity;
  summary: string;
  sources: AdditiveSource[];
};

export interface AdditiveDatabase {
  /** Looks up an additive by E-number or normalized/alias name. Resolves to undefined if unmatched. */
  lookup(ingredient: { normalizedName: string; eNumber: string | null }): Promise<AdditiveEntry | undefined>;
}
