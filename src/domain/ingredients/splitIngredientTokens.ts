const OPENERS: Record<string, true> = { '(': true, '[': true };
const CLOSERS: Record<string, true> = { ')': true, ']': true };

/** Splits a comma-separated ingredient section into tokens, without splitting inside ( ) or [ ] groups. */
export function splitIngredientTokens(section: string): string[] {
  const tokens: string[] = [];
  let depth = 0;
  let current = '';

  for (const char of section) {
    if (OPENERS[char]) depth += 1;
    if (CLOSERS[char]) depth = Math.max(0, depth - 1);

    if (char === ',' && depth === 0) {
      tokens.push(current);
      current = '';
      continue;
    }

    current += char;
  }
  tokens.push(current);

  return tokens.map((token) => token.trim()).filter((token) => token.length > 0);
}
