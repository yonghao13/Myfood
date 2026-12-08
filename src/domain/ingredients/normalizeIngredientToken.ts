import { collapseLineWrapHyphens } from './collapseLineWrapHyphens';
import type { ParsedIngredient } from './types';

const E_NUMBER_PATTERN = /E\d{3}[a-z]?/i;
const PERCENTAGE_PATTERN = /\(?\d+(\.\d+)?\s*%\)?/g;

function extractENumber(text: string): string | null {
  const match = E_NUMBER_PATTERN.exec(text);
  if (!match) return null;

  const raw = match[0].toUpperCase();
  const suffix = raw.slice(4); // digits after "E" + 3 digits
  return suffix ? `E${raw.slice(1, 4)}${suffix.toLowerCase()}` : raw;
}

/** Cleans a single ingredient token for alias/database matching: lowercase, trimmed, percentages stripped. */
export function normalizeIngredientToken(rawText: string): ParsedIngredient {
  const eNumber = extractENumber(rawText);

  const normalizedName = collapseLineWrapHyphens(rawText)
    .replace(PERCENTAGE_PATTERN, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  return { rawText: rawText.trim(), normalizedName, eNumber };
}
