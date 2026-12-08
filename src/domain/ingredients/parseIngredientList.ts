import { extractIngredientsSection } from './extractIngredientsSection';
import { normalizeIngredientToken } from './normalizeIngredientToken';
import { splitIngredientTokens } from './splitIngredientTokens';
import type { ParsedIngredient } from './types';

/** Parses raw ingredient label text (from OCR or a product database) into normalized ingredient tokens. */
export function parseIngredientList(rawText: string): ParsedIngredient[] {
  const section = extractIngredientsSection(rawText);
  const tokens = splitIngredientTokens(section);
  return tokens.map(normalizeIngredientToken);
}
