export type AiSuggestion = { canonicalName: string; summary: string };

export type AiFallbackResult =
  | ({ status: 'flagged' } & AiSuggestion)
  | { status: 'not_flagged' }
  | { status: 'disabled' }
  | { status: 'rate_limited' }
  | { status: 'error' };

export interface AiFallbackService {
  /** Asks the AI fallback Edge Function about an ingredient the curated database didn't match. */
  resolve(ingredient: { normalizedName: string; eNumber: string | null }): Promise<AiFallbackResult>;
}
