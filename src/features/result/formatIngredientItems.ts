import { collapseLineWrapHyphens } from '../../domain/ingredients/collapseLineWrapHyphens';
import { splitIngredientTokens } from '../../domain/ingredients/splitIngredientTokens';

/** Splits a plain (unlabeled) ingredients section into display-ready items: one per ingredient, line-wrap fixed. */
export function formatIngredientItems(sectionText: string): string[] {
  return splitIngredientTokens(sectionText)
    .map((token) => collapseLineWrapHyphens(token))
    .filter((token) => token.length > 0);
}
