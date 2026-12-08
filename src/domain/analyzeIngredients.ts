import type { AdditiveDatabase, AdditiveEntry } from './additives/types';
import { parseIngredientList } from './ingredients/parseIngredientList';
import type { ParsedIngredient } from './ingredients/types';
import { computeScore } from './scoring/computeScore';
import { defaultScoreConfig, type ScoreConfig } from './scoring/scoreConfig';
import type { ScoreResult } from './scoring/types';

export type IngredientAnalysis = ScoreResult & {
  flagged: AdditiveEntry[];
  unmatched: ParsedIngredient[];
};

function dedupeById(entries: AdditiveEntry[]): AdditiveEntry[] {
  return Array.from(new Map(entries.map((entry) => [entry.id, entry])).values());
}

/** Parses raw ingredient text, matches each ingredient against the additive database, and scores the result. */
export async function analyzeIngredients(
  rawIngredientsText: string,
  database: AdditiveDatabase,
  config: ScoreConfig = defaultScoreConfig
): Promise<IngredientAnalysis> {
  const parsed = parseIngredientList(rawIngredientsText);

  const matches: AdditiveEntry[] = [];
  const unmatched: ParsedIngredient[] = [];

  for (const ingredient of parsed) {
    const match = await database.lookup(ingredient);
    if (match) {
      matches.push(match);
    } else {
      unmatched.push(ingredient);
    }
  }

  const flagged = dedupeById(matches);
  const { score, band } = computeScore(flagged, config);

  return { flagged, unmatched, score, band };
}
